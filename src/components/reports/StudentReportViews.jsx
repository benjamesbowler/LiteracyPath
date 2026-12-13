import { getGuidedReadingEvidenceMetadata } from "../../utils/guidedReading/bookLevelMetadata.js";
import { LiteracyPracticeReport } from "../progress/LiteracyPracticeReport.jsx";
import "../../styles/literacy-practice.css";
import { learningModelLabel } from "../../utils/learningResponseAdapters.js";
import { ReportSkeleton, ReportState } from "./StudentReportShell.jsx";
import { reportStatusLabel } from "./studentReportUiUtils.js";
import { MetricFigure } from "../MetricDefinition.jsx";
import { teacherReportText } from "./teacherReportCopy.jsx";
import { LearningEvidenceProfile } from "./LearningEvidenceProfile.jsx";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function cleanStatus(value = "") {
  return String(value || "")
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function statusClass(value = "") {
  return reportStatusLabel(value).toLowerCase().replace(/\s+/g, "-");
}

export function ReportStatus({ value }) {
  const label = teacherReportText(reportStatusLabel(value));
  return <span className={`lg-report-status ${statusClass(value)}`}>{label}</span>;
}

export function ReportMetricStrip({ metrics = [] }) {
  const rows = asArray(metrics).filter(metric => metric && metric.label).slice(0, 3);
  if (!rows.length) return null;
  return (
    <section className="lg-report-metrics" aria-label="Report summary">
      {rows.map(metric => (
        <article key={metric.label}>
          <span>{teacherReportText(metric.label)}</span>
          <strong>
            {metric.definitionId
              ? (
                <MetricFigure
                  metricId={metric.definitionId}
                  {...(metric.definitionOptions || {})}
                >
                  {teacherReportText(metric.value ?? "Not checked")}
                </MetricFigure>
              )
              : teacherReportText(metric.value ?? "Not checked")}
          </strong>
          {metric.detail && <small>{teacherReportText(metric.detail)}</small>}
        </article>
      ))}
    </section>
  );
}

export function ReportSection({ children, description, title }) {
  return (
    <section className="lg-report-section">
      <header>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      {children}
    </section>
  );
}

function formatEvidenceDate(value = "") {
  if (!value) return "Date not recorded";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date not recorded";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function guidedBooks(report = {}) {
  return asArray(report.books || report.rows || report.bookRows);
}

export function GuidedReadingReportView({ error = "", loading = false, onRetry, report = {} }) {
  if (loading) return <ReportSkeleton rows={5} />;
  if (error) {
    return (
      <ReportState kind="error" onAction={onRetry} title="Guided Reading could not be loaded">
        <p>{error}</p>
      </ReportState>
    );
  }

  const books = guidedBooks(report);
  const completed = books.filter(book => book.completed).length;
  const rereads = books.reduce((sum, book) => sum + Math.max(0, Number(book.readCount || 0) - (book.completed ? 1 : 0)), 0);
  const decodingSupports = books.reduce((sum, book) => sum + asArray(book.supportUseEvents).length, 0);
  const correctWords = asArray(report.correctWords || report.wordsReadCorrectly).slice();
  const supportWords = asArray(report.supportWords || report.wordsNeedingSupport).slice();
  const notes = asArray(report.notes || report.teacherNotes).slice().sort((a, b) => {
    const aTime = new Date(a?.date || a?.occurredAt || 0).getTime() || 0;
    const bTime = new Date(b?.date || b?.occurredAt || 0).getTime() || 0;
    return bTime - aTime;
  });
  if (!correctWords.length && Array.isArray(report.wordRows)) {
    correctWords.push(...report.wordRows.filter(row => /read correctly/i.test(row.statusLabel || "")));
  }
  if (!supportWords.length && Array.isArray(report.wordRows)) {
    supportWords.push(...report.wordRows.filter(row => /needs support/i.test(row.statusLabel || "")));
  }

  const wordKey = row => String(row?.word || row?.label || row || "").trim().toLowerCase();
  const uniqueSupportWords = Array.from(new Map(
    supportWords.filter(wordKey).map(row => [wordKey(row), row])
  ).values());
  const supportWordKeys = new Set(uniqueSupportWords.map(wordKey));
  const uniqueCorrectWords = Array.from(new Map(
    correctWords
      .filter(row => wordKey(row) && !supportWordKeys.has(wordKey(row)))
      .map(row => [wordKey(row), row])
  ).values());

  if (!books.length && !uniqueCorrectWords.length && !uniqueSupportWords.length && !notes.length) {
    return (
      <ReportState title="No Guided Reading records yet">
        <p>Open Guided Reading and save the first book record to begin this report.</p>
      </ReportState>
    );
  }

  return (
    <div className="lg-report-view-stack">
      <ReportMetricStrip metrics={[
        { label: "Books completed", value: completed },
        { label: "Rereads", value: rereads },
        { label: "Decoding supports", value: decodingSupports }
      ]} />

      <ReportSection description="Every saved book is included. Open a book for marked words and notes." title="Books">
        <div className="lg-report-book-list">
          {books.map((book, index) => (
            <details key={book.bookId || book.id || `${book.title}-${index}`}>
              <summary>
                <span>
                  <strong>{book.title || "Untitled book"}</strong>
                  <small>{getGuidedReadingEvidenceMetadata(book).levelLabel}</small>
                </span>
                <span>
                  {book.completionEvidence === "legacy-inferred" ? "Completed (inferred from older records)"
                    : book.completed ? "Completed" : "In progress"}
                  {book.completed && book.readCount > 0 ? `, ${book.readCount} ${book.readCount === 1 ? "read" : "reads"}` : ""}
                  {book.completionEvidence === "confirmed" && book.inferredReadCount > 0 ? ` (${book.inferredReadCount} inferred)` : ""}
                  {book.completed && book.readingInProgress ? " · Reread in progress" : ""}
                </span>
              </summary>
              <div className="lg-report-book-detail">
                <dl>
                  <div><dt>Last read</dt><dd>{formatEvidenceDate(book.lastReadAt || book.completedAt)}</dd></div>
                  <div><dt>Pages</dt><dd>{book.pagesRead ?? book.completedPages ?? "Not recorded"}</dd></div>
                  {book.bookmarkPage && <div><dt>Bookmark</dt><dd>Page {book.bookmarkPage}</dd></div>}
                  <div>
                    <dt>Reading observation</dt>
                    <dd>
                      {book.attempted ? (
                        <MetricFigure
                          dateRange="This saved reading observation."
                          denominator={`${book.attempted} marked word${book.attempted === 1 ? "" : "s"} in this book observation.`}
                          metricId="accuracy"
                          minimumEvidence="At least one word marked read correctly or needing support."
                          updatedAt={book.lastReadAt || book.completedAt}
                        >
                          {book.latestAccuracy ?? book.accuracy ?? 0}% across {book.attempted} marked words
                        </MetricFigure>
                      ) : "No marked words"}
                    </dd>
                  </div>
                </dl>
                {asArray(book.correctWords).length > 0 && (
                  <div><h4>Read correctly in this book</h4><p>{book.correctWords.join(", ")}</p></div>
                )}
                {asArray(book.supportWords).length > 0 && (
                  <div><h4>Needed support in this book</h4><p>{book.supportWords.join(", ")}</p></div>
                )}
                {asArray(book.supportUseEvents).length > 0 && (
                  <div>
                    <h4>Decoding support used</h4>
                    <ul className="lg-report-decoding-support-list">
                      {book.supportUseEvents.map((event, eventIndex) => (
                        <li key={event.eventId || `${event.stage}-${event.word}-${eventIndex}`}>
                          <strong>{event.word}</strong>
                          <span>{event.stageLabel || "Decoding support"}</span>
                          <small>Page {event.pageNumber} · {formatEvidenceDate(event.occurredAt)}</small>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {asArray(book.notes).length > 0 && (
                  <div>
                    <h4>Teacher notes</h4>
                    <ul>{book.notes.map((note, noteIndex) => <li key={`${note.label || "note"}-${noteIndex}`}><strong>{note.label || "Note"}:</strong> {note.note || note.text || String(note)}</li>)}</ul>
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      </ReportSection>

      <div className="lg-report-two-column">
        <ReportSection description="These words were read correctly in connected text. This does not automatically mean they are secure in isolation." title="Words read correctly">
          {uniqueCorrectWords.length ? (
            <div className="lg-report-word-list">
              {uniqueCorrectWords.map((row, index) => (
                <span key={row.id || `${row.word || row.label || row}-${index}`}>{row.word || row.label || String(row)}</span>
              ))}
            </div>
          ) : <p className="lg-report-muted">No words have been marked correct yet.</p>}
        </ReportSection>
        <ReportSection description="These words needed teacher support during reading." title="Words needing support">
          {uniqueSupportWords.length ? (
            <div className="lg-report-word-list support">
              {uniqueSupportWords.map((row, index) => (
                <span key={row.id || `${row.word || row.label || row}-${index}`}>{row.word || row.label || String(row)}</span>
              ))}
            </div>
          ) : <p className="lg-report-muted">No support words have been recorded.</p>}
        </ReportSection>
      </div>

      {notes.length > 0 && (
        <ReportSection description="All saved conference notes, newest first." title="Teacher feedback notes">
          <div className="lg-report-note-list">
            {notes.map((note, index) => (
              <article key={note.id || `${note.bookId || "book"}-${index}`}>
                <div><strong>{note.title || note.bookTitle || "Guided Reading"}</strong><span>{formatEvidenceDate(note.date || note.occurredAt)}</span></div>
                <p>{note.note || note.text || String(note)}</p>
              </article>
            ))}
          </div>
        </ReportSection>
      )}
    </div>
  );
}

export function OtherLearningReportView({ report = {} }) {
  const sound = report.soundSeekers || report.sound_seekers || {};
  const arcade = report.arcade || {};
  const stories = report.storyQuests || report.story_quests || {};
  const adventure = report.adventureMap || {};
  const skillsPractice = report.skillsPractice || {};
  const literacyPractice = report.literacyPractice;
  const adventureRows = asArray(adventure.cycles);
  const soundRows = asArray(sound.items || sound.sounds || sound.heat);
  const soundInteractionEvidence = asArray(sound.interactionEvidence);
  const gameRows = asArray(arcade.games || arcade.items);
  const questRows = asArray(stories.quests || stories.stories || stories.items || report.storyQuestRows);
  const soundBucket = row => row.bucket || row.raw?.bucket || row.sourceResult || row.wholeChildStatus;
  const hasEvidence = soundRows.some(row => !["unseen", "not checked"].includes(cleanStatus(soundBucket(row))))
    || soundInteractionEvidence.some(row => !/^no /i.test(String(row.value || "")))
    || gameRows.length
    || questRows.length
    || adventureRows.length || adventure.learningEpisodes?.length
    || Number(literacyPractice?.totals?.presentations || 0) > 0
    || Number(skillsPractice.answered || 0) > 0
    || Number(skillsPractice.unscored || 0) > 0
    || Number(arcade.gamesPlayed || 0) > 0;

  if (!hasEvidence) {
    return (
      <ReportState title="No practice results yet">
        <p>Skills trail, Adventure Map, Sound Seekers, Arcade, and Story Quest activity will appear here after the student begins practising.</p>
      </ReportState>
    );
  }

  const soundGroups = [
    ["Got it", soundRows.filter(row => /got it|got_it|mastered/.test(cleanStatus(soundBucket(row))))],
    ["Almost there", soundRows.filter(row => /almost|developing/.test(cleanStatus(soundBucket(row))))],
    ["Needs reteaching", soundRows.filter(row => /reteach|re teaching|needs teaching|needs support/.test(cleanStatus(soundBucket(row))))]
  ];

  return (
    <div className="lg-report-view-stack">
      <p className="lg-report-practice-note">Practice results support teacher judgment but are not formal assessment results.</p>

      {literacyPractice?.totals?.presentations > 0 && <LiteracyPracticeReport report={literacyPractice}/>}

      {skillsPractice.skills?.length > 0 && <ReportSection title="Self-chosen Skills practice" description={skillsPractice.note}>
        <p>{skillsPractice.sessions} practice trails · {skillsPractice.answered} answered questions · {skillsPractice.supported} with help · {skillsPractice.unscored} unscored turns</p>
        {skillsPractice.skills.map(skill => <article key={skill.skillId} className="lg-report-assessment-card">
          <h3>{skill.label}</h3><p>First answers without help: {skill.independentCorrect} correct, {skill.independentIncorrect} not yet. {skill.supported} with help · {skill.skipped} skipped · {skill.noResponse} not answered · {skill.mediaFailed} unavailable media · {skill.audioNotDelivered} answered before essential audio completed.</p>
          <details><summary>View saved questions and responses</summary>
            {skill.responses.map(response => <div key={response.responseId}>
              <p><strong>{response.itemSnapshot?.prompt}</strong> · Selected: {response.selected == null ? "No response" : learningModelLabel(response.selected, response.itemSnapshot)} · Expected: {response.expected == null ? "Not recorded" : learningModelLabel(response.expected, response.itemSnapshot)} · {response.responseStatus === "answered" ? response.validity === "invalid" ? "Unscored early response" : response.supportUsed ? "With help" : "First response without help" : response.responseStatus.replaceAll("_", " ")} · Target audio: {response.targetDelivery || "Not recorded"}{response.responseTimeMs === null ? " · Response time unavailable" : ` · ${(response.responseTimeMs / 1000).toFixed(1)} seconds after required audio completed`}</p>
              {(response.itemSnapshot?.passage || response.itemSnapshot?.sentence || response.itemSnapshot?.targetWord) && <p>Stimulus: {response.itemSnapshot.passage || response.itemSnapshot.sentence || response.itemSnapshot.targetWord}</p>}
              {response.itemSnapshot?.choices?.length > 0 && <p>Choices: {response.itemSnapshot.choices.map(choice => typeof choice === "object" ? choice.label || choice.text || choice.value : choice).join(" · ")}</p>}
            </div>)}
          </details><p>Teach next: Review the recorded contrasts together, then use a separate independent assessment to check this skill.</p>
        </article>)}
        {skillsPractice.learningEpisodes?.length > 0 && <details><summary>Teaching and fresh practice after a first answer</summary>
          <p>{skillsPractice.supportedFinishes} supported finishes. These do not change first-answer accuracy or formal Skills results.</p>
          {skillsPractice.learningEpisodes.map(episode => <article key={episode.id}>
            <p><strong>{episode.firstQuestion.skillName || episode.firstQuestion.skillId}</strong> · {episode.guidedActions.length} modeled actions · {episode.completion?.supported ? "Supported finish" : episode.phase === "complete" ? "First-answer finish" : "Learning in progress"}</p>
            {episode.responses.filter(response => response.presentationRole === "transfer").map(response => <p key={response.id}>Fresh practice after teaching: {response.observedCorrect === true ? "Matched" : response.observedCorrect === false ? "Not yet" : "Unscored"} · {learningModelLabel(response.selected, response.question)} · Target: {response.question.targetWord || response.question.unit || response.question.skillId}</p>)}
          </article>)}
        </details>}
        {skillsPractice.conflicts > 0 && <p>Some saved response identities conflict and are excluded from the counts above.</p>}
      </ReportSection>}

      {(adventureRows.length > 0 || adventure.learningEpisodes?.length > 0) && (
        <ReportSection title="Adventure Map" description={adventure.note}>
          {adventure.followUp && <p>
            <strong>Practise “{adventure.followUp.target}” together.</strong>{" "}
            The first try was incorrect in {adventure.followUp.checks} recent practice checks. {adventure.followUp.instruction}
          </p>}
          {adventure.learningEpisodes?.length > 0 && <details><summary>First answers, teaching and fresh practice</summary>
            <p>Saved practice details. Modeled work and immediate transfer do not change the original score.</p>
            {adventure.learningEpisodes.map(episode => <article key={episode.id}>
              <p>{episode.firstQuestion.construct?.replaceAll("_", " ") || "Practice"} · {episode.guidedActions.length} modeled actions</p>
              {episode.responses.map(response => <p key={response.id}>{response.presentationRole === "transfer" ? "Fresh practice after teaching" : "Original first response"}: {learningModelLabel(response.selected, response.question) || "No answer"} · {response.responseStatus !== "answered" ? response.responseStatus.replaceAll("_", " ") : response.observedCorrect === true ? "Matched" : response.observedCorrect === false ? "Not yet" : "Unscored"}</p>)}
            </article>)}
          </details>}
          {adventureRows.map(cycle => (
            <div key={cycle.cycleId}>
              <p>{cycle.plays} recorded {cycle.plays === 1 ? "run" : "runs"}{cycle.completedStations === null ? " · Station completion not recorded" : ` · ${cycle.completedStations} activity stations completed`}{cycle.lastPlayedAt ? ` · Latest: ${new Date(cycle.lastPlayedAt).toLocaleDateString()}` : ""}</p>
              {cycle.snapshotStatus === "unverified" && <p>Question details could not be matched to the latest run. Participation is shown; independent responses are not inferred.</p>}
              <LearningEvidenceProfile profile={cycle.profile} title={cycle.title} />
            </div>
          ))}
        </ReportSection>
      )}

      <ReportSection description="Independent sound results collected during the trail." title="Sound Seekers">
        {soundGroups.some(([, rows]) => rows.length) ? (
          <div className="lg-report-practice-groups">
            {soundGroups.map(([label, rows]) => (
              <section key={label}>
                <h3>{label}</h3>
                {rows.length ? <div className="lg-report-word-list">{rows.map(row => <span key={row.id || row.label}>{row.label || row.id}</span>)}</div> : <p>None recorded.</p>}
              </section>
            ))}
          </div>
        ) : <p className="lg-report-muted">No independent sound results have been recorded.</p>}
        {soundInteractionEvidence.some(row => !/^no /i.test(String(row.value || ""))) && (
          <dl className="lg-report-practice-list">
            {soundInteractionEvidence
              .filter(row => !/^no /i.test(String(row.value || "")))
              .map(row => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
          </dl>
        )}
      </ReportSection>

      <div className="lg-report-two-column">
        <ReportSection description="Games and broad skills practised. Scores and stars do not prove that learning is secure." title="Arcade">
          {gameRows.length ? (
            <div className="lg-report-practice-list">
              {gameRows.map((game, index) => (
                <article key={game.id || game.gameId || index}>
                  <strong>{game.title || game.label || game.name || game.gameId || game.id}</strong>
                  <span>{game.skill || game.detail || `${game.plays || 0} play${Number(game.plays || 0) === 1 ? "" : "s"}`}</span>
                </article>
              ))}
            </div>
          ) : <p className="lg-report-muted">{arcade.gamesPlayed ? `${arcade.gamesPlayed} games played. Detailed skill labels were not recorded.` : "No Arcade practice recorded."}</p>}
        </ReportSection>

        <ReportSection description="Completed quests and vocabulary encountered. Encountered words are not automatically learned." title="Story Quests">
          {questRows.length ? (
            <div className="lg-report-practice-list">
              {questRows.map((quest, index) => (
                <article key={quest.id || quest.questId || index}>
                  <strong>{quest.title || quest.label || quest.questId || "Story Quest"}</strong>
                  <span>{quest.completed || quest.status === "Completed" ? "Completed" : "In progress"}</span>
                  {asArray(quest.words || quest.wordsEncountered).length > 0 && <small>Words encountered: {asArray(quest.words || quest.wordsEncountered).join(", ")}</small>}
                </article>
              ))}
            </div>
          ) : <p className="lg-report-muted">No Story Quest activity recorded.</p>}
        </ReportSection>
      </div>
    </div>
  );
}
