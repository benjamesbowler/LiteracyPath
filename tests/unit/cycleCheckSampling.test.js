import test from "node:test";
import assert from "node:assert/strict";
import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { cycleQuestionRecord } from "../../src/policy/cyclePracticePolicy.js";
import { buildCyclePracticePlan, cyclePracticeReadiness } from "../../src/components/cycle-practice/cyclePracticeContent.js";
import { freezeCycleCheckSample, checkPracticeComparison, checkComparisonCounts } from "../../src/components/cycle-practice/cycleCheckSampling.js";

const cycles = elSkillsBlockCycles.filter(cycle => cycle.type === "cycle");
const contract = round => [round.construct, round.mechanicId, round.variant, round.targetGrapheme, round.soundPosition,
  round.variant === "wordListen" ? round.targetWord : null];

test("all 27 checks can use fresh taught examples without losing a construct, spelling or assigned word", t => {
  const seeds = process.env.LP_CHECK_SAMPLE_AUDIT === "1" ? 12 : 1;
  const stats = { placements: 0, originalRepeats: 0, newRepeats: 0, assignedWords: 0, spellingBefore: 0, spellingAfter: 0 };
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
      const sample = freezeCycleCheckSample(records, seed);
      const seen = new Set(sample.keys);
      const before = buildCyclePracticePlan(cycle, seed, 0, true).rounds;
      const after = buildCyclePracticePlan(cycle, seed, 0, true, { checkSample: sample }).rounds;
      assert.deepEqual(after.map(contract), before.map(contract), cycle.id);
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
        stats.originalRepeats += Number(seen.has(original.semanticKey));
        stats.newRepeats += Number(seen.has(next.semanticKey));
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
  assert.ok(stats.newRepeats < stats.originalRepeats);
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
