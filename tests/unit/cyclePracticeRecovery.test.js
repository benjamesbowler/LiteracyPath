import test from "node:test";
import assert from "node:assert/strict";
import { nextCyclePracticeTurn, preservesSpellingPracticePass, restoreCyclePracticeSession } from "../../src/components/cycle-practice/cyclePracticeRecovery.js";
import { CYCLE_ACTIVITY_REVISION, CYCLE_CHECK_REVISION, cycleActivityRevision, cycleCheckRevision } from "../../src/policy/cyclePracticePolicy.js";

function freshSession() {
  return { mode: "practice", practiceIndex: 0, assessmentIndex: 0, pass: 0,
    attempts: 0, earnedCount: 0, assessmentRecords: [], practiceRecords: [],
    pendingAttempt: null, result: null, startedAt: "2026-09-09T00:00:00.000Z" };
}

test("a new session starts with the current activity revision without mutating its defaults", () => {
  const fresh = freshSession();
  const restored = restoreCyclePracticeSession(null, fresh);
  assert.deepEqual(restored, { ...fresh, activityRevision: CYCLE_ACTIVITY_REVISION });
  assert.notEqual(restored, fresh);
  assert.equal(fresh.activityRevision, undefined);
});

test("unfinished legacy practice resets the deck while retaining every source record for recovery", () => {
  const saved = Object.freeze({ ...freshSession(), practiceIndex: 18, pass: 3, attempts: 2,
    practiceRecords: [{ questionId: "old-sound-gate", selected: "m" }],
    clock: { activePracticeSeconds: 901 }, attemptId: "legacy-practice" });
  const fresh = freshSession();
  const restored = restoreCyclePracticeSession(saved, fresh);
  assert.deepEqual(restored, { ...fresh, activityRevision: CYCLE_ACTIVITY_REVISION, previousContentSession: saved });
  assert.equal(restored.previousContentSession, saved);
  assert.equal(restored.practiceRecords.length, 0);
  assert.equal(restored.practiceIndex, 0);
  assert.equal(restored.attemptId, undefined);
  assert.equal(saved.practiceIndex, 18);
});

test("an unfinished old check cannot mix its prior answers or index into the replacement assessment", () => {
  const saved = { ...freshSession(), activityRevision: "previous-activity-revision", mode: "assessment",
    assessmentIndex: 7, assessmentRecords: [{ questionId: "old-word-window", selected: "cat" }],
    frozenPracticeSeconds: 1800, attemptId: "legacy-check" };
  const restored = restoreCyclePracticeSession(saved, freshSession());
  assert.equal(restored.mode, "practice");
  assert.equal(restored.assessmentIndex, 0);
  assert.deepEqual(restored.assessmentRecords, []);
  assert.equal(restored.previousContentSession.assessmentRecords, saved.assessmentRecords);
  assert.equal(restored.frozenPracticeSeconds, undefined);
});

test("an immutable pending legacy save stays byte-identical and retryable", () => {
  const pendingAttempt = Object.freeze({ attemptId: "pending-old-result", assessmentVersion: "old-v2",
    questionRecords: [{ questionId: "retired-mechanic", selected: "m", responseStatus: "incorrect" }] });
  const saved = Object.freeze({ ...freshSession(), mode: "assessment", assessmentIndex: 10,
    pendingAttempt, assessmentRecords: pendingAttempt.questionRecords, attemptId: pendingAttempt.attemptId });
  const before = JSON.stringify(pendingAttempt);
  const restored = restoreCyclePracticeSession(saved, freshSession());
  assert.equal(restored.pendingAttempt, pendingAttempt);
  assert.equal(JSON.stringify(restored.pendingAttempt), before);
  assert.equal(restored.mode, "assessment");
  assert.equal(restored.assessmentIndex, 10);
  assert.equal(restored.attemptId, saved.attemptId);
  assert.equal(restored.activityRevision, CYCLE_ACTIVITY_REVISION);
  assert.equal(saved.activityRevision, undefined);
  assert.equal(restored.previousContentSession, undefined);
});

test("completed legacy results remain visible instead of starting another session", () => {
  const result = Object.freeze({ attemptId: "already-saved", savedToTeacher: true, scorePercent: 80,
    questionRecords: [{ questionId: "old-item", responseStatus: "correct" }] });
  const saved = Object.freeze({ ...freshSession(), mode: "assessment", result, attemptId: result.attemptId });
  const restored = restoreCyclePracticeSession(saved, freshSession());
  assert.equal(restored.result, result);
  assert.equal(restored.attemptId, result.attemptId);
  assert.equal(restored.activityRevision, CYCLE_ACTIVITY_REVISION);
});

test("current-revision recovery preserves progress and its retained earlier source exactly", () => {
  const saved = Object.freeze({ ...freshSession(), activityRevision: CYCLE_ACTIVITY_REVISION,
    practiceIndex: 37, pass: 1, attempts: 1, earnedCount: 37,
    previousContentSession: { attemptId: "retained-old-session" },
    practiceRecords: [{ questionId: "current-item", selected: "m" }], clock: { activePracticeSeconds: 612 } });
  assert.equal(restoreCyclePracticeSession(saved, freshSession()), saved);
});

