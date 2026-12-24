import books from "../content/reading-room/books.json" with { type: "json" };
import locks from "../content/reading-room/levelLocks.json" with { type: "json" };
import { getSentenceUnits } from "../utils/guidedReading/textMetrics.js";

// Each lock records the exact title and eight pages reviewed in the source edition.
// Neither the internal layout level nor a change to the source level updates it.
const profiles = {
  A: "Very short bursts of print follow concrete actions. A reader can match each change to the scene.",
  B: "Small changes in familiar sentence patterns link an action to its immediate consequence.",
  C: "The reader connects varied short clauses across pages, using the details to explain a change.",
  D: "Several linked steps require holding on to an earlier action or clue until its effect becomes clear.",
  E: "The reader follows a sustained sequence across clauses and returns to an earlier detail to explain the outcome.",
  F: "Richer vocabulary and connected events require the reader to keep several relationships in mind at once.",
  G: "Extended paragraphs carry a chain of clues. The reader weighs more than one possible explanation.",
  H: "The reader follows an extended investigation across paragraphs, connecting different points of view with earlier evidence."
};

const canon = {
  "Meadow Pals": "MEADOW",
  "Dino Pals": "DINO",
  "Moonwood Tales": "MOON",
  "Bob and Nan": "HUMAN",
  "Aiden and Betty": "HUMAN",
  "James and Anna": "HUMAN",
  "Willow Street Readers": "WILLOW",
  "Daisybank Garden": "DAISYBANK",
  "Bell Quay": "BQ",
  "World Discovery": "WD"
};
const canonId = (series, name) => {
  if (!canon[series]) throw new Error("Missing character registry for " + series);
  if (series === "Bell Quay" && name === "Mr. Bell") return "BQ-BELL";
  return canon[series] + "-" + name.toUpperCase().replaceAll(".", "").replaceAll(" ", "-");
};

const standard = Object.freeze({ readingBandProfile: "standard", readingMode: "predictable-levelled" });
const together = Object.freeze({ readingBandProfile: "extended", readingMode: "supported-read-together" });
export const READING_ROOM_METADATA = Object.freeze(Object.fromEntries(
  Object.entries(locks).map(([id, lock]) => [id, "EFGH".includes(lock.appReadingLevel) ? together : standard])
));

const manuscriptById = new Map(books.map(book => [book.id, book]));
export function readingRoomEditorial(id) {
  const book = manuscriptById.get(id);
  const metadata = READING_ROOM_METADATA[id];
  if (!book || !metadata) throw new Error("Unregistered Reading Room manuscript " + id);
  const cast = Object.freeze(book.cast.map(name => canonId(book.series, name)));
  const plot = getSentenceUnits(book.plot);
  const review = book.type === "fiction" ? {
    kind: "fiction",
    canonIds: cast,
    storySpine: book.plot,
    failedAttempt: plot.slice(0, 3).join(" "),
    resolution: plot.slice(-2).join(" ")
  } : {
    kind: "nonfiction",
    topicQuestion: book.question,
    progression: book.plot,
    synthesis: book.review
  };
  return {
    ...metadata,
    ...(metadata === together ? { readingPageProfile: "reading-room-supported" } : {}),
    cast,
    storyBibleReview: Object.freeze({ ...review, evidence: book.review, sources: Object.freeze([...book.sources]) })
  };
}

export const READING_ROOM_LEVEL_REVIEWS = Object.freeze(Object.fromEntries(books.map(book => {
  const lock = locks[book.id];
  const demand = profiles[lock.appReadingLevel];
  return [book.id, Object.freeze({
    ...lock,
    levelSystem: "literacy-guide-a-h-v1",
    reviewedAt: "2026-12-15",
    reviewMethod: "codex-full-manuscript-editorial-review",
    rationale: book.review + " " + demand,
    dimensionObservations: Object.freeze({
      syntax: demand,
      vocabulary: book.longer.length ? book.longer.join(", ") : book.pages[0].text,
      knowledge: book.theme || book.review,
      progression: book.plot,
      inference: book.question
    })
  })];
})));
