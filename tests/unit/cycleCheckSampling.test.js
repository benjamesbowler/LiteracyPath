import test from "node:test";
import { existsSync } from "node:fs";
import { resolveCyclePracticeAudio } from "../../src/components/cycle-practice/cyclePracticeAudio.js";
import assert from "node:assert/strict";
import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { cycleQuestionRecord } from "../../src/policy/cyclePracticePolicy.js";
import { buildCyclePracticePlan, buildCyclePracticePools, cyclePracticeReadiness, cyclePictureCoverage, cycleWordAudio } from "../../src/components/cycle-practice/cyclePracticeContent.js";
import { freezeCycleCheckSample, checkPracticeComparison, checkComparisonCounts } from "../../src/components/cycle-practice/cycleCheckSampling.js";

const cycles = elSkillsBlockCycles.filter(cycle => cycle.type === "cycle");
const contract = round => [round.construct, round.mechanicId, round.variant, round.targetGrapheme, round.soundPosition,
  round.variant === "wordListen" ? round.targetWord : null];

test("all 27 checks can use fresh taught examples without losing a construct, spelling or assigned word", t => {
  const seeds = process.env.LP_CHECK_SAMPLE_AUDIT === "1" ? 12 : 1;
  const stats = { placements: 0, originalRepeats: 0, version2Repeats: 0, version3Repeats: 0, version3CaseCues: 0, assignedWords: 0, spellingBefore: 0, spellingAfter: 0, freshCaseAnchors: 0, repeatedCase: 0, repeatedBuild: 0, repeatedEnding: 0 };
  assert.equal(cycles.length, 27);
  for (const cycle of cycles) {
    const practice = buildCyclePracticePlan(cycle, "lesson0").rounds.slice(0, 36);
    const records = practice.map(round => cycleQuestionRecord(round, { correct: true, selected: round.answer }, { mode: "practice", audioDelivery: "delivered" }));
    assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true, cycle.id);
    assert.equal(cyclePracticeReadiness(cycle, records, 1799).ready, false);
    assert.equal(cyclePracticeReadiness(cycle, records.slice(1), 1800).ready, false);
    assert.equal(cyclePracticeReadiness(cycle, Array(36).fill(records[0]), 1800).ready, false);
    for (let index = 0; index < seeds; index++) {
      const seed = "lesson" + index;
      const current = freezeCycleCheckSample(records, seed);
      assert.equal(current.version, 3);
      const sample = { ...current, version: 2 };
      const seen = new Set(sample.keys);
      const fresh = buildCyclePracticePlan(cycle, seed, 0, true, { checkSample: current }).rounds;
      const before = buildCyclePracticePlan(cycle, seed, 0, true).rounds;
      const after = buildCyclePracticePlan(cycle, seed, 0, true, { checkSample: sample }).rounds;
      const prior = buildCyclePracticePlan(cycle, seed, 0, true, { checkSample: { ...sample, version: 1 } }).rounds;
      assert.deepEqual(after.map(contract), before.map(contract), cycle.id);
      assert.deepEqual(fresh.map(contract), after.map(contract), cycle.id);
      assert.equal(new Set(fresh.map(q => q.semanticKey)).size, fresh.length);
      for (const [slot, q] of fresh.entries()) {
        const old = after[slot];
        stats.version3Repeats += Number(seen.has(q.semanticKey));
        if (q.variant === "letterCase" && seen.has(q.semanticKey)) {
          assert.equal(q.semanticKey, old.semanticKey);
          assert.equal(checkPracticeComparison(q, current), "repeated");
          assert.ok(!current.words.includes(q.targetWord), q.id);
          stats.version3CaseCues++;
        } else if (q.targetWord !== old.targetWord) {
          assert.ok(seen.has(old.semanticKey) && !seen.has(q.semanticKey));
          assert.ok(!current.words.includes(q.targetWord));
          assert.equal(q.id, cycle.id + ":" + q.semanticKey);
          if (q.mechanicId === "wordBuild") {
            assert.equal(old.targetWord, "mat");
            assert.deepEqual(q.answer, ["s", "a", "t"]);
            assert.deepEqual(q.choices, old.choices);
            for (const letter of q.answer) assert.ok(q.choices.some(choice => choice.value === letter));
          } else {
            assert.equal(old.targetWord, "fizz");
            assert.equal(q.answer, "buzz");
            assert.equal(q.choices.filter(choice => choice.value === q.answer).length, 1);
            assert.equal(checkPracticeComparison(q, current), "another_word");
            const voice = resolveCyclePracticeAudio(q);
            assert.deepEqual(voice.sequence, [voice.instructionAudio, q.soundAudio, ...q.choices.map(choice => choice.audio)]);
          }
        }
        if (q.targetWord !== old.targetWord) {
          assert.equal(q.audio, cycleWordAudio(q.targetWord));
          for (const path of [q.image, q.audio]) assert.ok(path && existsSync("public" + path), path);
        }
        if (seen.has(q.semanticKey)) assert.ok(["wordListen", "letterCase"].includes(q.variant), q.id);
      }
      assert.deepEqual(after.map(q => q.semanticKey), prior.map(q => q.semanticKey));
      const pool = Object.values(buildCyclePracticePools(cycle, `${seed}:${cycle.id}:pass:0`, true)).flat().filter(q => q.checkEligible);
      const reserved = new Set(after.map(q => q.semanticKey));
      assert.ok(after.length >= 10 && after.length <= 24);
      assert.equal(new Set(after.map(item => item.semanticKey)).size, after.length, cycle.id);
      stats.placements += after.length;
      for (const [slot, original] of before.entries()) {
        const next = after[slot];
        if (original.variant === "wordListen") {
          assert.equal(original.semanticKey, next.semanticKey);
          stats.assignedWords++;
        }
        if (original.semanticKey !== next.semanticKey) {
          assert.ok(next.checkEligible);
          assert.ok(!seen.has(next.semanticKey));
        }
        if (next.variant === "letterCase" && seen.has(next.semanticKey)) {
          stats.repeatedCase++;
          assert.equal(next.id, prior[slot].id);
          assert.equal(next.model, prior[slot].model);
          assert.equal(next.answer, prior[slot].answer);
          assert.equal(new Set(next.choices.map(choice => choice.value)).size, prior[slot].choices.length);
          assert.equal(next.choices.filter(choice => choice.value === next.answer).length, 1);
          assert.equal(checkPracticeComparison(next, sample), "repeated");
          assert.equal(next.audio, cycleWordAudio(next.targetWord));
          assert.ok(cyclePictureCoverage()[next.targetGrapheme].includes(next.targetWord));
          if (next.targetWord !== prior[slot].targetWord) {
            assert.ok(!sample.words.includes(next.targetWord));
            assert.notEqual(next.image, prior[slot].image);
            stats.freshCaseAnchors++;
          }
        } else {
          assert.deepEqual(next, prior[slot]);
        }
        if (seen.has(next.semanticKey) && next.variant !== "wordListen") {
          if (next.mechanicId === "wordBuild") stats.repeatedBuild++;
          if (next.soundPosition === "ending") stats.repeatedEnding++;
          const unused = pool.filter(q => !seen.has(q.semanticKey) && !reserved.has(q.semanticKey)
            && contract(q).every((field, i) => field === contract(next)[i]));
          assert.deepEqual(unused.map(row => row.semanticKey), [], `${cycle.id} ${next.semanticKey}`);
        }
        stats.originalRepeats += Number(seen.has(original.semanticKey));
        stats.version2Repeats += Number(seen.has(next.semanticKey));
        if (["longVowelSpelling", "supplementalSpelling"].includes(original.variant)) {
          stats.spellingBefore += Number(seen.has(original.semanticKey));
          stats.spellingAfter += Number(seen.has(next.semanticKey));
        }
      }
      if (cycle.cycleNumber === 19 && index === 0) {
        const restored = JSON.parse(JSON.stringify(sample));
        assert.deepEqual(buildCyclePracticePlan(cycle, restored.seed, 0, true, { checkSample: restored }).rounds, after);
        assert.deepEqual(buildCyclePracticePlan(cycle, seed, 0, true).rounds, before);
      }
    }
  }
  t.diagnostic(JSON.stringify(stats));
  assert.ok(stats.freshCaseAnchors > 0);
  assert.equal(stats.version2Repeats, stats.assignedWords + stats.repeatedCase + stats.repeatedBuild + stats.repeatedEnding);
  assert.ok(stats.version2Repeats < stats.originalRepeats);
  assert.equal(stats.version3Repeats, stats.assignedWords + stats.repeatedCase);
  assert.equal(stats.version3CaseCues, stats.repeatedCase);
  assert.ok(stats.version3Repeats < stats.version2Repeats);
  assert.ok(stats.spellingAfter < stats.spellingBefore);
});

