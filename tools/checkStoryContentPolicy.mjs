#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { getRuntimeGuidedReadingBooks } from "../src/utils/guidedReading/runtimeBooks.js";
import { getGuidedReadingPageAudioPath } from "../src/utils/guidedReading/readAloudPolicy.js";
import { storyQuests } from "../src/data/storyQuests.js";
import { ACTION_SONG_CONTENT, HOP_AND_STOP_REQUIRED_MEDIA, isHopAndStopPublished } from "../src/data/hopAndStop.js";
import { storyQuestReviewFingerprint } from "./storyQuestReviewFingerprint.mjs";
import { getStoryQuestLedaAudioPath } from "../src/data/storyQuestLedaAudio.js";
import { buildGuidedReadingAudioInventory } from "./guidedReadingAudioPipelineLib.mjs";
import { auditScienceReadAloudNarration } from "./meadowPalsScienceGateLib.mjs";
import readingRoomLocks from "../src/content/reading-room/levelLocks.json" with { type: "json" };
import { readingRoomPageRule } from "./readingRoomManuscript.mjs";
import { validateSharedReadAloudManuscript } from "./sharedReadAloudGateLib.mjs";
import { usesCharacterNarration } from "../src/data/sharedReadAloudContracts.js";
import {
  STORY_CONTENT_APPROVAL_RULE,
  STORY_CONTENT_FORMATS,
  STORY_CONTENT_POLICY_VERSION,
  STORY_CONTENT_REVIEW_STATUSES,
  STORY_CONTENT_SCORE_CATEGORIES
} from "../src/content/storyContentPolicy.js";
import {
  GUIDED_READING_RELEASE_READINESS,
  guidedReadingPolicyBaseline,
  readingRoomPolicyReview,
  guidedReadingSharedStoryReviews,
  storyQuestPolicyReviews,
  actionSongPolicyReviews
} from "../src/content/storyContentReviews.js";

const releaseMode = process.argv.includes("--release");
const errors = [];
const releaseBlocks = [];
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharedStoryReviewIds = new Set(guidedReadingSharedStoryReviews.map(review => review.bookId));

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map(key => [key, stableValue(value[key])])
  );
}

function fingerprint(value) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(stableValue(value)))
    .digest("hex");
}

function guidedReadingFingerprint(books) {
  return fingerprint({
    books: books.map(book => ({
      id: book.id,
      title: book.title,
      level: book.level,
      category: book.category || null,
      seriesId: book.seriesId || null,
      pages: (book.pages || []).map(page => ({
        pageNumber: page.pageNumber,
        text: page.text || page.content || null,
        image: page.image || null,
        audio: getGuidedReadingPageAudioPath(page) || null
      }))
    })),
    releaseReadiness: GUIDED_READING_RELEASE_READINESS
  });
}

function addError(message) {
  errors.push(message);
}

function requireNonEmptyString(value, label) {
  if (typeof value !== "string" || value.trim().length === 0) {
    addError(`${label} must be a non-empty string`);
  }
}

function readablePageText(page = {}) {
  return Array.isArray(page.text) ? page.text.join(" ") : String(page.text || "");
}

