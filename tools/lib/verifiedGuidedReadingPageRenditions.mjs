import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { GUIDED_READING_SMALL_STEPS_BOOKS } from "../../src/data/guidedReadingSmallStepsBooks.js";
import { GUIDED_READING_PAGE_RENDITIONS } from "../../src/data/generated/guidedReadingPageRenditions.generated.js";
import { guidedReadingPageAvif } from "../../src/utils/guidedReading/pageRenditions.js";

const digest = bytes => createHash("sha256").update(bytes).digest("hex");

// The format exception belongs only to full-size, byte-bound delivery copies
// of pages in the approved pilot. An unrelated AVIF still fails both audits.
export async function verifiedGuidedReadingPageRenditions(rootDir) {
  const verified = new Set();
  const book = GUIDED_READING_SMALL_STEPS_BOOKS.find(book => book.id === "small-steps-02");
  for (const { image } of book.pages) {
    const rendition = GUIDED_READING_PAGE_RENDITIONS[image];
    const src = guidedReadingPageAvif(image);
    if (!src || src !== `/guided-reading/page-renditions/${rendition.deliverySha256.slice(0, 24)}.avif`) continue;
    try {
      const [original, bytes] = await Promise.all([image, src].map(url => readFile(path.join(rootDir, "public" + url))));
      if (digest(original) !== rendition.sourceSha256 || digest(bytes) !== rendition.deliverySha256 || bytes.length >= original.length) continue;
      const source = await sharp(original).metadata();
      const encoded = await sharp(bytes).metadata();
      if (encoded.compression !== "av1" || encoded.width !== source.width || encoded.height !== source.height) continue;
      await sharp(bytes).raw().toBuffer();
      verified.add("public" + src);
    } catch { /* Missing or unreadable files cannot receive the format exception. */ }
  }
  return verified;
}
