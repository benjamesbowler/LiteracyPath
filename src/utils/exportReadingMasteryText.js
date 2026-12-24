import { localDateKey } from "./localDateKey.js";
import { reportNamePart } from "./reportFileName.js";
import { getGuidedReadingEvidenceMetadata } from "./guidedReading/bookLevelMetadata.js";
import { buildMetricDefinitionsText } from "./metricDefinitions.js";
import {
  buildPresetExportProvenanceRows,
  exportProvenanceTextBlock
} from "./exportProvenance.js";

function formatExportValue(value) {
  if (Array.isArray(value)) return value.map(formatExportValue).filter(Boolean).join(" | ");
  if (value && typeof value === "object") {
    if (value.word) return formatExportValue(value.word);
    if (value.label) return formatExportValue(value.label);
    if (value.text) return formatExportValue(value.text);
    return JSON.stringify(value);
  }
  return String(value ?? "");
}

function buildQuestionExportText(item = {}) {
  return [formatExportValue(item.passage), formatExportValue(item.question || item.prompt)]
    .filter(Boolean)
    .join(" ");
}

function summarizeTargets(records = []) {
  const targetStats = {};
  records.forEach(record => {
    const target = record.diagnosticTarget || "general";
    if (!targetStats[target]) targetStats[target] = { correct: 0, total: 0 };
    targetStats[target].total += 1;
    if (record.isCorrect) targetStats[target].correct += 1;
  });

  const summary = { secure: [], developing: [], needsPractice: [] };
  Object.entries(targetStats).forEach(([target, stats]) => {
    const accuracy = stats.correct / stats.total;
    const label = `${target} (${stats.correct} of ${stats.total})`;
    if (stats.total >= 2 && accuracy >= 0.9) summary.secure.push(label);
    else if (accuracy >= 0.6) summary.developing.push(label);
    else summary.needsPractice.push(label);
  });
  return summary;
}

function summarizeSkill(stage, answerHistory, mastery, currentStage) {
  const records = answerHistory.filter(item => item.stage === stage.label);
  const data = mastery[stage.id];
  if (records.length === 0 && !data) return `${stage.label}: Not yet reached or tested.`;
  if (records.length === 0) {
    return `${stage.label}: Started, but no individual question data has been recorded yet.`;
  }

  const correct = records.filter(record => record.isCorrect).length;
  const summary = summarizeTargets(records);
  let note = `${stage.label}: ${correct} of ${records.length} correct. `;
  if (data?.mastered) note += "Status: assessment passed. ";
  else if (stage.id === currentStage.id) note += "Status: current working skill. ";
  else note += "Status: tried, assessment not yet passed. ";
  note += `\nSecure: ${summary.secure.length ? summary.secure.join(", ") : "No secure subskills recorded yet."}`;
  note += `\nDeveloping: ${summary.developing.length ? summary.developing.join(", ") : "No developing subskills recorded yet."}`;
  note += `\nNeeds practice: ${summary.needsPractice.length ? summary.needsPractice.join(", ") : "No specific needs recorded yet."}`;
  return note;
}

export function buildReadingMasteryTextReport({
  accuracy = 0,
  answerHistory = [],
  className = "",
  correctAnswered = 0,
  currentSkillIndex = 0,
  currentStage = {},
  generatedAt = new Date(),
  guidedReadingRecords = {},
  guidedReadingSummaries = [],
  mastery = {},
  passScore = 0,
  roundCorrect = 0,
  roundLength = 0,
  skillTree = [],
  studentId = "",
  studentName = "",
  totalAnswered = 0
} = {}) {
  const learnerName = studentName || "Unnamed student";
  const generatedDate = generatedAt instanceof Date ? generatedAt : new Date(generatedAt);
  const provenanceText = exportProvenanceTextBlock(buildPresetExportProvenanceRows("reading-text", {
    className,
    learnerName,
    learnerId: studentId,
    generatedAt: generatedDate,
    evidenceSource: [answerHistory, guidedReadingRecords]
  }));

  return `
Reading Mastery Report

Student: ${learnerName}
Date: ${localDateKey(generatedAt)}

${provenanceText}

Overall Summary
Questions answered: ${totalAnswered}
Correct answers: ${correctAnswered}
Accuracy: ${accuracy}%

Current Position
Current skill: ${currentSkillIndex + 1}. ${currentStage.label}
Current round score: ${roundCorrect} of ${roundLength}
Next step: ${passScore} of ${roundLength} correct opens the next skill.

Guided Reading

${guidedReadingSummaries.length
    ? guidedReadingSummaries.map(item => {
      const result = item.attempted
        ? `${item.correct} of ${item.attempted} words read correctly (${item.accuracy}%)`
        : "No marked words";
      const notes = [item.wholeBookNote, ...item.pageNotes.map(note => `Page ${note.page}: ${note.note}`)];
      return `${item.title} (${item.type}, ${getGuidedReadingEvidenceMetadata(item).levelLabel}): ${result}. Support words: ${item.supportWords.join(", ") || "none"}. Notes: ${notes.filter(Boolean).join(" | ") || "none"}`;
    }).join("\n")
    : "No guided reading records saved yet."}

Teacher Notes by Skill

${skillTree.map(stage => summarizeSkill(stage, answerHistory, mastery, currentStage)).join("\n\n")}

Question results

${answerHistory.map((item, index) => `${index + 1}. Skill: ${item.stage}
Question: ${buildQuestionExportText(item)}
Student answered: ${formatExportValue(item.chosen)}
Correct answer: ${formatExportValue(item.correct)}
Result: ${item.isCorrect ? "Correct" : "Needs another look"}`).join("\n\n")}

Metric Definitions

${buildMetricDefinitionsText()}
`.trim();
}

export function exportReadingMasteryText(options = {}) {
  const generatedAt = options.generatedAt ?? new Date();
  const reportText = buildReadingMasteryTextReport({ ...options, generatedAt });
  const safeName = reportNamePart(options.studentName, "unnamed_student", "_");
  const blob = new Blob([reportText], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeName}_reading_mastery_report_${localDateKey(generatedAt)}.txt`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  return reportText;
}
