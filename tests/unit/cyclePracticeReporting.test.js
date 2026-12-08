import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAssessmentAttempt, summarizeAssessmentHistory, exportAssessmentAttemptsCsv, extractMasteryFromAssessmentAttempt } from "../../src/data/assessmentHistoryStore.js";

const item = (id, more = {}) => ({ questionId: id, mechanicId: "letterPair", construct: "letter_match", evidenceConstruct: "letter_match", selected: "a", evidence: {}, audioRequired: false, audioDelivery: "not_required", responseStatus: "correct", isCorrect: true, ...more });
const attempt = (records, extra = {}) => ({ attemptId: "cycle-report", studentId: "synthetic", assessmentType: "cycle_practice_check", contentVersion: "cycle-practice-v2", assessmentVersion: "cycle-practice-v2", policyVersion: "cycle-practice-policy-v2", correctCount: 999, totalQuestions: 999, accuracy: 100, passed: true, questionRecords: records, ...extra });
test("Cycle report preserves support and media, using only independent denominator", () => {
  const result = normalizeAssessmentAttempt(attempt([
    item("a"), item("b", { responseStatus: "incorrect", isCorrect: false }),
    item("c", { mechanicId: "letterTrace", evidence: { supportLevel: 1 }, responseStatus: "supported", isCorrect: null }),
    item("d", { mechanicId: "soundGate", audioRequired: true, audioDelivery: "unavailable", responseStatus: "media_failed", isCorrect: null })
  ]));
  assert.equal(result.totalQuestions, 4);
  assert.equal(result.scoredQuestions, 2);
  assert.equal(result.correctCount, 1);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.accuracy, 50);
  assert.equal(result.supportedCount, 1);
  assert.equal(result.mediaFailedCount, 1);
  assert.equal(result.status, "incomplete");
  assert.equal(result.passed, false);
  assert.deepEqual(result.questionRecords[2].evidence, { supportLevel: 1 });
  assert.equal(result.questionRecords[2].isCorrect, null);
  assert.equal(result.questionRecords[3].audioDelivery, "unavailable");
  const rerun = normalizeAssessmentAttempt(result);
  assert.equal(rerun.accuracy, 50);
  assert.equal(rerun.supportedCount, 1);
  const csv = exportAssessmentAttemptsCsv([result]);
  assert.match(csv, /"scoredQuestions","supportedCount","mediaFailedCount"/);
  assert.match(csv, /"cycle_practice_check","2","1","1"/);
});
test("Legacy and unavailable-only check report missing accuracy, never zero literacy", () => {
  const legacy = normalizeAssessmentAttempt(attempt([item("a")], { contentVersion: "cycle-practice-v1", practiceSeconds: 1800 }));
  assert.equal(legacy.scoredQuestions, 0);
  assert.equal(legacy.accuracy, null);
  assert.equal(legacy.practiceSeconds, null);
  const unavailable = normalizeAssessmentAttempt(attempt([item("b", { mechanicId: "soundGate", audioDelivery: "unavailable" })]));
  assert.equal(unavailable.accuracy, null);
  assert.equal(unavailable.mediaFailedCount, 1);
});
test("contradictory Cycle response status and Boolean cannot invent independent evidence", () => {
  const records = [
    item("wrong-status", { responseStatus: "incorrect", isCorrect: true }),
    item("right-status", { responseStatus: "correct", isCorrect: false }),
    item("missing-boolean", { responseStatus: "correct", isCorrect: undefined })
  ];
  const original = JSON.stringify(records);
  const result = normalizeAssessmentAttempt(attempt(records));
  assert.deepEqual(result.questionRecords.map(row => row.responseStatus), Array(3).fill("legacy_unverified"));
  assert.deepEqual(result.questionRecords.map(row => row.isCorrect), Array(3).fill(null));
  assert.equal(result.scoredQuestions, 0);
  assert.equal(result.correctCount, 0);
  assert.equal(result.accuracy, null);
  assert.equal(result.passed, false);
  assert.equal(JSON.stringify(records), original);
  assert.equal(normalizeAssessmentAttempt(result).scoredQuestions, 0);

  const mixed = normalizeAssessmentAttempt(attempt([...records, item("verified-right"),
    item("verified-wrong", { responseStatus: "incorrect", isCorrect: false })]));
  assert.equal(mixed.scoredQuestions, 2);
  assert.equal(mixed.correctCount, 1);
  assert.equal(mixed.accuracy, 50);
});
test("Cycle practice never contributes formal assessment aggregate or item placement", () => {
  const record = attempt([item("a", { itemKey: "a", itemType: "letter" })]);
  const summary = summarizeAssessmentHistory([record]);
  assert.equal(summary.totalQuestions, 0);
  assert.equal(summary.correctCount, 0);
  assert.equal(summary.cyclePracticeAttempts.length, 1);
  assert.equal(summary.skills.length, 0);
  assert.deepEqual(extractMasteryFromAssessmentAttempt(record).masteredItems, []);
});

