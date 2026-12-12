import { discoveryTitle } from "../../utils/guidedReading/discoveryTitle.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { startReadingSession, readingSessionMediaUrls } from "../../data/readingSession.js";
import { warmQuestOfflineAssets } from "../../utils/offlineShell.js";
import { TeacherFunnelStep } from "../TeacherFunnelStep.jsx";
import { TeacherDialog } from "../teacher/ui/TeacherDialog.jsx";
import "./readingSession.css";
import { filterPublishedGuidedReadingBooks } from "../../policy/guidedReadingApprovalPolicy.js";
import { TeacherSessionFrame } from "../teacher/sessions/TeacherSessionFrame.jsx";
import { guidedReadingBookModeLabel, guidedReadingModeLabel } from "../../policy/guidedReadingCatalogPolicy.js";
import { getPublicBookMetadata } from "../../utils/guidedReading/bookLevelMetadata.js";
import { BookReadingGuide } from "./BookReadingGuide.jsx";

import { normalizeReadingApostrophes } from "../../utils/guidedReading/textMetrics.js";

function titleKey(value) {
  return normalizeReadingApostrophes(value.trim().toLowerCase());
}

const EMPTY_IDS = Object.freeze([]);

function ReadingSessionSetupBody({
  open,
  quarantinedBookIds = EMPTY_IDS,
  client,
  classId,
  students = [],
  initialStudentIds = [],
  initialBookId = "",
  onClose,
  onStarted
}) {
  const [books, setBooks] = useState([]);
  const [bookId, setBookId] = useState(initialBookId);
  const [studentIds, setStudentIds] = useState(() => [...new Set(initialStudentIds.map(String))]);
  const [catalogState, setCatalogState] = useState("loading");
  const [catalogRevision, setCatalogRevision] = useState(0);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const secondStepRef = useRef(null);
  const grid = useRef(null);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [mode, setMode] = useState("");
  const [cursor, setCursor] = useState(initialBookId);
  const choices = useMemo(() => books.map(book => ({
    book, key: titleKey(discoveryTitle(book)),
    level: getPublicBookMetadata(book).levelLabel,
    mode: guidedReadingModeLabel(book.readingMode)
  })), [books]);
  const matches = choices.filter(row => row.key.includes(titleKey(query)) &&
    (!level || row.level === level) && (!mode || row.mode === mode));
  const activeId = matches.some(row => row.book.id === cursor) ? cursor : matches[0]?.book.id;

  function moveFocus(event, index) {
    const list = grid.current;
    const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
    const offset = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns };
    const next = event.key === "Home" ? 0 : event.key === "End" ? matches.length - 1 : index + offset[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    const i = Math.max(0, Math.min(matches.length - 1, next));
    setCursor(matches[i].book.id);
    list.querySelectorAll("button")[i]?.focus();
  }

  useEffect(() => {
    if (step !== 1) return;
    grid.current?.querySelector('[tabindex="0"]')?.scrollIntoView({ block: "nearest" });
  }, [step, query, level, mode, choices]);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    import("../../utils/guidedReading/runtimeBooks.js").then(module => {
      if (!active) return;
      setBooks(filterPublishedGuidedReadingBooks(
        module.getRuntimeGuidedReadingBooks(),
        quarantinedBookIds
      ));
      setCatalogState("ready");
    }).catch(() => { if (active) setCatalogState("error"); });
    return () => { active = false; };
  }, [open, quarantinedBookIds, catalogRevision]);

  useEffect(() => {
    if (step === 2) secondStepRef.current?.focus();
  }, [step]);

  const selectedBook = useMemo(
    () => books.find(book => book.id === bookId) || null,
    [bookId, books]
  );

  const activeStudents = students.filter(student => student?.id && !student.archived_at && !student.archivedAt);
  const selectedStudents = activeStudents.filter(student => studentIds.includes(String(student.id)));
  const missingStudents = studentIds.length !== selectedStudents.length;
  const groupValid = studentIds.length > 0 && studentIds.length <= 6 && !missingStudents;

  if (!open) return null;

  function toggleStudent(id) {
    setMessage("");
    setStudentIds(current => current.includes(id)
      ? current.filter(value => value !== id)
      : current.length < 6 ? [...current, id] : current);
  }

  async function start() {
    if (!selectedBook || !groupValid || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const data = await startReadingSession({
        client,
        classId,
        bookId: selectedBook.id,
        book: selectedBook,
        pageNumbers: selectedBook.pages.map(page => page.pageNumber),
        studentIds
      });
      if (data?.ok !== true || !data.session?.id) {
        if (data?.error === "student_busy") {
          const child = students.find(student => student.id === data.student_id);
          setMessage(`${child?.name || "That child"} is already reading with ${data.teacher_name || "another teacher"}.`);
        } else {
          setMessage("The reading group could not start. Check the group and try again.");
        }
        return;
      }
      void warmQuestOfflineAssets(
        readingSessionMediaUrls(selectedBook, data.session.page_numbers),
        { chapterId: `reading-${data.session.id}` }
      );
      onStarted?.({ ...data.session, book: selectedBook });
    } catch {
      setMessage("The reading group could not start. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="reading-session-modal-backdrop">
      <TeacherDialog
        busy={busy}
        className="reading-session-setup"
        label="Start reading together"
        onClose={onClose}
      >
        <header className="reading-session-setup-header">
          <div>
            <p className="panel-label">Guided reading</p>
            <h2>Start reading together</h2>
            <p>Teacher turns the pages. Choose one book and up to six students.</p>
          </div>
          <button className="lp-button lp-button-secondary" onClick={onClose} type="button">Close</button>
        </header>

        <TeacherSessionFrame phase="prepare" protocol="reading" audience={`${selectedStudents.length} selected ${selectedStudents.length === 1 ? "student" : "students"}`} students={selectedStudents}>
        <TeacherFunnelStep
          answer={selectedBook ? `${discoveryTitle(selectedBook)} · ${getPublicBookMetadata(selectedBook).levelLabel} · ${guidedReadingBookModeLabel(selectedBook)}` : ""}
          number="1"
          onChange={() => setStep(1)}
          open={step === 1}
          title="Choose the book"
        >
          {choices.length > 0 && <div className="reading-session-search">
            <label>Title<input type="search" placeholder="Find a book" value={query} onChange={event => setQuery(event.target.value)} /></label>
            <label>App level<select value={level} onChange={event => setLevel(event.target.value)}>
              <option value="">All levels</option>
              {[...new Set(choices.map(row => row.level))].sort().map(label => <option key={label}>{label}</option>)}
            </select></label>
            <label>Reading mode<select value={mode} onChange={event => setMode(event.target.value)}>
              <option value="">All modes</option>
              {[...new Set(choices.map(row => row.mode))].map(label => <option key={label}>{label}</option>)}
            </select></label>
          </div>}
          {choices.length > 0 && <p className="reading-session-count" role="status">
            {matches.length ? `${matches.length} of ${books.length} books · Tap a title or use the arrow keys and Enter.` : "No matching books."}
            {(query || mode || level) && <button type="button" onClick={() => { setQuery(""); setLevel(""); setMode(""); }}>Clear filters</button>}
          </p>}
          <div className="reading-session-book-grid" ref={grid} role="group" aria-label="Book choices">
            {catalogState === "loading" && <p role="status">Loading books…</p>}
            {catalogState === "error" && <div role="alert"><p>Books could not load. Your reading group is still selected.</p><button type="button" onClick={() => { setCatalogState("loading"); setCatalogRevision(value => value + 1); }}>Try again</button></div>}
            {catalogState === "ready" && !books.length && <p>No available books were found. Your reading group is unchanged.</p>}
            {matches.map(({ book }, index) => (
              <button
                aria-pressed={book.id === bookId}
                className={book.id === bookId ? "selected" : ""}
                key={book.id}
                tabIndex={book.id === activeId ? 0 : -1}
                onKeyDown={event => moveFocus(event, index)}
                onClick={() => { setBookId(book.id); setCursor(book.id); }}
                type="button"
              >
                <strong>{discoveryTitle(book)}</strong>
                <span>{getPublicBookMetadata(book).levelLabel} · {guidedReadingBookModeLabel(book)} · {book.pages.length} pages</span>
              </button>
            ))}
          </div>
          <div className="reading-session-selection">
            <strong aria-live="polite">{selectedBook ? `Selected · ${discoveryTitle(selectedBook)}` : "Choose one book"}</strong>
            <button className="lp-button lp-button-primary" disabled={!selectedBook}
              onClick={() => setStep(2)} type="button">Continue</button>
          </div>
          <BookReadingGuide book={selectedBook} />
        </TeacherFunnelStep>

        <TeacherFunnelStep
          answer={studentIds.length ? `${studentIds.length} selected` : ""}
          lockedReason={!selectedBook ? "Choose a book first." : ""}
          number="2"
          onChange={() => setStep(2)}
          open={step === 2}
          ref={secondStepRef}
          title="Choose who is reading"
        >
          <div className="reading-session-student-list">
            {activeStudents.map(student => {
              const checked = studentIds.includes(String(student.id));
              const atLimit = studentIds.length >= 6 && !checked;
              return (
                <label className={atLimit ? "disabled" : ""} key={student.id}>
                  <input
                    checked={checked}
                    disabled={atLimit}
                    onChange={() => toggleStudent(String(student.id))}
                    type="checkbox"
                  />
                  <span><strong>{student.name}</strong><small>{student.symbol_password ? "Ready to sign in" : "Sign-in picture needed"}</small></span>
                </label>
              );
            })}
          </div>
          {studentIds.length > 6 && <p role="alert">You selected {studentIds.length} students. Choose up to six for reading together; nobody has been removed automatically.</p>}
          {missingStudents && <div role="alert"><p>Some selected students are no longer available in this class. Review the group before starting.</p><button type="button" onClick={() => setStudentIds(selectedStudents.map(student => String(student.id)))}>Use available selected students</button></div>}
          {studentIds.length === 6 && <p>A reading group can have up to six students.</p>}
          {message && <p className="reading-session-message" role="alert">{message}</p>}
          <button
            className="lp-button lp-button-primary"
            data-autofocus
            disabled={!groupValid || busy}
            onClick={start}
            type="button"
          >
            {busy ? "Starting…" : "Start reading"}
          </button>
        </TeacherFunnelStep>
        </TeacherSessionFrame>
      </TeacherDialog>
    </div>
  );
}

export function ReadingSessionSetup(props) {
  if (!props.open) return null;
  return <ReadingSessionSetupBody key={props.classId} {...props} />;
}
