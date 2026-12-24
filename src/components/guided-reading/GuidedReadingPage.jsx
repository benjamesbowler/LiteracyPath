import { discoveryTitle } from "../../utils/guidedReading/discoveryTitle.js";
import ReadingSoundButton from "./ReadingSoundButton.jsx";
import { currentGuidedReadingRecord, getCurrentGuidedReadingRecord, guidedReadingProgressKey, guidedReadingContentId, GUIDED_READING_TOPIC_EDITIONS } from "../../utils/guidedReading/editions.js";
import {lazy,Suspense} from "react";
const CycleShortsLibrary = lazy(()=>import("./CycleShortsLibrary.jsx"));
import "../../styles/book-levels.css";
import "../../styles/teacher-book-library.css";
import { HopAndStopUnit } from "../action-songs/HopAndStopUnit.jsx";
import { HopAndStopLibraryCard } from "../action-songs/HopAndStopLibraryCard.jsx";
import { useHopAndStopPublished } from "../action-songs/useHopAndStopPublished.js";
/* eslint-disable no-unused-vars, react-hooks/set-state-in-effect -- LEGACY-LINT: pre-strict-rules file; new code must not add violations. */
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { APP_READING_LEVELS, getBookTextAnalysis, appReadingLevelLabel } from "../../utils/guidedReading/bookTextAnalysis.js";
import { normalizeReadingApostrophes, tokenizeReadingText as printedPageWords } from "../../utils/guidedReading/textMetrics.js";
import BookLevelGuide from "./BookLevelGuide.jsx";
import BookPdfDownload from "./BookPdfDownload.jsx";
import { ImmersiveReader } from "./ImmersiveReader.jsx";
import { announceMissionReturn, notifyMissionTaskDone } from "../../utils/dailyMission.js";
import { printCertificate } from "../../utils/printCertificate.js";
import { countBooksRead } from "../../utils/treasureTrail.js";
import { ConfettiCelebration } from "../learn/games/shared/ConfettiCelebration.jsx";
import { playCelebrationFanfare } from "../../utils/audio/gameSfx.js";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  formatGuidedReadingType,
  getGuidedReadingProgress,
  normalizeGuidedReadingType,
  summarizeGuidedReadingRecord,
  summarizeGuidedReadingRecords
} from "../../data/guidedReadingBooks";
import { enrichGuidedReadingBook } from "../../utils/guidedReading/phonicsPageAnalyzer.js";
import { prepareReadingRecommendationCatalogue, recommendBooksForStudent } from "../../utils/guidedReading/recommendBooksForStudent.js";
import { readingRecommendationReason, readingRecommendationSummary } from "../../utils/guidedReading/recommendationExplanation.js";
// The runtime library (retired books and pages removed, teacher level
// overrides applied) moved to its own module on 2026-07-29 so the child's Books
// screen shelves exactly the list this reader opens. See runtimeBooks.js.
import { getRuntimeGuidedReadingBooks } from "../../utils/guidedReading/runtimeBooks.js";
import { withRepairedGuidedReadingImageVersion } from "../../utils/guidedReading/mediaVersion.js";
import { guidedReadingPageAvif, markGuidedReadingPageAvifFailed } from "../../utils/guidedReading/pageRenditions.js";
import { isGuidedReadingAssetDeleted, isGuidedReadingBookDeleted } from "../../data/deletedMediaManifest.js";
import { bookCoverSources } from "../../policy/childLibraryPolicy.js";
import {
  getGuidedReadingBookAudioPath,
  getGuidedReadingWordProductionAudioPath,
  getGuidedReadingBookSyncPath,
  getGuidedReadingReadAloudState,
  getGuidedReadingPageAudioPath,
  splitGuidedReadingParagraphs,
  splitGuidedReadingSentences as sentenceParts
} from "../../utils/guidedReading/readAloudPolicy.js";
import { GUIDED_READING_SENTENCE_TIMINGS } from "../../data/guidedReadingSentenceTimings.js";
import {
  guidedReadingSentenceAtTime,
  matchingGuidedReadingSentenceIntervals,
  observeGuidedReadingClock
} from "../../utils/guidedReading/followAlong.js";
import {
  DECODING_SUPPORT_STAGES,
  appendDecodingSupportEvent,
  createDecodingSupportEvent,
  getNextDecodingSupportStep
} from "../../utils/guidedReading/decodingSupport.js";
import { preloadAudioMetadata, preloadImage } from "../../utils/preloadMedia.js";
import { applyLearnerAudioIntensity } from "../../accessibility/learnerAccessibility.js";
import { getGuidedReadingMeasure } from "../../policy/guidedReadingMeasure.js";
import { guidedReadingBookModeLabel } from "../../policy/guidedReadingCatalogPolicy.js";
import { BookReadingGuide } from "./BookReadingGuide.jsx";
import { classifyBookReadingPurpose } from "../../policy/literacyExperiencePolicy.js";
import { TeacherRecommendationExplanation } from "../recommendations/RecommendationExplanation.jsx";
import { CHILD_COPY } from "../../copy/childCopy.js";
import { progressPhrase, TEACHER_COPY } from "../../copy/teacherCopy.js";
import {
  GUIDED_READING_NARRATION_RATE,
  guidedReadingPageRate,
  GUIDED_READING_PAGE_LEAD_IN_MS,
  GUIDED_READING_PAGE_LEAD_OUT_MS,
  waitForGuidedReadingPause
} from "../../utils/guidedReading/readAloudPacing.js";
import {
  finishGuidedReadingOccurrence,
  getGuidedReadingCompletionMilestone,
  getGuidedReadingProgressionBooks,
  guidedReadingCompletion,
  guidedReadingVisitPatch,
  mergeGuidedReadingEvidence,
  mergeGuidedReadingRecord,
  shouldShowGuidedReadingCompletionSummary,
  startGuidedReadingOccurrence
} from "../../utils/guidedReading/completionPolicy.js";
import {
  addBrowserFullscreenListener,
  exitBrowserFullscreen,
  getBrowserFullscreenElement,
  requestBrowserFullscreen
} from "../../utils/browserFullscreen.js";
import { ReadingSessionBar } from "./ReadingSessionBar.jsx";
import {
  canUseGuidedReadingReadAloud,
  getActiveGuidedReadingSessionHost,
  promptForReadingMarkTarget
} from "./readingSessionUi.js";
import { nextReadingWordMark } from "../../hooks/readingSessionMarkTarget.js";
import { STOP_CHILD_AUDIO_EVENT } from "../../utils/audio/childAudioLifecycle.js";
import { AUDIO_GUIDED_READING_PATHS } from "../../data/generated/audioGuidedReadingPaths.generated.js";
import { BuddyReaderBar } from "./BuddyReaderBar.jsx";
import GuidedReadingTransport from "./GuidedReadingTransport.jsx";
import { guidedReadingPageNoteDate } from "../../utils/guidedReading/teacherNotes.js";
import { guidedReadingBookmark } from "../../utils/guidedReading/bookmark.js";
import BookDiscussionPanel from "./BookDiscussionPanel.jsx";
import { appendBuddyTurn, buildBuddyReaderPlan, summarizeBuddyReader } from "../../utils/guidedReading/buddyReader.js";
import { getGuidedReadingDiscussion } from "../../data/guidedReadingDiscussionPrompts.js";
import "../../styles/buddy-reader.css";

const GUIDED_READING_MEDIA_VERSION = "20260603-continuity-1";
const GUIDED_READING_WORD_RATE = 0.9;

function savedReadingResult({ attempted, correct, accuracy }) {
  return attempted ? `${progressPhrase(correct, attempted)} correct · ${accuracy}% accuracy` : "No marked words";
}

function readingPageParagraphs(book, page) {
  const text = page?.text || "";
  return book?.readingBandProfile === "read-aloud" ? splitGuidedReadingParagraphs(text) : [sentenceParts(text)];
}

function getFollowAlongIntervals(book, page, audioPath) {
  const timing = GUIDED_READING_SENTENCE_TIMINGS[book?.id]?.[page?.storyPageNumber ?? page?.pageNumber];
  if (!timing) return null;
  return matchingGuidedReadingSentenceIntervals(timing, page.text, audioPath, readingPageParagraphs(book, page).flat().length);
}

function withGuidedReadingMediaVersion(src = "") {
  return withRepairedGuidedReadingImageVersion(src, GUIDED_READING_MEDIA_VERSION);
}

function GuidedReadingImage({
  src,
  avifSrc = "",
  alt,
  className = "",
  decoding = "async",
  fetchPriority,
  loading = "lazy",
  onLoad,
  onError
}) {
  const [missing, setMissing] = useState(false);
  const [failedAvif, setFailedAvif] = useState("");
  const preferred = avifSrc && avifSrc !== failedAvif;
  const fallbackSrc = withGuidedReadingMediaVersion(src);
  const imageRef = useRef(null);
  useLayoutEffect(() => {
    // WebKit starts a standalone img request if React sets src before placing
    // the node in its picture. Attach the fallback once both nodes are in DOM.
    if (preferred && imageRef.current) imageRef.current.src = fallbackSrc;
  }, [preferred, fallbackSrc]);

  useEffect(() => {
    setMissing(false);
  }, [src]);

  if (!src || missing) {
    return (
      <div className={`guided-reading-image-fallback ${className}`} role="img" aria-label={alt || "Book page image unavailable"}>
        <span>Image unavailable</span>
      </div>
    );
  }

  const image = (
    <img
      ref={imageRef}
      alt={alt}
      className={className}
      decoding={decoding}
      fetchPriority={fetchPriority}
      loading={loading}
      onError={event => {
        if (preferred && event.currentTarget.currentSrc !== event.currentTarget.src) {
          markGuidedReadingPageAvifFailed(src);
          setFailedAvif(avifSrc);
        } else if (onError) onError(event);
        else setMissing(true);
      }}
      onLoad={onLoad}
      src={preferred ? undefined : fallbackSrc}
    />
  );
  return preferred
    ? <picture className="guided-page-picture"><source type="image/avif" srcSet={avifSrc} />{image}</picture>
    : image;
}

const DEBUG_AUTOFIT = false;

function revealNarratedSentence(content) {
  if (content.scrollHeight <= content.clientHeight + 1) return;
  const sentence = content.querySelector(".guided-sentence--narrating");
  if (!sentence) return;
  // Move only the text pane, without scrolling the book or moving keyboard focus.
  const pane = content.getBoundingClientRect();
  const cue = sentence.getBoundingClientRect();
  if (cue.top < pane.top || cue.height > pane.height) content.scrollTop += cue.top - pane.top;
  else if (cue.bottom > pane.bottom) content.scrollTop += cue.bottom - pane.bottom;
}

function AutoFitReadingText({
  children,
  className = "",
  text = "",
  narratingSentence,
  layoutVersion = 0,
  maxFontSize = 30,
  minFontSize = 16,
  lineHeight = 1.28,
  ...props
}) {
  const frameRef = useRef(null);
  const contentRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [fitReady, setFitReady] = useState(false);

  useLayoutEffect(() => {
    if (narratingSentence != null) revealNarratedSentence(contentRef.current);
  }, [narratingSentence]);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content) return undefined;

    let cancelled = false;
    let fitCompleted = false;
    const rafIds = [];
    const timerIds = [];
    setFitReady(false);

    const showScrollCues = () => {
      frame.toggleAttribute("data-more-above", content.scrollTop > 1);
      frame.toggleAttribute("data-more-below", content.scrollHeight - content.clientHeight - content.scrollTop > 1);
    };
    // A font or viewport refit can interrupt the browser's animated Home/End
    // scroll. Snap the focused text pane to the requested edge before refitting.
    const jumpToEdge = event => {
      if (event.target !== content || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "Home" && event.key !== "End") return;
      if (content.scrollHeight <= content.clientHeight) return;
      event.preventDefault();
      content.scrollTo({ top: event.key === "Home" ? 0 : content.scrollHeight, behavior: "instant" });
      showScrollCues();
    };
    content.addEventListener("keydown", jumpToEdge);
    content.addEventListener("scroll", showScrollCues, { passive: true });

    const fitText = (trigger = "layout") => {
      if (cancelled) return false;
      if (!frame.clientWidth || !frame.clientHeight) return false;
      const previousTop = content.scrollTop;
      const wasAtEnd = previousTop > 0
        && content.scrollHeight - content.clientHeight - previousTop <= 1;

      content.style.fontSize = `${maxFontSize}px`;
      content.style.lineHeight = String(lineHeight);
      content.style.overflowY = "hidden";

      const overflows = () => content.scrollHeight > frame.clientHeight + 1
        || content.scrollWidth > frame.clientWidth + 1;
      const fitWords = () => {
        for (let size = maxFontSize; size >= minFontSize; size -= 1) {
          content.style.fontSize = `${size}px`;
          if (!overflows()) return;
        }
      };
      // Keep normal beginner targets whenever the whole page fits. On a
      // cramped spread, reclaim spare padding before allowing any scrolling.
      // A previous scroll cue must not reserve space after a rotation.
      frame.removeAttribute("data-more-above");
      frame.removeAttribute("data-more-below");
      content.removeAttribute("data-compact-word-targets");
      fitWords();
      if (overflows() && content.closest('[data-reading-flow="word-targets"]')) {
        content.setAttribute("data-compact-word-targets", "");
        fitWords();
      }
      const stillOverflowing = overflows();

      // A late font or Safari layout adjustment must never make the last
      // words unreachable. Auto adds no scrollbar while the page fits.
      content.style.overflowY = "auto";
      // Restore the child's reading position after refitting. If Follow along
      // is active, bring the spoken line into view before updating the arrows.
      if (stillOverflowing) {
        // The arrow margin can add a line. Restore it before positioning
        // the text so the browser doesn't clamp the child's place to the
        // shorter, uncued layout during a font or orientation change.
        frame.setAttribute("data-more-below", "");
        content.scrollTop = wasAtEnd ? content.scrollHeight : previousTop;
        revealNarratedSentence(content);
      }
      showScrollCues();
      setIsOverflowing(stillOverflowing);
      fitCompleted = true;
      setFitReady(true);

      if (DEBUG_AUTOFIT) {
        console.debug("[Guided Reading autofit]", {
          trigger,
          textLength: String(text || "").length,
          frameWidth: frame.clientWidth,
          frameHeight: frame.clientHeight,
          fontSize: Number.parseFloat(content.style.fontSize),
          scrollHeight: content.scrollHeight,
          clientHeight: frame.clientHeight,
          overflow: stillOverflowing
        });
      }

      return true;
    };

    const scheduleFit = (trigger = "resize") => {
      const rafId = window.requestAnimationFrame(() => fitText(trigger));
      rafIds.push(rafId);
    };

    fitText("initial");
    const raf1 = window.requestAnimationFrame(() => {
      fitText("raf-1");
      const raf2 = window.requestAnimationFrame(() => fitText("raf-2"));
      rafIds.push(raf2);
    });
    rafIds.push(raf1);
    timerIds.push(window.setTimeout(() => fitText("timeout-0"), 0));
    timerIds.push(window.setTimeout(() => fitText("timeout-100"), 100));
    timerIds.push(window.setTimeout(() => {
      if (!cancelled && !fitCompleted) setFitReady(true);
    }, 350));

    if (typeof document !== "undefined" && document.fonts?.ready) {
      const fontReadyTimeout = new Promise(resolve => {
        const timeoutId = window.setTimeout(resolve, 1200);
        timerIds.push(timeoutId);
      });
      Promise.race([document.fonts.ready, fontReadyTimeout])
        .then(() => {
          if (!cancelled) fitText("fonts-ready");
        })
        .catch(() => {
          if (!cancelled) fitText("fonts-ready-fallback");
        });
    }

    let frameObserver;
    let parentObserver;
    if (typeof ResizeObserver !== "undefined") {
      frameObserver = new ResizeObserver(() => scheduleFit("frame-resize"));
      frameObserver.observe(frame);
      if (frame.parentElement) {
        parentObserver = new ResizeObserver(() => scheduleFit("parent-resize"));
        parentObserver.observe(frame.parentElement);
      }
    } else {
      window.addEventListener("resize", scheduleFit);
    }

    window.addEventListener("orientationchange", scheduleFit);

    return () => {
      cancelled = true;
      rafIds.forEach(id => window.cancelAnimationFrame(id));
      timerIds.forEach(id => window.clearTimeout(id));
      content.removeEventListener("keydown", jumpToEdge);
      content.removeEventListener("scroll", showScrollCues);
      if (frameObserver) frameObserver.disconnect();
      if (parentObserver) parentObserver.disconnect();
      if (!frameObserver) window.removeEventListener("resize", scheduleFit);
      window.removeEventListener("orientationchange", scheduleFit);
    };
  }, [text, layoutVersion, maxFontSize, minFontSize, lineHeight]);

  return (
    <div className={isOverflowing ? "guided-page-text-frame overflowing" : "guided-page-text-frame"} ref={frameRef}>
      <div
        {...props}
        role={isOverflowing ? "region" : undefined}
        aria-description={isOverflowing ? "Scroll to read the rest of the page." : undefined}
        tabIndex={isOverflowing ? 0 : undefined}
        className={[
          className,
          "auto-fit-reading-text",
          fitReady ? "is-ready" : "is-fitting"
        ].filter(Boolean).join(" ")}
        ref={contentRef}
      >
        {children}
      </div>
    </div>
  );
}

