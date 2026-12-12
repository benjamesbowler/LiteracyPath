// Reorder an already approved deck. No new words, awards or attempted answers.
export function workshopVisits(deck) {
  const queue = deck.slice();
  const visits = [];
  while (queue.length) {
    const first = queue.shift();
    visits.push(first);
    const matching = slot => queue.findIndex(item => item.units[slot].grapheme === first.units[slot].grapheme);
    const firstSound = matching(0);
    const vowel = queue.findIndex(item => item.units.some(unit =>
      /^[aeiou]/.test(unit.grapheme) && first.units.some(other => other.grapheme === unit.grapheme)));
    const preferred = visits.length % 4 === 1 ? [firstSound, vowel] : [vowel, firstSound];
    const index = preferred.find(n => n >= 0);
    if (index != null) visits.push(...queue.splice(index, 1));
  }
  return visits;
}

const needs = {
  bus: "We need a ride for our trip.", net: "Can we catch a butterfly?",
  pen: "Help me draw a line.", fan: "Can you blow the paper away?",
  mop: "There’s a puddle on the floor.", bed: "I need a place to sleep.",
  hat: "My head is cold.", cup: "I need a drink.", box: "Where can we put our toys?",
  map: "Which way do we go?", mat: "My feet are muddy.", lamp: "It’s dark in here.",
  flag: "Mark the finish line.", drum: "Give us a beat.", nest: "The birds need a home.",
  brush: "My hair is tangled.", clock: "What time is it?", tent: "Where can we sleep outside?"
};
const actions = {
  rest: "Who needs a rest?", park: "Who will visit the park?", fly: "Who can fly at night?",
  hang: "What goes on this peg?", plate: "What goes on the tray?", hop: "Who can jump to a leaf?",
  drive: "We need a ride.", rail: "Let’s ride the rails.", spin: "What can spin on the floor?",
  float: "What goes on the water?", grow: "Help our garden grow.", drop: "Find what goes inside."
};
export function workshopNeed(target) {
  return needs[target.word] || actions[target.action] || "Can you make this for me?";
}

// Small, non-scoring, local play preferences. Use only values in the
// current curriculum; never write content from the pupil or a response log.
export function readValleyChoice(key, allowed) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? allowed.filter(id => saved.includes(id)) : [];
  } catch { return []; }
}

export function rememberValleyChoice(key, ids) {
  try { localStorage.setItem(key, JSON.stringify([...new Set(ids)])); }
  catch { /* Optional choices can stay in memory when storage is unavailable. */ }
}

export function revisitWord(deck, word) {
  if (!word || deck[0] === word) return deck;
  return [deck[0], word, ...deck.slice(1).filter(item => item !== word)];
}

export const gardenRows = {
  easy: [["mat", "map", "mop"], ["cat", "cap", "cup"], ["pig", "pin", "pan"]],
  medium: [["coat", "boat", "boot"], ["song", "sing", "ring"], ["ship", "chip", "chin"]],
  hard: [["lunch", "bunch", "bench"], ["shirt", "short", "sport"], ["bright", "fright", "flight"]]
};
