import { useEffect, useId, useRef, useState } from "react";
import { literacyMockResponseProfile } from "../../utils/literacyMockResponseProfile.js";
import { hasLiteracySupport, literacyEvidenceConditions } from "../../utils/literacyEvidence.js";
import { LiteracyMockFreshAction } from "./LiteracyMockFreshAction.jsx";
import { LiteracyMockImage } from "./LiteracyMockImage.jsx";
import { TeacherDataTable, TeacherFilterBar } from "../teacher/ui/TeacherPrimitives.jsx";
import { literacyMockWorkingSummary, literacyMockAccuracyText } from "../../utils/literacyMockWorkingSummary.js";
import { literacyMockAnswerText, literacyMockResponseText, literacyMockReportConditions } from "../../utils/literacyMockReport.js";

import { LITERACY_MOCK_BAND_NAMES } from '../../policy/literacyMockAdaptivePolicy.js';

const dateText = value => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Date not recorded";
const EVIDENCE_LABELS = { independent: "Independent first response", supported: "Help recorded — separate evidence", familiar: "Familiar or repeated question", content_invalid: "Question withdrawn — unscored", media_failed: "Media unavailable — unscored", skipped: "Skipped — unscored", incomplete: "Incomplete evidence — excluded", unscored: "Unscored response" };

// The same skill and band sometimes cover different tasks. Keep the
// distinction visible before the teacher opens the individual answers.
const taskLabels = {
  integrate_printed_topic_against_details: 'Choose the main idea',
  'select-relevant-details': 'Choose two supporting details',
  interpret_one_context: 'Choose the meaning in a sentence',
  meaning_at_named_occurrence: 'Infer the meaning from an action or result',
  resolve_competing_contexts: 'Distinguish two meanings of a word',
  match_competing_contextual_meanings: 'Match meanings using two sets of clues',
};
const formatLabels = {
  choice: 'Choose one answer', multi_select: 'Choose several answers', select_text: 'Select a word in the text',
  match: 'Match pairs', order: 'Put in order', build_word: 'Spell a word',
};

function comparisonHeading({ label, adaptiveAreaBand, level, conditions }) {
  const demand = Number.isInteger(adaptiveAreaBand) ? LITERACY_MOCK_BAND_NAMES[adaptiveAreaBand] : `Level ${level}`;
  const task = taskLabels[conditions.operation] || formatLabels[conditions.format];
  return [label, demand, task].filter(Boolean).join(' · ');
}

function ResponseProfile({ pupil }) {
  const { tasks, orders } = literacyMockResponseProfile(pupil);
  if (!tasks.length) return null;
  return <details className="literacy-mock-response-profile">
    <summary>What did the child read, hear or see?</summary>
    <p>These counts describe independent first answers in this sitting. A spoken direction alone does not count as listening practice.</p>
    <ul>{tasks.map(({label, count}) => <li key={label}>{label} · {count}</li>)}</ul>
    {orders.length > 0 && <>
      <strong>Choice order</strong>
      <p>For single choices with a saved order, compare how often each option was picked with how often it was correct. Counts run from the first option to the last.</p>
      {orders.map(order => <p key={order.size}><strong>{order.size} options · {order.total} {order.total === 1 ? "question" : "questions"}</strong><br/>
        Picked &nbsp; {order.selected.join(" / ")}<br/>Correct option &nbsp; {order.keys.join(" / ")}</p>)}
      <p>Choosing the same position can happen by chance. It does not tell us why the child chose it.</p>
    </>}
    <p>On another day, check the same skill with a new example and the same kind of support. For a choice task, move the correct option. For reading, let the child try the print before you read it aloud.</p>
  </details>;
}