function GuidedBookCover({ book, showLevel = true }) {
  const [failedSources, setFailedSources] = useState([]);
  const src = bookCoverSources(book, isGuidedReadingAssetDeleted).find(path => !failedSources.includes(path));

  if (!src) {
    return (
      <div className="guided-book-generated-cover" role="img" aria-label={`${discoveryTitle(book)} generated cover`}>
        <span>{formatGuidedReadingType(book.type)}</span>
        <strong>{discoveryTitle(book)}</strong>
        {showLevel && <small>{appReadingLevelLabel(getBookTextAnalysis(book).appReadingLevel)}</small>}
      </div>
    );
  }

  return (
    <GuidedReadingImage
      alt={`${discoveryTitle(book)} cover`}
      className="guided-book-cover"
      loading="lazy"
      src={src}
      onError={() => setFailedSources(current => [...current, src])}
    />
  );
}

function tokenizeReadingText(text = "") {
  const normalizedText = String(text || "")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  const wordPattern = "[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*)*";
  const tokens = normalizedText.match(new RegExp(`${wordPattern}|[^A-Za-z0-9]+`, "g")) || [];
  let wordIndex = -1;

  return tokens.map((token, index) => {
    if (new RegExp(`^${wordPattern}$`).test(token)) {
      wordIndex += 1;
      return { token, index, type: "word", wordIndex };
    }

    return { token, index, type: "text", wordIndex: null };
  });
}

// Word search (teacher library): counts exact, case-insensitive word matches
// against the same tokenizer used for word-marking, so a search for "read"
// will not also match "reads" or "already" mid-word.
function countBookWordMatches(book = {}, terms = []) {
  const byTerm = Object.fromEntries(terms.map(term => [term, 0]));
  (book.pages || []).forEach(page => {
    tokenizeReadingText(page.text || page.pageText || "").forEach(token => {
      if (token.type !== "word") return;
      const word = normalizeReadingApostrophes(token.token.toLowerCase());
      if (Object.prototype.hasOwnProperty.call(byTerm, word)) byTerm[word] += 1;
    });
  });
  const total = Object.values(byTerm).reduce((sum, count) => sum + count, 0);
  return { total, byTerm };
}

function numberOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function pageAudioCue(page = {}) {
  const start = numberOrNull(
    page.audioStartSeconds ??
    page.audioStart ??
    page.startSeconds ??
    page.startTime ??
    page.syncStart
  );
  const end = numberOrNull(
    page.audioEndSeconds ??
    page.audioEnd ??
    page.endSeconds ??
    page.endTime ??
    page.syncEnd
  );
  const duration = numberOrNull(page.audioDurationSeconds ?? page.audioDuration ?? page.duration);

  if (start === null) return null;
  return {
    start,
    end: end ?? (duration === null ? null : start + duration)
  };
}

