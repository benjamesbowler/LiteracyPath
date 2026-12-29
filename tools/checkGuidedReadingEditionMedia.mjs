// Offline cross-platform regression. These ordered fingerprints come from the
// signed reading edition, independent of this site's generated catalogues.
// Run from a checkout with media using node tools/checkGuidedReadingEditionMedia.mjs.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { getRuntimeGuidedReadingBooks } from "../src/utils/guidedReading/runtimeBooks.js";
import { normalizeReadableBook } from "../src/utils/guidedReading/normalizeReadableBook.js";
import { discoveryTitle } from "../src/utils/guidedReading/discoveryTitle.js";
import { bookCoverSources } from "../src/policy/childLibraryPolicy.js";
import { bookCoverDeliverySources } from "../src/utils/guidedReading/coverRenditions.js";
import { withRepairedGuidedReadingImageVersion } from "../src/utils/guidedReading/mediaVersion.js";
import { getGuidedReadingPageAudioPath, getGuidedReadingWordProductionAudioPath } from "../src/utils/guidedReading/readAloudPolicy.js";
import { GUIDED_READING_COVER_RENDITIONS } from "../src/data/generated/guidedReadingCoverRenditions.generated.js";
import { GUIDED_READING_SENTENCE_TIMINGS } from "../src/data/guidedReadingSentenceTimings.js";
import { STUDENT_BOOK_TITLE_AUDIO } from "../src/data/generated/studentBookTitleAudio.generated.js";
import { normalizeLedaAudioText } from "../src/data/normalizeLedaAudioText.js";
import edition from "../tests/fixtures/reading-edition-2026-12-29.json" with { type: "json" };

const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== "--dist")) {
  throw new Error("Usage: node tools/checkGuidedReadingEditionMedia.mjs [--dist build-output-directory]");
}
const root = args.length
  ? pathToFileURL(path.resolve(args[1]) + path.sep)
  : new URL("../public/", import.meta.url);
const hashes = new Map();
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
function mediaHash(url) {
  assert.ok(url?.startsWith("/"), "No local recording or artwork for " + url);
  const file = new URL(url.slice(1).split(/[?#]/)[0], root);
  assert.ok(file.href.startsWith(root.href));
  if (!hashes.has(file.href)) hashes.set(file.href, sha(fs.readFileSync(file)));
  return hashes.get(file.href);
}

const results = { covers: [], pages: [], recordings: [], pageTaps: [], revisedTitles: [] };
const revised = new Set(edition.revisedTitleAudioIds);
const books = [...getRuntimeGuidedReadingBooks()].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
for (const book of books) {
  const { id, title } = book;
  const [jacket, ...pages] = normalizeReadableBook(book).pages;
  assert.equal(discoveryTitle(book), title, id);
  assert.equal(pages.length, book.pages.length, id);
  const source = bookCoverSources(book)[0];
  const card = mediaHash(bookCoverDeliverySources([source])[0]);
  assert.equal(card, GUIDED_READING_COVER_RENDITIONS[source].deliverySha256, id);
  // The new series ship a full-size cover. Earlier titles ship their shelf rendition.
  const fullCover = /^(story|look)-/.test(id);
  results.covers.push([id, fullCover ? mediaHash(withRepairedGuidedReadingImageVersion(source)) : card]);
  const titleAudio = mediaHash(STUDENT_BOOK_TITLE_AUDIO[normalizeLedaAudioText(title)]);
  if (revised.has(id)) {
    assert.equal(mediaHash(getGuidedReadingPageAudioPath(jacket)), titleAudio, id);
    results.revisedTitles.push([id, titleAudio]);
  }
  for (const [n, page] of pages.entries()) {
    const key = [id, n + 1];
    const raw = book.pages[n];
    assert.equal(page.text, raw.text, key.join("/"));
    results.pages.push([...key, mediaHash(withRepairedGuidedReadingImageVersion(page.image))]);
    const narration = getGuidedReadingPageAudioPath(page);
    const timing = GUIDED_READING_SENTENCE_TIMINGS[id]?.[raw.pageNumber];
    assert.equal(timing?.text, page.text, key.join("/"));
    assert.equal(timing.audioPath, narration, key.join("/"));
    assert.equal(timing.audioSha256, mediaHash(narration), key.join("/"));
    results.recordings.push([...key, mediaHash(narration)]);
    const words = page.text.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g) || [];
    for (const [i, word] of words.entries()) {
      const tap = getGuidedReadingWordProductionAudioPath(word, { bookId: id, page });
      results.pageTaps.push([...key, i, word, mediaHash(tap)]);
    }
  }
}

function check(group, total, expected) {
  const rows = results[group];
  assert.equal(rows.length, total, group);
  assert.equal(sha(JSON.stringify(rows)), expected, group + " differs from the reviewed edition");
  console.log(group, total, "matched");
}
check("covers", 1000, "46fd9c4b32a2b07ea0d742126f518ad48eb1f8ff6260180bb9f9030a391ebacf");
check("pages", 8365, "f67440439a8d747329b3e27790251dd701df1f8e80d86321b6f4777e3be601fc");
check("recordings", 8365, "71736e642467f24872a75354b7a79b1824dd64de0a31debae85ba52fba4dee38");
check("pageTaps", 140148, "63b08fbd0d64fcf0e6eb11ec9c2f093b6e6e6b6ad9780933431e8d795012de79");
check("revisedTitles", 314, "8c267ea206346be90b839956c936cc0b0227b1ad1d9ad4deb28119737d50d715");
