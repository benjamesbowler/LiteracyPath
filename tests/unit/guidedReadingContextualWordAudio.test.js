import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { getContextualGuidedReadingWordAudioPath, GUIDED_READING_CONTEXTUAL_WORD_AUDIO } from "../../src/data/guidedReadingContextualWordAudio.js";
import { getGuidedReadingWordProductionAudioPath } from "../../src/utils/guidedReading/readAloudPolicy.js";
import { validateContextualWordAudioEntries } from "../../tools/guidedReadingContextualWordAudioLib.mjs";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { readingSessionMediaUrls } from "../../src/data/readingSession.js";
import { collectWorldDiscoveryCohortAudio } from "../../tools/worldDiscoveryCohortReleaseLib.mjs";

const contexts = [
  { bookId: "world-discovery-c-12", pageNumber: 8, pageText: "Zoe holds the knot while Kit pulls the bow. Their parcel stays shut, with two red loops on top.", word: "bow", pronunciation: "boʊ" },
  { bookId: "world-discovery-d-14", pageNumber: 10, pageText: "Zoe waves back with both hands. Kit bows, and a giant bow carries the shadow fan almost to the floor.", word: "bow", pronunciation: "baʊ" }
].map((row, index) => ({ ...row, status: "reviewed", voiceName: "en-US-Chirp3-HD-Leda", pronunciationEncoding: "PHONETIC_ENCODING_IPA",
  audioPath: `/audio/production/en-US/isolated_word/bow-${String(index + 1).repeat(10)}.mp3`, audioSha256: String(index + 1).repeat(64), reviewNote: "Synthetic test evidence only." }));
const context = row => ({ bookId: row.bookId, page: { pageNumber: row.pageNumber, text: row.pageText } });

test("the ribbon bow and bending bow select distinct exact-context pronunciations without changing unrelated fallback", () => {
  assert.notEqual(contexts[0].audioPath, contexts[1].audioPath);
  for (const row of contexts) assert.equal(getContextualGuidedReadingWordAudioPath("Bow", context(row), contexts), row.audioPath);
  assert.equal(getContextualGuidedReadingWordAudioPath("bow", {}, contexts), undefined);
  assert.equal(getContextualGuidedReadingWordAudioPath("bow", { ...context(contexts[0]), bookId: "other-book" }, contexts), undefined);
  assert.equal(getGuidedReadingWordProductionAudioPath("bow", { bookId: "other-book", page: context(contexts[0]).page }), getGuidedReadingWordProductionAudioPath("bow"));
});

test("stale page text, unreviewed context and duplicate selectors cannot silently select the other pronunciation", () => {
  const changed = context(contexts[0]);
  changed.page.text += " Changed.";
  assert.equal(getContextualGuidedReadingWordAudioPath("bow", changed, contexts), "");
  assert.equal(getContextualGuidedReadingWordAudioPath("bow", context(contexts[0]), [{ ...contexts[0], status: "pending" }]), "");
  assert.throws(() => getContextualGuidedReadingWordAudioPath("bow", context(contexts[0]), [contexts[0], contexts[0]]), /Duplicate contextual/);
  const books = contexts.map(row => ({ id: row.bookId, pages: [{ pageNumber: row.pageNumber, text: row.pageText }] }));
  assert.deepEqual(validateContextualWordAudioEntries(books, { entries: contexts, verifyFiles: false }), []);
  assert.match(validateContextualWordAudioEntries(books, { entries: [{ ...contexts[0], pageText: "Wrong text." }], verifyFiles: false }).join("\n"), /exact source page/);
});

test("title-word evidence uses an exact title context and cannot attach to a changed title or page", () => {
  const title = { ...contexts[0], bookId: "title-context-test", pageNumber: "title", pageText: "The Bow", word: "bow" };
  const book = { id: title.bookId, title: title.pageText, pages: [{ pageNumber: 1, text: "A bow is here." }] };
  assert.deepEqual(validateContextualWordAudioEntries([book], { entries: [title], verifyFiles: false }), []);
  assert.equal(getContextualGuidedReadingWordAudioPath("bow", context(title), [title]), title.audioPath);
  assert.equal(getContextualGuidedReadingWordAudioPath("bow", { bookId: book.id, page: book.pages[0] }, [title]), undefined);
  assert.match(validateContextualWordAudioEntries([{ ...book, title: "A Different Bow" }], { entries: [title], verifyFiles: false }).join("\n"), /exact source page/);
});

