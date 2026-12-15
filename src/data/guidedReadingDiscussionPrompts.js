import books from "../content/reading-room/books.json" with { type: "json" };
import discussion from "../content/reading-room/discussion.json" with { type: "json" };
import { GUIDED_READING_DISCUSSION_PROMPTS_NEXT_STEPS } from "./guidedReadingNextStepsBooks.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_BRIGHT_IDEAS } from "./guidedReadingBrightIdeasBooks.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_WORLD_DISCOVERY } from "./guidedReadingWorldDiscoveryBooks.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_CORE } from "./guidedReadingDiscussionPrompts.core.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_SERIES } from "./guidedReadingDiscussionPrompts.series.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_WORLD } from "./guidedReadingDiscussionPrompts.world.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_WILLOW } from "./guidedReadingDiscussionPrompts.willow.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_SCIENCE } from "./guidedReadingDiscussionPrompts.science.js";
import { GUIDED_READING_DISCUSSION_PROMPTS_SMALL_STEPS } from "./guidedReadingSmallStepsBooks.js";

// The manuscript supplies the closing question and story or concept sequence.
// Each picture question was written for its sixth scene, with teacher cues
// where the image description alone would leave the relevant detail implicit.
const roomDiscussion = Object.fromEntries(books.map(book => {
  const move = discussion[book.id];
  const page = book.pages[5];
  return [book.id, Object.freeze({
    oral: Object.freeze({
      prompt: move.oralPrompt || book.question,
      listenFor: move.listenFor || book.plot
    }),
    visual: Object.freeze({
      page: page.pageNumber,
      prompt: move.visualPrompt,
      lookFor: move.lookFor || page.alt
    })
  })];
}));

// Static editorial authority. The approved 206-record source-family modules stay
// intact; Willow adds its own reviewable module. Nothing is inferred at runtime.
export const GUIDED_READING_DISCUSSION_PROMPTS = Object.freeze({
  ...roomDiscussion,
  ...GUIDED_READING_DISCUSSION_PROMPTS_CORE,
  ...GUIDED_READING_DISCUSSION_PROMPTS_SERIES,
  ...GUIDED_READING_DISCUSSION_PROMPTS_WORLD,
  ...GUIDED_READING_DISCUSSION_PROMPTS_WILLOW,
  ...GUIDED_READING_DISCUSSION_PROMPTS_SCIENCE,
  ...GUIDED_READING_DISCUSSION_PROMPTS_SMALL_STEPS,
  ...GUIDED_READING_DISCUSSION_PROMPTS_NEXT_STEPS,
  ...GUIDED_READING_DISCUSSION_PROMPTS_BRIGHT_IDEAS,
  ...GUIDED_READING_DISCUSSION_PROMPTS_WORLD_DISCOVERY
});

export function getGuidedReadingDiscussion(bookOrId) {
  const bookId = typeof bookOrId === "string" ? bookOrId : bookOrId?.id;
  return GUIDED_READING_DISCUSSION_PROMPTS[bookId] || null;
}
