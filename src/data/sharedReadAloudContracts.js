import { MISSING_SANDWICH_BOOK_ID } from "./meadowPalsScienceIdentity.js";

// Exact independently reviewed manuscripts. Read Together is a support mode,
// not a route around the graded text rules for an unregistered story.
export const SHARED_READ_ALOUD_CONTRACTS = Object.freeze({
  "bright-ideas-20": Object.freeze({
    title: "Beneath Our Street", expectedPages: 12,
    manuscriptSha256: "9a566c1634a037101b336515e21ed57256a24079b2d1318109b5aa7de0bb03fa",
    maximumPageWords: 53, maximumSentenceWords: 21, maximumPageSentences: 10,
    narrationProfile: "leda", reviewDate: "2026-12-29",
    reviewEvidence: "Reviewed all twelve pages against the exact edition manuscript. The model traces clean water, wastewater, rainwater and electricity separately. Sam follows the cable to the streetlight and Dot identifies the drain to the river. The source registration and prior manuscript are pinned in tests/fixtures/reading-edition-2026-12-29.json."
  })
});

export function usesCharacterNarration(book = {}) {
  // Missing Sandwich retains its separate exact voice/segment/hash gate.
  return book.id === MISSING_SANDWICH_BOOK_ID;
}
