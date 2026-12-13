import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { skillBlueprints } from "../../src/content/blueprints/skillBlueprints.js";
import { TRANSFER_MISSIONS } from "../../src/content/transfer/transferMissionRegistry.js";
import { TRANSFER_MISSION_REVIEW } from "../../src/content/transfer/transferMissionReviews.js";
import { TRANSFER_WORKLOAD_POLICY } from "../../src/content/transfer/transferContextPolicy.js";
import { LEDA_WORD_AUDIO } from "../../src/data/generated/ledaWordAudio.generated.js";
import { normalizeLedaAudioText } from "../../src/data/normalizeLedaAudioText.js";
import { getLedaWordAudioPath } from "../../src/data/ledaProductionAudio.js";
import { resolveConfirmedElPlacement } from "../../src/policy/elPlacementPolicy.js";
import { selectTransferMission, taughtTransferTargets, transferMissionForHome } from "../../src/utils/transfer/selectTransferMission.js";
import { answerTransferItem, createTransferEvidencePayload } from "../../src/utils/transfer/scoreTransferEvidence.js";
import { appendTransferCompletion, beginTransferMission, saveTransferMissionStep } from "../../src/policy/transferMissionPolicy.js";
import { computeHydratedValue } from "../../src/utils/progressMerge.js";

const lexicon = JSON.parse(readFileSync("src/content/lexicon/approvedWords.json", "utf8"));
const words = new Set(lexicon.words);
const cvc = "cvc_short_vowels";
const targets = [cvc, "digraphs", "blends"];
const correctWords = [
  ["bag", "dog", "pen"], ["hat", "hen", "lid"], ["wet", "cup", "mop"],
  ["shop", "chin", "bath"], ["shut", "chip", "path"], ["fish", "chop", "moth"],
  ["flag", "frog", "plum"], ["clap", "swim", "drum"], ["crab", "grin", "stop"]
];
const now = "2026-12-13T03:00:00.000Z";
const yesterday = "2026-12-12T03:00:00.000Z";
const first = TRANSFER_MISSIONS[0];
const wrong = item => item.choices.find(choice => choice !== item.answer);
function rehearsed(mission = first, prior = {}) {
  return saveTransferMissionStep(beginTransferMission(prior, mission, now), mission, {
    rehearsed: true, itemResults: []
  }, now);
}

test("the nine reviewed missions cover three distinct contexts per target", () => {
  assert.equal(TRANSFER_MISSIONS.length, 9);
  assert.equal(new Set(TRANSFER_MISSIONS.flatMap(m => m.items.map(item => item.id))).size, 27);
  assert.equal(TRANSFER_MISSION_REVIEW.contentVersion, "transfer-v3-2026.12");
  for (const target of targets) {
    const group = TRANSFER_MISSIONS.filter(mission => mission.targetKey === target);
    assert.deepEqual(group.map(m => m.context), ["unfamiliar_word", "controlled_sentence", "connected_text"]);
    assert.equal(new Set(group.map(m => m.mechanicRehearsal.id)).size, 1);
  }
  assert.equal(new Set(TRANSFER_MISSIONS.map(m => m.mechanicRehearsal.id)).size, 3);
  const testedVowels = TRANSFER_MISSIONS.filter(m => m.targetKey === cvc)
    .flatMap(m => m.items.map(item => item.answer[1]));
  assert.deepEqual(new Set(testedVowels), new Set("aeiou"));
});

