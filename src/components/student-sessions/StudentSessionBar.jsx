import { useState } from "react";
import { studentSessionOperationalState, memberCyclePracticeTitle, sessionCyclePracticeTitle } from "../../utils/cyclePracticeReporting.js";
import { TeacherSessionFrame } from "../teacher/sessions/TeacherSessionFrame.jsx";
import { sessionActivityLabel, teacherSessionModel, prioritySessionMembers } from "../../utils/teacherSessionModel.js";
import { StudentCycleResultDetails, StudentCycleResultsExport } from "./StudentCycleResultDetails.jsx";

import { STUDENT_ADVENTURE_MAP_MODES } from "../../policy/studentFocusAssignments.js";
import { STUDENT_FOCUS_END_ACTIONS } from "../../policy/studentFocusExit.js";
import {
  STUDENT_FOCUS_TARGETS,
} from "../../policy/studentFocusTargets.js";

export function StudentSessionBar({ session, members = [], students = [], connection = "idle", onEnd, onOpenMock, onOpenResults, onReturn, returnLabel = "Return to class" }) {
  const [endingAction, setEndingAction] = useState("");
  const [message, setMessage] = useState("");
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [phase, setPhase] = useState("live");
  if (!session) return null;
  const names = new Map(students.map(student => [student.id, student.name]));
  const connected = members.filter(member => member.connected).length;
  const completed = members.filter(member => member.status === "completed").length;
  const contentUnavailable = members.filter(member => ["Content unavailable", "Media unavailable"].includes(studentSessionOperationalState(member))).length;
  const waiting = members.filter(member => studentSessionOperationalState(member) === "Waiting for connection").length;
  const incomplete = members.filter(member => studentSessionOperationalState(member) === "Assessment incomplete").length;
  const resolvedConfig = members.find(member => member?.resolved_config)?.resolved_config || {};
  const mapTitle = resolvedConfig.map_mode === STUDENT_ADVENTURE_MAP_MODES.EACH_CHILD_CURRENT
    ? "Each student's current space"
    : resolvedConfig.map_mode === STUDENT_ADVENTURE_MAP_MODES.ONE_SPACE_FOR_EVERYONE
      ? `One space for everyone · ${resolvedConfig.space_name || "Map space"}${resolvedConfig.cycle_number ? `, Cycle ${resolvedConfig.cycle_number}` : ""}`
      : "";
  const exactTitle = session.target === STUDENT_FOCUS_TARGETS.ASSIGNED_BOOK
    ? resolvedConfig.book_title
    : session.target === STUDENT_FOCUS_TARGETS.ARCADE_GAME
      ? resolvedConfig.game_title
      : session.target === STUDENT_FOCUS_TARGETS.ADVENTURE_MAP
        ? mapTitle
        : session.target === STUDENT_FOCUS_TARGETS.CYCLE_PRACTICE
          ? sessionCyclePracticeTitle(members)
        : "";
  const model = teacherSessionModel({ protocol: session.mock ? "mock" : "focus", session, members, connection });
  const audienceLabel = (session.selection_scope || session.audience) === "whole_class"
    ? "Whole class"
    : "Selected students";

  async function end(endAction) {
    if (endingAction) return;
    setEndingAction(endAction);
    setMessage("");
    try {
      const ended = await onEnd?.(endAction);
      if (ended === false) setMessage("The session could not be ended. Check the connection and try again.");
    } catch {
      setMessage("The session could not be ended. Check the connection and try again.");
    } finally {
      setEndingAction("");
    }
  }

  return (
    <aside className={`student-session-bar${session.target === STUDENT_FOCUS_TARGETS.CYCLE_PRACTICE ? " student-session-cycle-bar" : ""}`} aria-label="Active student session">
      <div className="student-session-bar-summary">
        <span className="student-session-live">{model.stateLabel}</span>
        <strong>{session.mock ? "Adaptive Literacy Test" : sessionActivityLabel(session.target, resolvedConfig)}{exactTitle ? `: ${exactTitle}` : ""}</strong>
        <span>{audienceLabel} · {members.length} assigned · {connected} connected · {completed} finished{contentUnavailable ? ` · ${contentUnavailable} content unavailable` : ""}{waiting ? ` · ${waiting} waiting for connection` : ""}{incomplete ? ` · ${incomplete} assessment incomplete` : ""}</span>
        {connection === "reconnecting" && <span className="student-session-reconnecting">Reconnecting…</span>}
      </div>
      {!session.mock && <button className="lp-button lp-button-secondary" type="button" aria-expanded={workspaceOpen} onClick={() => setWorkspaceOpen(open => !open)}>{workspaceOpen ? "Close session details" : "Open session"}</button>}
      {workspaceOpen && !session.mock && <TeacherSessionFrame phase={phase} protocol="focus" onPhaseChange={setPhase} availablePhases={["live", "results"]} audience={audienceLabel} students={prioritySessionMembers(members).map(member => ({id: member.student_id, name: names.get(member.student_id) || "Student"}))} onReturn={onReturn} returnLabel={returnLabel}>
      <p role="status">{model.receiptLabel}. {phase === "results" ? "Only received results appear below; finishing an activity is not a guarantee that every answer has arrived." : "Connection and content problems appear first."}</p>
      {phase === "results" && onOpenResults && <button type="button" className="lp-button" onClick={onOpenResults}>View saved results</button>}
      <details open>
        <summary>Students</summary>
        <ul>
          {prioritySessionMembers(members).map(member => (
            <li key={member.student_id} className={member.cycle_practice_result ? "student-session-cycle-result" : undefined}>
              <span>{names.get(member.student_id) || "Student"}</span>
              {session.target === STUDENT_FOCUS_TARGETS.CYCLE_PRACTICE && <span>{memberCyclePracticeTitle(member)}</span>}
              <strong>{studentSessionOperationalState(member)}</strong>
              {member.cycle_practice_result && (
                <StudentCycleResultDetails result={member.cycle_practice_result} />
              )}
            </li>
          ))}
        </ul>
      </details>
      </TeacherSessionFrame>}
      <div className="student-session-bar-actions">
        {session.mock && onOpenMock && <button className="lp-button lp-button-secondary" type="button" onClick={onOpenMock}>Adaptive Literacy Test controls &amp; results</button>}
        {session.target === STUDENT_FOCUS_TARGETS.CYCLE_PRACTICE && <StudentCycleResultsExport members={members} students={students} />}
        {!session.mock && model.canEnd && <><button
          className="lp-button lp-button-secondary"
          disabled={Boolean(endingAction)}
          onClick={() => end(STUDENT_FOCUS_END_ACTIONS.RETURN_HOME)}
          type="button"
        >
          {endingAction === STUDENT_FOCUS_END_ACTIONS.RETURN_HOME ? "Ending session…" : "End session"}
        </button>
        <button
          className="lp-button lp-button-primary student-session-switch-button"
          disabled={Boolean(endingAction)}
          onClick={() => end(STUDENT_FOCUS_END_ACTIONS.STUDENT_PICKER)}
          type="button"
        >
          {endingAction === STUDENT_FOCUS_END_ACTIONS.STUDENT_PICKER ? "Ending and switching…" : "End & switch students"}
        </button></>}
      </div>
      {message && <p role="alert">{message}</p>}
    </aside>
  );
}