function readingWords(value = "") {
  return String(value).match(/[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*/g) || [];
}

function publicFile(publicPath = "") {
  const cleanPath = String(publicPath).split("?")[0].replace(/^\/+/, "");
  return path.join(repositoryRoot, "public", cleanPath);
}

function hasNonEmptyPublicFile(publicPath = "") {
  if (!publicPath) return false;
  try {
    return fs.statSync(publicFile(publicPath)).size > 0;
  } catch {
    return false;
  }
}

function countFiniteRoutes(quest) {
  const pagesById = new Map(quest.pages.map(page => [page.id, page]));
  const memo = new Map();
  function walk(pageId, active) {
    if (pageId === "end") return 1;
    if (memo.has(pageId)) return memo.get(pageId);
    if (active.has(pageId)) return 0;
    const page = pagesById.get(pageId);
    if (!page) return 0;
    active.add(pageId);
    const count = (page.choices || []).reduce((sum, choice) => {
      const isReplay =
        choice.nextPageId === quest.startPageId &&
        String(choice.label).trim().toLowerCase() === "read again";
      return sum + (isReplay ? 0 : walk(choice.nextPageId, active));
    }, 0);
    active.delete(pageId);
    memo.set(pageId, count);
    return count;
  }
  return walk(quest.startPageId, new Set());
}

if (!STORY_CONTENT_FORMATS.includes(guidedReadingPolicyBaseline.format)) {
  addError(`guided-reading baseline uses unknown format "${guidedReadingPolicyBaseline.format}"`);
}

if (guidedReadingPolicyBaseline.policyVersion !== STORY_CONTENT_POLICY_VERSION) {
  addError("guided-reading baseline policyVersion does not match the active story policy");
}

const { authorityFingerprint, ...releaseReadinessAuthority } = GUIDED_READING_RELEASE_READINESS;
const currentReleaseAuthorityFingerprint = fingerprint(releaseReadinessAuthority);
if (currentReleaseAuthorityFingerprint !== authorityFingerprint) {
  addError(
    "guided-reading release-readiness authority changed without a fingerprint update "
    + `(expected ${authorityFingerprint}; current ${currentReleaseAuthorityFingerprint})`
  );
}
if (guidedReadingPolicyBaseline.contentStatus !== "approved") {
  addError("guided-reading authored content must retain an explicit approved content status");
}
if (guidedReadingPolicyBaseline.releaseStatus !== GUIDED_READING_RELEASE_READINESS.status) {
  addError("guided-reading baseline release status does not match the release-readiness authority");
}

const activeBooks = getRuntimeGuidedReadingBooks();
if (sharedStoryReviewIds.size !== guidedReadingSharedStoryReviews.length) addError("duplicate shared-story review registration");
for (const review of guidedReadingSharedStoryReviews) {
  const book = activeBooks.find(item => item.id === review.bookId);
  if (!book || book.readingBandProfile !== "read-aloud") {
    addError(`${review.bookId}: shared-story review must name a current Read Together book`);
    continue;
  }
  const manuscriptSha256 = crypto.createHash("sha256").update(JSON.stringify(book.pages.map(page => page.text))).digest("hex");
  if (review.contentStatus !== "approved" || review.manuscriptSha256 !== manuscriptSha256
    || review.expectedPages !== book.pages.length || !review.reviewEvidence) {
    addError(`${review.bookId}: shared-story manuscript review is missing or stale`);
  }
}
for (const book of activeBooks) {
  const label = `${book.id} (${book.title})`;
  if (!new Set(["standard", "extended", "read-aloud"]).has(book.readingBandProfile)) {
    addError(`${label}: unknown readingBandProfile "${book.readingBandProfile || "missing"}"`);
    continue;
  }
  if (book.readingBandProfile === "read-aloud") {
    for (const error of validateSharedReadAloudManuscript(book)) addError(`${label}: ${error}`);
  }
  const roomRule = readingRoomPageRule(book, addError);
  if (book.readingBandProfile === "extended") {
    const { minimumWords, maximumWords } = roomRule || { minimumWords: 22, maximumWords: 38 };
    for (const page of book.pages || []) {
      const count = readingWords(readablePageText(page)).length;
      if (count < minimumWords || count > maximumWords) {
        addError(`${label}: extended page ${page.pageNumber} has ${count} words; expected ${minimumWords}-${maximumWords}`);
      }
    }
  }
  if (book.readingBandProfile === "standard" && book.readingPageProfile === "compact-stable") {
    if (book.pages?.length !== 8) addError(`${label}: compact standard books require exactly 8 pages`);
    for (const page of book.pages || []) {
      const count = readingWords(readablePageText(page)).length;
      if (count < 6 || count > 12) addError(`${label}: compact standard page ${page.pageNumber} has ${count} words; expected 6-12`);
    }
  }
}
const graded = activeBooks.filter(book => !sharedStoryReviewIds.has(book.id));
const roomBooks = graded.filter(book => Object.hasOwn(readingRoomLocks, book.id));
const priorBooks = graded.filter(book => !Object.hasOwn(readingRoomLocks, book.id));
if (readingRoomPolicyReview.format !== "guided-reading-book"
  || readingRoomPolicyReview.policyVersion !== STORY_CONTENT_POLICY_VERSION
  || readingRoomPolicyReview.contentStatus !== "approved" || !readingRoomPolicyReview.reviewEvidence
  || roomBooks.length !== readingRoomPolicyReview.itemCount
  || roomBooks.length !== Object.keys(readingRoomLocks).length
  || guidedReadingFingerprint(roomBooks) !== readingRoomPolicyReview.sourceFingerprint) {
  addError("Reading Room review is missing or stale. Check membership, manuscripts, media and level placements.");
}
const expectedBookCount = guidedReadingPolicyBaseline.itemCount + sharedStoryReviewIds.size + readingRoomPolicyReview.itemCount;
if (activeBooks.length !== expectedBookCount) {
  addError(
    `guided-reading catalogue changed from ${expectedBookCount} registered books to ${activeBooks.length} books; ` +
    "add or update item review records before accepting the change"
  );
}

const currentGuidedFingerprint = guidedReadingFingerprint(priorBooks);
if (currentGuidedFingerprint !== guidedReadingPolicyBaseline.sourceFingerprint) {
  addError(
    "guided-reading graded-corpus fingerprint changed; narrative text, media, level or membership changed without a policy-baseline update "
    + `(expected ${guidedReadingPolicyBaseline.sourceFingerprint}; current ${currentGuidedFingerprint})`
  );
}

const guidedAudioInventory = buildGuidedReadingAudioInventory(
  activeBooks.filter(book => !usesCharacterNarration(book)), repositoryRoot
);
const scienceAudio = auditScienceReadAloudNarration(activeBooks, repositoryRoot);
for (const failure of scienceAudio.failures) {
  addError(`${failure.bookId}:page-${failure.pageNumber || "?"}: ${failure.reason}`);
}
const unflaggedGuidedPagesWithoutExactAudio = guidedAudioInventory.pages.filter(
  page => !page.narrationNeedsRebuild && !page.exactLedaAudioResolves
);
if (unflaggedGuidedPagesWithoutExactAudio.length) {
  addError(
    `${unflaggedGuidedPagesWithoutExactAudio.length} guided-reading pages can expose stale or missing narration because exact-current-text audio is unavailable but narrationNeedsRebuild is not set`
  );
}

const readinessGuidedBooks = activeBooks.filter(book =>
  GUIDED_READING_RELEASE_READINESS.bookIds.includes(book.id)
);
const readinessGuidedIds = new Set(readinessGuidedBooks.map(book => book.id));
const authorityBookIds = new Set([
  ...GUIDED_READING_RELEASE_READINESS.bookIds,
  ...GUIDED_READING_RELEASE_READINESS.blockedBooks
]);
const unknownBlockedIds = [...authorityBookIds].filter(id =>
  !activeBooks.some(book => book.id === id)
);
if (unknownBlockedIds.length) {
  addError(`guided-reading release authority names inactive books: ${unknownBlockedIds.join(", ")}`);
}
const missingImages = readinessGuidedBooks.reduce((count, book) =>
  count
  + (hasNonEmptyPublicFile(book.coverImage) ? 0 : 1)
  + (book.pages || []).filter(page => !hasNonEmptyPublicFile(page.image)).length,
0);
const missingNarrationPages = guidedAudioInventory.pages.filter(page =>
  readinessGuidedIds.has(page.bookId) && !page.exactLedaAudioResolves
).length;
if (missingImages || missingNarrationPages) {
  addError(`guided-reading Willow Street media integrity: ${missingImages} missing images and ${missingNarrationPages} missing exact-text narrations`);
}
if (!["accepted", "approved"].includes(GUIDED_READING_RELEASE_READINESS.status)
  || GUIDED_READING_RELEASE_READINESS.blockedBooks.length) {
  releaseBlocks.push(
    `guided-reading Willow Street: ${GUIDED_READING_RELEASE_READINESS.status}; `
    + `${GUIDED_READING_RELEASE_READINESS.blockedBooks.length} books have a recorded release block. `
    + GUIDED_READING_RELEASE_READINESS.reason
  );
}

const reviewById = new Map();
for (const review of storyQuestPolicyReviews) {
  if (reviewById.has(review.id)) {
    addError(`duplicate Story Quest policy review for ${review.id}`);
    continue;
  }
  reviewById.set(review.id, review);
}

const currentQuestIds = new Set(storyQuests.map(quest => quest.id));
const registeredQuestIds = new Set(storyQuestPolicyReviews.map(review => review.id));

for (const quest of storyQuests) {
  if (!registeredQuestIds.has(quest.id)) {
    addError(`${quest.id} is active but has no Story Content Policy review record`);
  }
}

for (const review of storyQuestPolicyReviews) {
  if (!currentQuestIds.has(review.id)) {
    addError(`${review.id} has a review record but is not an active Story Quest`);
  }
}

const expectedScoreIds = STORY_CONTENT_SCORE_CATEGORIES.map(category => category.id);
for (const quest of storyQuests) {
  const review = reviewById.get(quest.id);
  if (!review) continue;

  if (!STORY_CONTENT_REVIEW_STATUSES.includes(review.status)) {
    addError(`${quest.id}: unknown status "${review.status}"`);
  }
  requireNonEmptyString(review.reviewer, `${quest.id}.reviewer`);
  requireNonEmptyString(review.reviewedAt, `${quest.id}.reviewedAt`);
  requireNonEmptyString(review.summary, `${quest.id}.summary`);
  requireNonEmptyString(review.targetGoal, `${quest.id}.targetGoal`);

  if (!Array.isArray(review.rewriteActions) || review.rewriteActions.length < 1) {
    addError(`${quest.id}.rewriteActions must contain at least one concrete action`);
  }
  if (!Array.isArray(review.illustrationActions) || review.illustrationActions.length < 1) {
    addError(`${quest.id}.illustrationActions must contain at least one concrete action`);
  }
  if (!Array.isArray(review.mandatoryViolations)) {
    addError(`${quest.id}.mandatoryViolations must be an array`);
  }

  const scoreIds = Object.keys(review.scores || {}).sort();
  if (scoreIds.join("|") !== [...expectedScoreIds].sort().join("|")) {
    addError(`${quest.id}: score categories do not exactly match the active policy`);
  }

  for (const categoryId of expectedScoreIds) {
    const score = review.scores?.[categoryId];
    if (!Number.isInteger(score) || score < 0 || score > 4) {
      addError(`${quest.id}: ${categoryId} score must be an integer from 0 to 4`);
    }
  }

  const currentFingerprint = storyQuestReviewFingerprint(quest);
  if (currentFingerprint !== review.sourceFingerprint) {
    addError(
      `${quest.id}: source fingerprint changed to ${currentFingerprint}; ` +
      "update the manuscript review and evidence before accepting the change"
    );
  }

  const total = expectedScoreIds.reduce(
    (sum, categoryId) => sum + Number(review.scores?.[categoryId] || 0),
    0
  );
  const lowest = Math.min(...expectedScoreIds.map(categoryId => review.scores?.[categoryId] ?? -1));
  const hasViolations = (review.mandatoryViolations || []).length > 0;
  const numericallyEligible =
    total >= STORY_CONTENT_APPROVAL_RULE.minimumTotalScore &&
    lowest >= STORY_CONTENT_APPROVAL_RULE.minimumScorePerCategory;

  if (review.status === "approved") {
    if (!numericallyEligible) {
      addError(
        `${quest.id}: claims approved with total ${total} and lowest score ${lowest}; ` +
        `minimums are ${STORY_CONTENT_APPROVAL_RULE.minimumTotalScore} and ` +
        STORY_CONTENT_APPROVAL_RULE.minimumScorePerCategory
      );
    }
    if (hasViolations) {
      addError(`${quest.id}: claims approved while mandatory violations remain open`);
    }

    const completeRoutes = countFiniteRoutes(quest);
    if (review.routeEvidence?.completeRoutes !== completeRoutes || completeRoutes < 1) {
      addError(
        `${quest.id}: approved route evidence must record all ${completeRoutes} finite graph routes`
      );
    }
    if (review.pageEvidence?.pages !== quest.pages.length) {
      addError(`${quest.id}: approved page evidence must cover all ${quest.pages.length} pages`);
    }

    for (const page of quest.pages) {
      if (!hasNonEmptyPublicFile(page.imageUrl)) {
        addError(`${quest.id}/${page.id}: approved page image is missing or empty`);
      }
      if (page.narrationNeedsRebuild) {
        addError(`${quest.id}/${page.id}: approved page still requires narration rebuild`);
      }
      const narrationPath = getStoryQuestLedaAudioPath(readablePageText(page));
      if (!hasNonEmptyPublicFile(narrationPath)) {
        addError(`${quest.id}/${page.id}: approved exact-text Leda narration is missing or empty`);
      }
    }
  } else {
    releaseBlocks.push(`${quest.id}: ${review.status}`);
  }
}

const actionSongReviews = new Map(actionSongPolicyReviews.map(review => [review.id, review]));
if (actionSongReviews.size !== actionSongPolicyReviews.length) addError("duplicate action-song review registration");
for (const unit of ACTION_SONG_CONTENT) {
  const review = actionSongReviews.get(unit.id);
  if (!review) { addError(`${unit.id}: unregistered action-song content`); continue; }
  if (review.policyVersion !== STORY_CONTENT_POLICY_VERSION || review.format !== unit.format) addError(`${unit.id}: action-song policy/format mismatch`);
  if (fingerprint(unit) !== review.sourceFingerprint) addError(`${unit.id}: reviewed action-song source fingerprint changed`);
  if (!STORY_CONTENT_REVIEW_STATUSES.includes(review.status)) addError(`${unit.id}: invalid action-song review status`);
  requireNonEmptyString(review.reviewer, `${unit.id}: reviewer`);
  requireNonEmptyString(review.evidence, `${unit.id}: evidence`);
  if (review.pageEvidence?.pages !== unit.pages.length || review.lyricsEvidence?.lines !== unit.lyrics.length) addError(`${unit.id}: incomplete manuscript/lyrics evidence`);
  if (review.readingPlacement !== unit.readingPlacement) addError(`${unit.id}: supported reading placement changed`);
  if (review.gameEvidence?.scored !== false || review.gameEvidence?.learnerWrites !== false) addError(`${unit.id}: game must remain unscored without learner writes`);
  if (review.status !== "approved") { releaseBlocks.push(`${unit.id}: ${review.status}`); continue; }
  for (const media of HOP_AND_STOP_REQUIRED_MEDIA) if (!hasNonEmptyPublicFile(media)) addError(`${unit.id}: approved media missing: ${media}`);
  try {
    const receipt = JSON.parse(fs.readFileSync(publicFile("/action-songs/hop-and-stop/release.json"), "utf8"));
    if (!isHopAndStopPublished(receipt)) addError(`${unit.id}: incomplete media release receipt`);
    for (const media of HOP_AND_STOP_REQUIRED_MEDIA) {
      if (!hasNonEmptyPublicFile(media)) continue;
      const currentHash = crypto.createHash("sha256").update(fs.readFileSync(publicFile(media))).digest("hex");
      if (receipt.mediaSha256?.[media] !== currentHash) addError(`${unit.id}: reviewed media hash changed: ${media}`);
    }
  } catch { addError(`${unit.id}: missing or unreadable media release receipt`); }
}

console.log(`Story Content Policy ${STORY_CONTENT_POLICY_VERSION}`);
console.log(`Registered active content: ${activeBooks.length} guided-reading books; ${storyQuests.length} Story Quests; ${ACTION_SONG_CONTENT.length} action-song units.`);
console.log(
  `Story Quest verdicts: ${storyQuestPolicyReviews.filter(review => review.status === "approved").length} approved; ` +
  `${storyQuestPolicyReviews.filter(review => review.status !== "approved").length} not approved.`
);

if (errors.length > 0) {
  console.error(`\nStory Content Policy contract FAILED (${errors.length} problems):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Policy registration, evidence shape and source fingerprints passed.");

if (releaseMode && releaseBlocks.length > 0) {
  console.error(`\nStory Content release approval FAILED (${releaseBlocks.length} blocks):`);
  for (const block of releaseBlocks) console.error(`- ${block}`);
  process.exit(1);
}

if (releaseMode) {
  console.log("All registered narrative content is approved for release.");
} else if (releaseBlocks.length > 0) {
  console.log(
    `Release approval remains blocked for ${releaseBlocks.length} registered content groups or items. ` +
    "Run with --release to enforce the publication verdict."
  );
}
