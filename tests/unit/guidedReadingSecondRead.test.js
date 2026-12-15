import assert from "node:assert/strict";
import test from "node:test";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { getPublicBookMetadata } from "../../src/utils/guidedReading/bookLevelMetadata.js";
import { getGuidedReadingDiscussion } from "../../src/data/guidedReadingDiscussionPrompts.js";
import { secondRead } from "../../src/data/guidedReadingSecondRead.js";

test("every level G and H shared reader has a distinct second reading, a reachable clue and a real partner book", () => {
  const books = getRuntimeGuidedReadingBooks();
  const originals = books.filter(book => ["G", "H"].includes(getPublicBookMetadata(book).appReadingLevel));
  assert.equal(originals.filter(book => book.narrationProfile !== "reading-room").length, 18);
  assert.equal(originals.length, 250);
  assert.deepEqual(new Set(secondRead.keys()), new Set(originals.map(book => book.id)));
  const prompts = new Set();
  for (const book of originals) {
    const note = secondRead.get(book.id);
    assert.equal(getPublicBookMetadata(book).readingMode, "supported-read-together");
    assert.equal(book.pages[note.page - 1]?.pageNumber, note.page);
    assert.ok(note.listen.trim());
    assert.notEqual(note.ask, getGuidedReadingDiscussion(book.id).oral.prompt);
    assert.notEqual(note.pairId, book.id);
    assert.equal(originals.find(other => other.id === note.pairId)?.title, note.pairTitle);
    for (const prompt of [note.ask, note.compare]) {
      assert.ok(prompt.endsWith("?"));
      assert.ok(!prompts.has(prompt));
      prompts.add(prompt);
    }
  }
});
