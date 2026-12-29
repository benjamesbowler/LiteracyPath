import {
  getLedaProductionAudioPath,
  getLedaWordAudioPath,
  isLedaProductionAudioPath,
  normalizeLedaAudioText
} from "../../data/ledaProductionAudio.js";
import { reviewedReadingTake, reviewedReadingWord } from "../../data/guidedReadingRecordingUpdates.js";
import { GUIDED_READING_LEDA_GAPS } from "../../data/generated/guidedReadingLedaGaps.generated.js";
import { GUIDED_READING_NARRATION_PROVENANCE } from "../../data/generated/guidedReadingNarrationProvenance.generated.js";
import { getMeadowPalsSciencePageNarration, getMeadowPalsScienceTitleNarration, getMeadowPalsScienceWordAudioPath } from "../../data/meadowPalsScienceNarration.js";
import { getReadingRoomPageAudioPath, getReadingRoomWordAudioPath } from "../../data/readingRoomNarration.js";
import { getContextualGuidedReadingWordAudioPath } from "../../data/guidedReadingContextualWordAudio.js";

export const guidedReadingReadAloudPolicy = {
  teacher_preview: true,
  teacher_assessment_only: true,
  guided_support: true,
  independent_reading_hidden: false,
  independent_reading_allowed: false
};

function readablePageText(page = {}) {
  return Array.isArray(page.text) ? page.text.join(" ") : String(page.text || "");
}

export function splitGuidedReadingSentences(text = "") {
  // A title belongs with the name that follows it, including in quoted dialogue.
  return (String(text).match(/(?:\b(?:Mr|Mrs|Ms|Dr)\.(?=\s+[A-Z])|[^.!?])+(?:[.!?]+["”’']*|$)/g) || [])
    .map(sentence => sentence.trim()).filter(Boolean);
}

export function splitGuidedReadingParagraphs(text = "") {
  return String(text).split(/\n\s*\n/).map(paragraph => splitGuidedReadingSentences(paragraph))
    .filter(sentences => sentences.length > 0);
}

function readableWordText(value = "") {
  return String(value || "")
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9%]+$/g, "")
    .trim();
}

export function getGuidedReadingPageAudioPath(page = {}) {
  if (page.narrationProfile === "reading-room") return getReadingRoomPageAudioPath(page);
  if (page.narrationProfile === "meadow-science-title") {
    return getMeadowPalsScienceTitleNarration(page)?.audioPath || "";
  }
  if (page.narrationProfile === "meadow-science-character-dialogue") {
    return getMeadowPalsSciencePageNarration(page)?.audioPath || "";
  }
  const reviewed = reviewedReadingTake(page);
  if (reviewed === null) return "";
  if (reviewed?.audio) return reviewed.audio;
  const pageText = readablePageText(page);
  const normalizedPageText = normalizeLedaAudioText(pageText);
  const currentLedaAudio = GUIDED_READING_NARRATION_PROVENANCE.exactPageAudioByText?.[pageText]
    || GUIDED_READING_LEDA_GAPS.guided_page?.[normalizedPageText]
    || getLedaProductionAudioPath(pageText, ["supplemental", "guided_page"]);
  if (currentLedaAudio) return currentLedaAudio;
  if (page.narrationNeedsRebuild) return "";
  return page.pageAudioPath
    || page.pageAudio
    || page.audio
    || "";
}

export function getGuidedReadingBookAudioPath(book = {}) {
  if ((book.pages || []).some(page => page.narrationNeedsRebuild)) return "";
  const audioPath = book.bookAudioPath || book.fullBookAudio || book.audio?.fullBook || "";

  // Removed legacy whole-book narration must not hide the replacement
  // page-by-page Leda narration.
  return isLedaProductionAudioPath(audioPath) ? audioPath : "";
}

export function getGuidedReadingBookSyncPath(book = {}) {
  return book.bookSyncPath || book.fullBookSync || book.syncPath || book.audio?.sync || `/guided-reading/sync/${book.id}.json`;
}

export function getReadAloudMode(book = {}, page = {}) {
  if (getGuidedReadingBookAudioPath(book) || getGuidedReadingPageAudioPath(page)) return "human_audio";
  if ((page.words || []).some(word => getGuidedReadingWordProductionAudioPath(word, { bookId: book.id, page }))) {
    return "word_sequence";
  }
  return "none";
}

export function getGuidedReadingWordProductionAudioPath(word = {}, context = {}) {
  const rawText = String(word?.text || word || "");
  const readableText = readableWordText(rawText);
  if (context.page?.narrationProfile === "reading-room") return getReadingRoomWordAudioPath(readableText, context);
  const reviewed = reviewedReadingWord(readableText, context);
  if (reviewed !== undefined) return reviewed;
  const contextual = getContextualGuidedReadingWordAudioPath(readableText, context);
  if (contextual !== undefined) return contextual;
  return GUIDED_READING_LEDA_GAPS.isolated_word?.[normalizeLedaAudioText(rawText)]
    || getLedaWordAudioPath(rawText)
    || GUIDED_READING_LEDA_GAPS.isolated_word?.[normalizeLedaAudioText(readableText)]
    || getLedaWordAudioPath(readableText)
    || getMeadowPalsScienceWordAudioPath(readableText);
}

export function getGuidedReadingReadAloudState(book = {}, page = {}, context = "guided_support") {
  const enabledByContext = Boolean(guidedReadingReadAloudPolicy[context]);
  const pageAudioPath = getGuidedReadingPageAudioPath(page);
  const bookAudioPath = getGuidedReadingBookAudioPath(book);
  const mode = getReadAloudMode(book, page);

  return {
    context,
    enabledByContext,
    pageAudioPath,
    bookAudioPath,
    readAloudAvailable: enabledByContext && mode !== "none",
    readAloudMode: enabledByContext ? mode : "none",
    message: enabledByContext
      ? mode === "none"
        ? "Read-aloud audio is not available for this book yet."
        : ""
      : "Read-aloud is hidden for this reading mode."
  };
}
