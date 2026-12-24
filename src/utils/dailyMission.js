import { adventureReviewTarget, unfinishedAdventureVisit } from "../policy/adventureContinuation.js";
import { resolveAdventureMapContinuation } from "../policy/childTrailPolicy.js";
import { pickContinueBook } from "../policy/childLibraryPolicy.js";
import { filterSample } from "../policy/freeTierContent.js";
import { completedWordMatchCycles } from "./wordMatchProgression.js";
import { getCurrentGuidedReadingRecord } from "./guidedReading/editions.js";
// The Daily Mission: one quest station, one book, one game per school day,
// chosen from the student's own progress. Completing all three advances a
// streak. Streaks are kind: weekends never break them, and one missed
// school day per week is auto-covered by a "streak shield".
import { queueProgressSave, logStudentActivity } from "./progressSync.js";
import { decodeProgressStorage } from "./progressStorageCodec.js";
import { recordDailyChest } from "./hollowState.js";
import { elSkillsBlockCycles } from "../data/elSkillsBlockCycles.js";
import { longVowelCycle } from "../data/longVowelCycles.js";
import { cycleSpellingExtension } from "../data/cycleSpellingExtensions.js";
import { cycleTopic } from "./cycleTitles.js";
import { GUIDED_READING_BOOK_INDEX } from "../data/generated/guidedReadingBookIndex.generated.js";
import { GAME_LIST, gameMenuGroup } from "../data/learnGamesData.js";
import { STUDENT_HOME_COPY } from "../copy/studentNavigationCopy.js";
import { filterPublishedGuidedReadingBooks } from "../policy/guidedReadingApprovalPolicy.js";
import { normalizeElQuestProgress } from "./adventureMapProgress.js";
import {
  APP_READING_LEVELS,
  appReadingLevelLabel,
  getPublicBookMetadata
} from "./guidedReading/bookLevelMetadata.js";
import {
  DAILY_MISSION_KINDS,
  firstUncelebratedMissionStep,
  normalizeMissionCelebratedSteps,
  withMissionStepCelebrated
} from "./dailyMissionState.js";

function storageKey(scope) {
  return `lp-daily-mission:${scope || "default"}`;
}

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function previousSchoolDay(dayKey) {
  const date = new Date(`${dayKey}T12:00:00`);
  do {
    date.setDate(date.getDate() - 1);
  } while (date.getDay() === 0 || date.getDay() === 6);
  return todayKey(date);
}

function isoWeekKey(dayKey) {
  const date = new Date(`${dayKey}T12:00:00`);
  const jan = new Date(date.getFullYear(), 0, 1);
  const week = Math.ceil((((date - jan) / 86400000) + jan.getDay() + 1) / 7);
  return `${date.getFullYear()}-w${week}`;
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 1000000007;
  }
  return Math.abs(hash);
}

function readJson(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    return decodeProgressStorage(window.localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadMissionState(scope) {
  const state = readJson(storageKey(scope), null);
  const base = {
    streak: 0,
    lastCompletedDay: "",
    shieldWeek: "",
    day: "",
    done: {},
    celebratedDay: "",
    celebratedSteps: []
  };
  if (!state || typeof state !== "object") {
    return { ...base, day: todayKey() };
  }
  const merged = { ...base, ...state };
  // New day: reset the per-day checklist but keep streak metadata.
  if (merged.day !== todayKey()) {
    merged.day = todayKey();
    merged.done = {};
    delete merged.suggestions;
    merged.celebratedSteps = [];
  } else {
    merged.celebratedSteps = normalizeMissionCelebratedSteps(
      state.celebratedSteps,
      merged.done,
      {
        // Backward compatibility: a mission celebrated before per-step
        // tracking shipped must not replay three old celebrations.
        missionAlreadyCelebrated: merged.celebratedDay === merged.day
      }
    );
  }
  return merged;
}

function persist(scope, state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(scope), JSON.stringify(state));
  } catch {
    // Best effort - cloud sync still queues below.
  }
  queueProgressSave("daily_mission", "__all__", { v: 1, ...state }, { scopeKey: scope });
}