function QuestionEvidence({ response, compact = false }) {
  const snapshot = response.itemSnapshot || {};
  const conditions = literacyMockReportConditions(response);
  const selected = Array.isArray(response.selected) ? response.selected : [response.selected];
  const rationales = [...new Set(selected.map(value => {
    const choice = snapshot.choices?.find(option => option.id === value || option.value === value || option.label === value);
    return snapshot.distractorRationales?.[value] || snapshot.distractorRationales?.[choice?.value] || snapshot.distractorRationales?.[choice?.label];
  }).filter(Boolean))];
  return <div className="literacy-mock-evidence">
    <p>{snapshot.prompt || snapshot.question || "Question wording not recorded"}</p>
    {!compact && snapshot.targetWord && <p>Target: {snapshot.targetWord}</p>}
    {(!compact || snapshot.format === 'select_text') && (snapshot.passage || snapshot.sentence) && <blockquote>{literacyMockAnswerText(snapshot.passage || snapshot.sentence)}</blockquote>}
    {!compact && (snapshot.image || snapshot.choices?.some(choice => choice.image)) && <div className="literacy-mock-evidence-pictures">{snapshot.image && <LiteracyMockImage src={snapshot.image} alt={snapshot.imageAlt || "Question picture"} />}{snapshot.choices?.filter(choice => choice.image).map(choice => <figure key={choice.id}><LiteracyMockImage src={choice.image} alt={choice.imageAlt || choice.label} role="choice" /><figcaption>{choice.label}</figcaption></figure>)}</div>}
    <p><strong>Response:</strong> {literacyMockResponseText(response.selected, snapshot)} · <strong>{response.contentIssue ? 'Original key:' : 'Expected:'}</strong> {literacyMockResponseText(snapshot.expected ?? snapshot.answer ?? response.expected, snapshot)}</p>
    {response.contentIssue && <p><strong>Question withdrawn:</strong> {response.contentIssue.reason} The original record is preserved. This question does not count as a success or an error.</p>}
    {snapshot.adaptiveDemand?.requires && <p><strong>Sampled task:</strong> {snapshot.adaptiveDemand.requires}</p>}
    {snapshot.demandCeiling && <p><strong>Task demand:</strong> {snapshot.ceilingReason || 'This task checks a fixed operation. Further evidence uses fresh examples at the same demand.'} This describes the task, not a limit on the learner. {snapshot.ceilingNextTask}</p>}
    {!response.contentIssue && snapshot.explanation && <p><strong>Why this answer:</strong> {snapshot.explanation}</p>}
    {!response.contentIssue && rationales.length > 0 && <div><strong>What the selected alternative may indicate:</strong>{rationales.map(value => <p key={value}>{value}</p>)}<small>This is an item-level possibility. Confirm it with a fresh example before drawing a conclusion.</small></div>}
    <small>Construct: {conditions.construct} · {conditions.modality} · {conditions.support} · {conditions.administration}</small>
    <small>{dateText(response.serverReceivedAt)}{response.sourceSessionId && ` · Session ${response.sourceSessionId}`} </small>
    <small>{Number.isInteger(snapshot.adaptiveAreaBand) ? `Sampled demand: ${LITERACY_MOCK_BAND_NAMES[snapshot.adaptiveAreaBand]}` : `Level ${response.level || 'not recorded'}`} · {EVIDENCE_LABELS[response.classification] || "Unscored"}{response.classification === "independent" ? response.isCorrect ? " · Correct" : " · To revisit" : ""}{response.recent === false ? " · Historical sample" : ""}</small>
    {!compact && <small>Question {response.questionId} · {response.knownFamiliar == null ? "Earlier familiarity unknown" : response.knownFamiliar ? "Known prior practice" : "No known prior practice"}{Number.isFinite(response.responseTimeMs) ? ` · ${Math.round(response.responseTimeMs / 1000)} seconds for this response` : ""}</small>}
  </div>;
}

function ClassroomCheck({ skill, response }) {
  if (!skill) return null;
  const conditions = response ? literacyMockReportConditions(response) : null;
  return <details><summary>Classroom check for {skill.label}</summary>
    <p>{skill.suggestion}</p>
    {conditions && <p>Use a new example of this operation. Keep the same access conditions ({conditions.modality}).</p>}
    <p>Record what the child did independently in your classroom notes. This activity creates no test result.</p>
  </details>;
}

function EvidenceActions({ response, studentId, skill, onFreshCheck, loadFreshCapacity, onRecordAssistance, disabled }) {
  const assisted = hasLiteracySupport(response);
  return <div className="literacy-mock-evidence-actions">
    {onFreshCheck && <LiteracyMockFreshAction key={`${studentId}:${response.sourceSessionId}:${response.questionId}`} studentId={studentId} sourceSessionId={response.sourceSessionId} questionId={response.questionId} loadCapacity={loadFreshCapacity} disabled={disabled} onPrepare={() => onFreshCheck(studentId, response.questionId, response.sourceSessionId)}>Prepare a fresh check</LiteracyMockFreshAction>}
    {!onFreshCheck && !response.contentIssue && <ClassroomCheck skill={skill} response={response} />}
    {onRecordAssistance && <details><summary>Record or review assistance</summary>
      <p>{literacyEvidenceConditions(response).support}. Record what happened, including help given without a child request. Reading a protected reading item or suggesting an answer counts as answer assistance.</p>
      {assisted && <p>Answer assistance stays recorded for this first response. A later access-only entry cannot make it independent.</p>}
      <div className="literacy-mock-controls">{[['none', 'No assistance needed'], ['access', 'Controls or access only'], ['answer', 'Help with the answer']].map(([value, label]) =>
        <button key={value} type="button" disabled={disabled || (assisted && value !== 'answer')} onClick={() => onRecordAssistance(studentId, response.questionId, value, response.sourceSessionId)}>{label}</button>)}</div>
    </details>}
  </div>;
}

