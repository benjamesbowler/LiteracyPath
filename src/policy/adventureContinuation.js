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

export function adventureReviewTarget(progress, cycleId) {
  const latest = Object.entries(progress?.cycles || {}).filter(([id, cycle]) => id !== cycleId && cycle.lastCheck?.questionRecords?.length)
    .sort(([, left], [, right]) => String(right.lastPlayedAt).localeCompare(String(left.lastPlayedAt)))[0]?.[1];
  const rows = latest?.lastCheck?.questionRecords || [];
  return rows.find(row => row.responseStatus === "incorrect" && row.targetSound)
    || rows.find(row => row.responseStatus === "incorrect")
    || rows.find(row => row.responseStatus === "supported") || null;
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
