import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

import { GUIDED_READING_SENTENCE_TIMINGS } from "../../src/data/guidedReadingSentenceTimings.js";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { getGuidedReadingPageAudioPath, splitGuidedReadingSentences } from "../../src/utils/guidedReading/readAloudPolicy.js";
import { matchingGuidedReadingSentenceIntervals } from "../../src/utils/guidedReading/followAlong.js";

test("follow-along intervals match every page of each timed book, its exact text and the shipped recording", () => {
  const books = getRuntimeGuidedReadingBooks();
  assert.deepEqual(Object.keys(GUIDED_READING_SENTENCE_TIMINGS).sort(), ["bright-ideas-20", "moonwood-tales-c-35", "next-steps-10", "small-steps-01", "small-steps-02"]);
  for (const [bookId, timings] of Object.entries(GUIDED_READING_SENTENCE_TIMINGS)) {
    const book = books.find(candidate => candidate.id === bookId);
    assert.ok(book, bookId);
    assert.equal(Object.keys(timings).length, book.pages.length, bookId);
    for (const page of book.pages) {
      const timing = timings[page.pageNumber];
      const key = bookId + " page " + page.pageNumber;
      const audioPath = getGuidedReadingPageAudioPath(page);
      assert.ok(timing, key);
      const matched = matchingGuidedReadingSentenceIntervals(timing, page.text, audioPath, splitGuidedReadingSentences(page.text).length);
      assert.ok(matched, key);
      const bytes = readFileSync(new URL("../../public" + audioPath, import.meta.url));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), timing.audioSha256, key);
    }
  }
});
