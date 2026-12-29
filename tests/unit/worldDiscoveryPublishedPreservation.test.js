import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import fixture from "../fixtures/world-discovery/published-first-50.json" with { type: "json" };
import repairedFixture from "../fixtures/world-discovery/published-first-50-remediation-2026-11-09.json" with { type: "json" };
import groundingFixture from "../fixtures/world-discovery/published-first-50-grounding-2026-11-11.json" with { type: "json" };
import wardrobeFixture from "../fixtures/world-discovery/published-first-50-wardrobe-2026-11-22.json" with { type: "json" };
import readingQualityFixture from "../fixtures/world-discovery/published-first-50-reading-quality-2026-11-22.json" with { type: "json" };
import decemberFixture from "../fixtures/world-discovery/published-first-50-reading-repairs-2026-12-12.json" with { type: "json" };
import pageFixture from "../fixtures/world-discovery/published-first-50-page-review-2026-12-13.json" with { type: "json" };
import edition from "../fixtures/world-discovery/published-first-50-edition-2026-12-29.json" with { type: "json" };
import cohorts from "../../src/content/world-discovery/cohorts.json" with { type: "json" };
import { collectPublishedWorldDiscoverySnapshot, PUBLISHED_WORLD_DISCOVERY_IDS } from "../helpers/worldDiscoveryPublishedSnapshot.js";

