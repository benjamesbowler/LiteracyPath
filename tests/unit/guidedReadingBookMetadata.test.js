import assert from "node:assert/strict";
import test from "node:test";

import { readingRoomPageRule } from "../../tools/readingRoomManuscript.mjs";
import { GUIDED_READING_LEVEL_REVIEWS } from "../../src/data/guidedReadingLevelReviews.js";
import { guidedReadingBooks } from "../../src/data/guidedReadingBooks.js";
import { GUIDED_READING_BRIDGE_BOOKS } from "../../src/data/guidedReadingBridgeBooks.js";
import { GUIDED_READING_BRIGHT_IDEAS_BOOKS } from "../../src/data/guidedReadingBrightIdeasBooks.js";
import { GUIDED_READING_WORLD_DISCOVERY_BOOKS } from "../../src/data/guidedReadingWorldDiscoveryBooks.js";
import readingRoom from "../../src/content/reading-room/books.json" with { type: "json" };
import worldDiscoveryCohortManifest from "../../src/content/world-discovery/cohorts.json" with { type: "json" };
import {
  GUIDED_READING_BAND_PROFILES,
  GUIDED_READING_BOOK_METADATA,
  GUIDED_READING_READING_MODES,
  getGuidedReadingBookMetadata
} from "../../src/data/guidedReadingBookMetadata.js";
import {
  childGuidedReadingModeLabel,
  guidedReadingBandLabel,
  guidedReadingModeLabel
} from "../../src/policy/guidedReadingCatalogPolicy.js";
import { normalizeReadableBook } from "../../src/utils/guidedReading/normalizeReadableBook.js";
import { applyGuidedReadingLevelOverride } from "../../src/utils/guidedReading/bookLevelOverrides.js";

test("every runtime book has one valid editorial classification", () => {
  assert.deepEqual(
    new Set(Object.keys(GUIDED_READING_BOOK_METADATA)),
    new Set(guidedReadingBooks.map(book => book.id))
  );
  for (const book of guidedReadingBooks) {
    const metadata = getGuidedReadingBookMetadata(book.id);
    assert.ok(GUIDED_READING_BAND_PROFILES.includes(metadata.readingBandProfile));
    assert.ok(GUIDED_READING_READING_MODES.includes(metadata.readingMode));
  }
});

test("Moonwood is extended read-together and predictable C books are standard", () => {
  for (const book of guidedReadingBooks.filter(book => book.id.startsWith("moonwood-tales-"))) {
    assert.deepEqual(getGuidedReadingBookMetadata(book.id), {
      readingBandProfile: "extended",
      readingMode: "supported-read-together"
    });
  }

  for (const book of guidedReadingBooks.filter(book => book.level === "C" && getGuidedReadingBookMetadata(book)?.readingMode === "predictable-levelled")) {
    assert.deepEqual(getGuidedReadingBookMetadata(book.id), {
      readingBandProfile: "standard",
      readingMode: "predictable-levelled"
    });
  }
});

test("the reviewed current catalogue has the exact honest mode split", () => {
  const cohort = worldDiscoveryCohortManifest.cohorts.find(row => row.id === "21-30");
  assert.equal(cohort.expectedBooks, 50);
  const additionIds = new Set("abcde".split("").flatMap(level => (
    Array.from({ length: 10 }, (_, index) => `world-discovery-${level}-${21 + index}`)
  )));
  const additions = guidedReadingBooks.filter(book => additionIds.has(book.id));
  const roomIds = new Set(readingRoom.map(book => book.id));
  assert.equal(roomIds.size, 553);
  assert.equal(guidedReadingBooks.filter(book => roomIds.has(book.id)).length, 553);
  const baseline = guidedReadingBooks.filter(book => !additionIds.has(book.id) && !roomIds.has(book.id));
  assert.equal(baseline.length, 397);
  assert.deepEqual(new Set(additions.map(book => book.id)), cohort.active ? additionIds : new Set());
  assert.equal(additions.length, cohort.active ? 50 : 0);

  const baselineRows = baseline.map(book => getGuidedReadingBookMetadata(book.id));
  assert.equal(baselineRows.filter(row => row.readingBandProfile === "standard").length, 358);
  assert.equal(baselineRows.filter(row => row.readingBandProfile === "extended").length, 37);
  assert.equal(baselineRows.filter(row => row.readingBandProfile === "read-aloud").length, 2);
  assert.equal(baselineRows.filter(row => row.readingMode === "predictable-levelled").length, 308);
  assert.equal(baselineRows.filter(row => row.readingMode === "supported-read-together").length, 39);
  assert.equal(baselineRows.filter(row => row.readingMode === "decodable").length, 50);
  for (const book of additions) {
    assert.deepEqual(getGuidedReadingBookMetadata(book.id), {
      readingBandProfile: "standard",
      readingMode: "predictable-levelled"
    }, book.id);
  }
  for (const book of readingRoom) {
    const supported = ["E", "F", "G", "H"].includes(book.level);
    assert.deepEqual(getGuidedReadingBookMetadata(book.id), {
      readingBandProfile: supported ? "extended" : "standard",
      readingMode: supported ? "supported-read-together" : "predictable-levelled"
    }, book.id);
  }
  const currentRows = guidedReadingBooks.map(book => getGuidedReadingBookMetadata(book.id));
  assert.equal(currentRows.length, 397 + 553 + additions.length);
  assert.equal(currentRows.filter(row => row.readingBandProfile === "standard").length, 358 + 151 + additions.length);
  assert.equal(currentRows.filter(row => row.readingMode === "predictable-levelled").length, 308 + 151 + additions.length);
});

