import records from "../content/guidedReadingRecordingUpdates.json" with { type: "json" };
import { LEDA_PRODUCTION_VOICE } from "./ledaProductionVoice.js";
import { normalizeLedaAudioText } from "./normalizeLedaAudioText.js";

// Some books keep a non-sequential source page number. In the reader the
// jacket has number zero and each story page carries its original number.
export function reviewedReadingTake(page = {}, bookId = page.bookId) {
  if (!bookId || (page.bookId && bookId !== page.bookId) || records.voice !== LEDA_PRODUCTION_VOICE) return undefined;
  const number = page.pageNumber === "title" ? 0 : page.storyPageNumber ?? page.pageNumber;
  const row = records.books[bookId]?.[number];
  if (!row) return undefined;
  const visible = Array.isArray(page.text) ? page.text.join(" ") : String(page.text || "");
  const text = number === 0 ? visible.split("\n")[0] : visible;
  const current = text === row.text && (page.pageAudioText == null
    || page.pageAudioText.replace(/\s+/g, " ").trim() === text.replace(/\s+/g, " ").trim());
  return current ? row : null;
}

export function reviewedReadingWord(word, { bookId, page } = {}) {
  if (!bookId || !page) return undefined;
  const row = reviewedReadingTake(page, bookId);
  if (row === null) return "";
  return row?.words?.[normalizeLedaAudioText(word)];
}
