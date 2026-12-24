import locks from "../src/content/reading-room/levelLocks.json" with { type: "json" };
import { fingerprintBookReadingText } from "../src/utils/guidedReading/textMetrics.js";

// The eight-scene Reading Room editions have their own reviewed ranges.
// Keep Moonwood's extended book limits and all existing layout rules intact.
const supported = {
  E: { minimumWords: 14, maximumWords: 24, minimumSentences: 1, maximumSentences: 6, maximumSentenceWords: 21 },
  F: { minimumWords: 16, maximumWords: 30, minimumSentences: 1, maximumSentences: 6, maximumSentenceWords: 23 },
  G: { minimumWords: 20, maximumWords: 33, minimumSentences: 1, maximumSentences: 6, maximumSentenceWords: 24 },
  H: { minimumWords: 20, maximumWords: 39, minimumSentences: 2, maximumSentences: 7, maximumSentenceWords: 25 }
};

export function readingRoomPageRule(book, reportError) {
  const lock = locks[book.id];
  const rule = lock && supported[lock.appReadingLevel];
  const hasProfile = book.readingPageProfile === "reading-room-supported";
  if (hasProfile !== Boolean(rule)) reportError(book.id + ": unregistered or missing supported reading profile");
  if (!lock) return null;
  if (book.pages?.length !== 8 || lock.reviewedTextFingerprint !== fingerprintBookReadingText(book)) {
    reportError(book.id + ": Reading Room requires the eight reviewed pages in order");
  }
  if (!rule) {
    if (book.readingBandProfile !== "standard" || book.readingMode !== "predictable-levelled") {
      reportError(book.id + ": expected the standard Reading Room classification");
    }
    return null;
  }
  if (book.level !== "C" || book.readingBandProfile !== "extended" || book.readingMode !== "supported-read-together") {
    reportError(book.id + ": expected the extended read-together classification");
  }
  return {
    ...rule,
    minimumScenes: 8,
    maximumScenes: 8,
    maximumLines: 1,
    profileLabel: "Reading Room " + lock.appReadingLevel
  };
}
