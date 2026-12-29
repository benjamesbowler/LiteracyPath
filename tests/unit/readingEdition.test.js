import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import edition from "../fixtures/reading-edition-2026-12-29.json" with { type: "json" };
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { auditDecodableBook } from "../../src/utils/guidedReading/decodableScope.js";
import { fingerprintBookReadingText, tokenizeReadingText } from "../../src/utils/guidedReading/textMetrics.js";
import { GUIDED_READING_DISCUSSION_PROMPTS } from "../../src/data/guidedReadingDiscussionPrompts.js";

const digest = rows => createHash("sha256").update(JSON.stringify(rows)).digest("hex");
const books = [...getRuntimeGuidedReadingBooks()].sort((a, b) => a.id.localeCompare(b.id));

test("all school titles, ordered page numbers, reading text and public bands match the reviewed edition", () => {
  assert.equal(books.length, 1000);
  assert.equal(new Set(books.map(book => book.title)).size, edition.books);
  assert.equal(books.flatMap(book => book.pages).length, edition.orderedPages);
  assert.equal(books.flatMap(book => book.pages).reduce((n, page) => n + tokenizeReadingText(page.text).length, 0), edition.pageWordCount);
  const reading = books.map(book => [
    book.id, book.title, book.pages.map(page => [page.pageNumber, page.text]),
    book.appReadingLevel, fingerprintBookReadingText(book)
  ]);
  assert.equal(digest(reading), edition.allPrintSha256);
  assert.equal(edition.allPrintSha256, "44683447299c5d9ed544803cfcc0550368fa2671f5e2b0b11421cb2dd06a284b");
});

test("discussion evidence and all fifty phonics audits stay attached to their reviewed editions", () => {
  const discussion = books.map(book => {
    const { oral, visual } = GUIDED_READING_DISCUSSION_PROMPTS[book.id];
    return [book.id, oral.prompt, oral.listenFor, visual.page, visual.prompt, visual.lookFor];
  });
  assert.equal(digest(discussion), edition.discussionSha256);
  const phonics = books.filter(book => book.decodableScope).map(book => [book.id, digest(auditDecodableBook(book))]);
  assert.equal(phonics.length, 50);
  assert.equal(digest(phonics), edition.practiceAuditSha256);
});
