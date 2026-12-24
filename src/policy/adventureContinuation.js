// Older saves earned a quest after any four games. Once a new visit has
// been recorded, only a saved unlock or coverage of each core skill opens it.
export function adventureStationContinuation(stations, savedCycle = {}, sessionStations = {}, review = null) {
  const saved = savedCycle.stations || {};
  const stationDone = id => Boolean(sessionStations[id] || saved[id] || (id === "check" && savedCycle.stars));
  const practice = stations.filter(station => station.id !== "check");
  const legacyQuestOpen = Boolean(savedCycle.legacyQuestOpen || (!savedCycle.stationVisits
    && practice.filter(station => saved[station.id]).length >= 4));
  const main = practice.filter(station => !station.optional);
  // A letter grid is also evidence of visual letter recognition. The last
  // three fluency stops combine sound and grid practice in Pattern.
  const groups = main.some(station => station.id === "pattern")
    ? [["pattern"], ["chain"], ["spell"], ["hunt"]]
    : [["letters", "trace"], ["sounds"], ["hunt"], ["quick"]];
  const core = groups.map(ids => main.filter(station => ids.includes(station.id))).filter(group => group.length);
  const required = core.length === 4 ? core : main.slice(0, 4).map(station => [station]);
  const remaining = required.filter(group => !group.some(station => stationDone(station.id)));
  const practiceDone = required.length - remaining.length;
  const checkLocked = Boolean(remaining.length && !savedCycle.stars && !legacyQuestOpen);
  const outstanding = main.filter(station => remaining.some(group => group[0] === station));
  const targeted = outstanding.find(station => station.mechanicIds?.includes(review?.mechanicId));
  const nextStation = !checkLocked ? stations.find(station => station.id === "check") : targeted || outstanding[0];
  return { stationDone, practiceDone, checkLocked, nextStation, legacyQuestOpen, remaining: remaining.length };
}

// A station suggestion is separate from a score. Only dated, source-matched
// snapshots can justify advice to a teacher. Older local saves may guide a
// child's next practice, but cannot supply a second recorded observation.
export function recordedAdventureCheck(cycle) {
  const check = cycle?.lastCheck;
  return check?.version === 1 && check.source === "adventure_map"
    && typeof check.completedAt === "string" && Number.isFinite(Date.parse(check.completedAt))
    && check.completedAt === cycle.lastPlayedAt && Array.isArray(check.questionRecords);
}

function targetKey(row) {
  const target = row?.targetSound || row?.targetWord;
  if (typeof target !== "string" || !target.trim()) return "";
  return JSON.stringify([row.mechanicId, row.construct, row.targetSound ? "sound" : "word", target.toLowerCase()]);
}

export function adventureReviewPriorities(progress, { recordedOnly = false } = {}) {
  const checks = Object.values(progress?.cycles || {}).filter(cycle => {
    const check = cycle?.lastCheck;
    if (!Array.isArray(check?.questionRecords) || !check.questionRecords.length) return false;
    return recordedAdventureCheck(cycle) || (!recordedOnly && check.version == null && !check.source && !check.completedAt);
  }).sort((a, b) => (Date.parse(b.lastPlayedAt) || 0) - (Date.parse(a.lastPlayedAt) || 0)).slice(0, 3);

  const priorities = new Map();
  const resolved = new Set();
  for (const [age, cycle] of checks.entries()) {
    const observed = recordedAdventureCheck(cycle);
    const byTarget = new Map();
    for (const row of cycle.lastCheck.questionRecords) {
      const key = targetKey(row);
      if (!key || resolved.has(key) || row.audioDelivery === "failed" || row.responseStatus === "media_failed") continue;
      if (!["incorrect", "supported", "correct"].includes(row.responseStatus)) continue;
      if (row.responseStatus !== "supported" && row.evidence?.independent === false) continue;
      const group = byTarget.get(key) || [];
      group.push(row);
      byTarget.set(key, group);
    }
    for (const [key, rows] of byTarget) {
      const missed = rows.find(row => row.responseStatus === "incorrect");
      const row = missed || rows.find(row => row.responseStatus === "supported");
      if (!row) {
        // A newer independent success retires this hint, never a different
        // skill such as matching a picture with the same spelling.
        resolved.add(key);
        continue;
      }
      const item = priorities.get(key) || { row, age, missDates: new Set(), words: new Set() };
      if (missed && observed) item.missDates.add(cycle.lastCheck.completedAt);
      for (const answer of rows) if (answer.targetWord) item.words.add(answer.targetWord);
      priorities.set(key, item);
    }
  }
  // A repeat across checks outweighs an isolated slip. After a clean check,
  // give an older unresolved target one spaced return within this window.
  return [...priorities.values()].sort((a, b) =>
    Number(b.missDates.size >= 2) - Number(a.missDates.size >= 2)
    || Number(a.row.responseStatus !== "incorrect") - Number(b.row.responseStatus !== "incorrect")
    || a.age - b.age || Number(!a.row.targetSound) - Number(!b.row.targetSound));
}

export function adventureReviewTarget(progress) {
  return adventureReviewPriorities(progress)[0]?.row || null;
}

const visitKey = (cycleId, stationId) => `${cycleId}:${stationId}`;

export function unfinishedAdventureVisit(checkpoint, cycleId, stationId) {
  if (!checkpoint) return null;
  const matching = visit => visit && !visit.closed && visit.schemaVersion === 1
    && (!cycleId || visit.cycleId === cycleId) && (!stationId || visit.stationId === stationId);
  return matching(checkpoint) ? checkpoint : Object.values(checkpoint.pausedVisits || {}).find(matching) || null;
}

// Choosing an extra or entering a teacher-assigned stop must not erase a
// partially answered visit. Keep one immutable cursor per interrupted game,
// without ever nesting previous saves in the next one.
export function adventureVisitCheckpoint(previous, visit) {
  const pausedVisits = { ...previous?.pausedVisits };
  if (previous?.stationId && !previous.closed) {
    const previousVisit = { ...previous };
    delete previousVisit.pausedVisits;
    pausedVisits[visitKey(previous.cycleId, previous.stationId)] = previousVisit;
  }
  delete pausedVisits[visitKey(visit.cycleId, visit.stationId)];
  return { ...visit, schemaVersion: 1, policyVersion: "learning-response-v1",
    revision: (previous?.revision || 0) + 1, updatedAt: new Date().toISOString(),
    ...(Object.keys(pausedVisits).length ? { pausedVisits } : {}) };
}