test("current context clips bind real source pages and bytes and share resolution with preload and release inventory", () => {
  const cohorts = ["11-20", "21-30"].flatMap(cohort => [..."abcde"].flatMap(level => JSON.parse(fs.readFileSync(new URL(`../../src/content/world-discovery/cohorts/${cohort}/level-${level}.json`, import.meta.url)))));
  const otherIds = new Set(GUIDED_READING_CONTEXTUAL_WORD_AUDIO.map(row => row.bookId)
    .filter(id => !id.startsWith("world-discovery-")));
  const books = [...cohorts, ...getRuntimeGuidedReadingBooks().filter(book => otherIds.has(book.id))];
  assert.deepEqual(validateContextualWordAudioEntries(books), []);
  // World Discovery has a separate release inventory that also requires a title recording.
  const inventory = collectWorldDiscoveryCohortAudio(cohorts);
  for (const row of GUIDED_READING_CONTEXTUAL_WORD_AUDIO) {
    const book = books.find(book => book.id === row.bookId);
    const page = row.pageNumber === "title" ? { pageNumber: "title", text: book.title } : book.pages.find(page => page.pageNumber === row.pageNumber);
    assert.equal(getGuidedReadingWordProductionAudioPath(row.word, { bookId: book.id, page }), row.audioPath);
    if (row.bookId.startsWith("world-discovery-")) {
      assert.equal(inventory.get(row.audioPath)?.audioSha256, row.audioSha256);
    }
    if (row.pageNumber !== "title") assert.ok(readingSessionMediaUrls({ ...book, pages: [{ ...page, words: [{ text: row.word }] }] }, [page.pageNumber]).includes(row.audioPath));
  }
  const bow = GUIDED_READING_CONTEXTUAL_WORD_AUDIO.filter(row => row.word === "bow" && row.bookId.startsWith("world-discovery-"));
  assert.deepEqual(bow, [], "repaired ribbon/body-bow pages no longer consume either contextual selector");
  const remainingBowUses = cohorts.flatMap(book => [...book.pages, { text: book.title, pageNumber: "title" }]
    .filter(page => (page.text.toLowerCase().match(/[a-z0-9]+(?:['’][a-z0-9]+)*(?:-[a-z0-9]+(?:['’][a-z0-9]+)*)*/g) || []).includes("bow"))
    .map(page => `${book.id}:${page.pageNumber}`));
  assert.deepEqual(remainingBowUses, [], "an actual bow use would still need its exact pronunciation review");
});

test("word help matches the current performer and the revised dinosaur stories", () => {
  const books = getRuntimeGuidedReadingBooks();
  const stage = "/audio/production/en-US/isolated_word/bow-bend-29621b450a.mp3";
  const ribbon = getGuidedReadingWordProductionAudioPath("bow");
  assert.ok(ribbon && ribbon !== stage);
  const bookId = "ja-b-07";
  const page = books.find(book => book.id === bookId).pages.find(item => item.pageNumber === 12);
  assert.match(page.text, /James and Anna bow together/);
  assert.equal(getGuidedReadingWordProductionAudioPath("bow!", { bookId, page }), stage);
  const shadow = books.find(book => book.id === "dino-pals-29-cheekys-shadow-show");
  const last = shadow.pages.find(item => item.pageNumber === 8);
  assert.match(last.text, /shadow bows!/);
  assert.ok(getGuidedReadingWordProductionAudioPath("bows", { bookId: shadow.id, page: last }));
  const games = books.find(book => book.id === "dino-pals-17-the-sunny-hollow-games");
  for (const number of [9, 10, 11, 12]) {
    const prize = games.pages.find(item => item.pageNumber === number);
    assert.match(prize.text, /\bribbon\b/i);
    assert.equal(getGuidedReadingWordProductionAudioPath("ribbon", { bookId: games.id, page: prize }), getGuidedReadingWordProductionAudioPath("ribbon"));
  }
  assert.equal(GUIDED_READING_CONTEXTUAL_WORD_AUDIO.some(row => row.word === "bow"
    && [games.id, shadow.id].includes(row.bookId)), false);
});
