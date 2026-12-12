import { getActiveProgressSyncSession, getCachedCloudProgressRows, queueProgressSave } from "./progressSync.js";
import { localProgressStorageKey } from "./progressKeys.js";
import { decodeProgressStorage } from "./progressStorageCodec.js";
import { isStoryQuestEnding, isStoryQuestPath, isStoryQuestProgressLedger, isStoryQuestProgressRow, readStoryQuestCheckpoint, storyQuestEndingIds } from "./storyQuestRoutes.js";

export function storyQuestProgressStorageKey(progressScopeKey = "default") {
  return localProgressStorageKey("story_quests", progressScopeKey);
}

export function isStoryQuestTeacherPreviewScope(progressScopeKey = "") {
  return String(progressScopeKey || "").startsWith("teacher-preview:");
}

function readLocalStoryQuestProgress(progressScopeKey) {
  if (typeof window === "undefined") return { status: "missing", progress: {} };
  try {
    const raw = window.localStorage.getItem(storyQuestProgressStorageKey(progressScopeKey));
    if (raw === null) return { status: "missing", progress: {} };
    const progress = decodeProgressStorage(raw);
    if (isStoryQuestProgressLedger(progress)) return { status: "ready", progress };
  } catch { /* The original bytes are needed for recovery. */ }
  return { status: "unreadable", progress: {} };
}

export function readStoryQuestProgress(progressScopeKey = "default") {
  const session = getActiveProgressSyncSession();
  if (isStoryQuestTeacherPreviewScope(progressScopeKey)
    || (session?.studentId === progressScopeKey && session.mode === "preview")) {
    return { status: "preview", progress: {} };
  }
  const local = readLocalStoryQuestProgress(progressScopeKey);
  if (local.status !== "unreadable" || session?.studentId !== progressScopeKey
    || !["student", "teacher"].includes(session.mode)) return local;
  const rows = getCachedCloudProgressRows(progressScopeKey);
  if (!Array.isArray(rows)) return local;
  const progress = Object.fromEntries(rows
    .filter(row => row?.area === "story_quests" && row.key && isStoryQuestProgressRow(row.payload))
    .map(row => [row.key, row.payload]));
  return Object.keys(progress).length ? { status: "cached", progress } : local;
}

export function loadStoryQuestProgress(progressScopeKey = "default") {
  return readStoryQuestProgress(progressScopeKey).progress;
}

export function saveStoryQuestProgress(progressScopeKey, questId, patch) {
  if (typeof window === "undefined" || !questId || !isStoryQuestProgressRow(patch)) return false;
  const { status, progress } = readStoryQuestProgress(progressScopeKey);
  if (status !== "ready" && status !== "missing") return false;
  const existing = Object.hasOwn(progress, questId) ? progress[questId] : {};
  const existingIsNewer = (existing.updatedAt || "") > (patch.updatedAt || "");
  const [previous, latest] = existingIsNewer ? [patch, existing] : [existing, patch];
  const payload = mergeStoryQuestProgressRow(previous, latest, latest.updatedAt);
  try {
    window.localStorage.setItem(storyQuestProgressStorageKey(progressScopeKey), JSON.stringify({ ...progress, [questId]: payload }));
  } catch {
    return false;
  }
  try {
    queueProgressSave("story_quests", questId, { ...payload, v: 1 }, { scopeKey: progressScopeKey });
  } catch { /* The current checkpoint was already saved on this device. */ }
  return true;
}

export function formatStoryQuestDate(value) {
  if (!value) return "Not yet";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Not yet";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function formatStoryQuestStatus(row = {}) {
  return row.completed ? "Completed" : "In progress";
}

export function getStoryQuestWords(row = {}) {
  if (Array.isArray(row.wordsFound) && row.wordsFound.length > 0) {
    return row.wordsFound.filter(Boolean);
  }

  if (Array.isArray(row.wordsEncountered) && row.wordsEncountered.length > 0) {
    return row.wordsEncountered.filter(Boolean);
  }

  return [];
}

export function buildStoryQuestResumeHistory({
  currentPageId = "",
  progress = {},
  validPageIds = []
} = {}) {
  const validPages = new Set(validPageIds);
  const route = Array.isArray(progress?.visitedPageIds)
    ? progress.visitedPageIds
      .map(pageId => String(pageId || ""))
      .filter((pageId, index, values) => (
        pageId
        && pageId !== currentPageId
        && validPages.has(pageId)
        && values.indexOf(pageId) === index
      ))
    : [];

  return route;
}

/** A rewritten story must never resume inside a route whose clues have changed. */
export function resolveStoryQuestResume(quest = {}, progress = {}, requestedPageId = "") {
  const start = quest.startPageId || quest.pages?.[0]?.id || "";
  const pages = new Map((quest.pages || []).map(page => [page.id, page]));
  const fresh = { pageId: start, history: [] };
  const checkpoint = readStoryQuestCheckpoint(progress);
  if (quest.contentRevision && checkpoint.contentRevision !== quest.contentRevision) return fresh;
  const route = checkpoint.visitedPageIds;
  // The shelf's Read again action reopens the chapter just completed. Only
  // the ordered finished checkpoint can carry a particular opening forward.
  if (!requestedPageId && quest.episode && checkpoint !== progress && checkpoint.routeFinished
    && isStoryQuestPath(quest, route, pages) && isStoryQuestEnding(pages.get(route.at(-1)))) {
    return { pageId: route[0], history: [] };
  }
  if (!requestedPageId || !pages.has(requestedPageId)) return fresh;
  if (checkpoint !== progress && checkpoint.lastPageId !== requestedPageId) return fresh;
  if (checkpoint.routeFinished || !isStoryQuestPath(quest, route, pages) || route.at(-1) !== requestedPageId) return fresh;
  return { pageId: requestedPageId, history: route.slice(0, -1) };
}

