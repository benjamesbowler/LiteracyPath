import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

import { GUIDED_READING_SENTENCE_TIMINGS } from "../../src/data/guidedReadingSentenceTimings.js";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { getGuidedReadingPageAudioPath, splitGuidedReadingSentences } from "../../src/utils/guidedReading/readAloudPolicy.js";
import { guidedReadingSentenceAtTime, matchingGuidedReadingSentenceIntervals } from "../../src/utils/guidedReading/followAlong.js";

test("follow-along intervals match every runtime page, its exact text and the shipped recording", () => {
  const books = getRuntimeGuidedReadingBooks();
  assert.deepEqual(Object.keys(GUIDED_READING_SENTENCE_TIMINGS).sort(), books.map(book => book.id).sort());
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
      assert.ok(Number.isInteger(timing.durationMs) && timing.durationMs > 0, key);
      let previousEnd = 0;
      for (const [index, [start, end]] of matched.entries()) {
        assert.ok(Math.round(end * 1000) <= timing.durationMs, key);
        if (start > previousEnd) {
          assert.equal(guidedReadingSentenceAtTime(matched, (previousEnd + start) / 2), null, key);
        }
        assert.equal(guidedReadingSentenceAtTime(matched, start), index, key);
        assert.equal(guidedReadingSentenceAtTime(matched, (start + end) / 2), index, key);
        previousEnd = end;
      }
      assert.equal(guidedReadingSentenceAtTime(matched, previousEnd), null, key);
      const bytes = readFileSync(new URL("../../public" + audioPath, import.meta.url));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), timing.audioSha256, key);
    }
  }
});

test("spoken titles stay with their names in dialogue and narration", () => {
  assert.deepEqual(splitGuidedReadingSentences("“Mr. Baptiste, look!” Mrs. Chen waves. Is Dr. Fox here?"), [
    "“Mr. Baptiste, look!”", "Mrs. Chen waves.", "Is Dr. Fox here?"
  ]);
});

test("the production reader keeps every cue and mismatch guard without recording audit fields", async () => {
  const { build } = await import("vite");
  const { guidedReadingTimingsPlugin } = await import("../../tools/viteGuidedReadingTimingsPlugin.mjs");
  const [{ output }] = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [guidedReadingTimingsPlugin()],
    build: {
      write: false,
      lib: { entry: "src/data/guidedReadingSentenceTimings.js", formats: ["es"] }
    }
  });
  const module = output.find(chunk => chunk.isEntry);
  const { GUIDED_READING_SENTENCE_TIMINGS: shipped } = await import(
    "data:text/javascript;base64," + Buffer.from(module.code).toString("base64")
  );
  assert.deepEqual(Object.keys(shipped), Object.keys(GUIDED_READING_SENTENCE_TIMINGS));
  for (const [bookId, pages] of Object.entries(GUIDED_READING_SENTENCE_TIMINGS)) {
    assert.deepEqual(Object.keys(shipped[bookId]), Object.keys(pages), bookId);
    for (const [page, { text, audioPath, intervals }] of Object.entries(pages)) {
      assert.deepEqual(shipped[bookId][page], { text, audioPath, intervals }, bookId + " page " + page);
    }
  }
});
