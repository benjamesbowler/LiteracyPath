import assert from "node:assert/strict";
import test from "node:test";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { tokenizeReadingText } from "../../src/utils/guidedReading/textMetrics.js";
import { GUIDED_READING_BOOK_INDEX } from "../../src/data/generated/guidedReadingBookIndex.generated.js";

const books = getRuntimeGuidedReadingBooks();

test("published picture descriptions avoid reading-text placeholders and illustration instructions", () => {
  for (const book of books) {
    for (const page of book.pages) {
      const where = book.id + " " + page.pageNumber;
      assert.ok(page.imageAlt?.trim(), where);
      assert.ok(!page.metadataGeneratedFromReadingText, where);
      assert.doesNotMatch(page.imageAlt, /illustration for page \d+|photorealistic|no duplicate contents|no ceremonial tokenism|no embedded (?:words|text)|no lettering/i, where);
    }
  }
});

test("page word lists use only tokens from the final published print", () => {
  for (const book of books) {
    for (const page of book.pages) {
      const printed = new Set(tokenizeReadingText(page.text.toLowerCase()));
      for (const target of page.targetWords || []) {
        assert.ok(printed.has(target.toLowerCase()), book.id + " " + page.pageNumber + " " + target);
      }
    }
  }
});

test("lightweight practice words come from reviewed decodables and at least one published page", () => {
  const byId = new Map(GUIDED_READING_BOOK_INDEX.map(book => [book.id, book]));
  for (const book of books) {
    const row = byId.get(book.id);
    if (book.readingMode !== "decodable") {
      assert.equal(row.practiceWords, undefined, book.id);
      continue;
    }
    const print = new Set(book.pages.flatMap(page => tokenizeReadingText(page.text.toLowerCase())));
    assert.equal(row.afterCycle, book.decodableScope.afterCycle);
    assert.deepEqual(row.practiceWords, [...new Set(book.decodableScope.practiceWords.map(word => word.toLowerCase()).filter(word => print.has(word)))], book.id);
  }
});