function mergeDiscoveries(previous, patch, key) {
  const entries = new Set([previous[key], patch[key]].flatMap(values =>
    Array.isArray(values) ? values.filter(value => typeof value === "string") : []));
  return entries.size ? { [key]: [...entries] } : {};
}

export function mergeStoryQuestProgressRow(
  previous = {},
  patch = {},
  updatedAt = new Date().toISOString()
) {
  const previousWords = Array.isArray(previous?.wordsFound) ? previous.wordsFound : [];
  const patchWords = Array.isArray(patch?.wordsFound) ? patch.wordsFound : [];
  const wordsFound = Array.from(new Set(
    [...previousWords, ...patchWords]
      .map(word => String(word || "").trim().toLowerCase())
      .filter(Boolean)
  ));
  const visitedPageCount = Math.max(
    Number(previous?.visitedPageCount) || 0,
    Number(patch?.visitedPageCount) || 0
  );
  const endingPageIds = [...new Set([...storyQuestEndingIds(previous), ...storyQuestEndingIds(patch)])];
  const exploredPageIds = [...new Set(
    [previous?.exploredPageIds, previous?.visitedPageIds, patch?.exploredPageIds, patch?.visitedPageIds]
      .flatMap(ids => Array.isArray(ids) ? ids.filter(id => typeof id === "string" && id.length > 0) : [])
  )];

  return {
    ...previous,
    ...patch,
    ...mergeDiscoveries(previous, patch, "completedPaths"),
    ...mergeDiscoveries(previous, patch, "exploredSceneKeys"),
    ...(previousWords.length || patchWords.length ? {
      wordsFound,
      wordsFoundCount: Math.max(
        wordsFound.length,
        Number(previous?.wordsFoundCount) || 0,
        Number(patch?.wordsFoundCount) || 0
      )
    } : {}),
    ...(visitedPageCount > 0 ? { visitedPageCount } : {}),
    ...(endingPageIds.length ? { endingPageIds } : {}),
    ...(exploredPageIds.length ? { exploredPageIds } : {}),
    completed: Boolean(previous?.completed || patch?.completed),
    completedAt: patch?.completedAt || previous?.completedAt || "",
    opened: true,
    updatedAt
  };
}

export function summarizeStoryQuestProgress(progress = {}, quests = []) {
  const questById = new Map((quests || []).map(quest => [quest.id, quest]));
  const rows = Object.entries(progress || {})
    .map(([questId, row = {}]) => {
      const quest = questById.get(questId) || {};
      const words = getStoryQuestWords(row);
      const wordCount = Number.isFinite(Number(row.wordsFoundCount))
        ? Number(row.wordsFoundCount)
        : words.length;
      const lastActivityAt = row.updatedAt || row.completedAt || "";
      const title = quest.title || row.title || questId;
      const levelLabel = quest.level && /^[A-Z]$/.test(quest.level)
        ? `Level ${quest.level}`
        : quest.level || quest.skillFocus || "";

      return {
        questId,
        title,
        levelLabel,
        series: quest.series || "",
        status: formatStoryQuestStatus(row),
        completed: Boolean(row.completed),
        completedAt: row.completedAt || "",
        lastActivityAt,
        words,
        wordCount,
        targetWordCount: Number.isFinite(Number(row.targetWordCount))
          ? Number(row.targetWordCount)
          : Array.isArray(quest.targetWords)
            ? quest.targetWords.length
            : 0,
        visitedPageCount: Number.isFinite(Number(row.visitedPageCount)) ? Number(row.visitedPageCount) : 0,
        lastPageId: row.lastPageId || ""
      };
    })
    .filter(row => row.title && (row.lastActivityAt || row.completed || row.lastPageId || row.wordCount > 0))
    .sort((a, b) => {
      const aTime = new Date(a.lastActivityAt || a.completedAt || 0).getTime();
      const bTime = new Date(b.lastActivityAt || b.completedAt || 0).getTime();
      return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0);
    });

  const mostRecentActivityAt = rows.reduce((latest, row) => {
    const currentTime = new Date(row.lastActivityAt || row.completedAt || 0).getTime();
    const latestTime = new Date(latest || 0).getTime();
    if (!Number.isFinite(currentTime)) return latest;
    return currentTime > (Number.isFinite(latestTime) ? latestTime : 0)
      ? row.lastActivityAt || row.completedAt
      : latest;
  }, "");

  return {
    completedCount: rows.filter(row => row.completed).length,
    inProgressCount: rows.filter(row => !row.completed).length,
    totalWordsFound: rows.reduce((total, row) => total + row.wordCount, 0),
    mostRecentActivityAt,
    rows
  };
}
