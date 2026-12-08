import {
  cycleDurationSummary,
  cycleLearningResponseRows,
  cyclePracticeEvidenceProfile,
  cycleResultSummary,
  exportCycleSessionResultsCsv
} from "../../utils/cyclePracticeReporting.js";
import { LearningEvidenceProfile } from "../reports/LearningEvidenceProfile.jsx";

export function StudentCycleResultDetails({ result }) {
  const practiceRows = cycleLearningResponseRows(result);
  return (
    <div className="student-session-cycle-evidence">
      <p>{cycleResultSummary(result)}</p>
      <p>{cycleDurationSummary(result)}</p>
      <details>
        <summary>View practice and assessment results</summary>
        <p>Areas practised (client-reported): {result.practiceManifest?.length
          ? result.practiceManifest.map(area => `${area.construct.replace(/_/g, " ")} (${area.responses} responses)`).join(", ")
          : "Not recorded"}</p>
        <p>Areas assessed: {result.checkedConstructs?.length
          ? result.checkedConstructs.map(area => area.replace(/_/g, " ")).join(", ")
          : "Not recorded"}</p>
        {practiceRows.length > 0 && (
          <details>
            <summary>First answers, teaching and fresh practice</summary>
            <p>Saved client practice details. Teaching and immediate transfer do not change the check score.</p>
            {practiceRows.map(row => (
              <p key={row.id}>
                {row.label}: {row.selected || "No answer"} · Model: {row.expected} · {row.role === "guided"
                  ? "With help"
                  : row.responseStatus !== "answered" ? row.responseStatus
                    : row.observedCorrect === true ? "Matched" : row.observedCorrect === false ? "Not yet" : "Unscored"}
              </p>
            ))}
          </details>
        )}
        <small>Practice results · not a formal assessment</small>
        <LearningEvidenceProfile profile={cyclePracticeEvidenceProfile(result)} title="Practice coverage and next steps" />
        {result.receivedAfterSessionEnd && <p>Recovered after the session ended.</p>}
      </details>
    </div>
  );
}

export function StudentCycleResultsExport({ members, students }) {
  if (!members.some(member => member.cycle_practice_result)) return null;

  function downloadResults() {
    const url = URL.createObjectURL(new Blob([exportCycleSessionResultsCsv(members, students)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cycle-practice-results.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return <button type="button" className="lp-button lp-button-secondary" onClick={downloadResults}>Export practice results</button>;
}