function SampledDemand({ view }) {
  const observation=view.boundaryObservation;
  return <>
    {view.stage.label}
    {view.lastSample?.historical && <small>Historical sample · {dateText(view.lastSample.observedAt)}</small>}
    {observation && <small>{observation.label}</small>}
    {(view.levels.length>0 || !observation) && <small>{view.levels.map(level=>`${level.label} · ${level.correct} of ${level.answered} correct`).join(' · ') || 'No independent sample'}</small>}
    {(view.sampledTasks.length > 0 || observation?.answered>0) && <details>
      <summary>{observation ? 'Tasks and stopping evidence' : `Tasks sampled (${view.sampledTasks.length})`}</summary>
      {observation && <><p>{observation.detail}</p>{observation.historical && <p>These are historical observations. Collect new independent evidence for a current teaching decision.</p>}{observation.unsampledBands.length > 0 && <p>No independent answers at: {observation.unsampledBands.map(band=>band.label).join(', ')}. These demands have no independent result here.</p>}</>}
      <p>These counts describe the questions answered independently. A sampled band, including a correct answer, does not establish an ability level or cover every skill in this area.</p>
      {view.sampledTasks.length > 0 && <ul>{view.sampledTasks.map(task=><li key={task.id}><strong>{task.skillLabel} · {task.bandLabel}</strong><p>{task.operationLabel}</p><small>{task.correct} of {task.answered} independent answers correct · {task.incorrect} to revisit{task.currentAnswered===0 ? ' · Historical evidence' : ''}</small></li>)}</ul>}
    </details>}
  </>;
}

