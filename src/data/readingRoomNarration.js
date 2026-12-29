import { READING_ROOM_CLIPS, READING_ROOM_VOICE, READING_ROOM_WORDS } from "./generated/readingRoomAudio.generated.js";
import { LEDA_PRODUCTION_VOICE } from "./ledaProductionVoice.js";
import { normalizeLedaAudioText } from "./normalizeLedaAudioText.js";
import { fingerprintBookReadingText } from "../utils/guidedReading/textMetrics.js";

const production = "/audio/production/en-US/";
const sourcePage = page => page.storyPageNumber ?? page.pageNumber;

function recording(page) {
  if (page?.narrationProfile !== "reading-room" || READING_ROOM_VOICE !== LEDA_PRODUCTION_VOICE) return null;
  const number = sourcePage(page);
  const book = READING_ROOM_CLIPS[page.bookId];
  if (!book || page.narrationNeedsRebuild) return null;
  if (number === 0) {
    // Credits remain visible below the title. Only the title is spoken.
    if (String(page.text).split("\n")[0] !== book.title) return null;
  } else if (page.pageAudioText !== page.text) {
    return null;
  }
  return book.pages[number];
}

export function getReadingRoomPageAudioPath(page) {
  const clip = recording(page)?.[0];
  if (!clip) return "";
  return clip.startsWith("/") ? clip : production + "guided_page/reading-room/" + clip + ".mp3";
}

export function getReadingRoomWordAudioPath(word, { bookId, page }) {
  if (bookId !== page.bookId) return "";
  const entry = recording(page);
  if (!entry) return "";
  const key = normalizeLedaAudioText(word);
  const path = (word === "A" && entry[1]?.A) || entry[1]?.[key] || READING_ROOM_WORDS[key];
  if (typeof path !== "string") return "";
  return path.startsWith("/") ? path : production + "isolated_word/" + path;
}

export function readingRoomNarration(book) {
  const clips = READING_ROOM_CLIPS[book.id];
  const current = clips?.fingerprint === fingerprintBookReadingText(book)
    && READING_ROOM_VOICE === LEDA_PRODUCTION_VOICE;
  return {
    ...book,
    pages: book.pages.map(page => ({
      ...page,
      pageAudioText: page.text,
      narrationNeedsRebuild: !current || !clips.pages[page.pageNumber]
    }))
  };
}
