import { groupSkillId } from "./groupTeaching.js";
import { independentSkillAttemptResponses } from "../policy/skillStatusPolicy.js";
import { mergeAssessmentAttemptRecords } from "../data/assessmentHistoryStore.js";

// Only compare completed, independently answered Skills checks for this exact
// learner, class and skill. A summary score cannot establish independence.
export function groupFollowUp(history, classId, ids, skillId, deliveredAt, now = Date.now()) {
  const taught = Date.parse(deliveredAt);
  if (!Array.isArray(history) || !classId || !skillId || !Number.isFinite(taught)) return null;
  const samples = new Map(ids.map(id => [id, {}]));
  const eligible = history.filter(record => record.classId === classId &&
    samples.has(record.studentId) && groupSkillId(record.skillId) === skillId &&
    record.assessmentType === "skill_checkpoint" && !record.practiceOnly && record.formalAssessment !== false);
  for (const record of mergeAssessmentAttemptRecords(eligible)) {
    const time = Date.parse(record.completedAt);
    if (!Number.isFinite(time) || time === taught || time > now) continue;
    const rows = independentSkillAttemptResponses(record);
    if (!rows.length || rows.some(row => !row.sittingCompleted || row.requiresEvidenceReview ||
      (row.questionRecord?.skillId && groupSkillId(row.questionRecord.skillId) !== skillId))) continue;
    const sample = samples.get(record.studentId);
    const side = time > taught ? "after" : "before";
    if (!sample || sample[side]?.time >= time) continue;
    sample[side] = { time, scored: rows.length, correct: rows.filter(row => row.isCorrect).length };
  }
  return samples;
}
