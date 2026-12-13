import { GUIDED_READING_TOPIC_EDITIONS } from "./utils/guidedReading/editions.js";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import "./styles/fonts.js";
import "./index.css";
import "./App.css";
import "./styles/student-vibrant.css";
import "./styles/comic-theme.css";
import "./styles/home-sage.css";
import "./styles/sage-subpages.css";
import "./styles/sage-soft.generated.css";
import "./styles/sage-form.css";
import "./styles/kids-glass.css";
import "./styles/ui-quality-pass.css";
import "./styles/student-sessions.css";
import StudentGlassShell from "./components/StudentGlassShell.jsx";
import { GuidedReadingPage } from "./components/guided-reading/GuidedReadingPage.jsx";
import { StudentSessionNotice } from "./components/student-sessions/StudentSessionNotice.jsx";
import { getGuidedReadingBookMetadata } from "./data/guidedReadingBookMetadata.js";
import { guidedReadingBooks } from "./data/guidedReadingBooks.js";

export function GuidedReadingPreview() {
  const params = new URLSearchParams(window.location.search);
  const requestedBookId = params.get("book") || "moonwood-tales-c-25";
  const requestedMode = ["teacher", "class", "adminReview"].includes(params.get("mode"))
    ? params.get("mode")
    : "student";
  const book = guidedReadingBooks.find(item => item.id === requestedBookId) || guidedReadingBooks[0];
  const savedTeacher = requestedMode === "teacher" && params.has("saved-teacher");
  const [records, setRecords] = useState(() => savedTeacher
    ? JSON.parse(sessionStorage.getItem("guided-reading-preview-teacher") || "{}")
    : params.has("saved-prior-edition") && GUIDED_READING_TOPIC_EDITIONS[book.id]
    ? { [book.id]: { bookId: book.id, title: GUIDED_READING_TOPIC_EDITIONS[book.id].retiredTitle, completed: true, completedAt: "2026-11-08T08:00:00Z", lastReadAt: "2026-11-08T08:00:00Z", readCount: 2, completedPages: 10, totalPages: 10, lastPageIndex: 7, wholeBookNote: "Original edition teacher note", pages: { 0: { wordTexts: ["train"], wordMarks: { 0: "support" }, note: "Original edition page note" } } } }
    : params.has("complete-c-standard")
    ? Object.fromEntries(guidedReadingBooks
      .filter(item => (
        item.id !== book.id
        && item.level === "C"
        && getGuidedReadingBookMetadata(item)?.readingBandProfile === "standard"
      ))
      .map(item => [item.id, {
        completed: true,
        completedAt: "2026-09-02T10:00:00.000Z",
        completedPages: item.pages.length,
        totalPages: item.pages.length
      }]))
    : params.has("saved-reading") ? { "gr-a-27": { lastReadAt: "2026-10-12T10:00:00Z", completedPages: 1 } } : {});
  useEffect(() => {
    window.__guidedReadingPreviewRecords = records;
    if (savedTeacher) sessionStorage.setItem("guided-reading-preview-teacher", JSON.stringify(records));
  }, [records, savedTeacher]);
  const staleGroupHost = params.has("stale-group") ? {
    session: {
      id: "stale-preview-session",
      book_id: book.id,
      page_numbers: [1],
      page_index: 0,
      status: "ended"
    }
  } : null;

  const reader = (
    <GuidedReadingPage
      guidedReadingRecords={records}
      initialBookId={params.has("library") ? "" : book.id}
      mode={requestedMode}
      onAssignStudentBook={params.has("assignment") ? bookId => { window.__guidedReadingAssignedBookId = bookId; } : null}
      onReadWithStudent={params.has("audience-actions") ? bookId => { window.__guidedReadingStudentBookId = bookId; } : null}
      onReadTogether={params.has("audience-actions") ? bookId => { window.__guidedReadingTogetherBookId = bookId; } : null}
      onBack={params.has("audience-actions") ? () => { window.__guidedReadingBack = true; } : null}
      studentProgress={params.has("saved-reading") ? { currentSkillId: "initial_sounds" } : null}
      sessionHost={staleGroupHost}
      saveGuidedReadingRecord={(bookId, nextRecord) => {
        setRecords(current => ({ ...current, [bookId]: nextRecord }));
      }}
      speakText={() => {}}
      studentId={requestedMode === "student" || savedTeacher ? "guided-reading-preview" : ""}
      studentName={requestedMode === "student" || savedTeacher ? "Preview Reader" : ""}
    />
  );

  if (params.has("locked")) {
    return (
      <main className="app student-mode-app lp-skin-sage">
        <StudentGlassShell
          active="books"
          headerActions={(
            <StudentSessionNotice
              placement="header"
              session={{ target: "assigned_book" }}
            />
          )}
          profileInteractive={false}
          scopeKey="guided-reading-preview"
          showGrownUps={false}
          showWallet={false}
          studentName="Preview Reader"
          tabs={[]}
        >
          {reader}
        </StudentGlassShell>
      </main>
    );
  }

  return (
    <main className={`app student-mode-app ${requestedMode === "class" ? "teacher-child-preview " : ""}lp-skin-sage`}>
      {reader}
    </main>
  );
}

const rootElement = document.getElementById("root");
const root = import.meta.hot?.data.root || createRoot(rootElement);
root.render(<GuidedReadingPreview />);

if (import.meta.hot) {
  import.meta.hot.dispose(data => {
    data.root = root;
  });
}