export function markMissionDone(scope, kind) {
  if (!DAILY_MISSION_KINDS.includes(kind)) return null;
  const state = loadMissionState(scope);
  if (state.done[kind]) return state;
  state.done = { ...state.done, [kind]: true };

  const today = todayKey();
  const complete = DAILY_MISSION_KINDS.every(item => state.done[item]);
  if (complete && state.lastCompletedDay !== today) {
    const previous = state.lastCompletedDay;
    if (previous === previousSchoolDay(today)) {
      state.streak += 1;
    } else if (
      previous &&
      previous === previousSchoolDay(previousSchoolDay(today)) &&
      state.shieldWeek !== isoWeekKey(today)
    ) {
      // One missed school day this week - the shield covers it.
      state.shieldWeek = isoWeekKey(today);
      state.streak += 1;
    } else {
      state.streak = 1;
    }
    state.lastCompletedDay = today;
    // Rewards V2: completing all three tasks banks the day's coin chest.
    recordDailyChest(scope, today);
  }

  persist(scope, state);
  return state;
}

/* Marks a mission item done and, if it was NEWLY completed, tells the app
   (after a beat, so stars/celebrations can land) to return the child to
   the mission screen. App.jsx listens for this event in student mode. */
export function notifyMissionTaskDone(scope, kind, options = {}) {
  // deferReturn: credit the task NOW but don't auto-return the child to the
  // mission screen - callers with a follow-up moment (book quiz, cycle
  // celebration) own the return via announceMissionReturn(). Without this,
  // the 1.6s auto-return unmounted quizzes/celebrations mid-flow.
  const { deferReturn = false } = options;
  const before = loadMissionState(scope);
  if (before.done?.[kind]) return false;
  const after = markMissionDone(scope, kind);
  // Engagement logging (fire-and-forget): one event per newly-finished task,
  // plus a mission_complete event carrying the streak when all three are done.
  logStudentActivity("mission", kind, "task_done");
  if (after && DAILY_MISSION_KINDS.every(item => after.done?.[item])) {
    logStudentActivity("mission", "all", "mission_complete", { streak: after.streak });
  }
  if (!deferReturn && typeof window !== "undefined") {
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent("lp-mission-task-done", { detail: { kind } }));
    }, 1600);
  }
  return true;
}

/* Immediately asks the app to bring the child back to the mission screen.
   Pair with notifyMissionTaskDone(..., { deferReturn: true }). */
export function announceMissionReturn(kind = "") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("lp-mission-task-done", { detail: { kind } }));
}

export function markMissionCelebrated(scope) {
  const state = loadMissionState(scope);
  state.celebratedDay = todayKey();
  persist(scope, state);
  return state;
}

export function markMissionStepCelebrated(scope, kind) {
  const state = loadMissionState(scope);
  const next = withMissionStepCelebrated(state, kind);
  if (next === state) return state;
  persist(scope, next);
  return next;
}

export function getMissionStatus(scope) {
  const state = loadMissionState(scope);
  const doneCount = DAILY_MISSION_KINDS.filter(kind => state.done[kind]).length;
  const uncelebratedStep = firstUncelebratedMissionStep(
    state.done,
    state.celebratedSteps
  );
  return {
    ...state,
    doneCount,
    uncelebratedStep,
    needsStepCelebration: Boolean(uncelebratedStep),
    missionComplete: doneCount === DAILY_MISSION_KINDS.length,
    needsCelebration: doneCount === DAILY_MISSION_KINDS.length && state.celebratedDay !== todayKey()
  };
}

// ── Today's tiles, picked from the student's own data ──────────────────────

