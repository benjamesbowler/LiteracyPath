import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { skillTree } from "../../src/skillTree.js";
import { lessons } from "../../src/data/phonicsLessons.js";
import { buildClassReportModel } from "../../src/data/reportingSystem.js";
import { createSimpleClassReportWorkbook } from "../../src/utils/exportClassReportSimple.js";
import { buildTeacherTodayBriefing } from "../../src/utils/teacherTodayBriefing.js";
import { checkLine, checkDateAfter, groupSkillId, readGroupCheck, teachingExample } from "../../src/utils/groupTeaching.js";
import { groupFollowUp } from "../../src/utils/groupFollowUp.js";
import { groupBooks } from "../../src/utils/groupResources.js";
import { groupCueSheet } from "../../src/utils/groupCueSheet.js";

const now = new Date("2026-12-12T12:00:00Z");
const students = Array.from("ABCDEF", (name, i) => ({ id: name, class_id: "sample", name: i < 2 ? "Sam" : name }));
function model(patterns) {
  return buildClassReportModel({ students, now, classId: "sample", classes: [{ id: "sample", name: "Sample" }],
    assessmentHistory: students.flatMap(({ id, name }) => patterns.map((pattern, i) => ({
      attemptId: id + "-" + i, skillName: ["Initial Sounds", "Final Sounds", "Digraphs"][i],
      skillId: ["initial_sounds", "final_sounds", "digraphs"][i],
      studentId: id, studentName: name, classId: "sample", assessmentType: "skill_checkpoint",
      totalQuestions: 10, correctCount: pattern.includes(id) ? [3, 3, 5][i] : 10,
      completedAt: now.toISOString(), passed: !pattern.includes(id),
      status: pattern.includes(id) ? "needs_support" : "on_track"
    }))) });
}

test("a singleton stays available and two Sams remain distinct", () => {
  const { groups } = model(["ABC", "CD", "DE"]);
  assert.deepEqual(groups.map(g => g.studentIds.slice().sort()), [["A", "B", "C"], ["D", "E"]]);
  assert.equal(groups[1].skillId, "digraphs");
  assert.equal(groups[1].members[0].scored, 10);
});

test("an inconclusive overall result does not hide six pupils needing a specific skill", async () => {
  const report = model(["ABCDEF"]);
  assert.deepEqual(report.groups.map(group => group.studentIds.length), [3, 3]);
  assert.deepEqual(new Set(report.groups.flatMap(group => group.studentIds)), new Set("ABCDEF"));
  const workbook = await createSimpleClassReportWorkbook({ model: report });
  const sheet = workbook.getWorksheet("Report");
  assert.match(sheet.getCell("B15").text, /inconclusive for 6 of 6/);
  const text = sheet.getSheetValues().flat().join(" ");
  assert.match(text, /6 students need this/);
  assert.match(text, /Suggested teaching groups/);
  assert.doesNotMatch(text, /No student currently needs support/);
  const empty = await createSimpleClassReportWorkbook({ model: model([]) });
  assert.match(empty.getWorksheet("Report").getCell("B15").text, /No results/);
});

test("seven inactive days trigger a review, six do not, first check stays separate", () => {
  const { due } = buildTeacherTodayBriefing([6, 7, 0].map(days => ({
    id: String(days), name: String(days), answered: days ? 20 : 0, accuracy: 100,
    lastActive: new Date(+now - days * 86400000).toISOString()
  })), { now });
  assert.deepEqual(due.map(row => row.title).sort(), ["First Skills check due", "Progress review due"]);
});

test("all 30 examples round-trip within the intervention API limit and dates remain local", () => {
  assert.equal(groupSkillId("long_vowels_silent_e"), "long_vowels");
  assert.equal(groupSkillId("homophones_homonyms"), "homophones");
  assert.equal(groupSkillId("unrelated"), "");
  assert.equal(checkDateAfter("2026-12-28"), "2027-01-04");
  for (const { id } of skillTree) {
    const { activity } = teachingExample(id);
    const line = checkLine(id, "2026-12-19");
    assert.ok(line && activity.length + line.length <= 240, id);
    assert.deepEqual(readGroupCheck(activity + line), { activity, skillId: id, checkOn: "2026-12-19" });
  }
  assert.equal(readGroupCheck("Test\nCheck Digraphs on 2026-02-31.").skillId, undefined);
});

test("independent comparisons exclude other classes, other skills, practice, prompts and unfinished checks", () => {
  function check(day, correct, overrides = {}) {
    return { attemptId: "check-" + day, studentId: "D", classId: "sample", skillId: "digraphs",
      skillName: "Digraphs", assessmentType: "skill_checkpoint", totalQuestions: 2, correctCount: correct,
      completedAt: new Date(+now - day * 86400000).toISOString(),
      questionRecords: [{ questionId: "q", isCorrect: Boolean(correct) }, { questionId: "help", isCorrect: true, prompted: true }],
      ...overrides };
  }
  const records = [check(8, 0), check(5, 1), check(4, 0, { classId: "other" }), check(3, 0, { skillId: "verbs" }),
    check(2, 0, { practiceOnly: true }), check(1, 0, { administrationStatus: "partial" })];
  const result = groupFollowUp(records, "sample", ["D", "E"], "digraphs", new Date(+now - 7 * 86400000).toISOString(), +now);
  assert.equal(result.get("D").before.correct, 0);
  assert.equal(result.get("D").after.scored, 1);
  assert.equal(result.get("D").after.correct, 1);
  assert.deepEqual(result.get("E"), {});
});

test("book practice respects quarantines and exact text, with no fallback on incomplete reads", async () => {
  const client = data => ({ table: () => ({ select: () => ({ order: async () => ({ data }) }) }) });
  const books = await groupBooks(client([]), "digraphs");
  assert.ok(books.length && books.every(row => /\b(ship|chat|moth)\b/i.test(row.text)));
  const next = await groupBooks(client([{ book_id: books[0].id, status: "quarantined" }]), "digraphs");
  assert.ok(next.every(row => row.id !== books[0].id));
  await assert.rejects(groupBooks(null, "digraphs"));
  assert.doesNotMatch(groupCueSheet("digraphs", teachingExample("digraphs"), { title: "<script>" }, "2026-12-19"), /<script>/);
});

test("all tracing letter names resolve to local Leda recordings", () => {
  const all = lessons.flatMap(row => row.letters);
  assert.equal(new Set(all.map(row => row.letter)).size, 26);
  for (const row of all) assert.ok(row.letterNameAudio && existsSync("public" + row.letterNameAudio), row.letter);
});

import { groupRosterLabels } from "../../src/utils/groupTeaching.js";
test("same names keep distinct teacher labels when the view order changes", () => {
  const roster = [{id:"p2", name:"Ali"}, {id:"p1", name:"Ali"}, {id:"p3", name:"Cam"}];
  const labels = groupRosterLabels(roster);
  assert.deepEqual(labels, groupRosterLabels([...roster].reverse()));
  assert.deepEqual(roster.map(row => labels.get(row.id)), ["Ali (2)", "Ali (1)", "Cam"]);
});
