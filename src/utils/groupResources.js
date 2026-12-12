import { getRuntimeGuidedReadingBooks } from "./guidedReading/runtimeBooks.js";
import { getBookTextAnalysis } from "./guidedReading/bookTextAnalysis.js";
import { guidedReadingBookModeLabel } from "../policy/guidedReadingCatalogPolicy.js";
import { loadGuidedReadingBookReviews, filterPublishedGuidedReadingBooks, quarantinedGuidedReadingBookIds } from "../data/guidedReadingPublication.js";
import { teachingExample } from "./groupTeaching.js";
import { getPublicBookMetadata } from "./guidedReading/bookLevelMetadata.js";

function targetMatches(word, target, skill) {
  switch (skill) {
    case "initial_sounds": return word.startsWith(target);
    case "final_sounds":
    case "rhyming": return word.endsWith(target);
    case "short_vowel_discrimination":
    case "cvc_short_vowels": return word === target || (word.length === 3 && word[1] === target);
    case "digraphs":
    case "blends":
    case "r_controlled":
    case "vowel_teams": return target.length >= 2 && word.includes(target);
    default: return word === target;
  }
}

// Contrast cards such as cap/cape only model the target on one side.
const pageTargets = {
  long_vowels: ["kite", "cape"], plurals: ["cats", "buses", "dogs", "birds"],
  prefix_suffix: ["unpack", "slowly"], homophones: ["sea", "two", "too"]
};

export async function groupBooks(client, skillId, target) {
  const example = teachingExample(skillId, target);
  if (!example) return [];
  const reviews = await loadGuidedReadingBookReviews({ client });
  if (!reviews.complete) throw new Error("Unable to verify library availability");
  const books = filterPublishedGuidedReadingBooks(getRuntimeGuidedReadingBooks(), quarantinedGuidedReadingBookIds(reviews.rows));
  const matches = [];
  const targets = pageTargets[skillId] || example.cards;
  for (const book of books) {
    if (example.bookId && example.bookId !== book.id) continue;
    const page = book.pages.find(page => page.image && (example.bookId ||
      (page.text.toLowerCase().match(/[a-z]+(?:['’][a-z]+)?/g) || []).some(word => target
        ? targetMatches(word, example.cards[0], skillId) : targets.includes(word))));
    if (skillId === "antonyms_synonyms" && !target && !/\bbig\b.*\bsmall\b/i.test(page?.text || "")) continue;
    if (!page || getBookTextAnalysis(book).status !== "current") continue;
    matches.push({ id: book.id, title: book.title, mode: guidedReadingBookModeLabel(book),
      level: getPublicBookMetadata(book).levelLabel, cycle: book.decodableScope?.afterCycle,
      page: book.pages.indexOf(page) + 1, text: page.text });
  }
  return matches.sort((a, b) => Number(!a.cycle) - Number(!b.cycle)
    || (a.cycle || 0) - (b.cycle || 0) || a.level.localeCompare(b.level)).slice(0, 3);
}