function currentQuest(scope) {
  const progress = normalizeElQuestProgress(readJson(`lp-el-quest:${scope}`, { cycles: {} }));
  const all = elSkillsBlockCycles.filter(cycle => cycle.cycleNumber);
  const cycles = filterSample("cycles", all);
  const continuation = resolveAdventureMapContinuation({ cycles,
    resumeCycleId: unfinishedAdventureVisit(progress.learningCheckpoint)?.cycleId,
    starsFor: id => Number(progress.cycles?.[id]?.stars) || 0,
    moreWordMatch: cycles.length === all.length && completedWordMatchCycles(progress) });
  const completed = all.findIndex(cycle => !(progress.cycles?.[cycle.id]?.stars > 0));
  return { ...continuation, completed: completed < 0 ? all.length : completed, review: adventureReviewTarget(progress) };
}

// Use only reviewed vocabulary that can actually be found on the page.
// A bare initial letter is not proof of a particular pronunciation.
function targetExamples(book, review) {
  const word = typeof review.targetWord === "string" ? review.targetWord.toLowerCase() : "";
  const sound = typeof review.targetSound === "string" ? review.targetSound.toLowerCase() : "";
  const contrast = typeof review.selectedAnswer === "string" ? review.selectedAnswer.toLowerCase() : "";
  if (review.mechanicId === "soundChoice" && ["bw", "wb"].includes(sound + contrast)) {
    const choices = book.practiceWords || [];
    return choices.some(value => /^b/u.test(value)) && choices.some(value => /^w[aeiou]/u.test(value)) ? choices : [];
  }
  if (!sound) return (book.practiceWords || []).filter(value => value === word);
  const final = /^(?:final_|ending_|heard_ending)/u.test(review.construct || "");
  const medial = review.construct === "medial_vowel_completion";
  const initial = /^(?:initial_)|^heard_phoneme_grapheme_mapping$/u.test(review.construct || "");
  return (book.practiceCode || []).filter(([, code]) => {
    if (final) return code.at(-1) === sound;
    if (medial) return code.slice(1, -1).includes(sound);
    if (initial || !review.construct) return code[0] === sound;
    return false;
  }).map(([text]) => text);
}

/**
 * `quarantinedBookIds` is the reported-defect blocklist. It has to be applied
 * here as well as on the shelf because the mission tile deep-links to a book.
 */
function nextBook(scope, quarantinedBookIds, quest, savedId, readingAnchorCycle) {
  const records = readJson(`literacyPath.guidedReadingRecords.${encodeURIComponent(scope)}`, {});
  const ordered = filterPublishedGuidedReadingBooks(
    filterSample("books", [...GUIDED_READING_BOOK_INDEX]),
    quarantinedBookIds
  ).filter(book => book.readingBandProfile !== "read-aloud")
    .map(book => ({ ...book, appReadingLevel: getPublicBookMetadata(book).appReadingLevel }))
    .filter(book => APP_READING_LEVELS.includes(book.appReadingLevel))
    .sort((a, b) =>
      APP_READING_LEVELS.indexOf(a.appReadingLevel) - APP_READING_LEVELS.indexOf(b.appReadingLevel)
      || String(a.id).localeCompare(String(b.id))
    );
  if (!ordered.length) return null;
  // A known instructional placement takes priority over local map progress.
  // Stars remain a conservative fallback for an unplaced local player.
  const through = Number.isInteger(readingAnchorCycle) && readingAnchorCycle > 0 && readingAnchorCycle <= 27
    ? readingAnchorCycle : quest.completed;
  const eligible = book => (!book.afterCycle || through >= book.afterCycle) && !book.additionalPrerequisites?.length;
  const available = ordered.filter(eligible);
  const open = pickContinueBook({ books: available, records });
  if (open) return open.book;
  const saved = available.find(book => book.id === savedId);
  if (saved) return { ...saved, focusWord: quest.review ? targetExamples(saved, quest.review)[0] : undefined };
  const unread = available.filter(book => !getCurrentGuidedReadingRecord(book, records).completed);
  const pool = unread.length ? unread : available;
  if (!pool.length) return null;
  if (quest.review?.targetWord || quest.review?.targetSound) {
    const matched = pool.filter(book => targetExamples(book, quest.review).length);
    if (!matched.length) return null; // Let the child choose from the approved shelf.
    const firstBand = matched.filter(book => book.appReadingLevel === matched[0].appReadingLevel);
    const chosen = firstBand[hashString(todayKey() + scope) % firstBand.length];
    return { ...chosen, focusWord: targetExamples(chosen, quest.review)[0] };
  }
  // Use the lowest reviewed App band with unread books. This orders book
  // complexity from reading history; it does not assess the child's level.
  const workingLevel = pool[0]?.appReadingLevel;
  const levelPool = pool.filter(book => book.appReadingLevel === workingLevel);
  const finalPool = levelPool.length ? levelPool : pool;
  return finalPool[hashString(todayKey() + scope) % finalPool.length];
}