test("the long-vowel revision restarts only affected unfinished decks and keeps frozen saves", () => {
  const saved = { ...freshSession(), activityRevision: CYCLE_ACTIVITY_REVISION, practiceIndex: 8 };
  assert.equal(restoreCyclePracticeSession(saved, freshSession(), cycleActivityRevision(15)), saved);
  for (const cycleNumber of [16, 17, 18, 19, 20]) {
    const activityRevision = cycleActivityRevision(cycleNumber);
    const revised = restoreCyclePracticeSession(saved, freshSession(), activityRevision);
    assert.notEqual(activityRevision, CYCLE_ACTIVITY_REVISION);
    assert.equal(revised.practiceIndex, 0);
    assert.equal(revised.previousContentSession, saved);
    const pendingAttempt = Object.freeze({ attemptId: "earlier-pending-save" });
    const frozen = restoreCyclePracticeSession({ ...saved, pendingAttempt }, freshSession(), activityRevision);
    assert.equal(frozen.pendingAttempt, pendingAttempt);
  }
  assert.equal(restoreCyclePracticeSession(saved, freshSession(), cycleActivityRevision(25)), saved);
});

test("later spelling weeks restart only their affected unfinished plans, preserving earlier long-vowel attempts", () => {
  const saved = { ...freshSession(), activityRevision: CYCLE_ACTIVITY_REVISION, practiceIndex: 11 };
  const earlier = { ...saved, activityRevision: cycleActivityRevision(19) };
  assert.equal(restoreCyclePracticeSession(earlier, freshSession(), cycleActivityRevision(19)), earlier);
  assert.equal(restoreCyclePracticeSession(saved, freshSession(), cycleActivityRevision(27)), saved);
  for (const cycleNumber of [21, 22, 23, 24, 26]) {
    const activityRevision = cycleActivityRevision(cycleNumber);
    const restored = restoreCyclePracticeSession(saved, freshSession(), activityRevision);
    assert.notEqual(activityRevision, CYCLE_ACTIVITY_REVISION);
    assert.equal(restored.practiceIndex, 0);
    assert.equal(restored.previousContentSession, saved);
    const pendingAttempt = Object.freeze({ attemptId: 'previous-pending-save' });
    assert.equal(restoreCyclePracticeSession({ ...saved, pendingAttempt }, freshSession(), activityRevision).pendingAttempt, pendingAttempt);
  }
});

test("spelling transfer upgrades preserve earlier checks and defer changes to a new practice pass", () => {
  const earlierRevisions = [
    [22, "cycle-play-spelling-extensions-2026-12"],
    [23, "cycle-play-spelling-extensions-2026-12"]
  ];
  for (const [cycle, activityRevision] of earlierRevisions) {
    const revision = cycleActivityRevision(cycle);
    const assessmentRecords = [{ questionId: "recorded-spelling-check" }];
    const saved = { ...freshSession(), activityRevision, mode: "assessment", assessmentIndex: 1, assessmentRecords };
    assert.notEqual(revision, activityRevision);
    assert.deepEqual(restoreCyclePracticeSession(saved, freshSession(), revision), { ...saved, activityRevision: revision });
    const practice = { ...saved, mode: "practice", practiceIndex: 6, pass: 2, clock: { activePracticeSeconds: 640 },
      practiceRecords: [{ questionId: "recorded-pattern" }] };
    const restored = restoreCyclePracticeSession(practice, freshSession(), revision);
    assert.equal(restored, practice);
    assert.equal(preservesSpellingPracticePass(restored.activityRevision, revision), true);
    const next = { ...restored, ...nextCyclePracticeTurn(restored, 8, revision) };
    assert.deepEqual(next, { ...practice, practiceIndex: 7 });
    const newPass = { ...next, ...nextCyclePracticeTurn(next, 8, revision) };
    assert.deepEqual(newPass, { ...practice, practiceIndex: 0, pass: 3, activityRevision: revision });
    assert.equal(preservesSpellingPracticePass(newPass.activityRevision, revision), false);
  }
});

test("a check keeps its starting revision when resumed and existing practice enters the shorter check", () => {
  const practice = { ...freshSession(), activityRevision: cycleActivityRevision(19), practiceIndex: 42 };
  assert.equal(restoreCyclePracticeSession(practice, freshSession(), cycleActivityRevision(19)), practice);
  assert.equal(cycleCheckRevision(practice), CYCLE_CHECK_REVISION);
  assert.equal(cycleCheckRevision({ ...practice, mode: "assessment" }), 1);
  assert.equal(cycleCheckRevision({ ...practice, mode: "assessment", checkRevision: CYCLE_CHECK_REVISION }), CYCLE_CHECK_REVISION);
});

