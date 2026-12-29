import assert from "node:assert/strict";
import test from "node:test";
import audio from "../../src/content/reading-room/audio.json" with { type: "json" };
import { AUDIO_GUIDED_READING_PATHS } from "../../src/data/generated/audioGuidedReadingPaths.generated.js";
import { STUDENT_BOOK_TITLE_AUDIO } from "../../src/data/generated/studentBookTitleAudio.generated.js";
import { normalizeLedaAudioText } from "../../src/data/normalizeLedaAudioText.js";
import { readingRoomNarration } from "../../src/data/readingRoomNarration.js";
import { normalizeReadableBook } from "../../src/utils/guidedReading/normalizeReadableBook.js";
import { getGuidedReadingPageAudioPath, getGuidedReadingWordProductionAudioPath } from "../../src/utils/guidedReading/readAloudPolicy.js";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { tokenizeReadingText } from "../../src/utils/guidedReading/textMetrics.js";
import { checkReadingRoomAudio } from "../../tools/generateReadingRoomAudio.mjs";

const books = getRuntimeGuidedReadingBooks().filter(book => book.narrationProfile === "reading-room");

test("all Reading Room recording bytes, text and word order match their independent source receipts", () => {
  checkReadingRoomAudio();
});

test("shelf, story, normalized title and offset pages keep the exact edition narration and contextual taps", () => {
  assert.equal(books.length, 553);
  const variants = new Map();
  let taps = 0;
  for (const book of books) {
    const normalized = normalizeReadableBook(book);
    assert.equal(normalized.pages.length, 9, book.id);
    assert.equal(STUDENT_BOOK_TITLE_AUDIO[normalizeLedaAudioText(book.title)], audio[book.id][0].audio, book.id);
    for (const [number, page] of normalized.pages.entries()) {
      const expected = audio[book.id][number];
      const key = book.id + ":" + number;
      assert.equal(page.storyPageNumber, number, key);
      assert.equal(page.pageNumber, number + 1, key);
      assert.equal(getGuidedReadingPageAudioPath(page), expected.audio, key);
      assert.ok(AUDIO_GUIDED_READING_PATHS.has(expected.audio), key);
      if (number > 0) {
        const source = book.pages[number - 1];
        assert.equal(source.narrationNeedsRebuild, false, key);
        assert.equal(getGuidedReadingPageAudioPath(source), expected.audio, key);
      }
      const tokens = tokenizeReadingText(number ? page.text : book.title);
      assert.equal(tokens.length, expected.words.length, key);
      for (const [index, token] of tokens.entries()) {
        const path = getGuidedReadingWordProductionAudioPath({ text: token }, { bookId: book.id, page });
        assert.equal(path, expected.words[index], key + " " + token);
        assert.ok(AUDIO_GUIDED_READING_PATHS.has(path), key + " " + token);
        const word = normalizeLedaAudioText(token);
        if (!variants.has(word)) variants.set(word, new Set());
        variants.get(word).add(path);
        taps++;
      }
    }
  }
  assert.equal(taps, 93658);
  assert.equal([...variants.values()].filter(paths => paths.size > 1).length, 121);
});

test("text changes and incorrect page context cannot silently substitute the shared Leda dictionary", () => {
  const book = books.find(item => item.id === "story-010");
  const page = book.pages[3];
  assert.equal(page.text, "Splashy jumps into the water.");
  assert.ok(getGuidedReadingPageAudioPath(page));
  const stale = { ...page, text: "Splashy jumps out." };
  assert.equal(getGuidedReadingPageAudioPath(stale), "");
  assert.equal(getGuidedReadingWordProductionAudioPath("jumps", { bookId: book.id, page: stale }), "");
  assert.equal(getGuidedReadingWordProductionAudioPath("jumps", { bookId: "look-001", page }), "");
  const edited = readingRoomNarration({ ...book, pages: book.pages.map(item => item === page ? stale : item) });
  assert.ok(edited.pages[3].narrationNeedsRebuild);
  assert.equal(getGuidedReadingPageAudioPath(edited.pages[3]), "");
  const title = normalizeReadableBook(book).pages[0];
  assert.equal(getGuidedReadingPageAudioPath({ ...title, text: "Another Title" }), "");
});

test("a capital A page plays both the article and the name of the letter", () => {
  const book = books.find(row => row.id === "look-220");
  const page = normalizeReadableBook(book).pages[7];
  const words = tokenizeReadingText(page.text);
  assert.equal(words.filter(w => w === "a").length, 1);
  assert.equal(words.at(-1), "A");
  const tap = text => getGuidedReadingWordProductionAudioPath({ text }, { bookId: book.id, page });
  assert.ok(tap("A") && tap("a"));
  assert.notEqual(tap("A"), tap("a"));
  assert.equal(tap("A"), audio[book.id][7].words.at(-1));
  assert.equal(tap("a"), audio[book.id][7].words[words.indexOf("a")]);
});
