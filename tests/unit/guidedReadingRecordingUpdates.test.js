import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import updates from "../../src/content/guidedReadingRecordingUpdates.json" with { type: "json" };
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { normalizeReadableBook } from "../../src/utils/guidedReading/normalizeReadableBook.js";
import { getGuidedReadingPageAudioPath, getGuidedReadingWordProductionAudioPath } from "../../src/utils/guidedReading/readAloudPolicy.js";
import { STUDENT_BOOK_TITLE_AUDIO } from "../../src/data/generated/studentBookTitleAudio.generated.js";
import { AUDIO_GUIDED_READING_PATHS } from "../../src/data/generated/audioGuidedReadingPaths.generated.js";
import { LEDA_PRODUCTION_VOICE } from "../../src/data/ledaProductionVoice.js";
import { normalizeLedaAudioText } from "../../src/data/normalizeLedaAudioText.js";

const books = new Map(getRuntimeGuidedReadingBooks().map(book => [book.id, book]));
const digest = path => createHash("sha256").update(readFileSync(new URL("../../public" + path, import.meta.url))).digest("hex");

test("the reviewed page, title and word recordings retain their exact source text and bytes", () => {
  assert.equal(updates.voice, LEDA_PRODUCTION_VOICE);
  assert.equal(updates.librarySha256, "6d1499029617d75c8aa8daa440d9559038cb1ecbacef845bb17196e48cad1d24");
  let pages = 0, titles = 0;
  const taps = new Set();
  for (const [bookId, rows] of Object.entries(updates.books)) {
    const book = books.get(bookId);
    assert.ok(book, bookId);
    const readable = normalizeReadableBook(book);
    for (const [key, row] of Object.entries(rows)) {
      const number = Number(key);
      const page = !number ? { bookId, text: book.title, pageNumber: "title" }
        : book.pages.find(p => p.pageNumber === number);
      const view = readable.pages.find(p => p.storyPageNumber === number);
      assert.equal(page.text, row.text, bookId + " page " + number);
      if (row.audio) {
        if (number) pages++;
        else {
          titles++;
          assert.equal(STUDENT_BOOK_TITLE_AUDIO[normalizeLedaAudioText(book.title)], row.audio);
        }
        assert.equal(getGuidedReadingPageAudioPath(page), row.audio);
        assert.equal(getGuidedReadingPageAudioPath(view), row.audio);
        assert.ok(AUDIO_GUIDED_READING_PATHS.has(row.audio));
        assert.equal(digest(row.audio), row.sha256);
        assert.equal(getGuidedReadingPageAudioPath({ ...page, text: page.text + " extra" }), "");
        assert.equal(getGuidedReadingPageAudioPath({ ...page, pageAudioText: "previous edition" }), "");
      }
      for (const [word, url] of Object.entries(row.words || {})) {
        taps.add(url);
        const tap = target => getGuidedReadingWordProductionAudioPath(word, { bookId, page: target });
        assert.equal(tap(page), url);
        assert.equal(tap(view), url);
        assert.equal(tap({ ...page, text: page.text + " extra" }), "");
      }
    }
  }
  assert.deepEqual({ pages, titles }, { pages: 791, titles: 56 });
  assert.deepEqual([...taps].sort(), Object.keys(updates.wordHashes).sort());
  for (const url of taps) {
    assert.ok(AUDIO_GUIDED_READING_PATHS.has(url));
    assert.equal(digest(url), updates.wordHashes[url]);
  }
});

test("special word recordings remain distinct from the shared dictionary", () => {
  const word = (id, number, text) => {
    const page = books.get(id).pages.find(p => p.pageNumber === number);
    assert.ok(page.text.toLowerCase().includes(text.toLowerCase()));
    return getGuidedReadingWordProductionAudioPath(text, { bookId: id, page });
  };
  assert.match(word("meadow-pals-science-01-missing-sandwich", 10, "Pffft"), /missing-sandwich\/words\/pffft\.mp3$/);
  assert.match(word("story-213", 1, "pan"), /pan-dd5ef1e8e3\.mp3$/);
  assert.notEqual(word("story-111", 4, "bows"), word("story-033", 7, "bows"));
});