test("updated long-A vocabulary keeps earlier evidence separate from the new seed and preserves frozen saves", () => {
  const revision = cycleActivityRevision(16);
  const pendingAttempt = Object.freeze({ attemptId: "long-a-pending" });
  for (const activityRevision of ["cycle-play-long-vowel-spellings-2026-12", "cycle-play-spelling-transfer-2026-12"]) {
    for (const mode of ["practice", "assessment"]) {
      const earlier = { ...freshSession(), mode, practiceIndex: 42, assessmentIndex: 2, activityRevision };
      const revised = restoreCyclePracticeSession(earlier, freshSession(), revision, 16);
      assert.equal(revised.previousContentSession, earlier);
      assert.equal(revised.practiceIndex, 0);
      assert.equal(revised.assessmentIndex, 0);
      assert.equal(preservesSpellingPracticePass(activityRevision, revision), false);
      assert.equal(restoreCyclePracticeSession({ ...earlier, pendingAttempt }, freshSession(), revision).pendingAttempt, pendingAttempt);
    }
  }
});

test("the selected spellings preserve compatible unversioned Cycle 19 and 24 checks", () => {
  for (const number of [19, 24]) {
    const revision = cycleActivityRevision(number);
    const oldCheck = { ...freshSession(), mode: "assessment", assessmentIndex: 2,
      activityRevision: "cycle-play-spelling-transfer-2026-12" };
    const resumed = restoreCyclePracticeSession(oldCheck, freshSession(), revision, number);
    assert.deepEqual(resumed, { ...oldCheck, activityRevision: revision });
    assert.equal(cycleCheckRevision(resumed, number), 1);
  }
});

test("revising long A preserves Cycle 16 checks already in progress and scopes the new plan", () => {
  const revision = cycleActivityRevision(16);
  const previous = { ...freshSession(), activityRevision: "cycle-play-long-a-examples-2026-12-08" };
  const records = [{ questionId: "previous-check-item", selected: "a_e" }];
  const earlierCheck = { ...previous, mode: "assessment", checkRevision: 2, assessmentIndex: 1, assessmentRecords: records };
  const restored = restoreCyclePracticeSession(earlierCheck, freshSession(), revision);
  assert.deepEqual(restored, { ...earlierCheck, activityRevision: revision });
  assert.equal(cycleCheckRevision(restored, 16), 2);
  const clock = { activePracticeSeconds: 521, sessionElapsedSeconds: 680 };
  const earlierPractice = { ...previous, practiceIndex: 7, practiceRecords: records, clock, earnedCount: 7, paused: true };
  const replacement = restoreCyclePracticeSession(earlierPractice, freshSession(), revision);
  assert.equal(replacement.previousContentSession, earlierPractice);
  assert.equal(replacement.practiceIndex, 0);
  assert.equal(replacement.pass, earlierPractice.pass + 1);
  assert.equal(replacement.practiceRecords, records);
  assert.equal(replacement.clock, clock);
  assert.equal(replacement.earnedCount, 7);
  assert.equal(replacement.paused, true);
  assert.equal(cycleCheckRevision(replacement, 16), 4);
  assert.equal(cycleCheckRevision({ ...replacement, mode: "assessment", checkRevision: 3 }, 16), 3);
  assert.equal(cycleCheckRevision(replacement, 17), 4);
  assert.equal(cycleCheckRevision(replacement, 22), 2);
  const pendingAttempt = { attemptId: "frozen-before-all" };
  assert.equal(restoreCyclePracticeSession({ ...earlierCheck, pendingAttempt }, freshSession(), revision).pendingAttempt, pendingAttempt);
});

test("an unrecognized Check sample cannot silently replace the saved question on resume", () => {
  const sample = { version: 1, seed: "scope:assessment", keys: ["s"], words: ["sat"], mappings: ["initial:s"] };
  const saved = { ...freshSession(), mode: "assessment", activityRevision: CYCLE_ACTIVITY_REVISION, checkRevision: 2, assessmentIndex: 4, checkSample: sample };
  const restore = session => restoreCyclePracticeSession(session, freshSession(), CYCLE_ACTIVITY_REVISION, 3);
  assert.deepEqual(restore(saved), saved);
  const current = { ...saved, checkSample: { ...sample, version: 2 } };
  assert.deepEqual(restore(current), current);
  const fresh = { ...saved, checkSample: { ...sample, version: 3 } };
  assert.deepEqual(restore(fresh), fresh);
  for (const checkSample of [null, {...sample, version: 4}, {...sample, seed: ""}, {...sample, words: null}, {...sample, keys: [42]}]) {
    const held = restore({...saved, checkSample});
    assert.equal(held.responseRecoveryIssue, "unsupported_version");
    assert.equal(held.assessmentIndex, 4);
    assert.equal(held.checkSample, checkSample);
  }
  assert.equal(restore({...saved, checkRevision: undefined}).responseRecoveryIssue, "unsupported_version");
  assert.equal(restore({...saved, checkRevision: 99}).responseRecoveryIssue, "unsupported_version");
  assert.equal(restore({...saved, checkSample: undefined}).responseRecoveryIssue, undefined);
});