test("Teacher session export preserves null score and separate durations", async () => {
  const { cycleResultSummary, cycleDurationSummary, exportCycleSessionResultsCsv } = await import("../../src/utils/cyclePracticeReporting.js");
  const result = { attemptId: "attempt", totalQuestions: 4, scoredQuestions: 0, correctCount: 0, accuracy: null,
    supportedCount: 2, mediaFailedCount: 2, practiceSeconds: 1810, sessionElapsedSeconds: 2000, checkSeconds: 40, status: "incomplete" };
  assert.match(cycleResultSummary(result), /No independent score/);
  assert.match(cycleResultSummary(result), /2 supported; 2 unavailable media/);
  assert.match(cycleDurationSummary(result), /Active practice 30 min 10 sec · Assessment 40 sec · Session 33 min 20 sec/);
  const csv = exportCycleSessionResultsCsv([{ student_id: "s", cycle_practice_result: result }], [{ id: "s", name: "=formula" }]);
  assert.match(csv, /"'=formula"/);
  assert.match(csv, /"4","0","0","","2","2","1810","40","2000"/);
});

test("Practise next preserves first response and excludes correct mappings", async () => {
  const { cyclePracticeNextRows } = await import("../../src/utils/cyclePracticeReporting.js");
  const result = { questionRecords: [item("correct", { itemKey: "a" }), item("miss", { itemKey: "m", selected: "n", responseStatus: "incorrect" }), item("support", { itemKey: "s", responseStatus: "supported" }), item("media", { itemKey: "t", selected: null, responseStatus: "media_failed" })] };
  const original = JSON.stringify(result);
  const rows = cyclePracticeNextRows(result);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].target, "m");
  assert.equal(rows[0].selected, "Response: n");
  assert.equal(JSON.stringify(result), original);
});