for (const [missionIndex, mission] of TRANSFER_MISSIONS.entries()) {
  test(mission.id + " uses the reviewed answer words, a distinct rehearsal and balanced positions", () => {
    const formats = Object.values(skillBlueprints[mission.targetKey].formatsByLevel).flat();
    assert.ok(formats.includes(mission.responseFormat));
    assert.equal(mission.items.length, TRANSFER_WORKLOAD_POLICY.itemCount);
    assert.equal(mission.review.status, "approved");
    assert.equal(mission.contentVersion, TRANSFER_MISSION_REVIEW.contentVersion);
    assert.equal(mission.masteryEligible, false);
    assert.deepEqual(mission.items.map(item => item.completedWord || item.answer), correctWords[missionIndex]);
    assert.deepEqual(mission.items.map(item => item.choices.indexOf(item.answer)).sort(), [0, 1, 2]);
    for (const item of [mission.mechanicRehearsal, ...mission.items]) {
      assert.equal(new Set(item.choices).size, 3);
      assert.ok(item.choices.includes(item.answer));
      assert.ok(item.incorrectFeedback.endsWith("Tap " + item.answer + "."));
      assert.ok(!item.prompt.toLowerCase().split(/[^a-z_]+/).includes(item.completedWord || item.answer), item.id);
      const levelOne = skillBlueprints[mission.targetKey].unitsByLevel[1];
      if (mission.targetKey === cvc) {
        assert.ok(lexicon.phonics["short_" + item.answer[1]].includes(item.answer), item.answer);
        assert.ok(item.choices.every(choice => words.has(choice) && /^[^aeiou][aeiou][^aeiou]$/.test(choice)));
        if (item.prompt.includes("short ")) {
          const vowel = item.prompt.match(/short ([aieou])/)[1];
          assert.deepEqual(item.choices.filter(choice => choice[1] === vowel), [item.answer]);
        }
      } else {
        const fragment = item.prompt.match(/[a-z]*__[a-z]*/)[0];
        assert.equal(fragment.replace("__", item.answer), item.completedWord);
        assert.ok(words.has(item.completedWord));
        assert.ok(item.choices.every(option => levelOne.includes(option)), item.id + " needs only taught choices");
        const spelling = mission.targetKey === "blends" ? "short_" + item.completedWord[2] : item.answer;
        assert.ok(lexicon.phonics[spelling].includes(item.completedWord), item.completedWord);
        if (mission.targetKey === "digraphs") assert.deepEqual([...item.choices].sort(), ["ch", "sh", "th"]);
        if (mission.targetKey === "blends") assert.ok(fragment.startsWith("__"));
        if (mission.context === "unfamiliar_word") {
          assert.ok(item.listen);
          assert.ok(item.prompt.split(" ").length > 3, item.id);
          const path = getLedaWordAudioPath(item.completedWord);
          assert.equal(LEDA_WORD_AUDIO[normalizeLedaAudioText(item.completedWord)], path, item.id);
          assert.ok(path && existsSync("public" + path), item.completedWord);
        }
      }
    }
  });

  test(mission.id + " preserves either distractor across a restart on every item", () => {
    for (const [index, item] of mission.items.entries()) {
      for (const distractor of item.choices.filter(response => response !== item.answer)) {
        let progress = rehearsed(mission);
        for (const prior of mission.items.slice(0, index)) {
          progress = answerTransferItem(progress, mission, prior.answer, now).progress;
        }
        progress = answerTransferItem(progress, mission, distractor, now).progress;
        assert.equal(progress.active.pending.firstResponse, distractor);
        progress = beginTransferMission(JSON.parse(JSON.stringify(progress)), mission, now);
        assert.equal(progress.active.itemResults.length, index);
        assert.equal(progress.offers.length, 1);
        assert.equal(answerTransferItem(progress, mission, wrong(item)).progress, progress);
        for (const rest of mission.items.slice(index)) {
          progress = answerTransferItem(progress, mission, rest.answer, now).progress;
        }
        assert.equal(progress.active, null);
        const evidence = progress.evidence[0];
        assert.equal(evidence.masteryEligible, false);
        assert.equal(evidence.purpose, "transfer_separate_from_mastery");
        assert.equal(evidence.supportState, "corrective_feedback");
        assert.equal(evidence.itemResults.filter(result => result.firstResponseCorrect).length, 2);
        assert.deepEqual(evidence.itemResults[index], {
          itemId: item.id, response: item.answer, state: "correct_after_support",
          attempts: 2, firstResponse: distractor, firstResponseCorrect: false, wordCueRequested: false
        });
        assert.equal(appendTransferCompletion(progress, evidence), progress);
      }
    }
  });
}

test("coverage comes from the selected child's confirmed code and band", () => {
  const assessmentHistory = [
    { studentId: "a", assessmentId: "el_decoding", candidatePlacement: { microphase: "late_partial" } },
    { studentId: "b", assessmentId: "el_decoding", confirmedPlacement: { microphase: "early_partial" } },
    { studentId: "c", assessmentId: "el_decoding", confirmedPlacement: { microphase: "late_partial" } }
  ];
  const eligible = studentId => taughtTransferTargets(resolveConfirmedElPlacement({ assessmentHistory, studentId }));
  assert.deepEqual(eligible("a"), []);
  assert.deepEqual(eligible("b"), [cvc, "digraphs"]);
  assert.deepEqual(eligible("c"), targets);
  assert.deepEqual(taughtTransferTargets({ attempts: 3 }), []);
  assert.deepEqual(taughtTransferTargets({ microphase: "middle_pre", anchorCycle: 1 }), []);
  assert.deepEqual(taughtTransferTargets({ microphase: "early_partial", anchorCycle: 11 }), []);
  assert.deepEqual(taughtTransferTargets({ microphase: "early_partial", anchorCycle: 14 }), [cvc]);
  assert.deepEqual(taughtTransferTargets({ microphase: "early_full", anchorCycle: null }), []);
  assert.deepEqual(taughtTransferTargets({ microphase: "middle_partial", anchorCycle: 25 }), [cvc, "digraphs"]);
});

test("resuming bypasses one daily offer, never coverage, completion, review, version or format", () => {
  const { active } = rehearsed();
  const choose = overrides => selectTransferMission({
    taughtTargetKeys: [cvc], candidateMissions: [first], offeredToday: 1, active, ...overrides
  });
  assert.equal(choose({}), first);
  for (const overrides of [
    { taughtTargetKeys: [] }, { completedMissionIds: [first.id] }, { supportedFormats: [] },
    { active: { ...active, contentVersion: "transfer-v2-2026.08" } },
    { candidateMissions: [{ ...first, review: { ...first.review, status: "pending" } }] },
    { active: null }
  ]) assert.equal(choose(overrides), null);
});

