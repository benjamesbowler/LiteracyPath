import { resolveAdventureMapContinuation } from "../../src/policy/childTrailPolicy.js";
import assert from "node:assert/strict";
import test from "node:test";
import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { adventureReviewTarget, adventureStationContinuation, adventureVisitCheckpoint, unfinishedAdventureVisit } from "../../src/policy/adventureContinuation.js";
import { buildStationRounds, buildStationVisit, stationsForCycle } from "../../src/components/elQuest/elQuestEngine.js";
import { createAdventureRun, cycleQuestResult } from "../../src/components/elQuest/adventureRunState.js";
import { emptyElQuestProgress, mergeElQuestProgress } from "../../src/utils/adventureMapProgress.js";

const cycles = elSkillsBlockCycles.filter(cycle => cycle.type === "cycle");
const options = { seed: "short-replay" };

test("27 maps stop practice after eight boards, preserve the full check and never substitute optional games for a skill", () => {
  assert.equal(cycles.length, 27);
  for (const cycle of cycles) {
    const stations = stationsForCycle(cycle);
    const learned = {};
    const required = cycle.cycleNumber < 25 ? ["letters", "sounds", "hunt", "quick"] : ["pattern", "chain", "hunt", "spell"];
    for (const { id, optional } of stations) {
      const inventory = buildStationRounds(cycle, id, options);
      const visit = buildStationVisit(cycle, id, options);
      assert.ok(visit.length > 0);
      if (id === "check") assert.deepEqual(visit, inventory);
      else {
        assert.equal(visit.length, Math.min(8, inventory.length));
        assert.ok(visit.every(item => inventory.some(row => item.roundKey === row.roundKey)));
      }
      if (optional) learned[id] = true;
    }
    const saved = { stations: learned, stationVisits: {} };
    for (let count = 0; count < 4; count++) {
      const step = adventureStationContinuation(stations, saved);
      assert.equal(step.practiceDone, count);
      assert.equal(step.checkLocked, true);
      assert.ok(required.includes(step.nextStation.id));
      learned[step.nextStation.id] = true;
    }
    assert.ok(required.every(id => learned[id]));
    assert.equal(adventureStationContinuation(stations, saved).nextStation.id, "check");
  }
});

test("legacy unlocks survive, new optional-only shortcuts stay locked, and grid practice can satisfy recognition", () => {
  const stations = stationsForCycle(cycles[1]);
  const saved = { stations: { letters: true, trace: true, play: true, compound: true } };
  assert.equal(adventureStationContinuation(stations, saved).legacyQuestOpen, true);
  assert.equal(adventureStationContinuation(stations, { ...saved, stationVisits: {} }).checkLocked, true);
  assert.equal(adventureStationContinuation(stations, { ...saved, legacyQuestOpen: true, stationVisits: {} }).checkLocked, false);
  assert.equal(adventureStationContinuation(stations, { stars: 1, stationVisits: {} }).checkLocked, false);
  assert.equal(adventureStationContinuation(stations, { stations: { trace: true, sounds: true, hunt: true, quick: true }, stationVisits: {} }).checkLocked, false);
  const target = { responseStatus: "incorrect", mechanicId: "sceneHunt", targetSound: "m", targetWord: "map" };
  const review = adventureReviewTarget({ cycles: {
    "cycle-1": { lastPlayedAt: "2026-12-12", lastCheck: { questionRecords: [{...target, responseStatus: "supported"},target] } }
  } }, cycles[1].id);
  assert.deepEqual(review, target);
  assert.equal(adventureStationContinuation(stations, {}, {}, review).nextStation.id, "hunt");
  for (const [independent, stars] of [[0,1],[69,1],[70,2],[100,3]]) {
    const firstAttempts = Array.from({length:100},(_,i) => i < independent);
    assert.deepEqual(cycleQuestResult({ total:100, completed:100, firstAttempts }), { stars, independentPercent: independent });
  }
});

test("a supported miss is revisited using another taught example and the saved first response survives an extra", () => {
  const cycle = cycles[9];
  const options = { seed: "revisit-a-sound" };
  const rounds = buildStationRounds(cycle, "hunt", options);
  const original = rounds.find(item => item.targetGrapheme && rounds.some(other =>
    other.targetGrapheme === item.targetGrapheme && other.answer !== item.answer && other.construct === item.construct));
  assert.ok(original);
  const review = { responseStatus: "supported", mechanicId: original.mechanicId, targetSound: original.targetGrapheme, targetWord: original.answer, construct: original.construct };
  const progress = { ...emptyElQuestProgress(), cycles: { "cycle-9": { lastPlayedAt: "2026-12-12", lastCheck: { questionRecords: [review] } } } };
  const visit = buildStationVisit(cycle, "hunt", { ...options, progress });
  assert.equal(visit[0].targetGrapheme, review.targetSound);
  assert.notEqual(visit[0].answer, review.targetWord);
  assert.equal(visit[0].construct, review.construct);
  const base = { cycleId: cycle.id, stationId: "hunt", runSeed: options.seed, rounds: visit, roundIndex: 2,
    episode: { id: "saved", firstResponse: { selected: "previous", observedCorrect: false } }, runState: createAdventureRun(visit.length) };
  const checkpoint = adventureVisitCheckpoint(null, base);
  const side = adventureVisitCheckpoint(checkpoint, { cycleId: cycle.id, stationId: "play", roundIndex: 1 });
  const returned = adventureVisitCheckpoint(side, { cycleId: cycle.id, stationId: "play", closed: true });
  const combined = mergeElQuestProgress({ ...progress, learningCheckpoint: checkpoint }, { ...progress, learningCheckpoint: returned });
  const restored = unfinishedAdventureVisit(combined.learningCheckpoint, cycle.id, "hunt");
  assert.deepEqual(restored, checkpoint);
  assert.equal(unfinishedAdventureVisit(returned, cycle.id, "play"), null);
  assert.equal(unfinishedAdventureVisit(returned, "cycle-3"), null);
  assert.equal(adventureVisitCheckpoint(returned, base).pausedVisits, undefined);
});