test("Cycle first/model/transfer detail stays separate in teacher view/export and leaves check totals unchanged", async () => {
 const { cycleLearningResponseRows, exportCycleSessionResultsCsv } = await import("../../src/utils/cyclePracticeReporting.js");
 const { createLearningResponseEpisode, commitLearningResponse, advanceLearningResponseReceipt, recordLearningGuidedAction, learningResponseCompletionEvent } = await import("../../src/utils/learningResponseState.js");
 const question={id:'q',targetWord:'cat',choices:['c','t'],answer:'c'};
 let episode=createLearningResponseEpisode({id:'episode',instrument:'cycle_practice',question,expected:'c',transfer:{question:{...question,id:'fresh',targetWord:'pig',choices:['p','b']},expected:'p'}});
 episode=commitLearningResponse(episode,{selected:'t',correct:false});
 const original=learningResponseCompletionEvent(episode);
 episode=recordLearningGuidedAction(advanceLearningResponseReceipt(episode),'c');
 episode=advanceLearningResponseReceipt(commitLearningResponse(episode,{selected:'p',correct:true,supported:true}));
 const result={attemptId:'attempt',learningResponsePolicyVersion:'learning-response-v1',learningResponses:[original,learningResponseCompletionEvent(episode)],scoredQuestions:1,correctCount:0,accuracy:0};
 const rows=cycleLearningResponseRows(result);
 assert.equal(rows.length,3);assert.equal(rows.find(row=>row.role==='first_probe').selected,'t');assert.equal(rows.find(row=>row.role==='transfer').observedCorrect,true);
 assert.equal(rows.find(row=>row.role==='guided').evidenceUse,'supported_practice');
 const csv=exportCycleSessionResultsCsv([{student_id:'s',cycle_practice_result:result}],[]);
 assert.match(csv,/"first_probe"/);assert.match(csv,/"guided"/);assert.match(csv,/"transfer"/);assert.equal(result.correctCount,0);
 assert.deepEqual(cycleLearningResponseRows({...result,learningResponsePolicyVersion:'future'}),[]);
});

test("long-vowel cycle reports distinguish historical short-vowel evidence", async () => {
  const { memberCyclePracticeTitle } = await import("../../src/utils/cyclePracticeReporting.js");
  const member = { resolved_config: { cycle_id: "cycle-16", cycle_title: "Cycle 16: a and all" } };
  assert.equal(memberCyclePracticeTitle(member), "Cycle 16: Long A sound and the -all word family");
  assert.equal(memberCyclePracticeTitle({ ...member, cycle_practice_result: { checkedConstructs: ["letter_match"] } }),
    "Cycle 16: Long A sound · Earlier review");
  assert.equal(memberCyclePracticeTitle({ ...member, cycle_practice_result: { checkedConstructs: ["long_vowel_spelling_identification"] } }),
    "Cycle 16: Long A sound");
  assert.equal(memberCyclePracticeTitle({ ...member, cycle_practice_result: { questionRecords: [
    { construct: "long_vowel_spelling_identification", targetSound: "ai" },
    { construct: "spelling_pattern_identification", targetSound: "all" }
  ] } }), "Cycle 16: Long A sound and the -all word family");
});


test("later-cycle reports distinguish checks that predate the spelling extensions", async () => {
  const { memberCyclePracticeTitle } = await import("../../src/utils/cyclePracticeReporting.js");
  const member = { resolved_config: { cycle_id: "cycle-26", cycle_title: "Cycle 26: Pattern Power" } };
  const title = "Cycle 26: Pattern Power and the -tion ending";
  assert.equal(memberCyclePracticeTitle(member), title);
  assert.equal(memberCyclePracticeTitle({ ...member, cycle_practice_result: { checkedConstructs: ["letter_match"] } }),
    `${title} · Earlier review`);
  assert.equal(memberCyclePracticeTitle({ ...member, cycle_practice_result: { questionRecords: [{ construct: "spelling_pattern_identification" }] } }), title);
});

test("reports name the spelling targets of a completed earlier extension check", async () => {
  const { memberCyclePracticeTitle } = await import("../../src/utils/cyclePracticeReporting.js");
  const member = (cycleNumber, targetSound) => ({ resolved_config: { cycle_number: cycleNumber },
    cycle_practice_result: { questionRecords: [{ construct: "spelling_pattern_identification", targetSound }] } });
  assert.equal(memberCyclePracticeTitle(member(21, "ar")), "Cycle 21: wh and the ar and or spellings");
  assert.equal(memberCyclePracticeTitle(member(21, "ou")), "Cycle 21: wh with or, ou and ow");
  assert.equal(memberCyclePracticeTitle(member(24, "au")), "Cycle 24: fizzle letters, aw and air");
  assert.equal(memberCyclePracticeTitle(member(24, "oy")), "Cycle 24: fizzle letters with aw, air, oi and oy");
});
