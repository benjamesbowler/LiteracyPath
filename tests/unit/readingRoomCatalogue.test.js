import assert from "node:assert/strict";
import test from "node:test";
import manuscripts from "../../src/content/reading-room/books.json" with { type: "json" };
import { bookCollectionId, bookCollectionsForLevel } from "../../src/policy/childLibraryPolicy.js";
import { filterPublishedGuidedReadingBooks } from "../../src/policy/guidedReadingApprovalPolicy.js";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { discoveryTitle } from "../../src/utils/guidedReading/discoveryTitle.js";

const books = getRuntimeGuidedReadingBooks();
const current = new Map(books.map(book => [book.id, book]));
const key = title => title.toLowerCase().replace(/[^a-z0-9]/g, "");

test("the complete catalogue retains the earlier editions beside the balanced A–H expansion", () => {
  assert.equal(books.length, 1000);
  assert.equal(current.size, books.length);
  assert.equal(books.reduce((count, book) => count + book.pages.length, 0), 8365);
  assert.equal(books.filter(book => book.type?.toLowerCase().replace(/[- ]/g, "") === "nonfiction").length, 500);
  for (const level of "ABCDEFGH") {
    assert.equal(books.filter(book => book.appReadingLevel === level).length, 125, level);
  }
  const titles = new Set(books.filter(book => book.narrationProfile !== "reading-room").map(book => key(discoveryTitle(book))));
  for (const { id, title, level, series, pages, type } of manuscripts) {
    const book = current.get(id);
    assert.equal(book.title, title);
    assert(!titles.has(key(title)), title);
    titles.add(key(title));
    assert.equal(book.appReadingLevel, level, title);
    assert.equal(book.type, type);
    assert.equal(book.readingMode, "ABCD".includes(level) ? "predictable-levelled" : "supported-read-together");
    assert.equal(book.collection, series);
    assert.equal(bookCollectionId(book), series.toLowerCase().replaceAll(" ", "-"));
    assert.deepEqual(book.pages.map(page => page.text), pages.map(page => page.text));
    assert.deepEqual(book.pages.map(page => page.image), pages.map(page =>
      "/guided-reading/reading-room/" + id + "/page-" + page.pageNumber + ".webp"));
  }
});

test("quarantined books disappear from discovery before collection filters are offered", () => {
  const held = manuscripts.filter(book => book.series === "Bell Quay").map(book => book.id);
  assert.equal(held.length, 157);
  const visible = filterPublishedGuidedReadingBooks(books, held);
  assert.equal(visible.length, books.length - held.length);
  assert(!bookCollectionsForLevel(visible).some(collection => collection.id === "bell-quay"));
  assert(bookCollectionsForLevel(books).some(collection => collection.id === "bell-quay"));
});
