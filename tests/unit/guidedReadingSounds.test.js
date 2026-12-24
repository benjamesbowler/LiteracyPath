import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";
import { gzipSync } from "node:zlib";
import { AUDIO_FILE_PATHS } from "../../src/data/generated/audioFilePaths.generated.js";
import { AUDIO_QUEST_PATHS } from "../../src/data/generated/audioQuestPaths.generated.js";
import { getReadingSound, readingSoundPages } from "../../src/utils/guidedReading/readingSounds.js";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";

const root = join(import.meta.dirname, "../../public/audio/reading-effects");
const pilot = new Set(["open-drum", "damped-drum", "doorbell"]);
const books = new Map(getRuntimeGuidedReadingBooks().map(book => [book.id, book]));

test("each sound belongs to a visible source page and resolves to a labelled clip", () => {
  for (const [id, pages] of Object.entries(readingSoundPages)) {
    const book = books.get(id);
    assert.ok(book, `Unknown or retired book: ${id}`);
    assert.ok(Object.keys(pages).length, `Empty sound selection: ${id}`);
    for (const [key, slug] of Object.entries(pages)) {
      const context = `${id} page ${key}`;
      const page = book.pages.find(item => String(item.pageNumber) === key);
      assert.ok(page?.image && page.text, `Missing illustrated page: ${context}`);
      assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, context);
      const sound = getReadingSound(id, page.pageNumber);
      assert.match(sound?.label, /\S/, context);
      assert.equal(sound.file, pilot.has(slug) ? `${slug}.mp3` : `guided-reading/${slug}.mp3`, context);
    }
  }
});

test("unknown books, missing pages and all unselected pages stay quiet", () => {
  assert.equal(getReadingSound("unknown-book", 1), null);
  for (const { id, pages } of books.values()) {
    assert.equal(getReadingSound(id, -1), null, id);
    for (const { pageNumber } of pages) {
      if (!Object.hasOwn(readingSoundPages[id] ?? {}, pageNumber)) {
        assert.equal(getReadingSound(id, pageNumber), null, `${id} page ${pageNumber}`);
      }
    }
  }
});

test("counted examples match the text and a mystery button never names its answer", () => {
  const pot = books.get("look-017");
  for (const [number, count, name] of [[3, 2, "drip-two"], [7, 3, "drip-three"]]) {
    const { text } = pot.pages.find(page => page.pageNumber === number);
    assert.equal(text.match(/\bdrip\b/gi)?.length, count);
    assert.equal(readingSoundPages[pot.id][number], name);
  }
  assert.deepEqual(getReadingSound("story-128", 1), { file: "guided-reading/squeak.mp3", label: "Hear the sound" });
  assert.equal(readingSoundPages["world-discovery-b-02"][6], readingSoundPages["world-discovery-b-02"][7]);
});

test("only used clips ship, with new effects kept small and out of the Quest inventory", () => {
  assert.ok(gzipSync(JSON.stringify(readingSoundPages)).length < 8 * 1024, "Keep the page map under 8 KiB compressed");
  const used = new Set();
  for (const [id, pages] of Object.entries(readingSoundPages)) {
    for (const key of Object.keys(pages)) used.add(getReadingSound(id, Number(key)).file);
  }
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => relative(root, join(entry.parentPath, entry.name)).split(sep).join("/"));
  assert.deepEqual(new Set(files), used, "Installed effects must match the selected clips");

  let newBytes = 0;
  for (const file of files) {
    const url = `/audio/reading-effects/${file}`;
    assert.ok(AUDIO_FILE_PATHS.has(url), `Missing from audio inventory: ${url}`);
    const { size } = statSync(join(root, file));
    assert.ok(size > 0, `Empty clip: ${url}`);
    if (!file.startsWith("guided-reading/")) continue;
    assert.equal(AUDIO_QUEST_PATHS.has(url), false, `Unexpected Quest clip: ${url}`);
    assert.ok(size <= 26 * 1024, `${url} exceeds 26 KiB (${size} bytes)`);
    newBytes += size;
  }
  assert.ok(newBytes > 0, "No new reading effects installed");
  assert.ok(newBytes < 1024 * 1024, `New reading effects must stay below 1 MiB (${newBytes} bytes)`);
});
