import { useEffect, useMemo, useRef, useState } from "react";
import { TeacherPageShell, TeacherPageHeader, TeacherFilterBar } from "./teacher/ui/TeacherPrimitives.jsx";
import { presentationCycleOptions, presentationDayPlan, presentationLessonTiming, openCyclePresentation, PRESENTATION_DAYS } from "../utils/present/presentationBuilder.js";
import { readPresentWorkspaceState, readSavedPresentWorkspaceState, rememberPresentWorkspaceState } from "../utils/present/presentWorkspaceState.js";
import { teacherIntentHash } from "../appState/appViewHelpers.js";
import { APP_VIEWS } from "../appState/appViews.js";
import "../styles/worksheets.css";
import "../styles/present.css";

export function PresentPage({ classId = "", currentCycleId = "", ...props }) {
  return <DailyPresentPage key={`${classId || "unscoped"}:${currentCycleId}`} classId={classId} currentCycleId={currentCycleId} {...props} />;
}

function DailyPresentPage({ classId, currentCycleId, onBack, onStartStudentSession }) {
  const cycles = useMemo(() => presentationCycleOptions().filter(item => item.type !== "assessment"), []);
  const [initial] = useState(() => readPresentWorkspaceState({ classId, currentCycleId, cycleOptions: cycles }));
  const [cycleId, setCycleId] = useState(initial.cycleId);
  const [day, setDay] = useState(initial.day);
  const [discussion, setDiscussion] = useState(true);
  const fullTiming = useMemo(() => cycleId ? presentationLessonTiming(cycleId, day) : null, [cycleId, day]);
  const timing = useMemo(() => discussion && cycleId
    ? presentationLessonTiming(cycleId, day, { discussion })
    : fullTiming, [cycleId, day, discussion, fullTiming]);
  const objective = cycleId && presentationDayPlan(cycleId, day).objective;
  const [savedLesson, setSavedLesson] = useState(() => readSavedPresentWorkspaceState({ classId, cycleOptions: cycles }));
  const [notice, setNotice] = useState("");
  const [presentedCycleId, setPresentedCycleId] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState("");
  const fallbackRef = useRef("");
  const fallbackCycleRef = useRef("");
  const exportRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  useEffect(() => () => exportRef.current?.abort(), []);
  useEffect(() => () => { if (fallbackRef.current) URL.revokeObjectURL(fallbackRef.current); }, []);

  async function downloadPowerPoint() {
    const controller = new AbortController();
    exportRef.current = controller;
    setExporting(true);
    setFallbackUrl("");
    setNotice("Preparing the PowerPoint…");
    try {
      const { downloadPresentationPowerPoint } = await import("../utils/present/presentationPowerPoint.js");
      await downloadPresentationPowerPoint(cycleId, { day, signal: controller.signal, onProgress: setNotice });
      setNotice("PowerPoint downloaded. Open it in PowerPoint and choose Slide Show. On Mac, choose Pointer Options → Visible for the activity buttons.");
    } catch (error) {
      if (error.name !== "AbortError") setNotice(error.message || "The PowerPoint could not download. Please try again.");
    } finally {
      if (!controller.signal.aborted) setExporting(false);
      exportRef.current = null;
    }
  }

  function present() {
    setNotice("");
    setFallbackUrl("");
    if (fallbackRef.current) URL.revokeObjectURL(fallbackRef.current);
    fallbackRef.current = "";
    try {
      const teachHash = teacherIntentHash({ appView: APP_VIEWS.TEACHER_RESOURCES, classId });
      const returnHash = classId ? `${teachHash}&presentedCycle=${encodeURIComponent(cycleId)}` : teachHash;
      const result = openCyclePresentation(cycleId, { day, discussion, startIndex: 0, returnHash });
      const lesson = { cycleId, day, format: "core", preview: 0 };
      if (rememberPresentWorkspaceState(classId, lesson)) setSavedLesson(lesson);
      if (!result.ok) {
        fallbackRef.current = result.url || "";
        fallbackCycleRef.current = lesson.cycleId;
        setFallbackUrl(result.url || "");
        setNotice("Your browser blocked the presentation window. Open it here.");
      } else {
        setPresentedCycleId(lesson.cycleId);
      }
    } catch {
      setNotice("The presentation could not open. Please try again.");
    }
  }

  return <TeacherPageShell className="ws-page pr-page pr-daily-page" product="present" intent="resources" data-teacher-route="present">
    {onBack && <nav className="ws-route-nav" aria-label="Present navigation"><button className="ws-back" type="button" onClick={onBack}>← Back to Teach</button></nav>}
    <TeacherPageHeader title="Present" />
    <p className="ws-context">{initial.cycleId ? `Current class cycle: ${cycles.find(item => item.id === currentCycleId)?.label}.` : "Choose a cycle for this lesson. The class teaching cycle is not set."} {cycleId && cycleId !== currentCycleId && "Your choice applies to this lesson only."}</p>
    {savedLesson && <p className="ws-note">Saved lesson: {cycles.find(item => item.id === savedLesson.cycleId)?.label}, {PRESENTATION_DAYS.find(item => item.value === savedLesson.day)?.label}. <button type="button" className="ws-ghost" disabled={exporting} onClick={() => { setCycleId(savedLesson.cycleId); setDay(savedLesson.day); setFallbackUrl(""); setNotice("Saved lesson selected. Present opens it from the beginning."); }}>Use saved lesson</button></p>}
    <TeacherFilterBar className="pr-daily-chooser" label="Choose your daily presentation">
      <label htmlFor="present-cycle">Cycle<select aria-label="Cycle" id="present-cycle" value={cycleId} disabled={exporting} onChange={event => { setCycleId(event.target.value); setNotice(""); }}>
        <option value="">Choose a cycle</option>{cycles.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <label htmlFor="present-day">Day<select aria-label="Day" id="present-day" value={day} disabled={exporting} onChange={event => { setDay(event.target.value); setNotice(""); }}>
        {PRESENTATION_DAYS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select></label>
    </TeacherFilterBar>
    <div className="pr-launch-options" aria-live="polite">
      <div className="pr-launch-row">
        <div>
          <h2>{cycleId ? objective : "Choose a cycle to start"}</h2>
          {timing && <p id="pr-online-time">About {Math.ceil(timing.priorityWithWaitSeconds / 60)} min{timing.extraSlideCount > 0 ? " · Priority rounds" : " · Complete lesson"}</p>}
          <label className="pr-discussion">
            <input type="checkbox" checked={discussion} disabled={exporting} onChange={event => setDiscussion(event.target.checked)} />
            Leave time to talk and try again
          </label>
        </div>
        <button className="ws-primary pr-present" type="button" onClick={present}
          aria-describedby={timing ? "pr-online-time" : undefined} disabled={!cycleId || exporting}>Present</button>
      </div>
      <div className="pr-launch-row">
        <div>
          <h2>Offline PowerPoint</h2>
          {timing && <p id="pr-offline-time">About {Math.round(fullTiming.estimatedMinutes)} min · All rounds, pictures and sound</p>}
        </div>
        <button className="ws-ghost pr-download" type="button" onClick={downloadPowerPoint}
          aria-describedby={timing ? "pr-offline-time" : undefined} disabled={!cycleId || exporting}>{exporting ? "Preparing PowerPoint…" : "Download PowerPoint"}</button>
      </div>
    </div>
    {timing && <details className="pr-notes">
      <summary>Timing and teaching tips</summary>
      <p>Estimated teaching time is based on {timing.responseSeconds + timing.extraThinkingSeconds} seconds per turn, including {timing.extraThinkingSeconds} extra seconds to think. Finish after the third story question.</p>
      {timing.extraSlideCount > 0 && <p>Next slide skips {timing.extraSlideCount} optional {timing.extraSlideCount === 1 ? "slide" : "slides"} in the browser. Open Slides for extra practice.</p>}
      <p>In PowerPoint, choose Slide Show and use the on-screen buttons. You control reading time and card comparisons. Follow the arrows with the pen for writing practice.</p>
    </details>}
    {initial.cycleId && cycleId !== currentCycleId && <button className="ws-ghost" type="button" disabled={exporting} onClick={() => { setCycleId(initial.cycleId); setDay(initial.day); setFallbackUrl(""); setNotice(""); }}>Use current class lesson</button>}
    {classId && presentedCycleId && onStartStudentSession && (
      <button className="ws-ghost" type="button" onClick={() => onStartStudentSession([], {
        purpose: "practise",
        target: "cycle_practice",
        cycleId: presentedCycleId,
        returnView: APP_VIEWS.TEACHER_RESOURCES
      })}>
        Practise {cycles.find(item => item.id === presentedCycleId)?.label}
      </button>
    )}
    {notice && <p className="ws-note" role="status">{notice}{fallbackUrl && <> <a href={fallbackUrl} target="_blank" rel="noreferrer" onClick={() => setPresentedCycleId(fallbackCycleRef.current)}>Open presentation</a></>}</p>}
  </TeacherPageShell>;
}
