// Only for discovery and confirmation. Keep the published title, its
// recording, its review fingerprint and all IDs unchanged.
const topics = new Map([
  ["gr-a-28", "Colors outside"],
  ["gr-a-29", "Hands at work"],
  ["gr-b-34", "Follow the red dot"],
  ["gr-c-37", "Ice, liquid and vapor"],
  ["gr-c-39", "Roofs and signs"],
  ["gr-d-43", "Caring for myself"],
  ["gr-d-45", "Earth and its neighbors"],
  ["first-facts-level-a-01-colors", "Color pairs"],
  ["first-facts-level-a-04-water", "Living things"],
  ["first-facts-level-a-09-hot-and-cold", "Ice and soup"],
  ["first-facts-level-a-10-shapes", "Around the room"],
  ["first-facts-level-a-15-baby-animals", "Growing bigger"],
  ["first-facts-level-a-18-my-body", "Clap and run"],
  ["first-facts-level-a-19-day-and-night", "A pond at sunset"],
  ["first-facts-level-a-20-space", "Mars and Saturn"],
  ["first-facts-a-06-baby-animals", "Parents and young"],
  ["first-facts-a-14-hot-and-cold", "Feeling temperature"],
  ["first-facts-a-18-the-moon", "Reflected light"],
  ["first-facts-a-19-day-and-night", "A day at home"],
  ["first-facts-a-22-staying-healthy", "Food, play and rest"],
  ["first-facts-a-23-my-body", "Balance and protection"],
  ["level-c-nonfiction-04-the-moon", "Rocks and craters"]
]);

export function discoveryTitle(book) {
  const topic = topics.get(book?.id);
  return topic ? `${book.title} · ${topic}` : book?.title || "";
}
