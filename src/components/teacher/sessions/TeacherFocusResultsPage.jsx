import { useEffect, useRef, useState } from "react";
import { readTeacherFocusReceipt } from "../../../hooks/useStudentFocusSessionHost.js";
import { STUDENT_FOCUS_TARGETS } from "../../../policy/studentFocusTargets.js";
import { memberCyclePracticeTitle, studentSessionOperationalState } from "../../../utils/cyclePracticeReporting.js";
import { sessionActivityLabel } from "../../../utils/teacherSessionModel.js";
import { readTeacherSessionReturn } from "../../../utils/teacherSessionReturn.js";
import { StudentCycleResultDetails, StudentCycleResultsExport } from "../../student-sessions/StudentCycleResultDetails.jsx";
import { TeacherPageShell } from "../ui/TeacherPrimitives.jsx";
import { TeacherSessionFrame } from "./TeacherSessionFrame.jsx";

export function TeacherFocusResultsPage({ client, sessionId, teacherId, classId, className, students = [], onBack, onReturn, onOpenMock }) {
  const [read, setRead] = useState({ state: "loading", receipt: null });
  const [revision, setRevision] = useState(0);
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, []);

  useEffect(() => {
    let current = true;
    readTeacherFocusReceipt({ client, sessionId, teacherId, classId }).then(receipt => {
      if (current) setRead({ state: receipt ? "ready" : "missing", receipt });
    }).catch(() => {
      if (current) setRead(value => ({ state: "error", receipt: value.receipt }));
    });
    return () => { current = false; };
  }, [classId, client, revision, sessionId, teacherId]);

  function refresh() {
    setRead(value => ({ state: "loading", receipt: value.receipt }));
    setRevision(value => value + 1);
  }

  const session = read.receipt?.session;
  const members = read.receipt?.members || [];
  const ended = session && session.status !== "active";
  const cyclePractice = session?.target === STUDENT_FOCUS_TARGETS.CYCLE_PRACTICE;
  const activity = session && sessionActivityLabel(session.target, session.mock ? { mock: true } : members[0]?.resolved_config);
  const origin = session && readTeacherSessionReturn({ teacherId, session });
  const names = new Map(students.map(student => [student.id, student.name]));
  const completions = members.filter(member => member.status === "completed").length;
  const received = members.filter(member => member.cycle_practice_result).length;

  return (
    <TeacherPageShell intent="progress" product="focus-session-results" aria-labelledby="focus-session-results-title">
      <h1 id="focus-session-results-title" ref={heading} tabIndex={-1}>Student session results</h1>
      <button type="button" className="lp-button lp-button-secondary" onClick={onBack}>Back to Reports</button>
      <TeacherSessionFrame phase="results" protocol={session?.mock ? "mock" : "focus"}
        onReturn={session && origin.returnLabel !== "Back to Reports" ? () => onReturn(session) : undefined} returnLabel={origin?.returnLabel}>
        {!client ? <p role="status">The results service is unavailable.</p> : <>
          <p role="status" aria-busy={read.state === "loading"}>
            {read.state === "loading" && "Checking this session’s results…"}
            {read.state === "error" && (session
              ? "Could not refresh. Showing the last results received for this session."
              : "Could not load results for this session. Try again.")}
            {read.state === "missing" && "This session is unavailable for the selected class."}
            {read.state === "ready" && (ended ? "Student access has ended." : "Student access is still open.")}
          </p>
          <button type="button" className="lp-button" onClick={refresh} disabled={read.state === "loading"}>
            {read.state === "error" ? "Retry session results" : "Refresh session results"}
          </button>
        </>}
        {session && <>
          <h2>{activity}{className ? ` · ${className}` : ""}</h2>
          {session.mock ? <button type="button" className="lp-button lp-button-primary" onClick={() => onOpenMock(session)}>Open Adaptive Literacy Test results</button> : <>
            <p>{completions} of {members.length} completions confirmed{cyclePractice ? ` · ${received} practice ${received === 1 ? "result" : "results"} received` : ""}.</p>
            {cyclePractice && ended && <p>Results saved by a device can arrive after the session ends. Refresh to check again.</p>}
            {cyclePractice && <StudentCycleResultsExport members={members} students={students} />}
            <ul className="teacher-focus-results-list">
              {members.map(member => (
                <li key={member.student_id}>
                  <strong>{names.get(member.student_id) || "Student"}</strong>
                  {cyclePractice && <span>{memberCyclePracticeTitle(member)}</span>}
                  <span>{ended ? focusResultStatus(member, cyclePractice) : studentSessionOperationalState(member)}</span>
                  {member.cycle_practice_result && <StudentCycleResultDetails result={member.cycle_practice_result} />}
                </li>
              ))}
            </ul>
          </>}
        </>}
      </TeacherSessionFrame>
    </TeacherPageShell>
  );
}

function focusResultStatus(member, cyclePractice) {
  const result = member.cycle_practice_result;
  if (result?.status === "incomplete") return "Partial result received";
  if (result) return "Result received";
  if (member.content_ok === false) return "Content unavailable";
  if (member.status === "completed") return cyclePractice ? "Completion confirmed · result not received" : "Completion confirmed";
  return "Unfinished · no completion received";
}
