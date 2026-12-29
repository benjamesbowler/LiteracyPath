import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

import { REPAIRED_IMAGE_REVISIONS } from "../src/data/generated/repairedImageRevisions.generated.js";
import { GUIDED_READING_IMAGE_REVISIONS } from "../src/data/generated/guidedReadingImageRevisions.generated.js";
import { guidedReadingReplacementImagePath } from "../src/utils/guidedReading/mediaVersion.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const scopeModule = path.join(root, "src/data/generated/guidedReadingImmutableDeliveryPaths.generated.js");

// Scope follows the existing accepted review receipts; this is not a new image
// approval registry. The immutable paths still use the shared reviewed hashes.
export async function reviewedSiblingImageDeliveries() {
  const read = async relative => JSON.parse(await fs.readFile(path.join(root, relative), "utf8"));
  const [earlierRepairs, nonfiction, canalLock, wardrobe, equalPieces] = await Promise.all([
    read("source-art/guided-reading-remediation/2026-11-11/image-repairs.json"),
    read("source-art/guided-reading-remediation/2026-11-22/legacy-nonfiction-image-repairs.json"),
    read("source-art/guided-reading-remediation/2026-11-22/canal-lock-diagram-repairs.json"),
    read("source-art/world-discovery/remediation/2026-11-22/d04-complete-book-review.json"),
    read("source-art/world-discovery/remediation/2026-11-22/a29-complete-book-review.json")
  ]);
  const images = [...earlierRepairs.entries, ...nonfiction.entries].map(entry => {
    if (entry.finalReview?.status !== "accepted") throw Error("Sibling delivery has no accepted image review");
    return { path: entry.output.publicPath, sha256: entry.output.sha256 };
  });
  for (const asset of canalLock.assets) {
    if (!canalLock.review?.trim() || !asset.observation?.trim()) throw Error("Canal lock diagram has no direct review evidence");
    images.push({ path: asset.path, sha256: asset.sha256 });
  }
  for (const book of [...wardrobe.books, ...equalPieces.books]) {
    if (!book.allReferencesCoversAndPagesReviewed || book.openFindings?.length !== 0) {
      throw Error("World Discovery repair requires a completed book review");
    }
    for (const asset of book.assets) {
      if (asset.replaced && asset.path.startsWith("public/guided-reading/")) images.push({ path: asset.path.slice("public".length), sha256: asset.sha256 });
    }
  }
  const meadow = await read("source-art/guided-reading-remediation/2026-12-13/meadow-bouncy.json");
  if(meadow.character!=="MEADOW-BOUNCY" || !meadow.review?.trim()) throw Error("Missing Meadow Bouncy cover review");
  for(const {source,outputSha256} of meadow.sources) {
    images.push({path:source,sha256:outputSha256});
  }
  const sequence = await read("source-art/guided-reading-remediation/2026-12-12/sequence-repairs.json");
  const closeReading = await read("source-art/guided-reading-remediation/2026-12-12/close-reading-repairs.json");
  const continuity = await read("source-art/guided-reading-remediation/2026-12-13/continuity.json");
  for (const {path, sha256, observation} of [...sequence, ...closeReading, ...continuity]) {
    if (!observation?.trim()) throw Error("Missing sequence review for " + path);
    if (path.startsWith("/guided-reading/")) images.push({path, sha256});
  }
  // Derive versioned delivery paths from the registered edition. The earlier
  // school art has different pixels even where the canonical URL stayed fixed.
  const record = await fs.readFile(path.join(root, "source-art/guided-reading-remediation/2026-12-29/book-art.json"));
  if (hash(record) !== "8e2b5964bc6943bd03d85dd06e2e2d4e5641d7e9d4b8a340220fbc2954315333") {
    throw Error("The approved 29 December picture inventory changed");
  }
  const { assets } = JSON.parse(record);
  const expanded = new Map();
  for (const row of assets) {
    if (!/^[a-f0-9]{64}$/.test(row.sha256) || !/^[a-f0-9]{64}$/.test(row.reviewSha256) || row.bytes <= 0) {
      throw Error("Incomplete reading art record for " + row.path);
    }
    if (row.pixel) {
      const expected = "/guided-reading/reading-room/" + row.book + "/" + (row.ordinal ? "page-" + row.ordinal : "cover") + ".webp";
      if (row.path !== expected || !row.inspected || !/^(look|story)-[0-9]{3}$/.test(row.book)) throw Error("Incorrect picture binding " + row.path);
      const ordinals = expanded.get(row.book) || [];
      ordinals.push(row.ordinal);
      expanded.set(row.book, ordinals);
    } else if (!/^[a-f0-9]{64}$/.test(row.previous) || row.previous === row.sha256) {
      throw Error("Missing prior picture identity for " + row.path);
    }
    images.push({path: row.path, sha256: row.sha256});
  }
  if (assets.length !== 4981 || expanded.size !== 553 ||
    [...expanded.values()].some(pages => pages.join(",") !== "0,1,2,3,4,5,6,7,8")) {
    throw Error("Incomplete 29 December reading art");
  }
  if (new Set(images.map(image => image.path)).size !== images.length) throw Error("Duplicate sibling image review path");
  return images.sort((left, right) => left.path.localeCompare(right.path));
}