function todaysGame(scope, review, savedId) {
  const games = readJson(`literacy-guide-learn-games:${scope}`, { games: {} });
  const eligible = filterSample("games", GAME_LIST).filter(game => !game.hidden && gameMenuGroup(game) === "arcade");
  const saved = eligible.find(game => game.id === savedId);
  if (saved) return saved;
  const preferred = {
    soundChoice: ["rocket-run", "word-climb", "sound-safari"],
    sceneHunt: ["rocket-run", "sound-safari"],
    pictureSearch: ["sound-safari", "word-climb"],
    letterPair: ["soundkeys", "letter-leap"],
    letterGrid: ["letter-leap"],
    missingLetter: ["letter-leap", "word-bridge"],
    sightWordChoice: ["reel-read"]
  }[review?.mechanicId] || [];
  const targeted = eligible.filter(game => preferred.includes(game.id));
  const pool = targeted.length ? targeted : eligible;
  const unstarred = pool.filter(game => (games.games?.[game.id]?.stars || 0) < 3);
  const choices = unstarred.length ? unstarred : pool;
  return choices[hashString(todayKey() + scope + "game") % choices.length];
}

// Only persist recommendations after Home has read the learner's progress.
// Clearing a quarantine or losing sample entitlement revalidates every id.
export function rememberDailySuggestions(scope, mission) {
  const state = loadMissionState(scope);
  const suggestions = { cycleId: mission.quest.cycleId, gameId: mission.game.gameId, bookId: mission.book.bookId };
  if (JSON.stringify(state.suggestions) === JSON.stringify(suggestions)) return;
  try { window.localStorage.setItem(storageKey(scope), JSON.stringify({ ...state, suggestions })); }
  catch { /* A blocked save must not prevent opening an activity. */ }
}

export function buildDailyMission(scope, quarantinedBookIds, readingAnchorCycle) {
  const quest = currentQuest(scope);
  const cycle = quest.cycle || {};
  const saved = loadMissionState(scope).suggestions || {};
  const hasSpellingLesson = longVowelCycle(cycle.cycleNumber) || cycleSpellingExtension(cycle.cycleNumber);
  const book = nextBook(scope, quarantinedBookIds, quest, saved.bookId, readingAnchorCycle);
  const game = todaysGame(scope, quest.review, saved.gameId) || {};

  return {
    quest: {
      cycleId: cycle.id || "", cycleNumber: cycle.cycleNumber, kind: quest.kind,
      title: quest.kind === "more-words" ? "More Word Match" : quest.kind === "finished" ? "Map complete" : "Your next stop",
      detail: hasSpellingLesson ? cycleTopic(cycle) : (cycle.focusLetters || []).map(item => item.grapheme).join(" ") || "Review",
      why: cycle.childFriendlyGoal || "Follow your path on the map."
    },
    book: {
      title: book?.title || STUDENT_HOME_COPY.fallbackBookTitle,
      detail: book ? appReadingLevelLabel(book.appReadingLevel) : "",
      why: book?.focusWord ? `Look for “${book.focusWord}” in this ${appReadingLevelLabel(book.appReadingLevel)} book.`
        : book ? `An ${appReadingLevelLabel(book.appReadingLevel)} book for today's reading.` : "Choose any book you like.",
      bookId: book?.id || ""
    },
    game: {
      title: game.title || STUDENT_HOME_COPY.fallbackGameTitle,
      detail: game.skill || "",
      why: game.skill || "Choose a game to play.",
      gameId: game.id || ""
    }
  };
}