test("the original first-fifty release fixture remains immutable after the authorized repair", () => {
  const bytes = fs.readFileSync(new URL("../fixtures/world-discovery/published-first-50.json", import.meta.url));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), "ebfa91d8554550abd92aee64dd9db13307fa2bd1f54de36bfa77ef57bc2cb09d");
  assert.equal(repairedFixture.originalFixtureSha256, "ebfa91d8554550abd92aee64dd9db13307fa2bd1f54de36bfa77ef57bc2cb09d");
  const evidence = fs.readFileSync(new URL(`../../${repairedFixture.evidence.completeBookReview}`, import.meta.url));
  assert.equal(createHash("sha256").update(evidence).digest("hex"), repairedFixture.evidence.sha256);
  const repairedBytes = fs.readFileSync(new URL("../fixtures/world-discovery/published-first-50-remediation-2026-11-09.json", import.meta.url));
  assert.equal(createHash("sha256").update(repairedBytes).digest("hex"), groundingFixture.priorFixtureSha256);
  const groundingEvidence = fs.readFileSync(new URL(`../../${groundingFixture.completeBookReview}`, import.meta.url));
  assert.equal(createHash("sha256").update(groundingEvidence).digest("hex"), groundingFixture.completeBookReviewSha256);
  const groundingBytes = fs.readFileSync(new URL("../fixtures/world-discovery/published-first-50-grounding-2026-11-11.json", import.meta.url));
  assert.equal(createHash("sha256").update(groundingBytes).digest("hex"), wardrobeFixture.priorFixtureSha256);
  const wardrobeEvidence = fs.readFileSync(new URL(`../../${wardrobeFixture.completeBookReview}`, import.meta.url));
  assert.equal(createHash("sha256").update(wardrobeEvidence).digest("hex"), wardrobeFixture.completeBookReviewSha256);
  const wardrobeBytes = fs.readFileSync(new URL("../fixtures/world-discovery/published-first-50-wardrobe-2026-11-22.json", import.meta.url));
  assert.equal(createHash("sha256").update(wardrobeBytes).digest("hex"), readingQualityFixture.priorFixtureSha256);
  const readingEvidence = fs.readFileSync(new URL(`../../${readingQualityFixture.completeBookReview}`, import.meta.url));
  assert.equal(createHash("sha256").update(readingEvidence).digest("hex"), readingQualityFixture.completeBookReviewSha256);
  const currentRegistration = cohorts.cohorts.find(cohort => cohort.id === "01-10").registration;
  const novemberBytes = fs.readFileSync(new URL("../fixtures/world-discovery/published-first-50-reading-quality-2026-11-22.json", import.meta.url));
  assert.equal(createHash("sha256").update(novemberBytes).digest("hex"), decemberFixture.priorFixtureSha256);
  const priorRegistration = fs.readFileSync(new URL(`../../${readingQualityFixture.registration}`, import.meta.url));
  assert.equal(createHash("sha256").update(priorRegistration).digest("hex"), readingQualityFixture.registrationSha256);
  const decemberRegistration = fs.readFileSync(new URL(`../../${decemberFixture.registration}`, import.meta.url));
  assert.equal(createHash("sha256").update(decemberRegistration).digest("hex"), decemberFixture.registrationSha256);
  const decemberBytes = fs.readFileSync(new URL("../fixtures/world-discovery/published-first-50-reading-repairs-2026-12-12.json", import.meta.url));
  assert.equal(createHash("sha256").update(decemberBytes).digest("hex"), pageFixture.priorFixtureSha256);
  const pageEvidence = fs.readFileSync(new URL(`../../${pageFixture.completeBookReview}`, import.meta.url));
  assert.equal(createHash("sha256").update(pageEvidence).digest("hex"), pageFixture.completeBookReviewSha256);
  assert.equal(edition.priorRegistration, "src/content/world-discovery/registrations/2026-12-13/01-10-word-clarity.json");
  const wordEvidence = fs.readFileSync(new URL(`../../${edition.priorRegistration}`, import.meta.url));
  const hashFile = file => createHash("sha256").update(fs.readFileSync(new URL(`../../${file}`, import.meta.url))).digest("hex");
  assert.equal(hashFile("tests/fixtures/world-discovery/published-first-50-edition-2026-12-29.json"), "a85e16aa0570900a74427cc6de443a67c2cc4b97f1f489add9dd1cb7ca9f532d");
  assert.equal(hashFile("tests/fixtures/world-discovery/published-first-50-page-review-2026-12-13.json"), edition.priorFixtureSha256);
  assert.equal(hashFile(edition.priorRegistration), edition.priorRegistrationSha256);
  assert.equal(hashFile(edition.preliminaryRegistration), edition.preliminaryRegistrationSha256);
  assert.equal(currentRegistration, "src/content/world-discovery/registrations/2026-12-29/01-10-edition-voice.json");
  assert.equal(currentRegistration, edition.registration);
  assert.equal(hashFile(currentRegistration), edition.registrationSha256);
  assert.equal(hashFile(edition.completeBookReview), edition.completeBookReviewSha256);
  assert.equal(createHash("sha256").update(wordEvidence).digest("hex"), "ceaf8c6aa97494f0ecec5025da669bb8094bec785a30a373378708b0960a4526");
  const registrationBytes = fs.readFileSync(new URL(`../../${pageFixture.registration}`, import.meta.url));
  assert.equal(createHash("sha256").update(registrationBytes).digest("hex"), pageFixture.registrationSha256);
  for (const row of wardrobeFixture.archivedDeliveries) {
    const archivedBytes = fs.readFileSync(new URL(`../../${row.path}`, import.meta.url));
    assert.equal(createHash("sha256").update(archivedBytes).digest("hex"), row.sha256);
  }
  assert.deepEqual(repairedFixture.snapshot.runtimeOrder, fixture.snapshot.runtimeOrder);
  for (const category of ["cards", "references"]) {
    assert.deepEqual(repairedFixture.snapshot.assets[category], fixture.snapshot.assets[category], `Unchanged original ${category} must retain exact bytes`);
  }
  assert.deepEqual(repairedFixture.snapshot.sharedReviewRows.covers, fixture.snapshot.sharedReviewRows.covers);
});