const scopeSource = images => "// Generated by node tools/buildGuidedReadingReplacementImages.mjs.\n"
  + "// Delivery scope from the accepted Guided Reading image repair and sequence reviews;\n"
  + "// image-byte authority remains GUIDED_READING_IMAGE_REVISIONS and those reviews.\n"
  + "export const GUIDED_READING_IMMUTABLE_DELIVERY_PATHS = Object.freeze(" + JSON.stringify(images.map(image => image.path), null, 2) + ");\n";

// No artwork is generated or re-encoded here. Existing review revisions own
// source identity; this is a delivery copy for already-installed old workers.
export async function buildGuidedReadingReplacementImages({ publicRoot = path.join(root, "public"), revisions = GUIDED_READING_IMAGE_REVISIONS, additionalImages, check = false } = {}) {
  const reviewedSiblings = additionalImages ?? await reviewedSiblingImageDeliveries();
  const additionalPaths = new Set(reviewedSiblings.map(image => image.path));
  for (const image of reviewedSiblings) {
    if (!image.path.startsWith("/guided-reading/") || revisions[image.path] !== image.sha256?.slice(0, 12)) {
      throw Error(`Sibling delivery does not match its existing reviewed revision: ${image.path}`);
    }
    if (hash(await fs.readFile(path.join(publicRoot, image.path))) !== image.sha256) throw Error(`Sibling image changed after review: ${image.path}`);
  }
  const results = [];
  for (const [canonical, revision] of Object.entries(revisions)) {
    const delivery = guidedReadingReplacementImagePath(canonical, revision, additionalPaths);
    if (delivery === canonical) continue;
    const source = await fs.readFile(path.join(publicRoot, canonical));
    const sourceSha256 = hash(source);
    if (sourceSha256.slice(0, 12) !== revision) throw Error(`Stale reviewed image revision: ${canonical}`);
    const target = path.join(publicRoot, delivery);
    const prior = await fs.readFile(target).catch(error => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (prior && !prior.equals(source)) throw Error(`Replacement delivery bytes changed: ${delivery}`);
    if (!prior) {
      if (check) throw Error(`Missing replacement image delivery: ${delivery}`);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, source, { flag: "wx" });
    }
    results.push({ canonical, delivery, sha256: sourceSha256, bytes: source.length });
  }
  if (!results.length) throw Error("No reviewed replacement image deliveries were found");
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => !["--check", "--refresh-reviewed-revisions"].includes(arg))) throw Error("Usage: buildGuidedReadingReplacementImages.mjs [--check | --refresh-reviewed-revisions]");
  const additionalImages = await reviewedSiblingImageDeliveries();
  const expectedScope = scopeSource(additionalImages);
  if (args.includes("--check")) {
    if (await fs.readFile(scopeModule, "utf8") !== expectedScope) throw Error("Sibling immutable delivery scope is stale");
  }
  // Only accepted receipts can update an image revision. Verify their complete
  // digests before writing either the revisions or the delivery manifest.
  const revisions = { ...GUIDED_READING_IMAGE_REVISIONS };
  if (args.includes("--refresh-reviewed-revisions")) {
    for (const image of additionalImages) revisions[image.path] = image.sha256.slice(0, 12);
  }
  const results = await buildGuidedReadingReplacementImages({ additionalImages, revisions, check: args.includes("--check") });
  if (args.includes("--refresh-reviewed-revisions")) {
    // Installed workers may look up the same canonical page through the
    // general image registry. Refresh only overlapping, digest-verified pages.
    const repaired = { ...REPAIRED_IMAGE_REVISIONS };
    for (const {path: canonical} of additionalImages) {
      if (Object.hasOwn(repaired, canonical)) repaired[canonical] = revisions[canonical];
    }
    if (Object.keys(repaired).some(key => repaired[key] !== REPAIRED_IMAGE_REVISIONS[key])) {
      await fs.writeFile(path.join(root, "src/data/generated/repairedImageRevisions.generated.js"),
        "// Exact reviewed replacement bytes; canonical catalogue paths are unchanged.\n" +
        "export const REPAIRED_IMAGE_REVISIONS = Object.freeze(" + JSON.stringify(repaired, null, 2) + ");\n");
    }
    const ordered = Object.fromEntries(Object.entries(revisions).sort(([a], [b]) => a.localeCompare(b)));
    await fs.writeFile(path.join(root, "src/data/generated/guidedReadingImageRevisions.generated.js"),
      "// Exact reviewed replacement bytes; canonical catalogue paths are unchanged.\n"
      + "export const GUIDED_READING_IMAGE_REVISIONS = Object.freeze(" + JSON.stringify(ordered, null, 2) + ");\n");
  }
  if (args.includes("--check")) {
    for (const {path: canonical} of additionalImages) {
      if (Object.hasOwn(REPAIRED_IMAGE_REVISIONS, canonical) && REPAIRED_IMAGE_REVISIONS[canonical] !== revisions[canonical]) {
        throw Error("Reader and offline revisions differ: " + canonical);
      }
    }
  } else await fs.writeFile(scopeModule, expectedScope);
  console.log(`${args.includes("--check") ? "Verified" : "Prepared"} ${results.length} exact full-resolution replacement image deliveries (${results.reduce((sum, row) => sum + row.bytes, 0)} bytes).`);
}