export function LiteracyMockReport({ report, receiptStates, initialStudentId = "", studentId: controlledStudentId, onStudentChange, onFreshCheck, onEntryCheck, loadFreshCapacity, onRecordAssistance, actionDisabled = false }) {
  const titleId = useId();
  const [studentId, setStudentId] = useState(initialStudentId);
  const [selected, setSelected] = useState({});
  const [filter, setFilter] = useState("all");
  const pupilHeading = useRef(null);
  const classHeading = useRef(null);
  const rowButtons = useRef(new Map());
  const focusTarget = useRef(null);
  const pupil = report?.pupils.find(row => row.studentId === (controlledStudentId ?? studentId)) || null;
  const activeStudentId = pupil?.studentId;
  useEffect(() => {
    const target = focusTarget.current;
    if (!target) return;
    const element = activeStudentId ? pupilHeading.current
      : rowButtons.current.get(target.returnTo) || classHeading.current;
    if (element) {
      focusTarget.current = null;
      element.focus();
    }
  }, [activeStudentId]);
  if (!report) return null;
  const selectPupil = id => {
    if (id === (activeStudentId || "")) return;
    focusTarget.current = { returnTo: activeStudentId };
    setStudentId(id);
    onStudentChange?.(id);
  };
  const summary = pupil ? literacyMockWorkingSummary(pupil) : null;
  const shownSkills = pupil ? report.totalSkills - pupil.notOfferedSkills : 0;
  const skillFor = response => pupil.skills.find(skill => skill.id === response.skillId);
  const receiptFor = row => receiptStates?.get(row.studentId) ?? row.member?.receipt_state;
  const awaitingUpload = row => receiptFor(row) === "awaiting_connection";
  const followUp = row => row.revisit.length > 0 || row.mediaFailureCount > 0
    || report.needsSample?.some(sample => sample.studentId === row.studentId);
  const visiblePupils = report.pupils.filter(row => filter === "all"
    || (filter === "pending" ? awaitingUpload(row) : followUp(row)));
  function receiptLabel(row) {
    if (receiptFor(row) === 'expired') return 'Upload window expired · server answers only';
    if (receiptFor(row) === 'awaiting_connection') return 'Waiting for upload';
    if (!row.run) return 'No sitting received';
    if (row.run.status !== 'completed') return 'Collection in progress';
    if (row.planned === null) return 'Sitting received · length not recorded';
    return row.answered === row.planned ? 'Full sitting received' : 'Partial sitting received';
  }
  return <section className="literacy-mock-report" aria-labelledby={titleId}>
    <header><p className="panel-label">Adaptive Literacy Test</p><h3 id={titleId} tabIndex={-1}>Test results</h3><p>See what each child answered independently and choose a classroom follow-up.</p><details><summary>How to read these results</summary><p>{report.note}</p></details></header>
    <TeacherFilterBar label="Adaptive Literacy Test report view">
      <label>Report for<select value={pupil?.studentId || ""} onChange={event => selectPupil(event.target.value)}>
        <option value="">Whole class</option>
        {report.pupils.map(row => <option key={row.studentId} value={row.studentId}>{row.name}</option>)}
      </select></label>
      {!pupil && <label>Show<select value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="all">All pupils</option>
        <option value="pending">Waiting for upload</option>
        <option value="follow_up">Needs a follow-up</option>
      </select></label>}
    </TeacherFilterBar>
    {pupil ? <>
      <h4 tabIndex={-1} ref={pupilHeading}>{pupil.name} — test results</h4>
      <button type="button" onClick={() => selectPupil("")}>Back to class results</button>
      {['expired', 'awaiting_connection'].includes(receiptFor(pupil)) && <p role="status">{receiptLabel(pupil)}.</p>}
      {pupil.run?.status !== "completed" && <p role="status">Results received so far. The working profile can change as more answers arrive.</p>}
      {pupil.planned > 0 && <p><strong>{pupil.answered===pupil.planned ? `All ${pupil.planned} questions answered.` : `${pupil.answered} of ${pupil.planned} questions answered.${pupil.run?.status==='completed' ? ' Partial sitting.' : ''}`}</strong></p>}
      {summary.boundaryAdaptive && <p>{pupil.maximumPlanned > 0 ? `This sitting can use up to ${pupil.maximumPlanned} questions. ` : 'The question count varies. '}Each area stops after repeated observations or its sample limit. A shorter completed sitting is expected.</p>}
      {summary.observedSuccess && <p><strong>What went well:</strong> {summary.observedSuccess.label} tasks — {summary.observedSuccess.count} independent {summary.observedSuccess.count===1 ? 'answer' : 'answers'} correct in this sitting.</p>}
      <dl className="literacy-mock-metrics literacy-mock-result-summary">
        <div><dt>Observed task demand</dt><dd>{summary.stage.label}</dd></div>
        <div><dt>Independent sample</dt><dd>{summary.accuracy.answered ? `${summary.accuracy.answered} ${summary.accuracy.answered === 1 ? 'answer' : 'answers'}` : 'Not measured'}</dd><small>{summary.accuracy.answered ? `${pupil.areas.filter(area => area.independent > 0).length} of ${pupil.areas.length} areas with independent evidence` : 'No independent scored answers received.'}</small>{summary.helped.answered+summary.familiar.answered+summary.unscored>0 && <small>{[[summary.helped.answered,'helped'],[summary.familiar.answered,'familiar/repeated'],[summary.unscored,'unscored']].filter(([count])=>count>0).map(([count,label])=>`${count} ${label}`).join(' · ')} kept separate</small>}</div>
        <div><dt>Next teaching step</dt><dd>{summary.nextStep}</dd></div>
      </dl>
      <p>{summary.stage.detail} </p>
      <ResponseProfile pupil={pupil} />
      <details><summary>How to read the evidence</summary><p>Each area shows the actual demand and independent observations. Helped answers, known-familiar or repeated questions, skipped work, withdrawn questions and technical failures stay separate.</p>{report.areaAdaptive ? <p>First steps, Starter and later bands describe local task demands. Use comparable samples within an area for teaching decisions.</p> : <p>Working levels use the app’s shared evidence rules separately for Foundation and Challenge tasks. Only sampled skills contribute to the observations.</p>}<p>Helped answers: {literacyMockAccuracyText(summary.helped)}. Familiar or repeated answers: {literacyMockAccuracyText(summary.familiar)}.</p>{summary.priorExposureUnknown > 0 && <p>Earlier familiarity is unknown for {summary.priorExposureUnknown} of these independent answers. A question may be familiar even when its history has no exposure record.</p>}</details>
      {pupil.mediaFailureCount > 0 && <p className="literacy-mock-notice">{pupil.mediaFailureCount} {pupil.mediaFailureCount === 1 ? "question presentation was" : "question presentations were"} affected by unavailable media. These events did not use an answer slot or create a skill result.</p>}
      {pupil.withdrawnQuestionCount > 0 && <p className="literacy-mock-notice">{pupil.withdrawnQuestionCount} {pupil.withdrawnQuestionCount === 1 ? 'question was' : 'questions were'} withdrawn after a content check. Saved responses remain visible and are excluded from successes, errors and teaching suggestions.</p>}
      <TeacherDataTable label={`${pupil.name}: ${report.areaAdaptive ? 'literacy areas' : 'four literacy areas'}`} className="literacy-mock-table">
        <caption>Sampled demand and independent accuracy across literacy areas</caption>
        <thead><tr><th scope="col">Area</th><th scope="col">Sampled demand</th><th scope="col">Correct independently</th><th scope="col">Next step / evidence</th></tr></thead>
        <tbody>{pupil.areas.map(area => { const view=literacyMockWorkingSummary(pupil,{domains:area.domains}); return <tr key={area.id}><th scope="row">{area.label}</th><td><SampledDemand view={view} /></td><td>{view.accuracy.answered ? `${view.accuracy.correct} of ${view.accuracy.answered} correct` : 'No independent answers'}<small>{area.supported} helped · {area.familiar} familiar · {area.unscored} unscored</small></td><td>{view.nextStep}<small>{area.offeredSkills} skills shown · {area.independentSkills} with independent answers</small></td></tr>; })}</tbody>
      </TeacherDataTable>
      <details><summary>Answer and coverage details</summary>      <dl className="literacy-mock-metrics">
        <div><dt>Questions answered</dt><dd>{pupil.answered}{pupil.planned !== null ? ` of ${pupil.planned}` : ""}</dd></div>
        <div><dt>Skills shown in this sitting</dt><dd>{shownSkills}</dd></div>
        <div><dt>Independent responses</dt><dd>{pupil.totals.independent}</dd></div>
        </dl>
      <p>More than one question can check the same skill. A sitting samples part of the full skill catalogue.</p>
<p>The {report.totalSkills} skills are the full catalogue, not a completion target for one sitting. Skills without a recorded question are not missing answers or weaknesses.</p><dl className="literacy-mock-metrics">
        <div><dt>Questions not reached</dt><dd>{pupil.notReachedItems ?? "Not recorded for this older session"}</dd></div>
        <div><dt>Seen without an answer</dt><dd>{pupil.presentedUnansweredItems ?? "Not recorded"}</dd></div>
        <div><dt>Skills without a recorded question in this sitting</dt><dd>{pupil.notOfferedSkills} of {report.totalSkills} catalogue skills</dd></div>
        <div><dt>Skills shown without an independent answer</dt><dd>{pupil.offeredWithoutIndependentResponse}</dd></div>
      </dl></details>
      <details><summary>Strengths and practice ideas</summary>
      <div className="literacy-mock-insights">
        <section><h4>What went well</h4>{pupil.strengths.length ? <ul>{pupil.strengths.slice(0, 3).map(skill => <li key={skill.id}><strong>{skill.label}</strong>: {skill.correct} correct independent {skill.correct === 1 ? "response" : "responses"}. {skill.incorrect > 0 && `${skill.incorrect} other responses to revisit.`}</li>)}</ul> : <p>No correct independent responses recorded yet. This does not establish a weakness.</p>}</section>
        <section><h4>Practise next</h4>{pupil.revisit.length ? <ul>{pupil.revisit.slice(0, 3).map(skill => <li key={skill.id}><strong>{skill.label}</strong>: {skill.incorrect} independent {skill.incorrect === 1 ? "response" : "responses"} to revisit.<p>Try a new example together to decide what to teach next.</p></li>)}</ul> : <p>No independent errors recorded. Sample other skills before drawing a broader conclusion.</p>}</section>
      </div>
      </details>
      <details className="literacy-mock-longitudinal"><summary>Comparable evidence across sessions</summary>
        <p>These patterns combine this session with earlier completed sessions of the same content version. We group recent independent answers only when the skill, task, demand, answer format, access and timing conditions match. Familiar, helped and unanswered work stays separate. Current suggestions use the latest comparable sample that meets the shared evidence minimum, keeping equally dated responses together. All dated observations remain visible. Use these observations to plan teaching.</p>
        {pupil.longitudinal?.available ? <p>Earlier history covers up to {pupil.longitudinal.historyCoverage?.limit ?? 20} completed sessions in the {pupil.longitudinal.windowDays}-day window before this session.{pupil.longitudinal.historyCoverage?.truncated && ' More earlier sessions exist than this view includes.'}</p> : <p>Earlier sessions were not supplied by this report service. Only this session is included.</p>}
        {pupil.longitudinal?.patterns.length ? pupil.longitudinal.patterns.map(pattern => <section key={pattern.id} className="literacy-mock-group-member">
          <h4>{comparisonHeading(pattern)}</h4><p>{pattern.conditions.construct} · {pattern.conditions.modality} · {pattern.conditions.administration}</p>
          <p>All dated observations: {pattern.correct} correct · {pattern.incorrect} to revisit · {pattern.responses.length} independent responses across {pattern.sessionCount} {pattern.sessionCount === 1 ? 'session' : 'sessions'}, from {dateText(pattern.firstObservedAt)} to {dateText(pattern.lastObservedAt)}.</p>
          <p>Latest comparable sample: {pattern.currentSample.correct} correct · {pattern.currentSample.incorrect} to revisit · {pattern.currentSample.responses.length} responses, from {dateText(pattern.currentSample.firstObservedAt)} to {dateText(pattern.currentSample.lastObservedAt)}. {pattern.teachingReviewEligible ? 'Enough current comparable evidence to consider a teaching group after reviewing these responses.' : pattern.conclusion.ready ? 'This latest sample does not suggest a teaching group. No proficiency judgment is made.' : pattern.conclusion.confidence.detail + '. More independent evidence is needed. Use a fresh example if one remains, or collect comparable evidence outside this finite practice bank.'}</p>
          <details><summary>Inspect the dated evidence</summary>{pattern.responses.map(response => <div key={`${response.sourceSessionId}:${response.questionId}:${response.index}`}><QuestionEvidence response={response} /><EvidenceActions response={response} studentId={pupil.studentId} skill={skillFor(response)} onFreshCheck={onFreshCheck} loadFreshCapacity={loadFreshCapacity} onRecordAssistance={onRecordAssistance} disabled={actionDisabled} /></div>)}</details>
        </section>) : <p>No recent independent observations are available for a comparable pattern.</p>}
        {pupil.longitudinal?.otherResponses?.length > 0 && <details><summary>Other earlier observations ({pupil.longitudinal.otherResponses.length})</summary><p>These saved responses are familiar, helped, unscored or outside the recent window. They do not count toward the independent patterns above.</p>{pupil.longitudinal.otherResponses.map(response => <div key={`${response.sourceSessionId}:${response.questionId}:${response.index}`}><QuestionEvidence response={response} /><EvidenceActions response={response} studentId={pupil.studentId} skill={skillFor(response)} onFreshCheck={onFreshCheck} loadFreshCapacity={loadFreshCapacity} onRecordAssistance={onRecordAssistance} disabled={actionDisabled} /></div>)}</details>}
      </details>
      <details><summary>All {report.totalSkills} skills and next steps</summary>
        <p>This is the full skill catalogue. A skill without a recorded question in this sitting has no result here; it is not a weakness or an unfinished question.</p>
        <TeacherDataTable label={`${pupil.name}: detailed skill evidence`} className="literacy-mock-table literacy-mock-skill-table">
          <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Skill</th><th role="columnheader" scope="col">Evidence by level</th><th role="columnheader" scope="col">Next evidence check</th></tr></thead>
          <tbody role="rowgroup">{pupil.skills.map(skill => <tr key={skill.id} role="row">
            <th role="rowheader" scope="row">{skill.label}<small>{skill.domainLabel}</small></th>
            <td role="cell"><strong className="literacy-mock-mobile-cell-label" aria-hidden="true">Evidence by level</strong>{skill.offered ? <>{skill.offeredWithoutIndependentResponse && <p>Shown without an independent answer.</p>}{skill.mediaFailureCount > 0 && <p>{skill.mediaFailureCount} media-unavailable presentations; no answer recorded.</p>}{skill.levels.map(level => <p key={level.level}>Level {level.level}: {level.correct} correct · {level.incorrect} to revisit · {level.supported + level.familiar + level.unscored} separate/unscored</p>)}<small>{skill.evidenceSufficiency.ready ? "Descriptive sample only; no proficiency judgment." : skill.evidenceSufficiency.reason}</small></> : "No recorded question in this sitting — no result"}</td>
            <td role="cell"><strong className="literacy-mock-mobile-cell-label" aria-hidden="true">Next evidence check</strong>{skill.offered ? "Check a fresh example at the same level and access conditions if one remains. Otherwise collect comparable evidence outside this practice bank." : "Check access to an entry-level example, then collect a first sample."}{!skill.offered && onEntryCheck && <LiteracyMockFreshAction key={`${pupil.studentId}:${report.session?.id}:${skill.id}`} studentId={pupil.studentId} sourceSessionId={report.session?.id} skillId={skill.id} loadCapacity={loadFreshCapacity} disabled={actionDisabled} onPrepare={() => onEntryCheck(pupil.studentId, skill.id)}>Prepare first sample: {skill.label}</LiteracyMockFreshAction>}{!onEntryCheck && !skill.offered && <ClassroomCheck skill={skill} />}</td>
          </tr>)}</tbody>
        </TeacherDataTable>
      </details>
      <details><summary>Question-by-question evidence ({pupil.responses.length})</summary>
        {pupil.responses.length ? <ol className="literacy-mock-response-list">{pupil.responses.map(response => <li key={`${response.questionId}:${response.index}`}><strong>{pupil.skills.find(skill => skill.id === response.skillId)?.label || "Skill needs review"}</strong><QuestionEvidence response={response} /><EvidenceActions response={response} studentId={pupil.studentId} skill={skillFor(response)} onFreshCheck={onFreshCheck} loadFreshCapacity={loadFreshCapacity} onRecordAssistance={onRecordAssistance} disabled={actionDisabled} /></li>)}</ol> : <p>No saved responses. Questions not reached do not count as errors.</p>}
      </details>
      {pupil.unansweredPresentations?.length > 0 && <details><summary>Seen without a saved answer ({pupil.unansweredPresentations.length})</summary><p>These questions were shown. No answer was saved, so they are not errors.</p><ul>{pupil.unansweredPresentations.map(value => <li key={value.questionId}><QuestionEvidence response={value} /><EvidenceActions response={{ ...value, sourceSessionId: report.session?.id }} studentId={pupil.studentId} skill={skillFor(value)} onFreshCheck={onFreshCheck} loadFreshCapacity={loadFreshCapacity} onRecordAssistance={onRecordAssistance} disabled={actionDisabled} /></li>)}</ul></details>}
      {pupil.mediaFailureCount > 0 && <details><summary>Media availability log ({pupil.mediaFailureCount})</summary>
        <p>Pictures or recordings were unavailable. These are technical events, separate from answers and teaching groups.</p>
        <ol className="literacy-mock-response-list">{pupil.mediaFailures.map(failure => <li key={`${failure.questionId}:${failure.index}`}>
          <strong>{pupil.skills.find(skill => skill.id === failure.skillId)?.label || "Skill not recorded"}</strong>
          <p>{failure.itemSnapshot?.prompt || "Question wording not recorded"}</p>
          <small>Question {failure.questionId} · Level {failure.level || "not recorded"} · Media unavailable — no answer recorded</small>
        </li>)}</ol>
      </details>}
    </> : <>
      <h4 tabIndex={-1} ref={classHeading}>Class results at a glance</h4>
      {visiblePupils.length === 0 && <p role="status">No pupils match this filter.</p>}
      <TeacherDataTable label="Class assessment summary" className="literacy-mock-table"><caption>Received answers, independent coverage and next steps for every child</caption><thead><tr><th scope="col">Student</th><th scope="col">Received answers</th><th scope="col">Independent evidence</th><th scope="col">Next teaching step</th></tr></thead><tbody>{visiblePupils.map(row=>{const view=literacyMockWorkingSummary(row);return <tr key={row.studentId}><th scope="row"><button type="button" aria-label={`View ${row.name}’s report`} ref={element => {
        if (element) rowButtons.current.set(row.studentId, element);
        else rowButtons.current.delete(row.studentId);
      }} onClick={()=>selectPupil(row.studentId)}>{row.name}</button></th><td>{row.answered}{row.planned!==null ? ` of ${row.planned}` : ''}<small>{receiptLabel(row)}</small></td><td>{row.areas.filter(area => area.independent > 0).length} of {row.areas.length} areas<small>{view.accuracy.answered} independent answers · {view.helped.answered} helped</small></td><td>{view.nextStep}</td></tr>;})}</tbody></TeacherDataTable>
      <h4>What to practise next</h4>
      <p>Open an area below to see children’s answers, then open a child’s report. Try a new example together before deciding what to teach.</p>
      <details><summary>How these suggestions are chosen</summary><p>This unselected review list uses recent independent errors from this session and the available earlier sessions, at the same skill, task demand and access conditions. A small sample calls for a fresh check, not a teaching group. Nothing creates a placement or saved group.</p></details>
      {report.reviewCandidates?.length ? <div className="literacy-mock-groups">{report.reviewCandidates.map(group => {
        const included = group.members.filter(member => selected[`${group.id}:${member.studentId}`]);
        const demand = Number.isInteger(group.adaptiveAreaBand) ? LITERACY_MOCK_BAND_NAMES[group.adaptiveAreaBand] : `Level ${group.level}`;
        return <details key={group.id}><summary>{comparisonHeading(group)} <span>{included.length} selected for teacher review</span></summary><p>{group.suggestion}</p><p>{group.conditions.administration}</p>
          {group.members.map(member => <section key={member.studentId} className="literacy-mock-group-member"><label><input type="checkbox" checked={Boolean(selected[`${group.id}:${member.studentId}`])} onChange={event => setSelected(previous => ({ ...previous, [`${group.id}:${member.studentId}`]: event.target.checked }))} /><strong>{member.name}</strong></label><p>All dated observations: {member.incorrectCount} recent {member.incorrectCount === 1 ? "error" : "errors"} · {member.independentCount} independent {member.independentCount === 1 ? "response" : "responses"} on this skill at {demand}. Latest comparable sample: {member.currentSample.correct} correct · {member.currentSample.incorrect} to revisit. {member.conclusion.ready ? "Enough comparable responses for a teacher to review the current pattern." : "Not enough comparable evidence for a teaching-group suggestion."}</p>{member.examples.map(response => <QuestionEvidence key={`${response.sourceSessionId}:${response.questionId}:${response.index}`} response={response} compact />)}</section>)}
          {included.length > 0 && <div className="literacy-mock-review-actions"><h4>Selected next checks</h4>{included.map(member => {
            const source = member.examples.at(-1);
            return <div key={member.studentId}><strong>{member.name}</strong><button type="button" onClick={() => selectPupil(member.studentId)}>Open {member.name}’s evidence</button>{onFreshCheck && <LiteracyMockFreshAction key={`${member.studentId}:${source.sourceSessionId}:${source.questionId}`} studentId={member.studentId} sourceSessionId={source.sourceSessionId} questionId={source.questionId} loadCapacity={loadFreshCapacity} disabled={actionDisabled} onPrepare={() => onFreshCheck(member.studentId, source.questionId, source.sourceSessionId)}>Prepare fresh check for {member.name}</LiteracyMockFreshAction>}{!onFreshCheck && <ClassroomCheck skill={report.pupils.find(row => row.studentId === member.studentId)?.skills.find(skill => skill.id === source.skillId)} response={source} />}</div>;
          })}</div>}
        </details>;
      })}</div> : <p className="literacy-mock-notice">No recent independent errors to review yet. Collect more evidence; do not infer that every skill is secure.</p>}
      <section className="literacy-mock-neutral"><h4>Independent evidence and skill coverage</h4><p>Each sitting samples part of the full skill catalogue. Skills without a recorded question are not missing answers or weaknesses.</p>{report.needsSample.length ? <ul>{report.needsSample.map(row => <li key={row.studentId}>{row.name}: no independent sample yet; {row.offeredWithoutIndependentResponse} skills shown without an independent answer. Open the individual report to check what was answered and decide on a first sample.</li>)}</ul> : <p>Every pupil in this session has some independent evidence.</p>}
        {report.partialSamples.length > 0 && <details><summary>Skill coverage by pupil</summary><ul>{report.partialSamples.map(row => <li key={row.studentId}>{row.name}: {report.totalSkills - row.notOfferedSkills} skills shown in this sitting; {row.offeredWithoutIndependentResponse} shown without an independent answer. Open the individual report for the full catalogue and optional next checks.</li>)}</ul></details>}
      </section>
    </>}
  </section>;
}

export default LiteracyMockReport;
