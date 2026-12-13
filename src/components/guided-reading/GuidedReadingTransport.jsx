import { useEffect, useRef, useState } from "react";
import { BookOpen, CaretLeft, CaretRight, Check, DotsThree, Pause, Play, SpeakerHigh, Stop, X } from "@phosphor-icons/react";
import BookDiscussionPanel from "./BookDiscussionPanel.jsx";
import { appReadingLevelLabel } from "../../utils/guidedReading/bookTextAnalysis.js";
import "./guidedReadingTransport.css";

export default function GuidedReadingTransport({
  title, pageIndex, pageCount, readerCopy, audio, onPrevious, onNext, onFinish,
  isReviewMode, isFullscreen, onToggleFullscreen, onClose, followAlongControl = null, lineFocusEnabled,
  onToggleLineFocus, discussion, onGoToPage, returnLabel, onAssignStudentBook = null,
  bookAnalysis = null, student = false
}) {
  const optionsRef = useRef(null);
  const detailsTrigger = useRef(null);
  const detailsBack = useRef(null);
  const [showBookDetails, setShowBookDetails] = useState(false);
  const [detailsPage, setDetailsPage] = useState("level");
  const lastPage = pageIndex === pageCount - 1;
  const pageLabel = audio.wholeBook ? readerCopy.stopBook : audio.loading
    ? readerCopy.loadingPage
    : audio.playing ? readerCopy.stopReading : readerCopy.readPage;
  const bookLabel = audio.loading && audio.wholeBook
    ? readerCopy.loadingBook
    : audio.wholeBook ? readerCopy.stopBook : readerCopy.readWholeBook;

  useEffect(() => {
    const closeOptions = event => {
      const options = optionsRef.current;
      if (!options?.open) return;
      if (event.type === "keydown" && event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        options.open = false;
        options.querySelector("summary")?.focus();
      } else if (event.type === "pointerdown" && !options.contains(event.target)) {
        options.open = false;
      }
    };
    document.addEventListener("keydown", closeOptions, true);
    document.addEventListener("pointerdown", closeOptions);
    return () => {
      document.removeEventListener("keydown", closeOptions, true);
      document.removeEventListener("pointerdown", closeOptions);
    };
  }, []);

  function showDetails(open) {
    setShowBookDetails(open);
    if (open) setDetailsPage("level");
    requestAnimationFrame(() => (open ? detailsBack : detailsTrigger).current?.focus({ preventScroll: true }));
  }

  const bookDetails = bookAnalysis && <section className="guided-transport-book-details" aria-label="About this book" data-details-page={detailsPage}>
    <strong>About this book</strong>
    <div className="guided-transport-level-notes">
      <p>{appReadingLevelLabel(bookAnalysis.appReadingLevel)}. App levels describe the text, not a child’s reading ability.</p>
      <p>{bookAnalysis.rationale}</p>
      {bookAnalysis.metrics && <p>{bookAnalysis.metrics.pageCount} reading pages · {bookAnalysis.metrics.wordCount} words</p>}
    </div>
    <p className="guided-transport-measure-notes"><strong>{bookAnalysis.lexile.label}</strong>. {bookAnalysis.lexile.status === "measured"
      ? [bookAnalysis.lexile.provider && `Measured by ${bookAnalysis.lexile.provider}.`,
        bookAnalysis.lexile.measuredAt && `Measurement date: ${bookAnalysis.lexile.measuredAt}.`,
        bookAnalysis.lexile.receiptReference && `Reference: ${bookAnalysis.lexile.receiptReference}.`].filter(Boolean).join(" ")
      : "An authorized Lexile measurement for this book’s current text has not been recorded. App levels are editorial estimates, not Lexile measures."}</p>
  </section>;

  return (
    <header className="guided-transport" aria-label="Book controls">
      <div className="guided-transport-book">
        <div className="guided-transport-heading">
          <strong title={title}>{title}</strong>
          {bookAnalysis && <span className="guided-transport-level" aria-label="Book reading level">{appReadingLevelLabel(bookAnalysis.appReadingLevel)}</span>}
        </div>
        <p role="status" aria-live="polite" aria-label="Reading progress">
          Page {pageIndex + 1} of {pageCount}
        </p>
        <div className="guided-transport-progress" aria-hidden="true">
          <span style={{ width: `${((pageIndex + 1) / pageCount) * 100}%` }} />
        </div>
      </div>
      {audio.enabled && (
        <div className="guided-read-aloud-controls" role="group" aria-label="Read aloud controls">
          <button
            aria-label={pageLabel}
            className={`lp-button lp-button-secondary guided-read-page-audio ${audio.playing ? "active audio-feedback-playing" : ""}`}
            data-control-priority="secondary"
            disabled={!audio.wholeBook && (!audio.pageAvailable || audio.loading)}
            onClick={audio.wholeBook ? audio.onBook : audio.onPage}
            type="button"
          >
            {audio.loading && !audio.wholeBook ? <span className="audio-loading-dot" aria-hidden="true" /> : audio.playing || audio.wholeBook ? <Stop aria-hidden="true" /> : <SpeakerHigh aria-hidden="true" />}
            <span className="guided-transport-label">{pageLabel}</span>
          </button>
          {(audio.playing || audio.wholeBook) && (
            <button
              aria-label={audio.paused ? "Resume" : "Pause"}
              className="lp-button lp-button-secondary"
              disabled={audio.loading || !audio.playing}
              onClick={audio.onPause}
              type="button"
            >
              {audio.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              <span className="guided-transport-label">{audio.paused ? "Resume" : "Pause"}</span>
            </button>
          )}
        </div>
      )}
      <div className="guided-page-pagination" role="group" aria-label="Page navigation">
        <button aria-label="Previous page" className="lp-button lp-button-secondary" disabled={pageIndex === 0} onClick={onPrevious} type="button">
          <CaretLeft aria-hidden="true" /><span className="guided-transport-label">Previous</span>
        </button>
        <button
          aria-label={lastPage && !isReviewMode ? readerCopy.finishBook : "Next page"}
          className="lp-button lp-button-primary"
          disabled={lastPage && isReviewMode}
          onClick={lastPage && !isReviewMode ? onFinish : onNext}
          type="button"
        >
          {lastPage ? <Check aria-hidden="true" /> : <CaretRight aria-hidden="true" />}
          <span className="guided-transport-label">{lastPage && !isReviewMode ? readerCopy.finishBook : "Next"}</span>
        </button>
      </div>
      <div className="guided-reader-secondary-controls" role="group" aria-label="Reader view controls">
        <details className={`guided-transport-options${student ? " guided-transport-options--student" : ""}`} ref={optionsRef}
          onToggle={event => { if (!event.currentTarget.open) setShowBookDetails(false); }}>
          <summary aria-label="More reader controls"><DotsThree aria-hidden="true" /><span className="guided-transport-label">More</span></summary>
          <div className="guided-transport-options-panel">
            {student && showBookDetails ? <>
              <div className="guided-transport-detail-links" role="group" aria-label="About this book controls">
                <button ref={detailsBack} className="lp-button lp-button-secondary" onClick={() => showDetails(false)} type="button">Back to reader tools</button>
                <button className="lp-button lp-button-secondary guided-detail-tab" aria-pressed={detailsPage === "level"} onClick={() => setDetailsPage("level")} type="button">Book level</button>
                <button className="lp-button lp-button-secondary guided-detail-tab" aria-pressed={detailsPage === "measure"} onClick={() => setDetailsPage("measure")} type="button">Text measure</button>
              </div>
              {bookDetails}
            </> : <>
            {audio.enabled && <button aria-label={bookLabel} className="lp-button lp-button-secondary" disabled={!audio.bookAvailable || (audio.loading && !audio.wholeBook)} onClick={() => {
              optionsRef.current.open = false;
              optionsRef.current.querySelector("summary")?.focus();
              audio.onBook();
            }} type="button"><BookOpen aria-hidden="true" />{bookLabel}</button>}
            {onAssignStudentBook && <button className="lp-button lp-button-secondary" onClick={onAssignStudentBook} type="button">Assign this book</button>}
            <button aria-pressed={lineFocusEnabled} className="lp-button lp-button-secondary" onClick={onToggleLineFocus} type="button">
              {readerCopy.lineFocus}
            </button>
            {followAlongControl}
            {!isFullscreen && <button className="lp-button lp-button-secondary" onClick={() => {
              optionsRef.current.open = false;
              optionsRef.current.querySelector("summary")?.focus();
              onToggleFullscreen();
            }} type="button">{readerCopy.fullScreen}</button>}
            <p>Tap a word to hear it and get reading help.</p>
            {discussion && <BookDiscussionPanel discussion={discussion} onGoToPage={pageNumber => {
              optionsRef.current.open = false;
              optionsRef.current.querySelector("summary")?.focus();
              onGoToPage(pageNumber);
            }} />}
            {student && bookAnalysis ? <button ref={detailsTrigger} className="lp-button lp-button-secondary" onClick={() => showDetails(true)} type="button">About this book</button> : bookDetails}
            </>}
          </div>
        </details>
        <button aria-label={returnLabel} className="lp-button lp-button-secondary guided-return-control" onClick={isFullscreen ? onToggleFullscreen : onClose} type="button">
          <X aria-hidden="true" /><span className="guided-transport-label">{returnLabel}</span>
        </button>
      </div>
    </header>
  );
}
