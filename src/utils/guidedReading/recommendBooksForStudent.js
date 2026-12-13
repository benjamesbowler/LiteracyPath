import { declaredNextStepsLessons } from "../../data/nextStepsPhonicsLessons.js";
import { getCurrentGuidedReadingRecord } from "./editions.js";
import { tokenizeReadingText } from "./textMetrics.js";
import { guidedReadingCompletion } from "./completionPolicy.js";
import { summarizeGuidedReadingBookPhonics } from "./phonicsPageAnalyzer.js";
import { getGuidedReadingBookMetadata } from "../../data/guidedReadingBookMetadata.js";
import { APP_READING_LEVELS, getBookTextAnalysis } from "./bookTextAnalysis.js";
import {
  READING_PURPOSES,
  classifyBookReadingPurpose
} from "../../policy/literacyExperiencePolicy.js";

function normalizeNeed(value = "") {
  return String(value || "").toLowerCase().replace(/_/g, "-");
}

function canonicalNeed(value = "") {
  const need = normalizeNeed(value);
  if (/^short-[aeiou]$/u.test(need)) return "cvc-short-vowels";
  if (!need || need === "other") return "";
  if (need.includes("initial-sound")) return "initial-sounds";
  if (need.includes("final-sound") || need.includes("ending-sound")) return "final-sounds";
  if (need.includes("rhy")) return "rhyming";
  if (need.includes("short-vowel") || need.includes("cvc")) return "cvc-short-vowels";
  if (need.includes("high-frequency") || need.includes("sight") || /^hfw(?:-|$)/u.test(need)) {
    return "high-frequency-words";
  }
  if (need.includes("digraph")) return "digraphs";
  if (need.includes("blend")) return "blends";
  if (need.includes("silent-e") || need.includes("long-vowel")) return "long-vowels";
  if (need.includes("vowel-team")) return "vowel-teams";
  if (need.includes("r-controlled") || need.includes("bossy-r")) return "r-controlled-vowels";
  return "";
}

function collectStudentNeeds(studentProgress = {}) {
  const explicit = [
    ...(studentProgress.unmasteredSkills || []),
    ...(studentProgress.unmasteredPatterns || []),
    ...(studentProgress.needs || []),
    studentProgress.currentSkillId,
    studentProgress.currentMicrophase,
    studentProgress.microphase
  ].map(normalizeNeed);

  const masteryEntries = Object.entries(studentProgress.mastery || {});
  const weakMastery = masteryEntries
    .filter(([, value]) => value && value.mastered === false)
    .map(([key]) => normalizeNeed(key))
    .filter(Boolean);

  return [...new Set([...explicit, ...weakMastery])].flatMap(raw => {
    const need = canonicalNeed(raw);
    if (!need) return [];
    const target = raw.match(/^(?:digraph|(?:initial-|final-)?blend|short(?:-vowel)?|vowel-team|r-controlled|hfw|sight-word|high-frequency-word)-([a-z]+)$/u)?.[1] || "";
    return [{ need, target }];
  });
}

// A general analyser tag (for example, "digraphs-and-blends") describes
// many books. Match the actual print against reviewed word records instead.
function practiceMatch({ need, target }, record) {
  const { graphemes, word, type } = record;
  if (need === "high-frequency-words") return type === "exception" && (!target || target === word);
  if (type !== "regular") return false;
  if (need === "digraphs") {
    return graphemes.some(g => /^(?:sh|ch|th|wh|ng)$/u.test(g) && (!target || g === target));
  }
  const vowel = graphemes.findIndex(g => /^[aeiou]$/u.test(g));
  if (vowel === -1) return false;
  if (need === "cvc-short-vowels") {
    return vowel === 1 && graphemes.length === 3 && (!target || graphemes[1] === target);
  }
  if (need === "blends") {
    const clusters = [graphemes.slice(0, vowel), graphemes.slice(vowel + 1)];
    return clusters.some(group => group.length === 2 && (!target || group.join("") === target));
  }
  return false;
}

