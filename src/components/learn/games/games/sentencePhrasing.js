// The first breath group of each recorded Hopscotch sentence. Keep a saved
// sentence outside this set whole, rather than guessing a grammatical break.
const openings = [
  "The cat sat", "I see", "The sun", "She has", "They went", "A crab hid",
  "The owl hunts", "Seeds need water and sun", "We can", "Can you see",
  "The hen", "My dog", "The pig", "The fox sat", "Is the bug", "My friend Ben",
  "Where is", "The frog", "The stars shine", "She drinks", "I put on my coat",
  "Look out", "The king", "The ship sails", "Can the crab", "I clap my hands",
  "We went", "The knight rode his horse", "How many planets", "The rocket flew",
  "On Monday", "Their dragon sleeps", "The wizard kept his wand", "We saw two stars",
  "Our robot Max beeps", "The rocket", "The dragon flew over there",
  "That spell was too tricky", "The astronauts", "The owl flew highest",
  "We sailed our boat", "Could a robot"
];

export function hopPhrases(sentence, nextIndex, fade) {
  const opening = openings.find(start => sentence.startsWith(start + " "));
  if (!opening) return [sentence];
  const first = opening.split(" ");
  const second = sentence.slice(opening.length + 1).split(" ");
  if (!fade) return [opening, second.join(" ")];
  // Keep any words already placed. Only the unbuilt part of the current
  // phrase fades and punctuation stays visible.
  const inFirst = nextIndex < first.length;
  const masked = inFirst ? first : second;
  for (let i = inFirst ? nextIndex : nextIndex - first.length; i < masked.length; i++) {
    masked[i] = masked[i].replace(/[^.?!]+/, "___");
  }
  return [first.join(" "), second.join(" ")];
}

// Position contrasts are a worked example, shown only after settlement.
// Names stay capitalised wherever they sit in the sentence.
const examples = {
  The: "Can you see the sun?", We: "Can we hop?", My: "Where is my hat?",
  They: "Did they go to the park?", Ben: "Ben has a kite.", Max: "Max is our robot.",
  Monday: "Monday is a school day.", Silver: "Silver River is a place."
};
export function repairExample(answer) {
  const text = examples[answer];
  if (!text) return null;
  const at = text.toLowerCase().split(" ").indexOf(answer.toLowerCase());
  if (at < 0) return null;
  const words = text.split(" ");
  return { before: words.slice(0, at).join(" "), word: words[at], after: words.slice(at + 1).join(" ") };
}

export function authenticRepairOptions(fixes) {
  return fixes.map(fix => fix.kind === "capital" && examples[fix.answer]
    ? { ...fix, options: [fix.answer, fix.answer.toLowerCase()] } : fix);
}