test("home uses actual offer dates, preserves legacy history and never imports old responses", () => {
  const prior = { completed: ["prior"], evidence: [{ missionId: "prior", contentVersion: "v1", masteryEligible: false }],
    offers: [{ missionId: "prior", offeredAt: yesterday, context: first.context }],
    active: { missionId: first.id, contentVersion: "transfer-v2-2026.08", rehearsed: true, itemResults: [{ response: "dap" }] } };
  assert.equal(transferMissionForHome(prior, [cvc], new Date(now)).context, "controlled_sentence");
  assert.equal(transferMissionForHome(prior, [cvc], new Date("2026-12-19T03:00:00Z")), first);
  const next = beginTransferMission(prior, first, now);
  assert.deepEqual(next.evidence, prior.evidence);
  assert.deepEqual(next.completed, ["prior"]);
  assert.deepEqual(next.active.itemResults, []);
  assert.equal(next.active.rehearsed, false);
  assert.equal(transferMissionForHome({ ...next, active: null }, [cvc], new Date(now)), null);
});

test("invalid or repeated items, reassigned credit and missing rehearsal fail closed", () => {
  const rows = first.items.map(item => ({ itemId: item.id, response: wrong(item), state: "incorrect" }));
  const build = (itemResults, mechanicRehearsalCompleted = true) =>
    createTransferEvidencePayload({ mission: first, itemResults, mechanicRehearsalCompleted });
  assert.equal(build(rows).itemResults.filter(result => result.firstResponseCorrect).length, 0);
  assert.throws(() => build(rows, false));
  assert.throws(() => build(rows.slice(1)));
  assert.throws(() => build([rows[1], ...rows.slice(1)]));
  assert.throws(() => build([{ ...rows[0], response: "x" }, ...rows.slice(1)]));
  assert.throws(() => build([{ ...rows[0], state: "correct" }, ...rows.slice(1)]));
  assert.throws(() => answerTransferItem(beginTransferMission({}, first), first, first.items[0].answer));
});

test("cloud hydration unions old evidence and carries the newest pending first response", () => {
  const local = rehearsed(first, { completed: ["a"], evidence: [{ missionId: "a", contentVersion: "v1", masteryEligible: false }] });
  const cloud = answerTransferItem(rehearsed(first, { completed: ["b"], evidence: [{ missionId: "b", contentVersion: "v2", masteryEligible: false }] }),
    first, wrong(first.items[0]), "2026-12-13T03:00:02.000Z").progress;
  const merged = computeHydratedValue("transfer_missions", "__all__", local, cloud);
  assert.deepEqual(new Set(merged.completed), new Set(["a", "b"]));
  assert.equal(merged.evidence.length, 2);
  assert.deepEqual(merged.active.pending, cloud.active.pending);
  assert.ok(merged.evidence.every(row => row.masteryEligible === false));
});

test("existing PostgreSQL transfer merge keeps a pending choice, correction and prior evidence", async () => {
  const db = new PGlite();
  try {
    const base = readFileSync("supabase/migrations/20260614090000_progress_forward_merge.sql", "utf8");
    const transfer = readFileSync("supabase/migrations/20260809164000_innovation_progress_merges.sql", "utf8");
    await db.exec(base.slice(0, base.indexOf("create or replace function public.lp_forward_merge_progress")));
    await db.exec(transfer.match(/create or replace function public\.lp_merge_transfer_missions[\s\S]*?\$\$;/)[0]);
    const merge = async (left, right) => (await db.query(
      "select public.lp_merge_transfer_missions($1::jsonb,$2::jsonb) result", [JSON.stringify(left), JSON.stringify(right)]
    )).rows[0].result;
    const prior = { completed: ["old"], evidence: [{ missionId: "old", contentVersion: "v2", masteryEligible: false }] };
    const started = rehearsed();
    const pending = answerTransferItem(started, first, wrong(first.items[0]), "2026-12-13T03:01:00.000Z").progress;
    let progress = await merge(await merge(prior, pending), started);
    assert.deepEqual(progress.active.pending, pending.active.pending);
    for (const item of first.items) {
      progress = await merge(progress, answerTransferItem(progress, first, item.answer, "2026-12-13T03:02:00.000Z").progress);
    }
    assert.equal(progress.active, null);
    assert.deepEqual(progress.completed, ["old", first.id]);
    assert.deepEqual(progress.evidence[0], prior.evidence[0]);
    assert.equal(progress.evidence[1].itemResults[0].state, "correct_after_support");
    assert.equal(progress.evidence[1].itemResults[0].firstResponse, wrong(first.items[0]));
  } finally {
    await db.close();
  }
});