test("each eight-page manuscript keeps its explicit public level and story evidence", () => {
  const runtime = new Map(guidedReadingBooks.map(book => [book.id, book]));
  for (const source of readingRoom) {
    const book = runtime.get(source.id);
    const review = GUIDED_READING_LEVEL_REVIEWS[source.id];
    assert.equal(review.appReadingLevel, source.level, source.id);
    assert.equal(book.storyBibleReview.kind, source.type, source.id);
    assert.equal(book.storyBibleReview.evidence, source.review, source.id);
    assert.deepEqual(book.storyBibleReview.sources, source.sources, source.id);
    if (source.type === "fiction") {
      assert.ok(source.cast.length > 0);
      assert.equal(book.storyBibleReview.canonIds.length, source.cast.length, source.id);
    }
    assert.equal(book.pages.length, 8, source.id);
    assert.equal(Boolean(readingRoomPageRule(book, assert.fail)), "EFGH".includes(source.level), source.id);
  }
});

test("supported page rules cannot transfer to a different book, manuscript or reading mode", () => {
  const original = guidedReadingBooks.find(book => book.readingPageProfile === "reading-room-supported");
  const unregistered = guidedReadingBooks.find(book => book.id === "moonwood-tales-c-01");
  assert.equal(readingRoomPageRule(unregistered, assert.fail), null);
  for (const changed of [
    { ...unregistered, readingPageProfile: original.readingPageProfile },
    { ...original, readingPageProfile: undefined },
    { ...original, readingMode: "decodable" },
    { ...original, pages: original.pages.slice(1) },
    { ...original, pages: [...original.pages].reverse() },
    { ...original, title: original.title + " revised" }
  ]) {
    const errors = [];
    readingRoomPageRule(changed, error => errors.push(error));
    assert.ok(errors.length, changed.id);
  }
});

test("the current C Standard authority includes the reviewed collections and World Discovery", () => {
  const expectedIds = [
    ...Array.from({ length: 10 }, (unused, index) => `ab-c-${String(index + 1).padStart(2, "0")}`),
    ...Array.from({ length: 10 }, (unused, index) => (
      `level-c-nonfiction-${String(index + 1).padStart(2, "0")}-${[
        "bees", "volcanoes", "penguins", "the-moon", "how-seeds-grow",
        "spiders", "under-the-ocean", "butterflies", "caves", "frogs"
      ][index]}`
    )),
    ...readingRoom.filter(book => ["C", "D"].includes(book.level)).map(book => book.id),
    ...GUIDED_READING_BRIDGE_BOOKS.map(book => book.id),
    ...GUIDED_READING_BRIGHT_IDEAS_BOOKS.filter(book => book.number >= 8 && book.number <= 17).map(book => book.id),
    ...GUIDED_READING_WORLD_DISCOVERY_BOOKS.filter(book => book.level === "C").map(book => book.id)
  ];
  const actualIds = guidedReadingBooks
    .filter(book => book.level === "C" && getGuidedReadingBookMetadata(book)?.readingMode === "predictable-levelled")
    .map(book => book.id)
    .sort();
  assert.deepEqual(actualIds, expectedIds.sort());
  assert.equal(Object.keys(GUIDED_READING_BOOK_METADATA).filter(id => id.startsWith("willow-street-")).length, 20);
});

test("a decodable editorial label requires explicit full-text decoding evidence", () => {
  for (const book of guidedReadingBooks) {
    const metadata = getGuidedReadingBookMetadata(book.id);
    if (metadata.readingMode === "decodable") {
      assert.ok(book.fullTextDecodingEvidence, `${book.id} needs full-text decoding evidence`);
    } else {
      assert.ok(
        ["predictable-levelled", "supported-read-together"].includes(metadata.readingMode),
        `${book.id} must not claim decodability without evidence`
      );
    }
  }
});

test("normalization preserves immutable editorial metadata when a runtime level changes", () => {
  const moonwood = guidedReadingBooks.find(book => book.id === "moonwood-tales-c-01");
  const overridden = applyGuidedReadingLevelOverride({
    ...moonwood,
    ...getGuidedReadingBookMetadata(moonwood)
  }, { [moonwood.id]: "B" });
  const normalized = normalizeReadableBook(overridden);
  assert.equal(normalized.level, "B");
  assert.equal(normalized.readingBandProfile, "extended");
  assert.equal(normalized.readingMode, "supported-read-together");
});

test("shared teacher labels preserve the current level and name both C bands", () => {
  assert.equal(guidedReadingBandLabel("standard", "A"), "Level A");
  assert.equal(guidedReadingBandLabel("standard", "C"), "C Standard");
  assert.equal(guidedReadingBandLabel("extended", "C"), "C Extended / Read Together");
  assert.equal(guidedReadingBandLabel("extended", "B"), "Level B · Extended / Read Together");
  assert.equal(guidedReadingModeLabel("predictable-levelled"), "Predictable / Levelled");
  assert.equal(guidedReadingModeLabel("supported-read-together"), "Supported Read-Together");
});

test("child editorial labels stay brief enough to sit beside learner-specific support copy", () => {
  assert.equal(childGuidedReadingModeLabel({ readingMode: "decodable" }), "Sound out");
  assert.equal(childGuidedReadingModeLabel({ readingMode: "predictable-levelled" }), "Pattern");
  assert.equal(childGuidedReadingModeLabel({ readingMode: "supported-read-together" }), "Together");
});