test("the current first-fifty review binds the D04 art and exact approved prose and audio changes", () => {
  // Check both sides of the word-only repair. Reconstruct the previous
  // first-fifty snapshot only after checking each live file and digest.
  const changedWords = new Map([
    ["head", ["head-13ceeb862f.mp3", "head-38a7334566.mp3", "b0179f4d94f4ac86f3d1e00ac0c854d5585c88deb6a5500adcf2e489b5f3152a"]],
    ["me", ["me-54f7634f80.mp3", "me-423ee6465b.mp3", "6d28d6f163f5b49a040a7fa1fc5ac4f5dd7d5afe1320a4d62892af85e8b77aaf"]],
    ["too", ["too-70df696dd3.mp3", "too-a04c4dfc1f.mp3", "753290539964c085d56437c9df7a88f3e80618cee6518317013e5d6dfbda084a"]],
    ["hill", ["hill-16bddeb667.mp3", "hill-a1f16f4dd0.mp3", "31004a2a92249c3acd52e544066d7da185e0a45f0abb1b78d09dd7f0dd30ce2a"]],
  ]);
  const checked = new Set();
  const current = collectPublishedWorldDiscoverySnapshot({
    mapWordPath(word, path) {
      const key = word.toLowerCase();
      if (!changedWords.has(key)) return path;
      const [previous, replacement, sha256] = changedWords.get(key);
      assert.equal(path, `/audio/production/en-US/isolated_word/${replacement}`);
      if (!checked.has(key)) {
        const bytes = fs.readFileSync(new URL(`../../public${path}`, import.meta.url));
        assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256);
        checked.add(key);
      }
      return `/audio/production/en-US/isolated_word/${previous}`;
    }
  });
  assert.deepEqual(checked, new Set(changedWords.keys()));
  assert.deepEqual(current.runtimeOrder, PUBLISHED_WORLD_DISCOVERY_IDS);
  const { delta } = groundingFixture;
  assert.deepEqual(Object.keys(delta).sort(), ["assets", "runtimeBindings", "sharedReviewRows", "sourceFiles"]);
  assert.deepEqual(Object.keys(delta.sourceFiles).sort(), [
    "src/content/world-discovery/level-d.json", "src/content/world-discovery/reviews.json"
  ]);
  assert.deepEqual(Object.keys(delta.runtimeBindings), ["world-discovery-d-04"]);
  assert.deepEqual(Object.keys(delta.assets).sort(), ["illustrations", "receipts"]);
  assert.deepEqual(Object.keys(delta.sharedReviewRows).sort(), ["appVisual", "pageAlignment"]);
  const expected = structuredClone(repairedFixture.snapshot);
  for (const [group, values] of Object.entries(delta)) Object.assign(expected[group], values);
  const wardrobeDelta = wardrobeFixture.delta;
  assert.deepEqual(Object.keys(wardrobeDelta).sort(), ["assets", "sharedReviewRows", "sourceFiles"]);
  assert.deepEqual(Object.keys(wardrobeDelta.sourceFiles), ["src/content/world-discovery/reviews.json"]);
  assert.deepEqual(Object.keys(wardrobeDelta.assets).sort(), ["illustrations", "receipts"]);
  assert.deepEqual(Object.keys(wardrobeDelta.sharedReviewRows).sort(), ["appVisual", "pageAlignment"]);
  for (const [group, values] of Object.entries(wardrobeDelta)) Object.assign(expected[group], values);
  const readingDelta = readingQualityFixture.delta;
  assert.deepEqual(Object.keys(readingDelta).sort(), ["assets", "runtimeBindings", "sharedReviewRows", "sourceFiles"]);
  assert.deepEqual(Object.keys(readingDelta.sourceFiles).sort(), [
    ...[..."abcde"].map(level => `src/content/world-discovery/level-${level}.json`), "src/content/world-discovery/reviews.json"
  ]);
  assert.deepEqual(Object.keys(readingDelta.assets).sort(), ["pageAudio", "receipts", "wordAudio"]);
  assert.deepEqual(Object.keys(readingDelta.sharedReviewRows).sort(), ["narrationClearance", "pageAlignment"]);
  const completeReview = JSON.parse(fs.readFileSync(new URL(`../../${readingQualityFixture.completeBookReview}`, import.meta.url)));
  assert.equal(completeReview.books.length, 18);
  assert.equal(completeReview.books.reduce((count, book) => count + book.changes.length, 0), 26);
  const reviewedPages = Object.fromEntries(completeReview.books.map(book => [book.bookId, book.changes.map(change => change.pageNumber)]));
  assert.deepEqual(readingQualityFixture.changedBooks, reviewedPages);
  assert.deepEqual(Object.keys(readingDelta.runtimeBindings).sort(), Object.keys(reviewedPages).sort());
  for (const [group, values] of Object.entries(readingDelta)) Object.assign(expected[group], values);
  const revision = decemberFixture.delta;
  const reviewIds = decemberFixture.evidence.flatMap(({ path, sha256 }) => {
    const bytes = fs.readFileSync(new URL(`../../${path}`, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256);
    return JSON.parse(bytes).books.map(book => book.bookId).filter(id => PUBLISHED_WORLD_DISCOVERY_IDS.includes(id));
  });
  assert.deepEqual(reviewIds.sort(), ["world-discovery-a-06", "world-discovery-b-05"]);
  assert.deepEqual(Object.keys(revision).sort(), ["assets", "runtimeBindings", "sharedReviewRows", "sourceFiles"]);
  assert.deepEqual(Object.keys(revision.sourceFiles).sort(), ["src/content/world-discovery/level-b.json", "src/content/world-discovery/reviews.json"]);
  assert.deepEqual(Object.keys(revision.assets).sort(), ["illustrations", "pageAudio", "receipts", "wordAudio"]);
  assert.deepEqual(Object.keys(revision.sharedReviewRows).sort(), ["appVisual", "narrationClearance", "pageAlignment"]);
  const updated = ["a-06", "b-02", "b-03", "b-05", "c-01", "c-02", "c-04", "c-07", "d-01", "d-02", "d-04", "d-05", "d-09", "e-01", "e-02", "e-04"];
  assert.deepEqual(Object.keys(revision.runtimeBindings).sort(), updated.map(id => `world-discovery-${id}`));
  assert.deepEqual(Object.keys(decemberFixture.pages).sort(), Object.keys(revision.runtimeBindings).sort());
  assert.equal(Object.values(decemberFixture.pages).flat().length, 57);
  assert.deepEqual(decemberFixture.pages["world-discovery-a-06"], [2, 4, 7]);
  assert.deepEqual(decemberFixture.pages["world-discovery-c-07"], [8]);
  for (const [group, values] of Object.entries(revision)) Object.assign(expected[group], values);
  const pageDelta = pageFixture.delta;
  const reviewed = JSON.parse(fs.readFileSync(new URL(`../../${pageFixture.completeBookReview}`, import.meta.url)));
  assert.deepEqual(reviewed.books.map(book => [book.bookId, book.changes.map(row => row.pageNumber), book.narrationTextChanged]), [
    ["world-discovery-d-10", [9], true],
    ["world-discovery-e-06", [10], false],
    ["world-discovery-e-10", [10], true]
  ]);
  assert.deepEqual(Object.keys(pageDelta).sort(), ["assets", "runtimeBindings", "sharedReviewRows", "sourceFiles"]);
  assert.deepEqual(Object.keys(pageDelta.sourceFiles).sort(), [
    "src/content/world-discovery/level-d.json", "src/content/world-discovery/level-e.json", "src/content/world-discovery/reviews.json"
  ]);
  assert.deepEqual(Object.keys(pageDelta.runtimeBindings).sort(), reviewed.books.map(book => book.bookId));
  assert.deepEqual(Object.keys(pageDelta.assets).sort(), ["pageAudio", "receipts", "wordAudio"]);
  assert.deepEqual(Object.keys(pageDelta.sharedReviewRows).sort(), ["narrationClearance", "pageAlignment"]);
  for (const [group, values] of Object.entries(pageDelta)) Object.assign(expected[group], values);
  const evidence = JSON.parse(fs.readFileSync(new URL(`../../${edition.completeBookReview}`, import.meta.url)));
  const editionReviewed = evidence.books.filter(row => PUBLISHED_WORLD_DISCOVERY_IDS.includes(row.bookId));
  assert.equal(editionReviewed.length, 48);
  assert.deepEqual(editionReviewed.map(row => row.bookId), edition.reviewedIds);
  assert.deepEqual(editionReviewed.filter(row => row.narrationTextChanged).map(row => row.bookId), edition.changedText);
  assert.equal(edition.changedText.length, 25);
  assert.deepEqual(Object.keys(edition.delta.sourceFiles).sort(), [
    ...[..."abcde"].map(level => `src/content/world-discovery/level-${level}.json`), "src/content/world-discovery/reviews.json"
  ]);
  assert.deepEqual(Object.keys(edition.delta.assets).sort(), ["pageAudio", "receipts", "wordAudio"]);
  assert.deepEqual(Object.keys(edition.delta.sharedReviewRows).sort(), ["narrationClearance", "pageAlignment"]);
  assert.equal(Object.keys(edition.delta.runtimeBindings).length, 50);
  for (const [group, values] of Object.entries(edition.delta)) Object.assign(expected[group], values);
  assert.deepEqual(current, expected, "Exact reviewed source, runtime, audio, media and review bindings must remain stable outside the pinned repair");
  // Also compare unmodified live selection, including the four word repairs.
  const live = collectPublishedWorldDiscoverySnapshot();
  assert.equal(createHash("sha256").update(JSON.stringify(live)).digest("hex"), edition.liveSnapshotSha256);
});