function practiceEvidence(book, details, needs) {
  const printed = new Set(details.map(detail => detail.word));
  const records = book.decodableScope.wordRecords.filter(row => printed.has(row.word));
  const matchedNeeds = new Set();
  const examples = new Set();
  for (const item of needs) {
    for (const row of records) {
      if (practiceMatch(item, row)) {
        matchedNeeds.add(item.need);
        examples.add(row.word);
      }
    }
  }
  if (!examples.size) {
    for (const word of book.decodableScope.practiceWords || []) {
      if (printed.has(word)) examples.add(word);
    }
  }
  return { matchedNeeds: [...matchedNeeds], examples: [...examples].slice(0, 2) };
}

function recordIsComplete(book, record = {}) {
  const totalPages = book.pages?.length || Number(record.totalPages || 0);
  return guidedReadingCompletion(record, totalPages).completed;
}

function recordHasStarted(record = {}) {
  return Boolean(
    record.completed
    || record.completedAt
    || record.firstReadAt
    || record.lastReadAt
    || record.updatedAt
    || Number(record.completedPages || 0) > 0
    || Object.keys(record.pages || {}).length > 0
  );
}

// Bookmarks, listening and Finish are useful history. A finished text
// with a complete page of teacher-observed reading can guide suggestions.
// Use the observation date so a later visit cannot reorder old observations.
function observedReadingTime(book, record) {
  if (!record.pages || book.readingMode === "supported-read-together"
      || book.readingBandProfile === "extended" || book.readingBandProfile === "read-aloud"
      || book.level === "READ_ALOUD" || !book.pages?.length
      || guidedReadingCompletion(record, book.pages.length).completionEvidence !== "confirmed"
      || record.readPageButtonUses || record.readWholeBookButtonUses || record.lastReadWholeBookAt
      || Object.values(record.pageStats || {}).some(page => page?.readPageButtonUses || page?.lastReadPageAt)) return 0;

  let observedAt = 0;
  for (const [index, page] of book.pages.entries()) {
    const observed = record.pages[index];
    const words = observed?.wordTexts || observed?.words;
    if (observed?.supportUseEvents?.length || Object.values(observed?.wordMarks || {}).includes("support")) return 0;
    if (!Array.isArray(words) || !words.length) continue;
    const printed = tokenizeReadingText(page.text);
    if (words.length !== printed.length || printed.some((word, i) => words[i] !== word)) return 0;
    if (printed.every((_, i) => observed.wordMarks?.[i] === "correct")) {
      observedAt = Math.max(observedAt, Date.parse(observed.updatedAt) || Date.parse(record.completedAt) || 0);
    }
  }
  return observedAt;
}

function resolveReadingLevel(enrichedBooks, studentProgress, readingHistory) {
  // A/B/C instructional placement is deliberately not an app text band.
  const explicitLevel = String(studentProgress.appReadingLevel || "").toUpperCase();
  if (APP_READING_LEVELS.includes(explicitLevel)) {
    return { level: explicitLevel, source: "teacher-selected-text" };
  }

  const savedReading = enrichedBooks
    .map(book => ({ book, observedAt: observedReadingTime(book, getCurrentGuidedReadingRecord(book, readingHistory)) }))
    .filter(row => row.observedAt > 0)
    .sort((a, b) => b.observedAt - a.observedAt)[0];

  if (savedReading?.book?.appReadingLevel) {
    return { level: savedReading.book.appReadingLevel, source: "saved-reading", bookTitle: savedReading.book.title };
  }
  return { level: APP_READING_LEVELS.find(level => enrichedBooks.some(book => book.appReadingLevel === level)) || null, source: "starting-text" };
}

function historyReason(book, history) {
  if (guidedReadingCompletion(history, book.pages?.length).readingInProgress) return "Continue a book already started";
  if (recordIsComplete(book, history)) return "Ready to reread for fluency";
  if (recordHasStarted(history)) return "Continue a book already started";
  return "Not read yet";
}