test("a short station can review a previous sound without exhausting its inventory", () => {
  let tested = 0;
  for (const cycle of cycles) {
    for (const station of stationsForCycle(cycle)) {
      if (station.id === "check") continue;
      const inventory = buildStationRounds(cycle, station.id, options);
      if (inventory.length >= 8 || !inventory.length) continue;
      const row = inventory.find(item => item.targetGrapheme || item.targetWord);
      if (!row) continue;
      const question = { responseStatus:"incorrect", mechanicId:row.mechanicId, targetSound:row.targetGrapheme, targetWord:row.targetWord };
      const progress = { cycles:{ other:{ lastCheck:{questionRecords:[question]} } } };
      const visit = buildStationVisit(cycle, station.id, { ...options, progress });
      assert.equal(visit.length, inventory.length);
      assert.deepEqual(visit.map(item=>item.roundKey).sort(),inventory.map(item=>item.roundKey).sort());
      tested++;
    }
  }
  assert.ok(tested > 0);
});

test("a saved b/w confusion changes the letter pair and the pictured example only in practice", () => {
  const cycle = cycles[11];
  for (const [targetSound, selectedAnswer] of [["b","w"],["w","b"]]) {
    const question = { mechanicId:"soundChoice", construct:"heard_phoneme_grapheme_mapping", targetSound, selectedAnswer, responseStatus:"incorrect" };
    const progress = { cycles: { earlier: {lastCheck:{questionRecords:[question]}} } };
    const [first] = buildStationVisit(cycle, "sounds", { seed:"deep", progress });
    assert.equal(first.answer, targetSound);
    assert.ok(first.choices.includes(selectedAnswer));
    assert.equal(new Set(first.choices).size, first.choices.length);
    const [picture] = buildStationVisit(cycle, "hunt", { seed:"deep", progress });
    assert.equal(picture.construct,"initial_phoneme_discrimination");
    assert.equal(picture.targetGrapheme,targetSound);
    assert.deepEqual(buildStationVisit(cycle, "check", { seed:"deep", progress }), buildStationRounds(cycle,"check",{ seed:"deep" }));
  }
});

test("a paused replay outranks a new suggestion without overriding an assignment or opening a later cycle", () => {
  const policy = {cycles, starsFor:id => id === "cycle-1" ? 2 : 0, resumeCycleId:"cycle-1"};
  assert.equal(resolveAdventureMapContinuation(policy).cycle.id, "cycle-1");
  assert.equal(resolveAdventureMapContinuation({...policy,cycleLock:{locked:true,cycle:cycles[4]}}).cycle.id, "cycle-5");
  assert.equal(resolveAdventureMapContinuation({...policy,resumeCycleId:"cycle-4"}).cycle.id, "cycle-2");
  assert.equal(resolveAdventureMapContinuation({...policy,cycles:cycles.slice(1,3)}).cycle.id, "cycle-2");
});

test("a miss is actionable in the same cycle and a fresh initial-sound picture follows a letter choice", () => {
  const cycle = cycles.find(c => c.cycleNumber === 15);
  const miss = { mechanicId:"soundChoice", construct:"heard_phoneme_grapheme_mapping", targetSound:"sh",
    responseStatus:"incorrect", selectedAnswer:"ch", targetWord:"ship" };
  const progress = { cycles: { [cycle.id]: { lastCheck:{ questionRecords:[miss] } } } };
  const [sound] = buildStationVisit(cycle, "sounds", { progress, ...options });
  const [picture] = buildStationVisit(cycle, "hunt", { progress, ...options });
  assert.equal(sound.targetGrapheme, "sh");
  assert.equal(picture.targetGrapheme, "sh");
  assert.equal(picture.construct, "initial_phoneme_discrimination");
  assert.notEqual(picture.answer, "ship");
  assert.deepEqual(buildStationVisit(cycle, "check", { progress, ...options }), buildStationRounds(cycle,"check",options));
  const before = cycles.find(c => c.cycleNumber === 10);
  assert.ok(!buildStationVisit(before, "hunt", { progress, ...options }).some(item => item.targetGrapheme === "sh"));
});
