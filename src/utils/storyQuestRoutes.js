export function isStoryQuestEnding(page) {
  return Boolean(page?.choices?.some(choice => choice.nextPageId === "end"));
}

export function isStoryQuestProgressRow(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value)
    && (value.v === undefined || value.v === 1));
}

export function isStoryQuestProgressLedger(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value)
    && Object.values(value).every(isStoryQuestProgressRow));
}

export function storyQuestEndingIds(progress = {}) {
  return [...new Set([
    ...(Array.isArray(progress?.endingPageIds) ? progress.endingPageIds : []),
    progress?.completed ? progress.endingPageId : null
  ].filter(id => typeof id === "string" && id.length > 0))];
}

// Tags may describe a concept, prop or sound. Only count target words a
// child actually encountered in the story, never a choice or an unseen route.
export function storyQuestPrintedTargets(quest, visitedPageIds, previousWords = []) {
  const targets = new Set((quest?.targetWords || []).map(word => word.toLowerCase()));
  const found = new Set(previousWords.map(word => String(word).trim().toLowerCase()).filter(word => targets.has(word)));
  for (const page of quest?.pages || []) {
    if (!visitedPageIds.has(page.id)) continue;
    const words = (page.text || []).join(" ").toLowerCase().match(/[a-z]+(?:['’][a-z]+)*/g) || [];
    for (const word of words) {
      if (targets.has(word)) found.add(word);
    }
  }
  return [...found];
}

// Compare alternatives at every fork. A one-scene shortcut to an ending
// shouldn't win over a substantial unexplored branch just because it's closer.
export function storyQuestReplayOption(route, endingPageIds, exploredPageIds, pages) {
  const found = new Set(endingPageIds);
  const explored = new Set([...exploredPageIds, ...route]);
  const memo = new Map();
  function measure(id) {
    if (memo.has(id)) return memo.get(id);
    const page = pages.get(id);
    if (!page) return null;
    memo.set(id, null); // Broken links and cycles never qualify for replay.
    const ending = isStoryQuestEnding(page);
    const children = ending ? [] : page.choices.map(choice => measure(choice.nextPageId)).filter(Boolean);
    if (!ending && !children.length) return null;
    const fresh = !ending && !explored.has(id);
    const result = {
      endings: new Set(ending ? (found.has(id) ? [] : [id]) : children.flatMap(child => [...child.endings])),
      minimum: Number(fresh) + (ending ? 0 : Math.min(...children.map(child => child.minimum))),
      hasScene: fresh || children.some(child => child.hasScene)
    };
    memo.set(id, result);
    return result;
  }
  const options = [];
  for (let index = 0; index < route.length - 1; index += 1) {
    for (const choice of pages.get(route[index])?.choices || []) {
      if (choice.nextPageId === route[index + 1]) continue;
      const branch = measure(choice.nextPageId);
      if (!branch || (!branch.endings.size && !branch.hasScene)) continue;
      options.push({ index, label: choice.label, endings: branch.endings.size, minimum: branch.minimum });
    }
  }
  const best = options.sort((a, b) =>
    Number(b.endings > 0) - Number(a.endings > 0)
    || b.minimum - a.minimum || b.endings - a.endings || b.index - a.index)[0];
  return best ? { index: best.index, label: best.label } : null;
}

// The author's question describes the first recommendation. After other
// paths have been discovered, ask the newly recommended fork's own question.
export function storyQuestReplayQuestion(route, pages, option) {
  if (!option) return "";
  const ending = pages.get(route.at(-1));
  const initial = storyQuestReplayOption(route, [ending.id], route, pages);
  const original = initial?.index === option.index && initial.label === option.label;
  return (original && ending.replayPrompt) || pages.get(route[option.index])?.choicePrompt || "Try a different path.";
}

export function storyQuestReplayFork(route, endingPageIds, exploredPageIds, pages) {
  return storyQuestReplayOption(route, endingPageIds, exploredPageIds, pages)?.index ?? -1;
}

// A path belongs to exactly one episode. Only an explicit hand-off from a
// finished Garden route carries a memory into the second episode.
export function storyQuestNextEpisodeStart(quest, ending) {
  const episode = quest.episode;
  if (!episode || ending?.episode === 2) return quest.startPageId;
  return isStoryQuestEnding(ending) && ending.keptFeet && episode.alternateStartPageId
    ? episode.alternateStartPageId : episode.startPageId;
}

export function isStoryQuestPath(quest, path, pages) {
  if (!Array.isArray(path) || !path.length || path.length > pages.size || new Set(path).size !== path.length) return false;
  const sequel = Boolean(quest.episode && [quest.episode.startPageId, quest.episode.alternateStartPageId].includes(path[0]));
  if (!sequel && path[0] !== (quest.startPageId || quest.pages?.[0]?.id)) return false;
  return path.every((id, index) => {
    const page = pages.get(id);
    if (!page || (page.episode === 2) !== sequel) return false;
    return index === path.length - 1 || (!isStoryQuestEnding(page)
      && page.choices?.some(choice => choice.nextPageId === path[index + 1]));
  });
}

// The server unions progress arrays. Each completed run stays atomic, and
// reading the same path twice doesn't increase the size of the ledger.
export function encodeStoryQuestPath(quest, path) {
  return JSON.stringify([quest.contentRevision || "", ...path]);
}

export function storyQuestPathLibrary(quest, progress = {}, pages = new Map((quest?.pages || []).map(page => [page.id, page]))) {
  if (!quest) return { paths: [], explored: new Set() };
  const checkpoint = readStoryQuestCheckpoint(progress);
  const revision = quest.contentRevision || "";
  const paths = [];
  const entries = new Set(Array.isArray(progress.completedPaths) ? progress.completedPaths : []);
  const finished = checkpoint !== progress && checkpoint.routeFinished && checkpoint.contentRevision === revision && Array.isArray(checkpoint.visitedPageIds)
    ? encodeStoryQuestPath(quest, checkpoint.visitedPageIds) : null;
  const recent = progress.lastCompletedPath;
  for (const key of new Set([finished, recent, ...entries])) {
    if (typeof key !== "string" || (key !== finished && !entries.has(key))) continue;
    try {
      const record = JSON.parse(key);
      if (!Array.isArray(record) || record[0] !== revision || JSON.stringify(record) !== key) continue;
      const path = record.slice(1);
      if (isStoryQuestPath(quest, path, pages) && isStoryQuestEnding(pages.get(path.at(-1)))) paths.push(path);
    } catch { /* Ignore a damaged path without hiding other discoveries. */ }
  }
  const prefix = revision + ":";
  const explored = new Set(paths.flat());
  if (Array.isArray(progress.exploredSceneKeys)) {
    for (const key of progress.exploredSceneKeys) {
      if (typeof key === "string" && key.startsWith(prefix) && pages.has(key.slice(prefix.length))) explored.add(key.slice(prefix.length));
    }
  } else if (revision === checkpoint.contentRevision && Array.isArray(progress.exploredPageIds)) {
    for (const id of progress.exploredPageIds) if (pages.has(id)) explored.add(id);
  }
  return { paths, explored };
}

// Retell only moments the reader actually saw. A fork's chosen action is
// followed by its consequence, which may come before the final decision.
export function storyQuestRetell(path, pages) {
  const scenes = path.map(id => pages.get(id));
  const ending = scenes.at(-1);
  const decisions = scenes.slice(0, -1).flatMap((scene, index) => scene.choices.length > 1
    ? [{ index, label: scene.choices.find(choice => choice.nextPageId === path[index + 1]).label }] : []);
  const prior = scenes.slice(0, -1);
  const last = decisions.at(-1);
  const actionAt = prior.findLastIndex(page => page.retellRole === "action");
  const result = actionAt > 0 ? actionAt : Math.min((last?.index ?? 0) + 1, prior.length - 1);
  const problem = prior.slice(0, result).find(page => page.retellRole === "setback")
    || prior.slice(0, result).find(page => page.choices.length > 1) || scenes[0];
  return { moments: [...new Set([problem, prior[result], ending].filter(Boolean))], decisions, ending };
}

// Keep the ordered route, revision, optional reread cue and finished state
// together in one replaceable checkpoint string, separate from discoveries.
export function encodeStoryQuestCheckpoint({ contentRevision, visitedPageIds, routeFinished, guidedPath }) {
  return JSON.stringify({ contentRevision, visitedPageIds, routeFinished, ...(guidedPath ? { guidedPath } : {}) });
}

export function readStoryQuestCheckpoint(progress = {}) {
  if (typeof progress?.routeCheckpoint === "string") {
    try {
      const route = JSON.parse(progress.routeCheckpoint);
      if (Array.isArray(route?.visitedPageIds) && route.visitedPageIds.length
        && route.visitedPageIds.every(id => typeof id === "string" && id.length > 0)
        && typeof route.routeFinished === "boolean" && typeof route.contentRevision === "string") {
        return { ...route, lastPageId: route.visitedPageIds.at(-1) };
      }
    } catch { /* A cloud-merged visitedPageIds array cannot replace a broken checkpoint. */ }
    return {};
  }
  return progress || {};
}
