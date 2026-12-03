import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import { GUIDED_READING_SMALL_STEPS_BOOKS } from "../../src/data/guidedReadingSmallStepsBooks.js";
import { GUIDED_READING_PAGE_RENDITIONS } from "../../src/data/generated/guidedReadingPageRenditions.generated.js";
import { guidedReadingPageAvif } from "../../src/utils/guidedReading/pageRenditions.js";
import { verifiedGuidedReadingPageRenditions } from "../../tools/lib/verifiedGuidedReadingPageRenditions.mjs";

test("each Mud on a Rug AVIF matches its reviewed source and retains the full illustration dimensions", async () => {
  const book = GUIDED_READING_SMALL_STEPS_BOOKS.find(book => book.id === "small-steps-02");
  const sources = book.pages.map(page => page.image);
  assert.deepEqual(Object.keys(GUIDED_READING_PAGE_RENDITIONS), sources);
  assert.equal(guidedReadingPageAvif(book.coverImage), "");
  for (const source of sources) {
    const { src, sourceSha256, deliverySha256 } = GUIDED_READING_PAGE_RENDITIONS[source];
    assert.equal(guidedReadingPageAvif(source), src);
    assert.equal(src, "/guided-reading/page-renditions/" + deliverySha256.slice(0, 24) + ".avif");
    const [original, delivery] = await Promise.all([source, src].map(path =>
      readFile(new URL("../../public" + path, import.meta.url))));
    assert.equal(createHash("sha256").update(original).digest("hex"), sourceSha256);
    assert.equal(createHash("sha256").update(delivery).digest("hex"), deliverySha256);
    const a = await sharp(original).metadata();
    const b = await sharp(delivery).metadata();
    assert.equal(b.compression, "av1");
    assert.deepEqual([b.width, b.height], [a.width, a.height]);
    assert.ok(delivery.length < original.length, source);
  }
});

test("both format audits grant an exception only while source and delivery match their approved bytes", async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), "reader-formats-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const [source, { src }] = Object.entries(GUIDED_READING_PAGE_RENDITIONS)[0];
  const paths = [source, src].map(url => "public" + url);
  const restore = async relative => {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await copyFile(new URL("../../" + relative, import.meta.url), file);
  };
  await Promise.all(paths.map(restore));
  assert.deepEqual([...await verifiedGuidedReadingPageRenditions(root)], [paths[1]]);
  for (const relative of paths) {
    await writeFile(path.join(root, relative), "changed");
    assert.equal((await verifiedGuidedReadingPageRenditions(root)).size, 0);
    await restore(relative);
  }
});