test("practice exposure, a different word on the same mapping, and independently scored work remain distinct", () => {
  const rows = [
    { construct: "spelling", targetSound: "ue", targetWord: "glue", semanticKey: "spelling:glue", activityCompleted: true },
    { construct: "spelling", targetSound: "ue", targetWord: "blue", semanticKey: "spelling:blue", activityCompleted: false },
    { construct: "spelling", targetSound: "ui", targetWord: "juice", semanticKey: "spelling:juice", presentationRole: "transfer", responseStatus: "supported" },
  ];
  const sample = freezeCycleCheckSample(rows, "pinned");
  rows[0].targetWord = "renamed";
  assert.deepEqual(sample.words, ["glue", "juice"]);
  assert.equal(checkPracticeComparison({ targetWord: "glue" }, sample), "repeated");
  assert.equal(checkPracticeComparison({ construct: "spelling", targetGrapheme: "ue", targetWord: "blue" }, sample), "another_word");
  assert.equal(checkPracticeComparison({ construct: "rhyme", targetGrapheme: "ue", targetWord: "blue" }, sample), "");
  assert.equal(checkPracticeComparison({ targetWord: "blue" }, null), "");
  const counts = checkComparisonCounts(["correct", "incorrect", "supported", "media_failed"].flatMap(responseStatus =>
    ["repeated", "another_word"].map(practiceComparison => ({ responseStatus, evidence: { practiceComparison } }))));
  assert.deepEqual(counts, { repeated: { correct: 1, scored: 2 }, another_word: { correct: 1, scored: 2 } });
});