export function prepareReadingRecommendationCatalogue(books = []) {
  return books
    .filter(book => book.active !== false && !book.historicalEdition && (!book.qaStatus || book.qaStatus === "approved"))
    .map(book => {
      const { appReadingLevel, textFingerprint } = getBookTextAnalysis(book);
      return { ...book, ...getGuidedReadingBookMetadata(book), appReadingLevel, textFingerprint };
    })
    .filter(book => APP_READING_LEVELS.includes(book.appReadingLevel));
}

export function recommendBooksForStudent({
  books = [],
  catalogue = prepareReadingRecommendationCatalogue(books),
  studentProgress = {},
  readingHistory = {}
} = {}) {
  const needs = collectStudentNeeds(studentProgress);
  const instructionalLevel = String(studentProgress.guidedReadingLevel || studentProgress.readingLevel || "").toUpperCase();
  const placementBooks = instructionalLevel ? catalogue.filter(book => book.level === instructionalLevel) : catalogue;
  const standardBooks = instructionalLevel === "C" ? placementBooks.filter(book => book.readingBandProfile === "standard") : placementBooks;
  const eligibleBooks = standardBooks.length ? standardBooks : placementBooks;
  const readingLevel = resolveReadingLevel(eligibleBooks, studentProgress, readingHistory);
  // Do not fill a five-card quota with other bands while claiming a same-band match.
  const candidates = eligibleBooks.filter(book => book.appReadingLevel === readingLevel.level);

  const ranked = candidates
    .map(candidate => {
      const phonics = summarizeGuidedReadingBookPhonics(candidate, candidate.textFingerprint);
      const { wordDetails, ...summary } = phonics;
      const book = { ...candidate, ...summary };
      const history = getCurrentGuidedReadingRecord(book, readingHistory);
      const readingPurpose = classifyBookReadingPurpose(book, studentProgress, { wordCount: phonics.wordCount, wordDetails });
      const { prerequisiteCycle, anchorCycle, decodablePractice } = readingPurpose;
      const withinCycle = decodablePractice && anchorCycle && prerequisiteCycle <= anchorCycle;
      const lessons = declaredNextStepsLessons(book);
      const { matchedNeeds, examples } = withinCycle
        ? practiceEvidence(book, wordDetails, needs)
        : { matchedNeeds: [], examples: [] };
      // Continue already promotes an open book. A visit is not a practice signal.
      const unreadBonus = recordIsComplete(book, history) ? 0 : 12;
      const patternScore = matchedNeeds.length * 20;
      const independentPracticeBonus = readingPurpose.id === READING_PURPOSES.INDEPENDENT ? 24 : 0;
      const score = patternScore + independentPracticeBonus + unreadBonus;
      return {
        book,
        score,
        matchedNeeds,
        practiceWords: examples,
        // A cycle is a curriculum reference. A separate blending lesson
        // still needs to be checked in the teacher's reading routine.
        cyclePractice: Boolean(withinCycle && !lessons.length),
        readingPurpose,
        readingLevel: book.appReadingLevel,
        readingLevelSource: readingLevel.source,
        referenceBookTitle: readingLevel.bookTitle || "",
        reasons: [
          historyReason(book, history),
          readingPurpose.reason,
          ...(lessons.length ? [`Check these lessons first. ${lessons.map(lesson => lesson.title).join(", ")}.`] : [])
        ]
      };
    });
  // Keep every title available to browse. A broad need, a prior start or a
  // title sorted early in the alphabet must never promote a later lesson.
  const practice = [];
  const supported = [];
  const checkLessons = [];
  const laterLessons = [];
  for (const item of ranked) {
    if (item.cyclePractice) practice.push(item);
    else if (item.practiceWords.length) checkLessons.push(item);
    else if (item.book.readingMode === "decodable") laterLessons.push(item);
    else supported.push(item);
  }
  const compare = (a, b) => b.score - a.score
    || (b.readingPurpose.prerequisiteCycle || 0) - (a.readingPurpose.prerequisiteCycle || 0)
    || a.book.title.localeCompare(b.book.title);
  return [...practice.sort(compare), ...checkLessons.sort(compare), ...supported.sort(compare), ...laterLessons.sort(compare)];
}