function countReadingWordsForSync(page = {}) {
  const text = page.pageAudioText || page.text || "";
  return Math.max(1, (String(text).match(/[A-Za-z0-9'-]+/g) || []).length);
}

function normalizeWholeBookSyncData(syncData = {}, book = {}, audioPath = "") {
  const syncAccuracy = String(syncData.syncAccuracy || "").toLowerCase();
  if (!["explicit", "estimated"].includes(syncAccuracy)) return null;
  if (syncData.bookId && book.id && syncData.bookId !== book.id) return null;
  if (syncData.audioPath && audioPath && syncData.audioPath !== audioPath) return null;
  if (!Array.isArray(syncData.pageTimings) || !syncData.pageTimings.length) return null;

  const pageTimings = syncData.pageTimings
    .map(item => {
      const pageIndex = Number(item.pageIndex);
      const startMs = Number(item.startMs);
      const endMs = Number(item.endMs);
      if (!Number.isInteger(pageIndex) || pageIndex < 0 || !Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
        return null;
      }
      return {
        pageIndex,
        startMs,
        endMs
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.startMs - b.startMs);

  if (!pageTimings.length) return null;
  return {
    syncAccuracy,
    durationMs: Number(syncData.durationMs) || 0,
    pageTimings
  };
}

function hasInlinePageLevelAudioTiming(pages = []) {
  return pages.some(page => pageAudioCue(page));
}

function buildWholeBookPageCues(pages = [], duration = 0, syncData = null) {
  if (!pages.length) return [];
  if (syncData?.pageTimings?.length) {
    return syncData.pageTimings.map(item => ({
      start: item.startMs / 1000,
      end: item.endMs / 1000,
      pageIndex: item.pageIndex
    }));
  }

  const explicitCues = pages.map(pageAudioCue);
  if (explicitCues.every(Boolean)) {
    return explicitCues.map((cue, index) => ({
      start: cue.start,
      end: cue.end ?? explicitCues[index + 1]?.start ?? duration,
      pageIndex: index
    }));
  }

  if (!Number.isFinite(duration) || duration <= 0) {
    return pages.map((_, index) => ({ start: index, end: index + 1, pageIndex: index }));
  }

  const weights = pages.map(countReadingWordsForSync);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0) || pages.length;
  let elapsed = 0;
  return pages.map((_, index) => {
    const start = elapsed;
    const end = index === pages.length - 1
      ? duration
      : Math.min(duration, start + (duration * weights[index]) / totalWeight);
    elapsed = end;
    return { start, end, pageIndex: index };
  });
}

function findWholeBookPageIndex(cues = [], currentTime = 0) {
  if (!cues.length) return 0;
  const cue = cues.find(item => currentTime >= item.start && currentTime < item.end);
  return cue?.pageIndex ?? cues[cues.length - 1].pageIndex;
}

async function fetchWholeBookSyncData(book = {}, audioPath = "") {
  if (typeof fetch === "undefined" || !book?.id) return null;
  try {
    const response = await fetch(getGuidedReadingBookSyncPath(book), { cache: "no-cache" });
    if (!response.ok) return null;
    const syncData = await response.json();
    return normalizeWholeBookSyncData(syncData, book, audioPath);
  } catch (error) {
    if (import.meta.env.DEV) console.warn("Guided Reading sync data unavailable.", book.id, error);
    return null;
  }
}

const guidedReadingLevels = [...APP_READING_LEVELS, "pending"];
const displayBookLevel = (book, analyses) => (analyses?.get(book.id) || getBookTextAnalysis(book)).appReadingLevel || "pending";

function guidedReadingLevelRank(level) {
  const index = guidedReadingLevels.indexOf(level);
  return index === -1 ? guidedReadingLevels.length : index;
}

function getGuidedReadingTypeStats(type, library = getRuntimeGuidedReadingBooks(), analyses) {
  const normalizedType = normalizeGuidedReadingType(type);
  const books = library.filter(book => normalizeGuidedReadingType(book.type) === normalizedType);
  return {
    type: normalizedType,
    label: formatGuidedReadingType(normalizedType),
    books,
    count: books.length,
    levels: [...new Set(books.map(book => displayBookLevel(book, analyses)))].sort()
  };
}

function getGuidedReadingLevelBooks(type, level, library = getRuntimeGuidedReadingBooks(), analyses) {
  return library.filter(book =>
    (type === "all" || normalizeGuidedReadingType(book.type) === normalizeGuidedReadingType(type)) &&
    displayBookLevel(book, analyses) === level
  );
}

function getGuidedReadingSeries(type) {
  const library = arguments[1] || getRuntimeGuidedReadingBooks();
  const normalizedType = normalizeGuidedReadingType(type);
  const groups = new Map();
  library
    .filter(book => normalizeGuidedReadingType(book.type) === normalizedType)
    .forEach(book => {
      const id = book.seriesId || `${normalizedType}-more`;
      const title = book.collection || book.seriesTitle || (normalizedType === "fiction" ? "More stories" : "More non-fiction");
      if (!groups.has(id)) groups.set(id, { id, title, books: [] });
      groups.get(id).books.push(book);
    });
  return [...groups.values()];
}

export function GuidedReadingPage({
  books = null,
  initialBookId = "",
  initialPageIndex = null,
  initialReadAgain = false,
  studentId,
  studentName,
  studentProgress = null,
  recommendationEvidenceReady = true,
  currentCycleId = "",
  guidedReadingRecords = {},
  saveGuidedReadingRecord,
  speakText,
  mode = "teacher",
  autoNarration = false,
  launchBookId = "",
  onLaunchBookHandled = null,
  sessionHost = null,
  reviewByBookId = {},
  onReviewBook = null,
  // Phase D (2026-07-29): the child's Books screen is the front door for this
  // page in student mode, so "back to library" has somewhere to go that is not
  // the old shelf underneath. Absent (teacher and whole-class modes), closing
  // the reader behaves exactly as it always did.
  onCloseReader = null,
  returnLabel = "",
  onAssignStudentBook = null,
  onReadWithStudent = null,
  onReadTogether = null,
  onBack = null,
  backLabel = "Back to Teach"
}) {
  const [cycleShortsOpen,setCycleShortsOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState(() => (books || getRuntimeGuidedReadingBooks())[0]?.id || "");
  const [selectedLibraryType, setSelectedLibraryType] = useState("");
  const [selectedLibraryLevel, setSelectedLibraryLevel] = useState("");
  const [selectedLibrarySeries, setSelectedLibrarySeries] = useState("");
  const [bookSearchQuery, setBookSearchQuery] = useState("");
  const [libraryPage, setLibraryPage] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [reviewNoteDraft, setReviewNoteDraft] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const initialBookHandledRef = useRef(false);

  const [levelUp, setLevelUp] = useState(null);
  const [readerOpen, setReaderOpen] = useState(false);
  const [readerInteractionMode, setReaderInteractionMode] = useState("reading");
  const [lineFocusEnabled, setLineFocusEnabled] = useState(false);
  const [followAlongEnabled, setFollowAlongEnabled] = useState(false);
  const [narrationCue, setNarrationCue] = useState(null);
  const [focusedSentenceIndex, setFocusedSentenceIndex] = useState(0);
  const [highlightedWordIndex, setHighlightedWordIndex] = useState(null);
  const [highlightedSentenceIndex, setHighlightedSentenceIndex] = useState(null);
  const [audioFeedback, setAudioFeedback] = useState(null);
  const audioNotice = audioFeedback?.message;
  const [isPageAudioPlaying, setIsPageAudioPlaying] = useState(false);
  const [isWholeBookReading, setIsWholeBookReading] = useState(false);
  const [isReadAloudLoading, setIsReadAloudLoading] = useState(false);
  const [loadingWordAudio, setLoadingWordAudio] = useState(null);
  const [activeDecodingSupport, setActiveDecodingSupport] = useState(null);
  const [selectedMarkWord, setSelectedMarkWord] = useState(null);
  const [isReadAloudPaused, setIsReadAloudPaused] = useState(false);
  const [autoAdvanceReadAloud, setAutoAdvanceReadAloud] = useState(true);
  const [wholeBookSyncData, setWholeBookSyncData] = useState(null);
  const [teacherNotesOpen, setTeacherNotesOpen] = useState(false);
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);
  const [readerLayoutVersion, setReaderLayoutVersion] = useState(0);
  const [buddyStartPage, setBuddyStartPage] = useState(null);
  const [buddyHeardPages, setBuddyHeardPages] = useState([]);
  const guidedReaderShellRef = useRef(null);
  const missionReturnPendingRef = useRef(false);
  const pageAudioRef = useRef(null);
  const pictureSoundRef = useRef(null);
  const wordSupportAudioRef = useRef(null);
  const wordSupportElementRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const wholeBookAbortRef = useRef(null);
  const wholeBookSequenceAudioRef = useRef(null);
  const wholeBookFirstPlayPromiseRef = useRef(null);
  const lastVisitedPageRef = useRef("");
  const readAloudPageChangeRef = useRef(false);
  const autoAdvanceReadAloudRef = useRef(autoAdvanceReadAloud);
  const autoNarratedPageRef = useRef("");
  const touchStartRef = useRef(null);
  const decodingSupportStageRef = useRef(new Map());
  const decodingSupportEventCounterRef = useRef(0);
  const wordSupportPlaybackTokenRef = useRef(0);
  const recordDraftRef = useRef(null);
  const occurrenceRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const runtimeGuidedReadingBooks = useMemo(() => books || getRuntimeGuidedReadingBooks(), [books]);
  const bookAnalyses = useMemo(() => new Map(runtimeGuidedReadingBooks.map(book => [book.id, getBookTextAnalysis(book)])), [runtimeGuidedReadingBooks]);
  const runtimeSelectedBook = runtimeGuidedReadingBooks.find(book => book.id === selectedBookId) || runtimeGuidedReadingBooks[0];
  const isStudentMode = mode === "student";
  const isClassMode = mode === "class";
  const isReviewMode = mode === "adminReview";
  const activeSessionHost = getActiveGuidedReadingSessionHost(mode, sessionHost);
  const activeGroupSession = activeSessionHost?.session || null;
  const [hopAndStopOpen, setHopAndStopOpen] = useState(false);
  const hopAndStopPublished = useHopAndStopPublished(!isStudentMode && !isReviewMode && !activeGroupSession);
  const hopAndStopAvailable = hopAndStopPublished && !isStudentMode && !isReviewMode && !activeGroupSession;
  if (hopAndStopOpen && !hopAndStopAvailable) setHopAndStopOpen(false);
  const readAloudControlsEnabled = canUseGuidedReadingReadAloud(mode, sessionHost);
  const selectedBook = useMemo(() => activeGroupSession && runtimeSelectedBook?.id === guidedReadingContentId(activeGroupSession.book_id)
    ? {
        ...runtimeSelectedBook,
        pages: (activeGroupSession.page_numbers || [])
          .map(pageNumber => runtimeSelectedBook.pages.find(item => item.pageNumber === pageNumber))
          .filter(Boolean)
      }
    : runtimeSelectedBook, [activeGroupSession, runtimeSelectedBook]);
  const page = selectedBook?.pages?.[pageIndex];
  const sourceDiscussion = !isStudentMode && selectedBook
    ? selectedBook.discussion || getGuidedReadingDiscussion(selectedBook.id)
    : null;
  // Source page numbers survive retirements and excerpts. Only the displayed
  // position changes. Keep the original key for navigation and audio.
  const selectedDiscussion = sourceDiscussion && {
    ...sourceDiscussion,
    displayPage: selectedBook.pages.findIndex(item => item.pageNumber === sourceDiscussion.visual.page) + 1
  };
  const isPictureBookReader = !activeGroupSession && (
    isReaderFullscreen || isClassMode || (isStudentMode && selectedBook?.readingBandProfile === "read-aloud")
  );
  // Class reading, extended stories and read-alouds retain inline prose.
  // A longer page in a standard graded book must not turn off the larger
  // word-help targets across the entire book.
  const usesProseReadingFlow = (isClassMode && !activeGroupSession)
    || selectedBook?.readingBandProfile === "read-aloud"
    || (isPictureBookReader && selectedBook?.readingBandProfile === "extended");
  const readingMeasure = getGuidedReadingMeasure(
    selectedBook?.level, selectedBook?.readingBandProfile, isPictureBookReader ? "picture-book" : "standard"
  );
  const savedCurrentRecord = getCurrentGuidedReadingRecord(selectedBook, guidedReadingRecords);
  const record = Object.keys(savedCurrentRecord).length ? savedCurrentRecord : {
    bookId: selectedBook?.id,
    title: selectedBook?.title,
    type: selectedBook?.type,
    level: selectedBook?.level,
    pages: {},
    wholeBookNote: ""
  };
  const currentPageRecord = record.pages?.[pageIndex] || {
    wordMarks: {},
    wordTexts: printedPageWords(page?.text),
    note: ""
  };
  const summary = summarizeGuidedReadingRecord(record);
  const accuracyLabel = summary.attempted ? `${summary.accuracy}%` : "Not marked";
  const readingProgress = selectedBook ? getGuidedReadingProgress(selectedBook, record) : null;
  const selectedReview = selectedBook
    ? reviewByBookId[selectedBook.id] || { status: "pending", reviewNote: "" }
    : { status: "pending", reviewNote: "" };
  const canDownloadBookPdf = !isStudentMode && !isReviewMode && !activeGroupSession && !isReaderFullscreen
    && Boolean(selectedBook?.pages?.length) && !selectedBook.historicalEdition
    && !isGuidedReadingBookDeleted(selectedBook.id)
    && selectedBook.title !== GUIDED_READING_TOPIC_EDITIONS[selectedBook.id]?.retiredTitle
    && selectedReview.status !== "quarantined";
  const enrichedSelectedBook = useMemo(() => selectedBook && readerOpen ? enrichGuidedReadingBook(selectedBook) : null, [selectedBook, readerOpen]);
  const selectedReadingPurpose = selectedBook
    ? classifyBookReadingPurpose(selectedBook, studentProgress || {})
    : null;
  const readAloudState = selectedBook && page
    ? getGuidedReadingReadAloudState(selectedBook, page, "guided_support")
    : getGuidedReadingReadAloudState({}, {}, "guided_support");
  const currentPageAudioPath = readAloudState.pageAudioPath;
  const fullBookAudioPath = selectedBook ? getGuidedReadingBookAudioPath(selectedBook) : "";
  const allPagesHaveAudio = Boolean(selectedBook?.pages?.length) &&
    selectedBook.pages.every(item => Boolean(getGuidedReadingPageAudioPath(item)));
  const canReadWholeBook = Boolean(fullBookAudioPath || allPagesHaveAudio);
  const buddyPlan = useMemo(() => buddyStartPage === null
    ? []
    : buildBuddyReaderPlan(selectedBook?.pages?.length || 0, buddyStartPage), [buddyStartPage, selectedBook?.pages?.length]);
  const buddyTurn = buddyPlan.find(turn => turn.pageIndex === pageIndex) || null;
  const buddySummary = summarizeBuddyReader(record.buddyReader);
  // "class" is the teacher's unassigned book preview or shared read, with no
  // single student to attribute anything to. It
  // keeps every reading tool and drops every capture control, because a note or
  // a running record with nobody to save it against is discarded silently.
  const canRecord = !isStudentMode && !isReviewMode && (!isClassMode || Boolean(activeGroupSession));
  const canShowCompletionSummary = shouldShowGuidedReadingCompletionSummary({ mode, studentId });
  const scoreSummaryOpen = showSummary && canShowCompletionSummary;
  const sessionWordMarks = activeSessionHost?.markTarget
    ? activeSessionHost.marksByStudent?.[activeSessionHost.markTarget.id]?.[pageIndex] || {}
    : {};
  const displayedWordMarks = activeGroupSession ? sessionWordMarks : currentPageRecord.wordMarks || {};
  const guidedReadingSurfaceLabel = isStudentMode
    ? "Reading library"
    : isReviewMode
      ? "Admin guided reading review"
    : isClassMode
      ? "Teacher book library"
      : `${studentName || "Student"} guided reading`;
  const readerCopy = isStudentMode
    ? { ...CHILD_COPY.guidedReading, readPage: "Hear this page", readWholeBook: "Hear the whole book", stopReading: "Stop page audio" }
    : TEACHER_COPY.guidedReading.controls;
  const readerReturnLabel = returnLabel || (isStudentMode ? "Back to Books" : "Back to reading library");
  const changeInitialBook = useEffectEvent(bookId => changeBook(bookId, initialPageIndex, initialReadAgain));
  const openLaunchedBook = useEffectEvent(bookId => changeBook(bookId));
  const stopCurrentPageAudio = useEffectEvent(() => stopPageAudio());
  const stopAllGuidedReadingAudio = useEffectEvent(() => {
    wordSupportPlaybackTokenRef.current += 1;
    stopWordSupportAudio();
    stopPageAudio();
  });
  const recordCurrentGuidedPageVisit = useEffectEvent(nextPageIndex => {
    recordGuidedPageVisit(nextPageIndex);
  });
  const autoNarrateCurrentPage = useEffectEvent(() => {
    void togglePageAudio({ automatic: true });
  });
  const fetchCurrentWholeBookSyncData = useEffectEvent(audioPath => (
    fetchWholeBookSyncData(selectedBook, audioPath)
  ));
  const turnReaderPage = useEffectEvent(direction => {
    if (direction < 0) goToPreviousPage();
    else goToNextPage();
  });

  useEffect(() => {
    if (!initialBookId || initialBookHandledRef.current) return;
    const target = runtimeGuidedReadingBooks.find(book => book.id === initialBookId);
    if (!target) return;
    const timer = window.setTimeout(() => {
      initialBookHandledRef.current = true;
      changeInitialBook(initialBookId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialBookId, runtimeGuidedReadingBooks]);

  useEffect(() => {
    if (!isReviewMode || !selectedBook?.id) return;
    const currentReview = reviewByBookId[selectedBook.id];
    setReviewNoteDraft(currentReview?.status === "quarantined" ? currentReview.reviewNote || "" : "");
    setReviewMessage("");
    setReviewError("");
  }, [isReviewMode, reviewByBookId, selectedBook?.id]);

  useEffect(() => {
    if (!activeGroupSession) return;
    setSelectedBookId(guidedReadingContentId(activeGroupSession.book_id));
    setPageIndex(activeGroupSession.page_index || 0);
    setReaderOpen(true);
    setReaderInteractionMode("marking");
    setIsReaderFullscreen(false);
  }, [activeGroupSession]);

  useEffect(() => {
    if (!readerOpen || !selectedBook || !page) return;
    const nextPage = selectedBook.pages?.[pageIndex + 1] || null;
    const previousPage = selectedBook.pages?.[pageIndex - 1] || null;

    // The visible image already loads the current page.
    for (const candidate of [nextPage, previousPage]) {
      if (candidate?.image) {
        const fallbackSrc = withGuidedReadingMediaVersion(candidate.image);
        void preloadImage(fallbackSrc, {
          avifSrc: guidedReadingPageAvif(candidate.image),
          onAvifError: () => {
            markGuidedReadingPageAvifFailed(candidate.image);
            void preloadImage(fallbackSrc);
          }
        });
      }
    }
    void preloadAudioMetadata(currentPageAudioPath);
    if (nextPage) void preloadAudioMetadata(getGuidedReadingPageAudioPath(nextPage));
  }, [currentPageAudioPath, page, pageIndex, readerOpen, selectedBook]);

  useEffect(() => {
    setActiveDecodingSupport(null);
    setSelectedMarkWord(null);
    decodingSupportStageRef.current.clear();
    setHighlightedSentenceIndex(null);
    setFocusedSentenceIndex(0);
    wordSupportPlaybackTokenRef.current += 1;
    stopWordSupportAudio();
  }, [pageIndex, selectedBookId]);

  useEffect(() => {
    if (!launchBookId) return;
    const launchedBook = runtimeGuidedReadingBooks.find(book => book.id === launchBookId);
    if (!launchedBook) {
      onLaunchBookHandled?.();
      return;
    }
    setSelectedBookId(launchedBook.id);
    setSelectedLibraryType(normalizeGuidedReadingType(launchedBook.type));
    setSelectedLibraryLevel(displayBookLevel(launchedBook, bookAnalyses));
    openLaunchedBook(launchedBook.id);
    onLaunchBookHandled?.();
  }, [launchBookId, onLaunchBookHandled, runtimeGuidedReadingBooks, isStudentMode, bookAnalyses]);

  const recommendationCatalogue = useMemo(() => isStudentMode || isClassMode || isReviewMode
    ? [] : prepareReadingRecommendationCatalogue(runtimeGuidedReadingBooks), [isStudentMode, isClassMode, isReviewMode, runtimeGuidedReadingBooks]);
  const recommendedBooks = useMemo(() => recommendBooksForStudent({
    catalogue: recommendationCatalogue,
    studentProgress: recommendationEvidenceReady && studentProgress ? studentProgress : {},
    readingHistory: guidedReadingRecords
  }).slice(0, 5), [recommendationCatalogue, recommendationEvidenceReady, studentProgress, guidedReadingRecords]);
  const recommendationDescription = readingRecommendationSummary(recommendedBooks, { evidenceReady: recommendationEvidenceReady });
  const selectedBookFocusLabels = [...new Set(
    (enrichedSelectedBook?.recommendedSkillsToReinforce || [])
      .map(TEACHER_COPY.guidedReading.patternLabel)
      .filter(Boolean)
  )].slice(0, 3);
  const readingTokens = tokenizeReadingText(page?.text || "");
  const pageParagraphs = readingPageParagraphs(selectedBook, page);
  const pageSentenceEntries = pageParagraphs.flatMap((sentences, paragraphIndex) =>
    sentences.map(sentence => ({ sentence, paragraphIndex })));
  const pageSentences = pageSentenceEntries.map(entry => entry.sentence);
  let sentenceWordOffset = -1;
  const sentenceTokenGroups = pageSentences.length
    ? pageSentenceEntries.map(({ sentence, paragraphIndex }, sentenceIndex) => ({
      sentenceIndex,
      paragraphIndex,
      tokens: tokenizeReadingText(sentence).map(item => {
        if (item.type !== "word") return item;
        sentenceWordOffset += 1;
        return { ...item, wordIndex: sentenceWordOffset };
      })
    }))
    : [{
      sentenceIndex: 0,
      paragraphIndex: 0,
      tokens: readingTokens
    }];
  const sentenceParagraphGroups = pageParagraphs.map((_, paragraphIndex) =>
    sentenceTokenGroups.filter(group => group.paragraphIndex === paragraphIndex));
  const followAlongIntervals = readAloudControlsEnabled && getFollowAlongIntervals(selectedBook, page, currentPageAudioPath);
  const currentNarrationCue = followAlongEnabled && isPageAudioPlaying && narrationCue?.intervals === followAlongIntervals
    ? narrationCue
    : null;
  useLayoutEffect(() => {
    const audio = pageAudioRef.current;
    if (!followAlongEnabled || !isPageAudioPlaying || !followAlongIntervals || !audio) return undefined;
    const expectedUrl = new URL(currentPageAudioPath, document.baseURI).href;
    let lastSentence;
    return observeGuidedReadingClock(audio, time => {
      if (pageAudioRef.current !== audio || (audio.currentSrc || audio.src) !== expectedUrl) return;
      const sentenceIndex = guidedReadingSentenceAtTime(followAlongIntervals, time);
      if (sentenceIndex === lastSentence) return;
      lastSentence = sentenceIndex;
      setNarrationCue({ intervals: followAlongIntervals, sentenceIndex });
    });
  }, [currentPageAudioPath, followAlongEnabled, followAlongIntervals, isPageAudioPlaying]);

  const followAlongControl = followAlongIntervals ? (
    <button
      aria-pressed={followAlongEnabled}
      className={`lp-button lp-button-secondary${followAlongEnabled ? " active" : ""}`}
      onClick={() => setFollowAlongEnabled(value => !value)}
      type="button"
    >
      Follow along
    </button>
  ) : null;

  const typeCards = ["fiction", "nonfiction"]
    .map(type => getGuidedReadingTypeStats(type, runtimeGuidedReadingBooks, bookAnalyses))
    .filter(card => card.count > 0);
  const availableLevels = selectedLibraryType
    ? guidedReadingLevels.filter(level => getGuidedReadingLevelBooks(selectedLibraryType, level, runtimeGuidedReadingBooks, bookAnalyses).length > 0)
    : [];
  const visibleLibraryBooks = selectedLibraryType && selectedLibraryLevel
    ? getGuidedReadingLevelBooks(selectedLibraryType, selectedLibraryLevel, runtimeGuidedReadingBooks, bookAnalyses)
    : [];
  const bookSearchTerms = useMemo(() => Array.from(new Set(
    normalizeReadingApostrophes(String(bookSearchQuery || ""))
      .toLowerCase()
      .split(/[,\s]+/)
      .map(term => term.trim())
      .filter(Boolean)
  )), [bookSearchQuery]);
  const bookWordSearchResults = useMemo(() => {
    if (!bookSearchTerms.length) return null;
    return runtimeGuidedReadingBooks
      .map(book => {
        const matches = countBookWordMatches(book, bookSearchTerms);
        return matches.total > 0 ? { book, ...matches } : null;
      })
      .filter(Boolean)
      .sort((a, b) => {
        const levelDiff = guidedReadingLevelRank(displayBookLevel(a.book, bookAnalyses)) - guidedReadingLevelRank(displayBookLevel(b.book, bookAnalyses));
        return levelDiff !== 0 ? levelDiff : a.book.title.localeCompare(b.book.title);
      });
  }, [bookSearchTerms, runtimeGuidedReadingBooks, bookAnalyses]);
  const visibleLibrarySections = [{ id: "level", label: "", books: visibleLibraryBooks }];
  const guidedReadingModeClass = isStudentMode ? "student-guided-reading-page" : "teacher-guided-reading-page";
  const guidedReadingPageClassName = [
    readerOpen ? "guided-reading-page guided-reading-reader-open" : "teacher-product-page guided-reading-page",
    guidedReadingModeClass
  ].join(" ");

  useEffect(() => {
    window.addEventListener(STOP_CHILD_AUDIO_EVENT, stopAllGuidedReadingAudio);
    function stopWhenHidden() {
      if (document.hidden) stopAllGuidedReadingAudio();
    }
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      window.removeEventListener(STOP_CHILD_AUDIO_EVENT, stopAllGuidedReadingAudio);
      document.removeEventListener("visibilitychange", stopWhenHidden);
    };
  }, []);

  useEffect(() => {
    return () => {
      wholeBookAbortRef.current?.abort();
      wholeBookAbortRef.current = null;
      wholeBookSequenceAudioRef.current = null;
      wholeBookFirstPlayPromiseRef.current = null;
      if (pageAudioRef.current) {
        pageAudioRef.current.pause();
        pageAudioRef.current = null;
      }
      wordSupportPlaybackTokenRef.current += 1;
      stopWordSupportAudio();
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    setAudioNotice("");
    setHighlightedWordIndex(null);
    setHighlightedSentenceIndex(null);
    if (readAloudPageChangeRef.current) {
      readAloudPageChangeRef.current = false;
      return;
    }
    stopCurrentPageAudio();
  }, [selectedBookId, pageIndex]);

  useEffect(() => {
    if (!readerOpen || !selectedBookId || !page) return;
    recordCurrentGuidedPageVisit(pageIndex);
  }, [readerOpen, selectedBookId, pageIndex, page]);

  useEffect(() => {
    if (
      !autoNarration
      || !isStudentMode
      || !readerOpen
      || scoreSummaryOpen
      || !currentPageAudioPath
    ) return undefined;
    const pageKey = `${selectedBookId}:${pageIndex}`;
    if (autoNarratedPageRef.current === pageKey) return undefined;
    autoNarratedPageRef.current = pageKey;
    const timer = window.setTimeout(autoNarrateCurrentPage, 0);
    return () => window.clearTimeout(timer);
  }, [
    autoNarration,
    currentPageAudioPath,
    isStudentMode,
    pageIndex,
    readerOpen,
    selectedBookId,
    scoreSummaryOpen
  ]);

  useEffect(() => {
    autoAdvanceReadAloudRef.current = autoAdvanceReadAloud;
  }, [autoAdvanceReadAloud]);

  useEffect(() => {
    let cancelled = false;
    setWholeBookSyncData(null);
    if (!selectedBookId || !fullBookAudioPath) return undefined;

    fetchCurrentWholeBookSyncData(fullBookAudioPath).then(syncData => {
      if (!cancelled) setWholeBookSyncData(syncData);
    });

    // Start downloading the whole-book audio the moment the book opens,
    // so "Read Book" plays instantly instead of buffering on press.
    const warm = new Audio();
    warm.preload = "auto";
    warm.src = fullBookAudioPath;

    return () => {
      cancelled = true;
      warm.removeAttribute("src");
    };
  }, [selectedBookId, fullBookAudioPath]);

  useEffect(() => {
    if (readerOpen) setTeacherNotesOpen(false);
  }, [readerOpen, selectedBookId]);

  useEffect(() => {
    if (isStudentMode && readerInteractionMode === "marking") {
      const timeoutId = window.setTimeout(() => {
        setReaderInteractionMode("reading");
        setTeacherNotesOpen(false);
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
    return undefined;
  }, [isStudentMode, readerInteractionMode]);

  useEffect(() => {
    if (!readerOpen) return;
    setReaderLayoutVersion(version => version + 1);
  }, [
    readerOpen,
    selectedBookId,
    pageIndex,
    page?.image,
    page?.text,
    readerInteractionMode,
    teacherNotesOpen,
    isReaderFullscreen
  ]);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    function handleFullscreenChange() {
      // Native exit returns to the same immersive child reader.
      // Browsers without the API still use the viewport-filling layout.
      const element = getBrowserFullscreenElement(document);
      if (element && element === guidedReaderShellRef.current) setIsReaderFullscreen(true);
      else if (!isStudentMode) setIsReaderFullscreen(false);
      setReaderLayoutVersion(version => version + 1);
    }

    return addBrowserFullscreenListener(document, handleFullscreenChange);
  }, [isStudentMode]);

  useEffect(() => {
    if (!readerOpen || scoreSummaryOpen) return undefined;

    function handleKeyDown(event) {
      const tagName = event.target?.tagName?.toLowerCase();
      if (tagName === "textarea" || tagName === "input" || tagName === "select" || event.target?.closest?.(".guided-book-pdf-dialog")) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        turnReaderPage(-1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        turnReaderPage(1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [readerOpen, scoreSummaryOpen, pageIndex, selectedBook?.pages?.length]);

  function getWorkingRecord() {
    const externalRecord = getCurrentGuidedReadingRecord(selectedBook, guidedReadingRecords);
    const draftRecord = currentGuidedReadingRecord(selectedBook, recordDraftRef.current);
    if (
      draftRecord?.bookId === selectedBook?.id &&
      draftRecord?.studentId === studentId
    ) {
      const externalUpdatedAt = Date.parse(externalRecord.updatedAt || externalRecord.lastReadAt || "") || 0;
      const draftUpdatedAt = Date.parse(draftRecord.updatedAt || draftRecord.lastReadAt || "") || 0;
      const latest = externalUpdatedAt > draftUpdatedAt ? externalRecord : draftRecord;
      recordDraftRef.current = mergeGuidedReadingEvidence(externalRecord, draftRecord, latest);
      return recordDraftRef.current;
    }
    recordDraftRef.current = externalRecord;
    return externalRecord;
  }

  function updateRecord(patch) {
    if (!selectedBook || isClassMode) return;
    const previous = getWorkingRecord();
    const nextRecord = mergeGuidedReadingRecord({
      previous,
      studentId,
      book: selectedBook,
      now: new Date().toISOString(),
      patch
    });
    recordDraftRef.current = nextRecord;
    saveGuidedReadingRecord(guidedReadingProgressKey(selectedBook), nextRecord);
  }

  function touchBookProgress(nextPageIndex = pageIndex, patch = {}) {
    if (!selectedBook || isClassMode) return;
    const now = new Date().toISOString();
    const totalPages = selectedBook.pages.length;
    const previous = getWorkingRecord();

    const nextRecord = mergeGuidedReadingRecord({
      previous,
      studentId,
      book: { ...selectedBook, type: normalizeGuidedReadingType(selectedBook.type) },
      now,
      patch: {
        ...guidedReadingVisitPatch(previous, { occurrence: occurrenceRef.current, pageIndex: nextPageIndex, totalPages, now }),
        ...patch
      }
    });
    recordDraftRef.current = nextRecord;
    saveGuidedReadingRecord(guidedReadingProgressKey(selectedBook), nextRecord);
  }

  function recordGuidedPageVisit(nextPageIndex = pageIndex) {
    if (!selectedBook) return;
    const visitKey = `${selectedBook.id}:${nextPageIndex}`;
    if (lastVisitedPageRef.current === visitKey) {
      touchBookProgress(nextPageIndex);
      return;
    }
    lastVisitedPageRef.current = visitKey;
    const previous = getWorkingRecord();
    const previousStats = previous.pageStats || {};
    const pageKey = String(nextPageIndex + 1);
    const previousPageStats = previousStats[pageKey] || {};
    const openedCount = Number(previousPageStats.openedCount || 0) + 1;

    touchBookProgress(nextPageIndex, {
      pageStats: {
        ...previousStats,
        [pageKey]: {
          ...previousPageStats,
          openedCount,
          rereadCount: Math.max(0, openedCount - 1),
          lastOpenedAt: new Date().toISOString()
        }
      }
    });
  }

  function updatePageRecord(nextPageRecord) {
    if (!page) return;
    const previous = getWorkingRecord();
    const previousPageRecord = previous.pages?.[pageIndex] || currentPageRecord;
    const now = new Date().toISOString();
    // A later word mark must not move a saved note to the marking date.
    const noteUpdatedAt = Object.hasOwn(nextPageRecord, "note")
      ? now
      : guidedReadingPageNoteDate(previousPageRecord);
    updateRecord({
      pages: {
        ...previous.pages,
        [pageIndex]: {
          ...previousPageRecord,
          wordTexts: printedPageWords(page.text),
          updatedAt: now,
          ...nextPageRecord,
          ...((previousPageRecord.note || nextPageRecord.note) && { noteUpdatedAt })
        }
      }
    });
  }

  function setWordMark(wordIndex, next) {
    if (activeGroupSession && !activeSessionHost.markTarget) {
      promptForReadingMarkTarget(document.querySelector(".reading-session-bar"));
      return;
    }
    const wordMarks = { ...displayedWordMarks };

    if (next) wordMarks[wordIndex] = next;
    else delete wordMarks[wordIndex];

    if (activeGroupSession) {
      activeSessionHost.onMark(
        activeSessionHost.markTarget.id,
        pageIndex,
        wordIndex,
        next
      );
      return;
    }
    updatePageRecord({ wordMarks });
  }

  function cycleWordMark(wordIndex) {
    setWordMark(wordIndex, nextReadingWordMark(displayedWordMarks?.[wordIndex] || ""));
  }

  function updatePageNote(note) {
    updatePageRecord({ note });
  }

  function updateWholeBookNote(wholeBookNote) {
    updateRecord({ wholeBookNote, wholeBookNoteUpdatedAt: new Date().toISOString() });
  }

  function completeBook() {
    if (!selectedBook) return;
    stopPageAudio();
    const now = new Date().toISOString();
    const previous = getWorkingRecord();
    const completionPatch = finishGuidedReadingOccurrence(previous, {
      now,
      totalPages: selectedBook.pages.length,
      occurrence: occurrenceRef.current
    });
    if (!completionPatch) {
      closeReader();
      return;
    }
    touchBookProgress(selectedBook.pages.length - 1, completionPatch);
    // Credit the book on reading completion. Coins for the book are derived in
    // the Hollow economy - no gems.
    const scope = studentId || studentName || "default";
    const newlyDone = notifyMissionTaskDone(scope, "book", { deferReturn: isStudentMode });
    if (newlyDone && isStudentMode) missionReturnPendingRef.current = true;
    const levelBooks = getGuidedReadingProgressionBooks({
      book: selectedBook,
      books: runtimeGuidedReadingBooks
    });
    const milestone = getGuidedReadingCompletionMilestone({
      book: selectedBook,
      levelBooks,
      records: { ...guidedReadingRecords, [guidedReadingProgressKey(selectedBook)]: { ...previous, ...completionPatch } }
    });
    if (milestone) {
      playCelebrationFanfare();
      setLevelUp(milestone);
    } else if (canShowCompletionSummary) {
      setShowSummary(true);
    } else {
      closeReader();
    }
  }

  function changeBook(bookId, requestedIndex = null, readAgain = false) {
    stopReaderAudio();
    setFollowAlongEnabled(false);
    setSelectedBookId(bookId);
    const nextBook = runtimeGuidedReadingBooks.find(item => item.id === bookId);
    const saved = getCurrentGuidedReadingRecord(nextBook, guidedReadingRecords);
    occurrenceRef.current = isClassMode || isReviewMode
      ? null : startGuidedReadingOccurrence(saved, { readAgain, totalPages: nextBook?.pages?.length });
    const freshReread = readAgain && occurrenceRef.current && !guidedReadingCompletion(saved, nextBook?.pages?.length).readingInProgress;
    lastVisitedPageRef.current = "";
    setPageIndex(guidedReadingBookmark(nextBook, saved, freshReread ? 0 : requestedIndex));
    setShowSummary(false);
    setReaderOpen(true);
    setIsReaderFullscreen(isStudentMode);
    setReaderInteractionMode("reading");
  }

  async function submitPublicationReview(status) {
    if (!selectedBook || !onReviewBook || reviewBusy) return;
    const note = String(reviewNoteDraft || "").trim();
    if (status === "quarantined" && !note) {
      setReviewError("Add a short note explaining what needs fixing before failing this book.");
      setReviewMessage("");
      return;
    }

    setReviewBusy(true);
    setReviewError("");
    setReviewMessage("");
    try {
      const result = await onReviewBook({
        bookId: selectedBook.id,
        status,
        reviewNote: status === "quarantined" ? note : ""
      });
      if (!result?.ok) {
        setReviewError(result?.error?.message || "The review was not saved. Try again.");
        return;
      }
      setReviewMessage(status === "approved"
        ? "Kept accepted in every child's reading library."
        : "Defect reported and the book moved to quarantine.");
      if (status === "approved") setReviewNoteDraft("");
    } catch (error) {
      console.error("Guided Reading review failed.", error);
      setReviewError("The review was not saved. Try again.");
    } finally {
      setReviewBusy(false);
    }
  }

  function closeReader() {
    stopReaderAudio();
    touchBookProgress(pageIndex);
    // The held mission-return from finishing today's first book fires now,
    // once the child is done with the completion summary and closes the reader.
    if (missionReturnPendingRef.current) {
      missionReturnPendingRef.current = false;
      announceMissionReturn("book");
    }
    if (typeof document !== "undefined" && getBrowserFullscreenElement(document) === guidedReaderShellRef.current) {
      void exitBrowserFullscreen(document);
    }
    setReaderOpen(false);
    setIsReaderFullscreen(false);
    setShowSummary(false);
    // Phase D: hand the child back to the Books screen they opened this from.
    onCloseReader?.();
  }

  function stopReaderAudio() {
    wordSupportPlaybackTokenRef.current += 1;
    stopWordSupportAudio();
    stopPageAudio();
  }

  useEffect(() => {
    const shell = guidedReaderShellRef.current;
    if (readerOpen && isStudentMode && isReaderFullscreen && shell && getBrowserFullscreenElement(document) !== shell) {
      void requestBrowserFullscreen(shell);
    }
  }, [readerOpen, isStudentMode, isReaderFullscreen]);

  async function toggleReaderFullscreen() {
    const shell = guidedReaderShellRef.current;
    if (!shell || typeof document === "undefined") {
      setIsReaderFullscreen(value => !value);
      return;
    }

    try {
      if (getBrowserFullscreenElement(document) === shell) {
        await exitBrowserFullscreen(document);
        setIsReaderFullscreen(false);
      } else if (isReaderFullscreen) {
        setIsReaderFullscreen(false);
      } else if (!(await requestBrowserFullscreen(shell))) {
        // The helper returns false when a browser declines native fullscreen.
        // Keep the same focused reader available within the browser viewport.
        setIsReaderFullscreen(true);
      }
    } catch (error) {
      console.warn("Guided Reading fullscreen toggle unavailable.", error);
      setIsReaderFullscreen(value => !value);
    }
  }

  function goToPreviousPage() {
    const nextIndex = Math.max(0, pageIndex - 1);
    setPageIndex(nextIndex);
    if (nextIndex !== pageIndex) activeSessionHost?.onTurn?.(nextIndex);
  }

  function goToNextPage() {
    const nextIndex = Math.min(selectedBook.pages.length - 1, pageIndex + 1);
    setPageIndex(nextIndex);
    if (nextIndex !== pageIndex) activeSessionHost?.onTurn?.(nextIndex);
  }

  function cancelPageSwipe() {
    touchStartRef.current = null;
  }

  function handlePageTouchStart(event) {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = {
      identifier: touch.identifier,
      x: touch.clientX,
      y: touch.clientY
    };
  }

  function handlePageTouchEnd(event) {
    const start = touchStartRef.current;
    cancelPageSwipe();
    if (!start || event.touches.length || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    if (touch.identifier !== start.identifier) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 54 || Math.abs(deltaY) > 70) return;

    if (deltaX < 0) goToNextPage();
    else goToPreviousPage();
  }

  function setAudioNotice(message) {
    setAudioFeedback(message ? { message } : null);
  }

  function setNarrationError(message) {
    setAudioFeedback({ message, narrationError: true });
  }

  function markNarrationPlaying() {
    // A successful retry resolves narration failures. Word help and timing
    // notices can still apply while the page is being read aloud.
    setAudioFeedback(current => current?.narrationError ? null : current);
    setIsPageAudioPlaying(true);
  }

  function stopPageAudio() {
    pictureSoundRef.current?.stop();
    wholeBookAbortRef.current?.abort();
    wholeBookAbortRef.current = null;
    wholeBookSequenceAudioRef.current = null;
    wholeBookFirstPlayPromiseRef.current = null;
    const audio = pageAudioRef.current;
    pageAudioRef.current = null;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setHighlightedSentenceIndex(null);
    setNarrationCue(null);
    setIsPageAudioPlaying(false);
    setIsWholeBookReading(false);
    setIsReadAloudLoading(false);
    setIsReadAloudPaused(false);
  }

  async function togglePageAudio(options = {}) {
    const automatic = options?.automatic === true;
    if (automatic && (pageAudioRef.current || isPageAudioPlaying || isReadAloudLoading)) {
      return;
    }
    if (pageAudioRef.current && isPageAudioPlaying) {
      stopPageAudio();
      return;
    }
    if (isPageAudioPlaying) {
      stopPageAudio();
      return;
    }

    if (followAlongEnabled) stopReaderAudio();
    else stopPageAudio();
    if (!automatic) {
      const previous = getCurrentGuidedReadingRecord(selectedBook, guidedReadingRecords);
      const previousStats = previous.pageStats || {};
      const pageKey = String(pageIndex + 1);
      const previousPageStats = previousStats[pageKey] || {};
      touchBookProgress(pageIndex, {
        readPageButtonUses: Number(previous.readPageButtonUses || 0) + 1,
        pageStats: {
          ...previousStats,
          [pageKey]: {
            ...previousPageStats,
            readPageButtonUses: Number(previousPageStats.readPageButtonUses || 0) + 1,
            lastReadPageAt: new Date().toISOString()
          }
        }
      });
    }

    if (!currentPageAudioPath) {
      setNarrationError("Read-aloud audio is not available for this page yet.");
      return;
    }

    setIsReadAloudLoading(true);
    const audio = new Audio(currentPageAudioPath);
    try {
      audio.playbackRate = guidedReadingPageRate(currentPageAudioPath);
      audio.volume = applyLearnerAudioIntensity(1);
      pageAudioRef.current = audio;
      setIsReadAloudPaused(false);
      const ownsPlayback = () => pageAudioRef.current === audio;
      audio.onplaying = () => {
        if (ownsPlayback()) markNarrationPlaying();
      };
      audio.onended = () => {
        if (pageAudioRef.current !== audio) return;
        pageAudioRef.current = null;
        setIsPageAudioPlaying(false);
        setIsReadAloudLoading(false);
        setIsReadAloudPaused(false);
        setHighlightedSentenceIndex(null);
        setNarrationCue(null);
        if (buddyTurn?.reader === "leda") {
          setBuddyHeardPages(previous => previous.includes(pageIndex) ? previous : [...previous, pageIndex]);
        }
      };
      audio.onerror = () => {
        if (pageAudioRef.current !== audio) return;
        stopPageAudio();
        setNarrationError("Read-aloud audio could not be loaded for this page.");
      };
      await audio.play();
      if (pageAudioRef.current !== audio) return;
      setIsReadAloudLoading(false);
      setIsPageAudioPlaying(true);
    } catch (error) {
      if (pageAudioRef.current !== audio) return;
      console.warn("Guided Reading page audio unavailable.", error);
      stopPageAudio();
      setNarrationError("Read-aloud audio could not be played for this page.");
    }
  }

  function toggleReadAloudPause() {
    const audio = pageAudioRef.current;
    if (!audio) return;
    if (isReadAloudPaused) {
      audio.play().then(() => {
        if (pageAudioRef.current === audio) setIsReadAloudPaused(false);
      }).catch(() => {
        if (pageAudioRef.current === audio) setNarrationError("Read-aloud could not resume.");
      });
    } else {
      audio.pause();
      setIsReadAloudPaused(true);
    }
  }

  function saveBuddyTurn(reader) {
    const completedAt = new Date().toISOString();
    const previous = getWorkingRecord();
    const buddyReader = appendBuddyTurn(previous.buddyReader, {
      pageIndex,
      pageNumber: page?.pageNumber || pageIndex + 1,
      reader,
      completedAt,
      evidenceKind: "turn_completed",
      scored: false
    });
    touchBookProgress(pageIndex, { buddyReader });
  }

  function finishBuddyTurn(reader) {
    saveBuddyTurn(reader);
    if (pageIndex >= selectedBook.pages.length - 1) {
      const previous = getWorkingRecord();
      touchBookProgress(pageIndex, {
        buddyReader: { ...previous.buddyReader, completedAt: new Date().toISOString() }
      });
      setBuddyStartPage(null);
      setBuddyHeardPages([]);
      return;
    }
    goToNextPage();
  }

  function showReadAloudPage(nextPageIndex) {
    setPageIndex(currentPageIndex => {
      if (currentPageIndex === nextPageIndex) return currentPageIndex;
      readAloudPageChangeRef.current = true;
      return nextPageIndex;
    });
  }

  async function readWholeBookFrom(startIndex, controller) {
    if (
      !selectedBook
      || !controller
      || controller.signal.aborted
      || wholeBookAbortRef.current !== controller
    ) return;
    const readingPage = selectedBook.pages[startIndex];
    const audioPath = getGuidedReadingPageAudioPath(readingPage);
    if (!audioPath) {
      wholeBookAbortRef.current = null;
      setIsWholeBookReading(false);
      setIsReadAloudLoading(false);
      setNarrationError("Read-aloud audio is not available for the whole book yet.");
      return;
    }

    showReadAloudPage(startIndex);
    setIsWholeBookReading(true);
    setIsReadAloudLoading(true);
    setIsReadAloudPaused(false);

    // iPad Safari permits media only while the original tap is still active.
    // The first page has already started from that tap; later pages keep the
    // same authorised Audio element and retain the child-paced lead-in.
    const firstPlayPromise = wholeBookFirstPlayPromiseRef.current;
    if (firstPlayPromise) wholeBookFirstPlayPromiseRef.current = null;
    if (!firstPlayPromise) {
      const readyToNarrate = await waitForGuidedReadingPause(
        GUIDED_READING_PAGE_LEAD_IN_MS,
        { signal: controller.signal }
      );
      if (!readyToNarrate || wholeBookAbortRef.current !== controller) return;
    }

    try {
      const audio = wholeBookSequenceAudioRef.current || new Audio(audioPath);
      if (!firstPlayPromise) {
        audio.pause();
        audio.src = audioPath;
        audio.load();
      }
      audio.playbackRate = guidedReadingPageRate(audioPath);
      audio.volume = applyLearnerAudioIntensity(1);
      wholeBookSequenceAudioRef.current = audio;
      pageAudioRef.current = audio;
      const ownsPlayback = () => pageAudioRef.current === audio && wholeBookAbortRef.current === controller;
      audio.onplaying = () => {
        if (ownsPlayback()) markNarrationPlaying();
      };
      audio.onended = async () => {
        if (!ownsPlayback()) return;
        // Reuse the authorized element via wholeBookSequenceAudioRef, but
        // never resume the finished page during the pause between pages.
        pageAudioRef.current = null;
        setNarrationCue(null);
        setIsPageAudioPlaying(false);
        setIsReadAloudPaused(false);
        const hasNextPage = autoAdvanceReadAloudRef.current
          && startIndex < selectedBook.pages.length - 1;
        setIsReadAloudLoading(hasNextPage);

        const readyToAdvance = await waitForGuidedReadingPause(
          GUIDED_READING_PAGE_LEAD_OUT_MS,
          { signal: controller.signal }
        );
        if (!readyToAdvance || wholeBookAbortRef.current !== controller) return;

        if (hasNextPage) {
          await readWholeBookFrom(startIndex + 1, controller);
        } else {
          wholeBookAbortRef.current = null;
          wholeBookSequenceAudioRef.current = null;
          wholeBookFirstPlayPromiseRef.current = null;
          setIsWholeBookReading(false);
          setIsReadAloudLoading(false);
          setHighlightedSentenceIndex(null);
        }
      };
      audio.onerror = () => {
        if (!ownsPlayback()) return;
        stopPageAudio();
        setNarrationError("Read-aloud audio could not be loaded for this book.");
      };
      await (firstPlayPromise || audio.play());
      if (controller.signal.aborted || wholeBookAbortRef.current !== controller) {
        audio.pause();
        return;
      }
      setIsReadAloudLoading(false);
      setIsPageAudioPlaying(true);
    } catch (error) {
      if (controller.signal.aborted || wholeBookAbortRef.current !== controller) return;
      console.warn("Guided Reading whole-book audio unavailable.", error);
      stopPageAudio();
      setNarrationError("Read-aloud audio could not be played for this book.");
    }
  }

  async function startWholeBookReadAloud() {
    if (!selectedBook) return;
    if (followAlongEnabled) stopReaderAudio();
    else stopPageAudio();
    touchBookProgress(pageIndex, {
      readWholeBookButtonUses: Number(record.readWholeBookButtonUses || 0) + 1,
      lastReadWholeBookAt: new Date().toISOString()
    });

    const controller = new AbortController();
    wholeBookAbortRef.current = controller;

    // Current books carry verified page narration. Prefer those tracks even
    // when a legacy continuous file exists so children see each page before
    // hearing it, and have time to absorb it before the next page appears.
    if (allPagesHaveAudio) {
      const firstAudioPath = getGuidedReadingPageAudioPath(selectedBook.pages[pageIndex] || {});
      if (!firstAudioPath) {
        wholeBookAbortRef.current = null;
        setNarrationError("Read-aloud audio is not available for the whole book yet.");
        return;
      }
      const sequenceAudio = new Audio(firstAudioPath);
      sequenceAudio.preload = "auto";
      sequenceAudio.playbackRate = guidedReadingPageRate(firstAudioPath);
      sequenceAudio.volume = applyLearnerAudioIntensity(1);
      wholeBookSequenceAudioRef.current = sequenceAudio;
      pageAudioRef.current = sequenceAudio;
      // This call must stay synchronous in the button handler. Moving it below
      // any pause makes iPad Safari reject the whole-book playback.
      wholeBookFirstPlayPromiseRef.current = sequenceAudio.play();
      await readWholeBookFrom(pageIndex, controller);
      return;
    }

    if (fullBookAudioPath) {
      setIsReadAloudLoading(true);
      const readyToNarrate = await waitForGuidedReadingPause(
        GUIDED_READING_PAGE_LEAD_IN_MS,
        { signal: controller.signal }
      );
      if (!readyToNarrate || wholeBookAbortRef.current !== controller) return;
      try {
        const syncData = wholeBookSyncData || await fetchWholeBookSyncData(selectedBook, fullBookAudioPath);
        if (controller.signal.aborted || wholeBookAbortRef.current !== controller) return;
        if (syncData && !wholeBookSyncData) setWholeBookSyncData(syncData);
        const audio = new Audio(fullBookAudioPath);
        audio.playbackRate = GUIDED_READING_NARRATION_RATE;
        audio.volume = applyLearnerAudioIntensity(1);
        const fullBookStartIndex = Math.min(pageIndex, selectedBook.pages.length - 1);
        let pageCues = [];
        const ownsPlayback = () => pageAudioRef.current === audio && wholeBookAbortRef.current === controller;
        const syncPageToFullBookAudio = () => {
          if (!ownsPlayback() || !autoAdvanceReadAloudRef.current) return;
          if (!pageCues.length) {
            pageCues = buildWholeBookPageCues(selectedBook.pages, audio.duration, syncData);
          }
          const nextPageIndex = findWholeBookPageIndex(pageCues, audio.currentTime);
          showReadAloudPage(nextPageIndex);
        };

        pageAudioRef.current = audio;
        setIsWholeBookReading(true);
        setIsReadAloudPaused(false);
        setAudioNotice(syncData?.syncAccuracy === "explicit" || hasInlinePageLevelAudioTiming(selectedBook.pages)
          ? ""
          : syncData?.syncAccuracy === "estimated"
            ? "Syncing pages with estimated timings pending verification."
            : "Syncing pages with runtime fallback timings until page-level timing data is added.");
        showReadAloudPage(fullBookStartIndex);
        audio.onplaying = () => {
          if (ownsPlayback()) markNarrationPlaying();
        };
        audio.onloadedmetadata = () => {
          if (!ownsPlayback()) return;
          pageCues = buildWholeBookPageCues(selectedBook.pages, audio.duration, syncData);
          const startCue = pageCues[fullBookStartIndex];
          if (startCue?.start && Number.isFinite(startCue.start)) {
            audio.currentTime = startCue.start;
          }
          syncPageToFullBookAudio();
        };
        audio.ontimeupdate = syncPageToFullBookAudio;
        audio.onended = () => {
          if (!ownsPlayback()) return;
          pageAudioRef.current = null;
          if (wholeBookAbortRef.current === controller) wholeBookAbortRef.current = null;
          setIsWholeBookReading(false);
          setIsPageAudioPlaying(false);
          setIsReadAloudLoading(false);
          setIsReadAloudPaused(false);
          if (autoAdvanceReadAloudRef.current) {
            showReadAloudPage(selectedBook.pages.length - 1);
          }
        };
        audio.onerror = () => {
          if (!ownsPlayback()) return;
          stopPageAudio();
          setNarrationError("Whole-book audio could not be loaded.");
        };
        await audio.play();
        if (controller.signal.aborted || wholeBookAbortRef.current !== controller) {
          audio.pause();
          return;
        }
        setIsReadAloudLoading(false);
        setIsPageAudioPlaying(true);
      } catch (error) {
        if (controller.signal.aborted || wholeBookAbortRef.current !== controller) return;
        console.warn("Guided Reading full-book audio unavailable.", error);
        stopPageAudio();
        setNarrationError("Whole-book audio could not be played.");
      }
      return;
    }

    if (!allPagesHaveAudio) {
      wholeBookAbortRef.current = null;
      setNarrationError("Read-aloud audio is not available for this whole book yet.");
      return;
    }
  }

  function brieflyHighlightWord(wordIndex) {
    setHighlightedWordIndex(wordIndex);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => setHighlightedWordIndex(null), 700);
  }

  function getGuidedReadingWordAudioCandidates(word = {}) {
    const guidedReadingWordSlug = String(word?.text || "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!guidedReadingWordSlug) return [];

    return [
      getGuidedReadingWordProductionAudioPath(word, { bookId: selectedBook?.id, page })
    ].filter(Boolean).filter(audioPath =>
      String(audioPath).includes("/audio/production/en-US/")
    );
  }

  function findExistingGuidedReadingWordAudio(word = {}) {
    const candidates = [...new Set(getGuidedReadingWordAudioCandidates(word))];
    return candidates.find(candidate => AUDIO_GUIDED_READING_PATHS.has(candidate)) || "";
  }

  function prepareWordSupportAudio(audioPath) {
    const audio = wordSupportElementRef.current || new Audio();
    wordSupportElementRef.current = audio;
    audio.pause();
    audio.currentTime = 0;
    audio.src = audioPath;
    audio.load();
    return audio;
  }

  function stopWordSupportAudio() {
    pictureSoundRef.current?.stop();
    const activeAudio = wordSupportAudioRef.current;
    if (!activeAudio) return;
    wordSupportAudioRef.current = null;
    const finish = activeAudio.onended;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    finish?.();
  }

  async function playWordAudio(word, wordIndex, requestedPlaybackToken = null) {
    const playbackToken = requestedPlaybackToken ?? wordSupportPlaybackTokenRef.current + 1;
    if (requestedPlaybackToken === null) {
      wordSupportPlaybackTokenRef.current = playbackToken;
      stopWordSupportAudio();
    }
    const resolvedAudioPath = findExistingGuidedReadingWordAudio(word);
    if (playbackToken !== wordSupportPlaybackTokenRef.current) {
      return resolvedAudioPath;
    }
    setLoadingWordAudio({ wordIndex, playbackToken });
    const clearLoading = () => setLoadingWordAudio(current => (
      current?.playbackToken === playbackToken ? null : current
    ));
    if (!resolvedAudioPath) {
      if (import.meta.env.DEV) {
        console.warn("Missing Guided Reading word audio:", {
          word: word?.text || "",
          bookId: selectedBook?.id || "",
          pageNumber: page?.pageNumber || pageIndex + 1
        });
      }
      setAudioNotice("Word audio is not ready for this word yet.");
      brieflyHighlightWord(wordIndex);
      clearLoading();
      return "";
    }

    setAudioNotice("");
    brieflyHighlightWord(wordIndex);
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      stopWordSupportAudio();
      const audio = prepareWordSupportAudio(resolvedAudioPath);
      wordSupportAudioRef.current = audio;
      audio.playbackRate = GUIDED_READING_WORD_RATE;
      audio.volume = applyLearnerAudioIntensity(1);
      audio.onended = () => {
        if (wordSupportAudioRef.current === audio) wordSupportAudioRef.current = null;
      };
      await audio.play();
      clearLoading();
      return resolvedAudioPath;
    } catch (error) {
      clearLoading();
      if (playbackToken !== wordSupportPlaybackTokenRef.current) return "";
      if (import.meta.env.DEV) {
        console.warn("Guided Reading word audio failed to play:", {
          word: word?.text || "",
          audioPath: resolvedAudioPath,
          bookId: selectedBook?.id || "",
          pageNumber: page?.pageNumber || pageIndex + 1,
          error
        });
      }
      setAudioNotice("Word audio is not ready for this word yet.");
      return "";
    }
  }

  async function playRecordedSupportSequence(audioPaths = [], playbackToken) {
    if (!audioPaths.length) return;
    stopWordSupportAudio();

    for (const audioPath of audioPaths) {
      if (playbackToken !== wordSupportPlaybackTokenRef.current) return;
      await new Promise(resolve => {
        const audio = prepareWordSupportAudio(audioPath);
        wordSupportAudioRef.current = audio;
        audio.playbackRate = 0.88;
        audio.volume = applyLearnerAudioIntensity(1);
        audio.onended = resolve;
        audio.onerror = resolve;
        audio.play().catch(resolve);
      });
    }
    if (playbackToken === wordSupportPlaybackTokenRef.current) {
      wordSupportAudioRef.current = null;
    }
  }

  function sentenceIndexForWord(wordIndex) {
    return sentenceTokenGroups.find(group =>
      group.tokens.some(token => token.type === "word" && token.wordIndex === wordIndex)
    )?.sentenceIndex ?? null;
  }

  function saveDecodingSupportUse(step, wordIndex, audioAvailable) {
    const previous = getWorkingRecord();
    const previousPageRecord = previous.pages?.[pageIndex] || currentPageRecord;
    decodingSupportEventCounterRef.current += 1;
    const event = createDecodingSupportEvent({
      eventId: `${selectedBook.id}:${pageIndex + 1}:${wordIndex}:${Date.now()}:${decodingSupportEventCounterRef.current}`,
      stage: step.stage,
      word: step.word,
      wordIndex,
      pageNumber: page?.pageNumber || pageIndex + 1,
      occurredAt: step.occurredAt,
      segments: step.segments,
      audioAvailable
    });
    updatePageRecord({
      supportUseEvents: appendDecodingSupportEvent(previousPageRecord.supportUseEvents, event)
    });
  }

  async function requestDecodingSupport(word, wordIndex) {
    const playbackToken = wordSupportPlaybackTokenRef.current + 1;
    wordSupportPlaybackTokenRef.current = playbackToken;
    stopWordSupportAudio();
    const supportKey = `${selectedBook.id}:${pageIndex}:${wordIndex}`;
    const step = {
      ...getNextDecodingSupportStep({
        previousStage: decodingSupportStageRef.current.get(supportKey) || "",
        word: word.text
      }),
      occurredAt: new Date().toISOString()
    };
    decodingSupportStageRef.current.set(supportKey, step.stage);
    setActiveDecodingSupport({ ...step, wordIndex });
    setAudioNotice("");

    if (step.stage !== DECODING_SUPPORT_STAGES.REREAD_PROMPT) {
      setHighlightedSentenceIndex(null);
    }

    if (step.stage === DECODING_SUPPORT_STAGES.WHOLE_WORD_AUDIO) {
      const audioPath = await playWordAudio(word, wordIndex, playbackToken);
      saveDecodingSupportUse(step, wordIndex, Boolean(audioPath));
      return;
    }

    if (step.stage === DECODING_SUPPORT_STAGES.SEGMENTED_PHONEMES) {
      brieflyHighlightWord(wordIndex);
      saveDecodingSupportUse(step, wordIndex, step.hasCompletePhonemeAudio);
      if (step.hasCompletePhonemeAudio) {
        await playRecordedSupportSequence(step.phonemeAudioPaths, playbackToken);
      } else {
        setAudioNotice("Use the sound parts shown below. Recorded sound audio is not ready for every part yet.");
      }
      return;
    }

    if (step.stage === DECODING_SUPPORT_STAGES.LETTER_SPELLING) {
      brieflyHighlightWord(wordIndex);
      // Irregular and ambiguous words keep exact visual spelling support, but
      // never substitute letter names or guessed phonemes for the word's sounds.
      saveDecodingSupportUse(step, wordIndex, false);
      return;
    }

    setHighlightedSentenceIndex(sentenceIndexForWord(wordIndex));
    saveDecodingSupportUse(step, wordIndex, false);
  }

  function handleWordClick(displayedWord, wordIndex, event) {
    const word = displayedWord ? { text: displayedWord } : null;
    if (!word) return;

    if (lineFocusEnabled) {
      setFocusedSentenceIndex(sentenceIndexForWord(wordIndex) ?? 0);
    }

    if (activeGroupSession) {
      setSelectedMarkWord({ text: displayedWord, index: wordIndex });
      cycleWordMark(wordIndex);
      return;
    }

    if (!isStudentMode && readerInteractionMode === "marking" && !event.altKey) {
      setSelectedMarkWord({ text: displayedWord, index: wordIndex });
      cycleWordMark(wordIndex);
      return;
    }

    if (followAlongEnabled && (pageAudioRef.current || wholeBookAbortRef.current)) stopPageAudio();
    requestDecodingSupport(word, wordIndex);
  }

  const recordSummaries = summarizeGuidedReadingRecords(guidedReadingRecords);
  const completedLibraryBooks = runtimeGuidedReadingBooks
    .filter(book => getGuidedReadingProgress(book, getCurrentGuidedReadingRecord(book, guidedReadingRecords)).completed)
    .slice(0, 8);
  const libraryBack = !isStudentMode && typeof onBack === "function" ? (
    <nav className="ws-route-nav" aria-label="Book library navigation">
      <button className="lp-button lp-button-secondary" type="button" onClick={onBack}>← {backLabel}</button>
    </nav>
  ) : null;

  if(cycleShortsOpen&&!readerOpen) return <Suspense fallback={<p role="status">Opening Cycle Shorts…</p>}><CycleShortsLibrary teacher={!isStudentMode} scope={`guided-reading:${studentId||"class"}`} currentCycleId={currentCycleId} onBack={()=>setCycleShortsOpen(false)}/></Suspense>;
  if (hopAndStopOpen && hopAndStopAvailable) return <HopAndStopUnit onExit={() => setHopAndStopOpen(false)} />;

  if (!selectedBook) {
    return (
      <div
        aria-label={guidedReadingSurfaceLabel}
        className={`teacher-product-page guided-reading-page ${guidedReadingModeClass}`}
        role="main"
      >
        {libraryBack}
        <section className="teacher-page-header guided-reading-hero">
          <div>
            <p className="panel-label">{isStudentMode ? "Reading library" : "Guided reading"}</p>
            <h2>{isClassMode ? "Book library" : `${studentName || "Reader"}'s reading library`}</h2>
            <p>{isStudentMode
              ? "New books are on the way. Check back soon!"
              : "Guided reading books are paused while their page images and text are checked."}</p>
          </div>
          {!isStudentMode && <span className="guided-reading-mode-pill">Teacher tools</span>}
        </section>

        <section className="guided-reader-empty">
          {isStudentMode ? (
            <>
              <h3>Your books are getting ready!</h3>
              <p>New reading books are on the way. Check back soon.</p>
            </>
          ) : (
            <>
              <h3>{TEACHER_COPY.guidedReading.unavailableTitle}</h3>
              <p>{TEACHER_COPY.guidedReading.unavailableBody}</p>
            </>
          )}
        </section>

        {canRecord && recordSummaries.length > 0 && (
          <section className="teacher-action-panel">
            <h3>Saved guided reading summaries</h3>
            <div className="guided-record-list">
              {recordSummaries.map(item => (
                <article key={item.bookId}>
                  <strong>{item.title}</strong>
                  <span>{savedReadingResult(item)}</span>
                  <span>{item.supportWords.length ? `Support: ${item.supportWords.join(", ")}` : "No support words marked"}</span>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div
      aria-label={guidedReadingSurfaceLabel}
      className={guidedReadingPageClassName}
      data-child-surface={isStudentMode ? "reading-library" : undefined}
      data-auto-narration={isStudentMode && autoNarration ? "true" : "false"}
      role="main"
    >
      {!readerOpen && libraryBack}
      {!readerOpen && !isStudentMode && <button type="button" className="secondary-button" onClick={()=>setCycleShortsOpen(true)}>Cycle Shorts · Sunny Meadow Farm</button>}
      {levelUp && (
        <div className="guided-levelup" role="dialog" aria-label="Shelf complete">
          <ConfettiCelebration show />
          <div className="guided-levelup-card">
            <img src="/images/learn-games/phinny-cheering.webp" alt="" />
            <h2>Shelf complete!</h2>
            <p>You read all {levelUp.count} books. A new shelf is waiting for you.</p>
            <button
              className="main-button"
              type="button"
              onClick={() => {
                setLevelUp(null);
                if (canShowCompletionSummary) setShowSummary(true);
                else closeReader();
              }}
            >
              Amazing!
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => printCertificate({
                studentName: studentName || "Reader",
                achievement: "Finished every book on the practice shelf",
                detail: `${levelUp.count} books read from start to finish`
              })}
            >
              Print certificate
            </button>
          </div>
        </div>
      )}

      {activeGroupSession && (
        <ReadingSessionBar
          book={selectedBook}
          host={activeSessionHost}
          pageCount={selectedBook.pages.length}
          pageIndex={pageIndex}
        />
      )}

      {!isStudentMode && (
      <section className="teacher-page-header guided-reading-hero">
        <div>
          <p className="panel-label">Guided reading</p>
          <h2>{isClassMode ? "Book library" : `${studentName || "Child"}'s reading library`}</h2>
          <p>{isClassMode
            ? "Preview a book, then choose to read with a student, read together, or assign it independently. Previewing does not save a student reading record."
            : "Choose a guided reading book to listen, read, reread, and capture teacher notes."}</p>
        </div>
        <span className="guided-reading-mode-pill">Teacher tools</span>
      </section>
      )}

      {!readerOpen && !bookWordSearchResults && (selectedLibraryType || selectedLibraryLevel || selectedLibrarySeries) && (
      <section className="guided-library-breadcrumb" aria-label="Guided reading library path">
        {selectedLibraryType && (
          <>
            <button
              className={!selectedLibraryLevel && !selectedLibrarySeries ? "active" : ""}
              onClick={() => {
                setSelectedLibraryType("");
                setSelectedLibraryLevel("");
                setSelectedLibrarySeries("");
                setLibraryPage(0);
              }}
              type="button"
            >
              {selectedLibraryType === "all" ? "All books" : formatGuidedReadingType(selectedLibraryType)}
            </button>
          </>
        )}
        {selectedLibrarySeries && (
          <>
            <span>/</span>
            <strong>{getGuidedReadingSeries(selectedLibraryType, runtimeGuidedReadingBooks).find(item => item.id === selectedLibrarySeries)?.title}</strong>
          </>
        )}
        {!isStudentMode && selectedLibraryLevel && (
          <>
            <span>/</span>
          <strong>{appReadingLevelLabel(selectedLibraryLevel === "pending" ? null : selectedLibraryLevel)}</strong>
          </>
        )}
      </section>
      )}

      {!readerOpen && !isStudentMode && completedLibraryBooks.length > 0 && (
        <section className="guided-completed-strip" aria-label="Books already read">
          <span>Already read</span>
          <div>
            {completedLibraryBooks.map(book => (
              <button key={book.id} onClick={() => changeBook(book.id)} type="button" title={`${discoveryTitle(book)} · ${appReadingLevelLabel(bookAnalyses.get(book.id).appReadingLevel)}`}>
                <GuidedBookCover book={book} />
              </button>
            ))}
          </div>
        </section>
      )}

      {!readerOpen && (
      <section className="guided-reading-library" aria-label="Guided reading library">
        {hopAndStopAvailable && <HopAndStopLibraryCard onOpen={() => setHopAndStopOpen(true)} />}
        {!isStudentMode && (
          <>
            <div className="guided-library-logo"><img src="/images/comic/reading-library-logo.webp" alt="Reading Library" /></div>
            <nav className="guided-app-levels" aria-label="Book levels">
              <button type="button" aria-pressed={!selectedLibraryLevel} onClick={() => { setSelectedLibraryLevel(""); setSelectedLibraryType(""); }}>All levels</button>
              {guidedReadingLevels.filter(level => runtimeGuidedReadingBooks.some(book => displayBookLevel(book, bookAnalyses) === level)).map(level => <button key={level} type="button" aria-pressed={selectedLibraryLevel === level}
                onClick={() => { setSelectedLibraryLevel(level); setSelectedLibraryType("all"); setSelectedLibrarySeries(""); }}>{appReadingLevelLabel(level === "pending" ? null : level)}</button>)}
            </nav>
            <BookLevelGuide />
            <form
              className="guided-library-word-search"
              role="search"
              aria-label="Search guided reading books by word"
              onSubmit={event => event.preventDefault()}
            >
              <label htmlFor="guided-library-word-search-input">Search books for a word</label>
              <div className="guided-library-word-search-row">
                <input
                  id="guided-library-word-search-input"
                  type="search"
                  value={bookSearchQuery}
                  onChange={event => setBookSearchQuery(event.target.value)}
                  placeholder="e.g. said, because, friend"
                />
                {bookSearchQuery && (
                  <button type="button" onClick={() => setBookSearchQuery("")}>
                    Clear
                  </button>
                )}
              </div>
              <small>Separate more than one word with a comma or a space. Results show every level, easiest first, with how many times each word appears.</small>
            </form>
          </>
        )}
        {/* NOT THE CHILD'S FRONT DOOR ANY MORE (phase D, 2026-07-29).
            src/components/StudentBooksPage.jsx is the shelf a child lands on;
            this page is entered with a book already chosen, so `readerOpen` is
            true and the block below does not render for them. It is kept as the
            fallback for a mount with no book (a retired id, a preview harness),
            which is why its reading-goal panel — a third numeric system the
            redesign removed — is not reachable from the child area. */}
        {isStudentMode && (() => {
          const booksRead = countBooksRead(guidedReadingRecords);
          const prog = book => getGuidedReadingProgress(book, getCurrentGuidedReadingRecord(book, guidedReadingRecords));
          const selectedSeries = getGuidedReadingSeries(selectedLibraryType, runtimeGuidedReadingBooks)
            .find(item => item.id === selectedLibrarySeries);
          const orderedBooks = [...(selectedSeries?.books || [])].sort((a, b) => {
            const aProgress = prog(a);
            const bProgress = prog(b);
            const rank = progress => progress.completed ? 2 : progress.completedPages > 0 ? 0 : 1;
            return rank(aProgress) - rank(bProgress);
          });
          const pageSize = 8;
          const pageCount = Math.max(1, Math.ceil(orderedBooks.length / pageSize));
          const safePage = Math.min(libraryPage, pageCount - 1);
          const visibleBooks = orderedBooks.slice(safePage * pageSize, (safePage + 1) * pageSize);
          const seriesGroups = selectedLibraryType ? getGuidedReadingSeries(selectedLibraryType, runtimeGuidedReadingBooks) : [];
          const openType = type => {
            setSelectedLibraryType(type);
            setSelectedLibrarySeries("");
            setLibraryPage(0);
          };
          return (
            <>
              <div className="guided-library-header">
                <div className="guided-child-library-heading">
                  <h1 className="guided-library-logo" data-child-title="">
                    <span className="child-surface-title-text">Reading library</span>
                    <img src="/images/comic/reading-library-logo.webp" alt="" />
                  </h1>
                  <p data-child-instruction="">
                    {!selectedLibraryType
                      ? "Choose fiction or non-fiction."
                      : !selectedLibrarySeries
                        ? "Choose a series."
                        : "Choose a book."}
                  </p>
                </div>
                <div className="guided-library-progress" data-child-progress="">
                  <strong>{booksRead}</strong><span>books read</span>
                </div>
              </div>

              {!selectedLibraryType && (
                <div className="guided-child-category-grid" data-child-choices="">
                  {typeCards.map((card, index) => (
                    <button
                      key={card.type}
                      type="button"
                      className={`guided-child-category ${card.type}`}
                      onClick={() => openType(card.type)}
                      data-child-primary={index === 0 ? "" : undefined}
                      data-child-emphasis={index === 0 ? "primary" : "choice"}
                    >
                      <span>{card.type === "fiction" ? "Story books" : "True books"}</span>
                      <strong>{card.label}</strong>
                      <em>{card.count} books · {getGuidedReadingSeries(card.type, runtimeGuidedReadingBooks).length} groups</em>
                    </button>
                  ))}
                </div>
              )}

              {selectedLibraryType && !selectedLibrarySeries && (
                <div className="guided-series-grid" data-child-choices="">
                  {seriesGroups.map((series, index) => {
                    const completed = series.books.filter(book => prog(book).completed).length;
                    return (
                      <button
                        key={series.id}
                        type="button"
                        onClick={() => {
                          setSelectedLibrarySeries(series.id);
                          setLibraryPage(0);
                        }}
                        data-child-primary={index === 0 ? "" : undefined}
                        data-child-emphasis={index === 0 ? "primary" : "choice"}
                      >
                        <span className="guided-series-cover"><GuidedBookCover book={series.books[0]} showLevel={false} /></span>
                        <span>
                          <strong>{series.title}</strong>
                          <em>{series.books.length} books</em>
                          <small>{completed}/{series.books.length} read</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedSeries && (
                <>
                  <div className="guided-child-book-grid" data-child-choices="">
                    {visibleBooks.map((book, index) => {
                      const progress = prog(book);
                      return (
                        <button
                          key={book.id}
                          type="button"
                          onClick={() => changeBook(book.id)}
                          data-child-primary={index === 0 ? "" : undefined}
                          data-child-emphasis={index === 0 ? "primary" : "choice"}
                        >
                          {progress.completed && <span className="guided-child-read-tick" aria-label="Already read">✓</span>}
                          <span className="guided-shelf-card-cover"><GuidedBookCover book={book} showLevel={false} /></span>
                          <strong>{discoveryTitle(book)}</strong>
                          <small>{progress.completedPages > 0 && !progress.completed ? `Page ${guidedReadingBookmark(book, getCurrentGuidedReadingRecord(book, guidedReadingRecords)) + 1} of ${book.pages.length}` : `${book.pages.length} pages`}</small>
                        </button>
                      );
                    })}
                  </div>
                  {pageCount > 1 && (
                    <nav className="guided-library-pages" aria-label={`${selectedSeries.title} pages`}>
                      <button type="button" disabled={safePage === 0} onClick={() => setLibraryPage(page => Math.max(0, page - 1))}>← Previous</button>
                      <span>{safePage + 1} of {pageCount}</span>
                      <button type="button" disabled={safePage === pageCount - 1} onClick={() => setLibraryPage(page => Math.min(pageCount - 1, page + 1))}>Next →</button>
                    </nav>
                  )}
                </>
              )}
            </>
          );
        })()}
        {!isStudentMode && (<>
        {bookWordSearchResults ? (
          <div className="guided-word-search-results" aria-label="Word search results">
            {bookWordSearchResults.length === 0 ? (
              <p className="guided-word-search-empty">
                No books contain {bookSearchTerms.map(term => `\u201c${term}\u201d`).join(", ")}. Try a different word.
              </p>
            ) : (
              <div className="guided-book-grid">
                {bookWordSearchResults.map(({ book, total, byTerm }) => {
                  const searchLabel = bookSearchTerms.length === 1
                    ? `\u201c${bookSearchTerms[0]}\u201d \u00d7 ${total}`
                    : `${total} match${total === 1 ? "" : "es"}`;
                  const searchTitle = bookSearchTerms.length === 1
                    ? `\u201c${bookSearchTerms[0]}\u201d appears ${total} time${total === 1 ? "" : "s"}`
                    : bookSearchTerms.map(term => `${term}: ${byTerm[term] || 0}`).join(", ");
                  return (
                    <article
                      className={book.id === selectedBook.id ? "guided-book-card active" : "guided-book-card"}
                      key={book.id}
                    >
                      <span className="guided-word-search-count" title={searchTitle}>{searchLabel}</span>
                      <div className="guided-book-cover-wrap">
                        <GuidedBookCover book={book} />
                      </div>
                      <div className="guided-book-info">
                        <h3 className="guided-book-title">{discoveryTitle(book)}</h3>
                        <p className="guided-book-meta">{book.seriesTitle ? `${book.seriesTitle} \u00b7 ` : ""}{formatGuidedReadingType(book.type)} · {appReadingLevelLabel(bookAnalyses.get(book.id).appReadingLevel)} · {book.pages.length} pages</p>
                        <BookReadingGuide book={book} />
                        <details className="guided-book-analysis-detail"><summary>About this level</summary><p>{bookAnalyses.get(book.id).rationale}</p><p>{bookAnalyses.get(book.id).lexile.label}</p><p>App reading levels describe text complexity. They are editorial estimates, independent of a child’s placement and official Lexile measurement.</p></details>
                        <button
                          className="guided-book-action"
                          onClick={() => changeBook(book.id)}
                          type="button"
                        >
                          {isClassMode ? "Preview" : "Open Book"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (<>
        {!selectedLibraryType && (
          <div className="guided-category-grid">
            {typeCards.map(card => (
              <button
                className="guided-category-card"
                key={card.type}
                onClick={() => {
                  setSelectedLibraryType(card.type);
                  setSelectedLibraryLevel("");
                }}
                type="button"
              >
                <span className={`guided-category-icon ${card.type}`}>
                  {card.type === "nonfiction" ? "NF" : "F"}
                </span>
                <strong>{card.label}</strong>
                <small>{card.count} books · {card.levels.map(level => appReadingLevelLabel(level === "pending" ? null : level)).join(", ")}</small>
              </button>
            ))}
          </div>
        )}

        {selectedLibraryType && !selectedLibraryLevel && (
          <div className="guided-level-grid">
            {availableLevels.map(level => {
              const books = getGuidedReadingLevelBooks(selectedLibraryType, level, runtimeGuidedReadingBooks, bookAnalyses);
              const completedCount = books.filter(book =>
                getGuidedReadingProgress(book, getCurrentGuidedReadingRecord(book, guidedReadingRecords)).completed
              ).length;

              return (
                <button
                  className="guided-level-card"
                  key={level}
                  onClick={() => setSelectedLibraryLevel(level)}
                  type="button"
                >
                  <strong>{appReadingLevelLabel(level === "pending" ? null : level)}</strong>
                  <span>{books.length} books</span>
                  <small>{completedCount}/{books.length} completed</small>
                </button>
              );
            })}
          </div>
        )}

        {selectedLibraryType && selectedLibraryLevel && (
          <div className="guided-book-grid">
            {visibleLibrarySections.map(section => (
              <div className="guided-book-band" key={section.id}>
                {section.label && <h3 className="guided-book-band-title">{section.label}</h3>}
                {section.books.map(book => {
              const progress = getGuidedReadingProgress(book, getCurrentGuidedReadingRecord(book, guidedReadingRecords));
              const hasStarted = Boolean(progress.lastReadAt || progress.completedPages > 0);
              const actionLabel = isClassMode ? "Preview" : progress.readingInProgress ? "Continue" : progress.completed
                ? "Read Again"
                : hasStarted
                  ? "Continue"
                  : isStudentMode
                    ? "Start Book"
                    : "Open Book";

              return (
                <article
                  className={book.id === selectedBook.id ? "guided-book-card active" : "guided-book-card"}
                  key={book.id}
                >
                  {progress.completed && <span className="guided-complete-badge" aria-label="Completed">✓</span>}
                  <div className="guided-book-cover-wrap">
                    <GuidedBookCover book={book} />
                  </div>
                  <div className="guided-book-info">
                    <h3 className="guided-book-title">{discoveryTitle(book)}</h3>
                    <p className="guided-book-meta">{book.collection || book.seriesTitle ? `${book.collection || book.seriesTitle} · ` : ""}{formatGuidedReadingType(book.type)} · {guidedReadingBookModeLabel(book)} · {book.pages.length} pages</p>
                    <BookReadingGuide book={book} />
                    <p className="guided-book-text-analysis">{appReadingLevelLabel(bookAnalyses.get(book.id).appReadingLevel)}</p>
                    <details className="guided-book-analysis-detail"><summary>About this level</summary><p>{bookAnalyses.get(book.id).rationale}</p><p>{bookAnalyses.get(book.id).lexile.label}</p><p>App reading levels describe text complexity. They are editorial estimates, independent of a child’s placement and official Lexile measurement.</p></details>
                    <p className="guided-book-progress">
                      {progress.completed ? "Completed" : hasStarted ? `${progress.completedPages}/${book.pages.length} pages read` : "Not started"}
                    </p>
                    <button
                      className="guided-book-action"
                      onClick={() => changeBook(book.id, null, progress.completed)}
                      type="button"
                    >
                      {actionLabel}
                    </button>
                  </div>
                </article>
              );
                })}
              </div>
            ))}
          </div>
        )}
        </>)}
        </>)}
      </section>
      )}

      {!readerOpen && !isStudentMode && recommendedBooks.length > 0 && (
        <section className="guided-recommendation-panel" aria-label="Guided reading recommendations">
          <div>
            <p className="panel-label">{TEACHER_COPY.guidedReading.suggestionLabel}</p>
            <h3>{TEACHER_COPY.guidedReading.suggestionTitle}</h3>
            <p>{recommendationDescription}</p>
          </div>
          <div className="guided-recommendation-list">
            {recommendedBooks.map(item => {
              const matchedFocusLabels = item.matchedNeeds
                .map(TEACHER_COPY.guidedReading.needLabel)
                .filter(Boolean);
              const explanation = readingRecommendationReason(item, matchedFocusLabels);
              return (
                <article key={item.book.id} data-teacher-recommendation="guided-reading">
                  <button onClick={() => changeBook(item.book.id)} type="button">
                    <strong>{discoveryTitle(item.book)}</strong>
                    <span>
                      {appReadingLevelLabel(item.readingLevel)} · {formatGuidedReadingType(item.book.type)}
                    </span>
                    <small>{explanation.shortReason} {item.reasons[0]}</small>
                  </button>
                  <TeacherRecommendationExplanation
                    surface="guided-reading"
                    explanation={{
                      evidence: explanation.evidence,
                      dependency: explanation.basis,
                      confidence: recommendationEvidenceReady
                        ? TEACHER_COPY.guidedReading.confidenceWithResults
                        : TEACHER_COPY.guidedReading.confidenceWithoutResults,
                      unlock: TEACHER_COPY.guidedReading.nextStep
                    }}
                  />
                </article>
              );
            })}
          </div>
        </section>
      )}

      {readerOpen && !scoreSummaryOpen && !levelUp ? (
        <ImmersiveReader active={isStudentMode && isReaderFullscreen}>
        <section
          className={[
            "guided-reader-shell",
            isPictureBookReader ? "picture-book" : "",
            teacherNotesOpen ? "notes-open" : "",
            isReaderFullscreen ? "fullscreen" : ""
          ].filter(Boolean).join(" ")}
          ref={guidedReaderShellRef}
          // A second finger anywhere in the reader cancels the page swipe, even on the toolbar.
          onTouchStartCapture={cancelPageSwipe}
          onTouchCancel={cancelPageSwipe}
          aria-label={`${selectedBook.title} full-screen reader`}
          data-learning-lane="language_and_meaning"
          data-reading-purpose={selectedReadingPurpose?.id || "supported"}
          data-reading-band-profile={selectedBook.readingBandProfile}
          data-reading-flow={usesProseReadingFlow ? "prose" : "word-targets"}
        >
          {isClassMode && !activeGroupSession && !isReaderFullscreen && (onReadWithStudent || onReadTogether || onAssignStudentBook) && (
            <section className="guided-teacher-book-actions" aria-label="Use this book">
              <p><strong>Preview: {discoveryTitle(selectedBook)}</strong><span>Choose who will read this book.</span></p>
              <div role="group" aria-label="Book actions">
                {typeof onReadWithStudent === "function" && <button className="lp-button lp-button-secondary" type="button" onClick={() => { stopReaderAudio(); onReadWithStudent(selectedBook.id); }}>Read with a student</button>}
                {typeof onReadTogether === "function" && <button className="lp-button lp-button-secondary" type="button" onClick={() => { stopReaderAudio(); onReadTogether(selectedBook.id); }}>Read together</button>}
                {typeof onAssignStudentBook === "function" && <button className="lp-button lp-button-secondary" type="button" onClick={() => { stopReaderAudio(); onAssignStudentBook(selectedBook.id); }}>Assign independently</button>}
                {canDownloadBookPdf && <BookPdfDownload key={guidedReadingProgressKey(selectedBook)} book={selectedBook} />}
              </div>
            </section>
          )}
          {!isStudentMode && !isReaderFullscreen && <BookReadingGuide book={selectedBook} />}
          <div className="guided-reader-card">
            {isPictureBookReader ? (
              <GuidedReadingTransport
                title={selectedBook.title}
                student={isStudentMode}
                bookAnalysis={bookAnalyses.get(selectedBook.id)}
                pageIndex={pageIndex}
                pageCount={selectedBook.pages.length}
                readerCopy={readerCopy}
                returnLabel={isStudentMode || !isReaderFullscreen ? readerReturnLabel : "Back to reader"}
                onAssignStudentBook={!isStudentMode && !isClassMode && typeof onAssignStudentBook === "function" ? () => {
                  stopReaderAudio();
                  onAssignStudentBook(selectedBook.id);
                } : null}
                audio={{
                  enabled: readAloudControlsEnabled,
                  pageAvailable: Boolean(currentPageAudioPath),
                  bookAvailable: canReadWholeBook,
                  playing: isPageAudioPlaying,
                  wholeBook: isWholeBookReading,
                  loading: isReadAloudLoading,
                  paused: isReadAloudPaused,
                  onPage: togglePageAudio,
                  onBook: isWholeBookReading ? stopPageAudio : startWholeBookReadAloud,
                  onPause: toggleReadAloudPause
                }}
                onPrevious={goToPreviousPage}
                onNext={goToNextPage}
                onFinish={completeBook}
                isReviewMode={isReviewMode}
                isFullscreen={isReaderFullscreen}
                onToggleFullscreen={isStudentMode ? closeReader : toggleReaderFullscreen}
                onClose={closeReader}
                followAlongControl={followAlongControl}
                lineFocusEnabled={lineFocusEnabled}
                onToggleLineFocus={() => {
                  setLineFocusEnabled(value => !value);
                  setFocusedSentenceIndex(0);
                }}
                bookId={activeGroupSession ? undefined : selectedBook.id}
                discussion={selectedDiscussion}
                onGoToPage={pageNumber => {
                  const nextPageIndex = selectedBook.pages.findIndex(item => item.pageNumber === pageNumber);
                  if (nextPageIndex >= 0) setPageIndex(nextPageIndex);
                }}
              />
            ) : <div className="guided-reader-header">
              <div>
                <div className="guided-reader-title-row">
                  {!isStudentMode && <p className="panel-label">{formatGuidedReadingType(selectedBook.type)} · {appReadingLevelLabel(bookAnalyses.get(selectedBook.id).appReadingLevel)} · {bookAnalyses.get(selectedBook.id).lexile.label}</p>}
                  {!isStudentMode && !isReviewMode && (
                    <span className="guided-reading-mode-pill compact">Teacher conference</span>
                  )}
                  {isReviewMode && (
                    <span
                      className="guided-reading-review-status"
                      data-review-status={selectedReview.status}
                    >
                      {selectedReview.status === "approved"
                        ? "Accepted under continuous review"
                        : selectedReview.status === "quarantined"
                          ? "Quarantined"
                          : "Accepted under continuous review"}
                    </span>
                  )}
                  {isStudentMode && (
                    <>
                      <span className="guided-reading-purpose-badge" data-reading-purpose={selectedReadingPurpose?.id}>
                        {selectedReadingPurpose?.label || "Read with help"}
                      </span>
                    </>
                  )}
                </div>
                <h3>{selectedBook.title}</h3>
                {!isStudentMode && selectedBookFocusLabels.length > 0 && (
                  <p>{TEACHER_COPY.guidedReading.bookFocus(selectedBookFocusLabels)}</p>
                )}
              </div>
              <div className="guided-page-controls">
                {isStudentMode && autoNarration && (
                  <p className="guided-narration-status" role="status">
                    Narration is on — each page reads aloud.
                  </p>
                )}
                {readAloudControlsEnabled && <div className="guided-read-aloud-controls" role="group" aria-label="Read aloud controls">
                  <button
                    className={[
                      "lp-button lp-button-secondary guided-read-page-audio",
                      isPageAudioPlaying ? "active audio-feedback-playing" : "",
                      isReadAloudLoading && !isWholeBookReading ? "audio-feedback-loading" : ""
                    ].filter(Boolean).join(" ")}
                    data-control-priority="secondary"
                    disabled={!currentPageAudioPath || isWholeBookReading || isReadAloudLoading}
                    onClick={togglePageAudio}
                    type="button"
                  >
                    {isReadAloudLoading && !isWholeBookReading && <span className="audio-loading-dot" aria-hidden="true" />}
                    {isReadAloudLoading && !isWholeBookReading
                      ? readerCopy.loadingPage
                      : isPageAudioPlaying
                        ? readerCopy.stopReading
                        : readerCopy.readPage}
                  </button>
                  <button
                    className={[
                      "lp-button lp-button-secondary",
                      isWholeBookReading ? "active audio-feedback-playing" : "",
                      isReadAloudLoading && isWholeBookReading ? "audio-feedback-loading" : ""
                    ].filter(Boolean).join(" ")}
                    disabled={!canReadWholeBook || (isReadAloudLoading && !isWholeBookReading)}
                    onClick={isWholeBookReading ? stopPageAudio : startWholeBookReadAloud}
                    type="button"
                  >
                    {isReadAloudLoading && isWholeBookReading && <span className="audio-loading-dot" aria-hidden="true" />}
                    {isReadAloudLoading && isWholeBookReading
                      ? readerCopy.loadingBook
                      : isWholeBookReading
                        ? readerCopy.stopBook
                        : readerCopy.readWholeBook}
                  </button>
                  {!isReaderFullscreen && (isPageAudioPlaying || isWholeBookReading) && (
                    <button className="lp-button lp-button-secondary" disabled={isReadAloudLoading || !isPageAudioPlaying} onClick={toggleReadAloudPause} type="button">
                      {isReadAloudPaused ? "Resume" : "Pause"}
                    </button>
                  )}
                </div>}
                {!isReaderFullscreen && (
                  <p className="guided-page-status" role="status" aria-live="polite" aria-label="Reading progress">
                    Page {pageIndex + 1} of {selectedBook.pages.length}
                  </p>
                )}
                {!activeGroupSession && !isReaderFullscreen && !isStudentMode && (
                  <label className="guided-auto-advance-toggle">
                    <input
                      checked={autoAdvanceReadAloud}
                      onChange={event => setAutoAdvanceReadAloud(event.target.checked)}
                      type="checkbox"
                    />
                    Auto-advance
                  </label>
                )}
                {isReaderFullscreen && (
                  <div className="guided-page-pagination" role="group" aria-label="Page navigation">
                    <button
                      className="lp-button lp-button-secondary"
                      disabled={pageIndex === 0}
                      onClick={goToPreviousPage}
                      type="button"
                    >
                      Previous
                    </button>
                    <button
                      className="lp-button lp-button-primary"
                      disabled={pageIndex >= selectedBook.pages.length - 1}
                      onClick={goToNextPage}
                      type="button"
                    >
                      Next
                    </button>
                  </div>
                )}
                <div className="guided-reader-secondary-controls" role="group" aria-label="Reader view controls">
                  {canDownloadBookPdf && <BookPdfDownload key={guidedReadingProgressKey(selectedBook)} book={selectedBook} />}
                  <details className="guided-record-options"><summary>View and notes</summary><div>
                  {!isStudentMode && !isClassMode && typeof onAssignStudentBook === "function" && <button className="lp-button lp-button-secondary" type="button" onClick={() => {
                    stopReaderAudio();
                    onAssignStudentBook(selectedBook.id);
                  }}>Assign this book</button>}
                  {canRecord && !activeGroupSession && !isReaderFullscreen && (
                    <button className="lp-button lp-button-secondary" onClick={() => setTeacherNotesOpen(value => !value)} type="button">
                      {TEACHER_COPY.guidedReading.controls.teacherNotes}
                    </button>
                  )}
                  <button
                    aria-pressed={lineFocusEnabled}
                    className={`lp-button lp-button-secondary ${lineFocusEnabled ? "active" : ""}`}
                    onClick={() => {
                      setLineFocusEnabled(value => !value);
                      setFocusedSentenceIndex(0);
                    }}
                    type="button"
                  >
                    {readerCopy.lineFocus}
                  </button>
                  {followAlongControl}
                  {!activeGroupSession && <button className="lp-button lp-button-secondary" onClick={toggleReaderFullscreen} type="button">
                    {isReaderFullscreen ? readerCopy.exitFullScreen : readerCopy.fullScreen}
                  </button>}
                  </div></details>
                  {!activeGroupSession && !isReaderFullscreen && (
                    <button className="lp-button lp-button-secondary" onClick={closeReader} type="button">
                      {readerReturnLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>}

            {isStudentMode && selectedBook.readingBandProfile !== "read-aloud" && canReadWholeBook && !activeGroupSession && buddyStartPage === null && !isPictureBookReader && (
              <section className="buddy-reader-launch" aria-label="Buddy Reader option">
                <div>
                  <strong>Take turns with Leda</strong>
                  <span>You read one page, Leda reads the next. Nothing is recorded.</span>
                </div>
                <button
                  className="lp-button lp-button-secondary"
                  onClick={() => {
                    stopPageAudio();
                    setBuddyHeardPages([]);
                    setBuddyStartPage(pageIndex);
                  }}
                  type="button"
                >
                  Read with Leda
                </button>
              </section>
            )}
            {canRecord && readerInteractionMode === "marking" && (
              <section className="guided-word-tools" aria-label="Selected word tools">
                {selectedMarkWord ? <>
                  <p role="status"><strong>{selectedMarkWord.text}</strong><span>{({ correct: "Read correctly", support: "Needs support" })[displayedWordMarks?.[selectedMarkWord.index]] || "Unmarked"}</span></p>
                  <div role="group" aria-label={`Correct the mark for ${selectedMarkWord.text}`}>
                    {[["", "Unmarked"], ["correct", "Read correctly"], ["support", "Needs support"]].map(([mark, label]) => <button key={label} type="button" aria-pressed={(displayedWordMarks?.[selectedMarkWord.index] || "") === mark} onClick={() => setWordMark(selectedMarkWord.index, mark)}>{label}</button>)}
                  </div>
                  <div role="group" aria-label={`Hear or help ${selectedMarkWord.text}`}>
                    <button type="button" onClick={() => {
                      decodingSupportStageRef.current.delete(`${selectedBook.id}:${pageIndex}:${selectedMarkWord.index}`);
                      void requestDecodingSupport({ text: selectedMarkWord.text }, selectedMarkWord.index);
                    }}>Hear {selectedMarkWord.text}</button>
                    <button type="button" onClick={() => { void requestDecodingSupport({ text: selectedMarkWord.text }, selectedMarkWord.index); }}>Help with {selectedMarkWord.text}</button>
                  </div>
                  <small>Hearing a model is reading support. Record the child's response separately.</small>
                </> : <p>Tap a word to mark it, then hear it or correct its mark here.</p>}
              </section>
            )}

            {isStudentMode && buddyTurn && (
              <BuddyReaderBar
                reader={buddyTurn.reader}
                pageNumber={pageIndex + 1}
                isAudioPlaying={isPageAudioPlaying}
                isAudioLoading={isReadAloudLoading}
                ledaTurnHeard={buddyHeardPages.includes(pageIndex)}
                onChildDone={() => finishBuddyTurn("child")}
                onHearLeda={togglePageAudio}
                onLedaDone={() => finishBuddyTurn("leda")}
                onStop={() => {
                  stopPageAudio();
                  setBuddyStartPage(null);
                  setBuddyHeardPages([]);
                }}
              />
            )}
            {!isStudentMode && !isReviewMode && !isPictureBookReader && buddySummary.totalTurns > 0 && (
              <section className="buddy-reader-teacher-summary" aria-label="Buddy Reader evidence">
                <strong>Buddy Reader evidence</strong>
                <span>{buddySummary.childTurns} student turns · {buddySummary.ledaTurns} Leda turns</span>
                <small>Turn completion only. No voice, pronunciation, speed, or fluency score was collected.</small>
              </section>
            )}

            {isReaderFullscreen && !isPictureBookReader && (
              <p className="guided-fullscreen-info guided-page-status" role="status" aria-live="polite" aria-label="Reading progress">
                Page {pageIndex + 1} of {selectedBook.pages.length}
              </p>
            )}

            {!isPictureBookReader && (!isReaderFullscreen || !isStudentMode) && <div className={isStudentMode ? "guided-reader-modebar student" : "guided-reader-modebar"} aria-label="Guided reading mode">
              {isStudentMode ? (
                <div className="guided-student-mode-note">
                  <strong>{selectedReadingPurpose?.label || "Read with help"}</strong>
                  <span>
                    {selectedReadingPurpose?.id === "independent"
                      ? "Use the sounds. Tap only when needed."
                      : "Listen or tap words, then talk about the ideas."}
                  </span>
                </div>
              ) : activeGroupSession ? (
                <div className="guided-session-mark-legend">
                  <strong>{activeSessionHost.markTarget ? `Listening to ${activeSessionHost.markTarget.name}` : "Choose who is reading"}</strong>
                  <span>Tap words to mark read correctly or needs support.</span>
                </div>
              ) : canRecord ? (
                <div className="guided-mode-toggle" role="group" aria-label="Reader mode">
                  <button
                    className={readerInteractionMode === "reading" ? "active" : ""}
                    onClick={() => setReaderInteractionMode("reading")}
                    type="button"
                  >
                    {readerCopy.readingMode}
                  </button>
                  <button
                    className={readerInteractionMode === "marking" ? "active" : ""}
                    onClick={() => setReaderInteractionMode("marking")}
                    type="button"
                  >
                    {readerCopy.markingMode}
                  </button>
                </div>
              ) : null}
              {!isStudentMode && (
                <p>
                  {activeGroupSession
                    ? "The selected child's name stays beside the marking guide. Choose again after every page turn."
                    : isClassMode
                    ? "Tap a word for help: hear the word, use its sounds, then reread the sentence. Nothing is saved against a student on a whole-class read."
                    : readerInteractionMode === "reading"
                      ? "Tap a word for help: hear the word, use its sounds, then reread the sentence."
                      : "Tap a word to mark it. Use the word tools to hear it or correct its mark."}
                </p>
              )}
            </div>}

            {!isStudentMode && !isPictureBookReader && (
              <BookDiscussionPanel
                bookId={activeGroupSession ? undefined : selectedBook.id}
                discussion={selectedDiscussion}
                onGoToPage={pageNumber => {
                  const nextPageIndex = selectedBook.pages.findIndex(item => item.pageNumber === pageNumber);
                  if (nextPageIndex >= 0) setPageIndex(nextPageIndex);
                }}
              />
            )}

            <AnimatePresence mode="wait">
              <motion.div
                animate={{ opacity: 1, x: 0 }}
                className="guided-page-layout"
                data-page-number={pageIndex + 1}
                data-text-layout={selectedBook.readingBandProfile === "read-aloud"
                  || String(page.text || "").trim().split(/\s+/).filter(Boolean).length > 35 ? "long" : "short"}
                data-reading-level={isStudentMode ? undefined : readingMeasure.level}
                data-reading-template={readingMeasure.templateId}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                key={`${selectedBook.id}-${pageIndex}`}
                onTouchEnd={handlePageTouchEnd}
                onTouchStart={handlePageTouchStart}
                style={{
                  "--guided-image-track": `${readingMeasure.imageFraction}fr`,
                  "--guided-text-track": `${readingMeasure.textFraction}fr`,
                  "--guided-max-line-measure": `${readingMeasure.maxLineMeasureCh}ch`,
                  "--guided-stacked-image-height": `${readingMeasure.stackedImageViewportHeight}dvh`
                }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.18, ease: "easeOut" }}
              >
                <div className="guided-page-image-card">
                  <GuidedReadingImage
                    key={page.image}
                    avifSrc={guidedReadingPageAvif(page.image)}
                    alt={page.imageAlt || page.pageDescription || `${selectedBook.title}, page ${pageIndex + 1} illustration`}
                    className="guided-page-image"
                    fetchPriority="high"
                    loading="eager"
                    onLoad={() => setReaderLayoutVersion(version => version + 1)}
                    src={page.image}
                  />
                  {readAloudControlsEnabled && (isStudentMode || isClassMode) && (
                    <ReadingSoundButton
                      ref={pictureSoundRef}
                      bookId={selectedBook.id}
                      pageNumber={page.pageNumber}
                      narrating={isPageAudioPlaying || isWholeBookReading || isReadAloudLoading || isReadAloudPaused}
                      beforePlay={() => {
                        if (pageAudioRef.current || wholeBookAbortRef.current) return false;
                        wordSupportPlaybackTokenRef.current += 1;
                        stopWordSupportAudio();
                        return true;
                      }}
                    />
                  )}
                </div>

                <div className={`guided-page-reading${isPageAudioPlaying ? " guided-page-listening" : ""}`}>
                  <AutoFitReadingText
                    aria-label="Page text"
                    className={`guided-page-text ${readerInteractionMode} ${lineFocusEnabled ? "line-focus-enabled" : ""}${currentNarrationCue ? " follow-along-active" : ""}`}
                    layoutVersion={readerLayoutVersion}
                    narratingSentence={currentNarrationCue?.sentenceIndex}
                    lineHeight={readingMeasure.lineHeight}
                    maxFontSize={readingMeasure.maxFontSizePx}
                    minFontSize={isPictureBookReader ? Math.max(18, readingMeasure.minFontSizePx) : readingMeasure.minFontSizePx}
                    text={`${selectedBook.id}-${pageIndex}-${page.text || ""}-${readerInteractionMode}-${readingMeasure.templateId}-${isReaderFullscreen ? "fullscreen" : "windowed"}`}
                  >
                    {sentenceParagraphGroups.map((paragraph, paragraphIndex) => (
                      <p className="guided-story-paragraph" key={`paragraph-${paragraphIndex}`}>
                      {paragraph.map(group => (
                      <span
                        className={[
                          "guided-sentence",
                          currentNarrationCue?.sentenceIndex === group.sentenceIndex ? "guided-sentence--narrating" : "",
                          !currentNarrationCue && highlightedSentenceIndex === group.sentenceIndex ? "active" : "",
                          !currentNarrationCue && lineFocusEnabled && focusedSentenceIndex === group.sentenceIndex ? "line-focused" : ""
                        ].filter(Boolean).join(" ")}
                        key={`sentence-${group.sentenceIndex}`}
                      >
                        {group.tokens.map((item, tokenIndex) => {
                          if (item.type === "text") {
                            return <span aria-hidden="true" key={`text-${group.sentenceIndex}-${item.index}`}>{item.token.replace(/\S/g, "")}</span>;
                          }

                          const before = group.tokens[tokenIndex - 1]?.token || "";
                          const after = group.tokens[tokenIndex + 1]?.token || "";
                          const leading = tokenIndex === 1 || /\s/.test(before) ? before.match(/\S+$/)?.[0] || "" : "";
                          const trailing = after.match(/^\S+/)?.[0] || "";
                          const mark = displayedWordMarks?.[item.wordIndex] || "";
                          const isHighlighted = highlightedWordIndex === item.wordIndex;
                          const isWordAudioLoading = loadingWordAudio?.wordIndex === item.wordIndex;

                          return (
                            <span className="guided-word-run" key={`word-${group.sentenceIndex}-${item.index}-${item.wordIndex}`}>
                            <button
                              aria-label={isWordAudioLoading ? `Loading support for ${item.token}` : `${readerInteractionMode === "marking" ? `Mark ${item.token}, ${({ correct: "read correctly", support: "needs support" })[mark] || "unmarked"}` : `Get reading help for ${item.token}`}`}
                              aria-pressed={readerInteractionMode === "marking" ? selectedMarkWord?.index === item.wordIndex : undefined}
                              className={`guided-word ${readerInteractionMode} ${mark || "neutral"} ${isHighlighted ? "heard audio-feedback-playing" : ""} ${isWordAudioLoading ? "audio-feedback-loading" : ""}`}
                              onClick={event => handleWordClick(item.token, item.wordIndex, event)}
                              onContextMenu={event => {
                                event.preventDefault();
                                if (!activeGroupSession) {
                                  playWordAudio({ text: item.token }, item.wordIndex);
                                }
                              }}
                              title={activeGroupSession
                                ? "Mark word"
                                : readerInteractionMode === "marking"
                                  ? "Tap to mark this word. Hear it or correct its mark with the selected word tools."
                                  : "Tap again for the next reading-help step."}
                              type="button"
                            >
                              {/* Keep punctuation next to the print inside the minimum tap area.
                                  Word help and teacher marks still use the bare token. */}
                              <span>{leading}{item.token}{trailing}</span>
                            </button>
                            </span>
                          );
                        })}
                        {" "}
                      </span>
                      ))}
                      </p>
                    ))}
                  </AutoFitReadingText>

                  {activeDecodingSupport && (
                    <div
                      aria-live="polite"
                      className={`guided-decoding-support stage-${activeDecodingSupport.stage}`}
                      role="status"
                    >
                      <div>
                        <span>Reading help {activeDecodingSupport.stageNumber} of {activeDecodingSupport.totalStages}</span>
                        <strong>{activeDecodingSupport.stageLabel}</strong>
                      </div>
                      <p>{activeDecodingSupport.message}</p>
                      {activeDecodingSupport.stage === DECODING_SUPPORT_STAGES.SEGMENTED_PHONEMES && (
                        <div aria-label={`Sound parts for ${activeDecodingSupport.word}`} className="guided-decoding-segments">
                          {activeDecodingSupport.displaySegments.map((segment, index) => (
                            <span key={`${segment}-${index}`}>{segment}</span>
                          ))}
                        </div>
                      )}
                      {activeDecodingSupport.stage === DECODING_SUPPORT_STAGES.LETTER_SPELLING && (
                        <div aria-label={`Spelling for ${activeDecodingSupport.word}`} className="guided-decoding-segments">
                          {activeDecodingSupport.letters.map((letter, index) => (
                            <span key={`${letter}-${index}`}>{letter}</span>
                          ))}
                        </div>
                      )}
                      <small>Use the letters and sounds. Do not guess from the picture.</small>
                    </div>
                  )}
                  {audioNotice && <p className="guided-audio-notice">{audioNotice}</p>}
                  {!audioNotice && !readAloudState.readAloudAvailable && (
                    <p className="guided-audio-notice">{readAloudState.message}</p>
                  )}
                  {pageIndex === selectedBook.pages.length - 1 && readingProgress?.completed && (
                    <p className="guided-complete-message">Book completed. You can finish again to record a reread.</p>
                  )}

                  {canRecord && !isReaderFullscreen && readerInteractionMode === "marking" && (
                    <div className="guided-mark-legend" aria-label="Word marking legend">
                      <span><b className="legend-dot correct"></b> Read correctly</span>
                      <span><b className="legend-dot support"></b> Needs support</span>
                      <span><b className="legend-dot neutral"></b> Unmarked</span>
                    </div>
                  )}

                  {canRecord && !activeGroupSession && !isReaderFullscreen && <details className="guided-note-drawer">
                    <summary>Page notes</summary>
                    <label className="guided-note-field">
                      <strong>Page note</strong>
                      <textarea
                        value={currentPageRecord.note || ""}
                        onChange={event => updatePageNote(event.target.value)}
                        placeholder="Add miscues, strategy use, fluency notes, or comprehension observations."
                      />
                    </label>
                  </details>}

                </div>
              </motion.div>
            </AnimatePresence>

            {isReviewMode && !isReaderFullscreen && pageIndex === selectedBook.pages.length - 1 && (
              <section className="guided-publication-review" aria-labelledby={`review-${selectedBook.id}`}>
                <div>
                  <p className="panel-label">Admin publication decision</p>
                  <h4 id={`review-${selectedBook.id}`}>Pass or quarantine this book</h4>
                  <p>
                    Pass activates it immediately in every child library. Fail keeps it hidden and records what must be fixed.
                  </p>
                </div>
                {selectedReview.status === "quarantined" && selectedReview.reviewNote && (
                  <p className="guided-review-existing-note">
                    <strong>Current quarantine note:</strong> {selectedReview.reviewNote}
                  </p>
                )}
                <label>
                  What needs fixing if you report a defect?
                  <textarea
                    disabled={reviewBusy}
                    onChange={event => setReviewNoteDraft(event.target.value)}
                    placeholder="For example: page 4 narration does not match the text."
                    value={reviewNoteDraft}
                  />
                </label>
                {reviewError && <p className="guided-review-error" role="alert">{reviewError}</p>}
                {reviewMessage && <p className="guided-review-success" role="status">{reviewMessage}</p>}
                <div className="guided-review-actions" role="group" aria-label="Book publication decision">
                  <button
                    className="lp-button lp-button-primary"
                    disabled={reviewBusy}
                    onClick={() => submitPublicationReview("approved")}
                    type="button"
                  >
                    {reviewBusy ? "Saving…" : "Keep accepted"}
                  </button>
                  <button
                    className="lp-button lp-button-danger"
                    disabled={reviewBusy}
                    onClick={() => submitPublicationReview("quarantined")}
                    type="button"
                  >
                    {reviewBusy ? "Saving…" : "Report defect"}
                  </button>
                </div>
              </section>
            )}

            {!isReaderFullscreen && !isPictureBookReader && <div className="guided-reader-actions">
              <button
                className="lp-button lp-button-secondary"
                disabled={pageIndex === 0}
                onClick={goToPreviousPage}
                type="button"
              >
                {readerCopy.previousPage}
              </button>
              {pageIndex < selectedBook.pages.length - 1 ? (
                <button
                  className="lp-button lp-button-primary"
                  onClick={goToNextPage}
                  type="button"
                >
                  {readerCopy.nextPage}
                </button>
              ) : isReviewMode ? (
                <span className="guided-review-end-label">Review decision required above</span>
              ) : (
                <button className="lp-button lp-button-primary" onClick={completeBook} type="button">
                  {readerCopy.finishBook}
                </button>
              )}
            </div>}
          </div>

          {canRecord && !isReaderFullscreen && <aside className={teacherNotesOpen ? "guided-notes-panel open" : "guided-notes-panel"} aria-hidden={!teacherNotesOpen}>
            <div className="guided-notes-header">
                <h3>Teacher notes</h3>
              <button className="lp-button lp-button-secondary" onClick={() => setTeacherNotesOpen(false)} type="button">
                Hide
              </button>
            </div>
            <textarea
              value={record.wholeBookNote || ""}
              onChange={event => updateWholeBookNote(event.target.value)}
              placeholder="Overall reading behavior, confidence, prompt level, next teaching point."
            />
            <div className="guided-mini-summary">
              <span>Attempted: {summary.attempted}</span>
              <span>Correct: {summary.correct}</span>
              <span>Support: {summary.support}</span>
              <span>Accuracy: {accuracyLabel}</span>
            </div>
          </aside>}
        </section>
        </ImmersiveReader>
      ) : scoreSummaryOpen ? (
        <section className="guided-reading-summary">
          <div>
            <p className="panel-label">Book complete</p>
            <h3>{selectedBook.title}</h3>
            <p>{readingProgress?.lastReadAt
              ? `Last read ${new Date(readingProgress.lastReadAt).toLocaleString()}`
              : TEACHER_COPY.guidedReading.summarySaved}</p>
          </div>

          <div className="checkpoint-result-grid">
            <div>
              <span>Read count</span>
              <strong>{readingProgress?.readCount ?? 0}</strong>
            </div>
            <div>
              <span>Pages completed</span>
              <strong>{progressPhrase(readingProgress?.completedPages || selectedBook.pages.length, selectedBook.pages.length)}</strong>
            </div>
            <div>
              <span>Total words attempted</span>
              <strong>{summary.attempted}</strong>
            </div>
            <div>
              <span>Read correctly</span>
              <strong>{summary.correct}</strong>
            </div>
            <div>
              <span>Accuracy</span>
              <strong>{accuracyLabel}</strong>
            </div>
          </div>

          {canRecord && (
            <div className="checkpoint-detail-grid">
              <section>
                <h3>Support words</h3>
                <p>{summary.supportWords.length ? summary.supportWords.join(", ") : "No support words marked."}</p>
              </section>
              <section>
                <h3>Teacher notes</h3>
                <p>{summary.wholeBookNote || "No whole-book note yet."}</p>
                {summary.pageNotes.map(item => (
                  <p key={item.page}><strong>Page {item.page}:</strong> {item.note}</p>
                ))}
              </section>
            </div>
          )}

          <div className="teacher-action-list">
            <button className="lp-button lp-button-primary" onClick={() => {
              setReaderOpen(true);
              setShowSummary(false);
            }} type="button">
              {isStudentMode ? CHILD_COPY.actions.readAgain : "Continue marking"}
            </button>
            <button className="lp-button lp-button-secondary" onClick={closeReader} type="button">
              {readerCopy.backToLibrary}
            </button>
          </div>
        </section>
      ) : (
        <section className="guided-reader-empty">
          <h3>{isStudentMode ? "Pick a book!" : "Select a book to open the reader."}</h3>
          <p>{isStudentMode
            ? "Tap any word to hear it."
            : "Books open in a focused reader with large images, page narration, normal reading text, and optional teacher marking tools."}</p>
        </section>
      )}

      {!isStudentMode && recordSummaries.length > 0 && (
        <section className="teacher-action-panel">
          <h3>Saved guided reading summaries</h3>
          <div className="guided-record-list">
            {recordSummaries.map(item => (
              <article key={item.bookId}>
                <strong>{item.title}</strong>
                <span>{savedReadingResult(item)}</span>
                <span>{item.supportWords.length ? `Support: ${item.supportWords.join(", ")}` : "No support words marked"}</span>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
