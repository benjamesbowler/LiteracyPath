import { getPreferredPhonemeAudioPath } from "./phonemeAudioBank.js";

export const cvcWordFamilies = [
  {
    id: "at",
    rime: "at",
    vowel: "a",
    buildWords: ["cat", "bat", "hat"],
    magicSwaps: ["cat", "bat", "hat"],
    distractorLetters: ["d", "p"]
  },
  {
    id: "ap",
    rime: "ap",
    vowel: "a",
    buildWords: ["map", "cap", "nap"],
    magicSwaps: ["map", "cap", "nap"],
    distractorLetters: ["b", "d"]
  },
  {
    id: "ig",
    rime: "ig",
    vowel: "i",
    buildWords: ["pig", "dig", "wig"],
    magicSwaps: ["pig", "dig", "wig"],
    distractorLetters: ["s", "m"]
  },
  {
    id: "in",
    rime: "in",
    vowel: "i",
    buildWords: ["pin", "fin", "bin"],
    magicSwaps: ["pin", "fin", "bin"],
    distractorLetters: ["s", "m"]
  },
  {
    id: "ot",
    rime: "ot",
    vowel: "o",
    buildWords: ["pot", "hot", "dot"],
    magicSwaps: ["pot", "hot", "dot"],
    distractorLetters: ["m", "s"]
  },
  {
    id: "ug",
    rime: "ug",
    vowel: "u",
    buildWords: ["bug", "mug", "dug"],
    magicSwaps: ["bug", "mug", "dug"],
    distractorLetters: ["s", "t"]
  },
  {
    id: "un",
    returnWord: "run",
    rime: "un",
    vowel: "u",
    buildWords: ["sun", "bun"],
    magicSwaps: ["sun", "bun"],
    distractorLetters: ["m", "d"]
  },
  {
    id: "ut",
    rime: "ut",
    vowel: "u",
    buildWords: ["nut", "cut", "hut"],
    magicSwaps: ["nut", "cut", "hut"],
    distractorLetters: ["b", "d"]
  },
  {
    id: "et",
    rime: "et",
    vowel: "e",
    buildWords: ["net", "wet", "jet"],
    magicSwaps: ["net", "wet", "jet"],
    returnWord: "vet",
    distractorLetters: ["b", "m"]
  },
  {
    id: "en",
    rime: "en",
    vowel: "e",
    buildWords: ["hen", "pen", "ten"],
    magicSwaps: ["hen", "pen", "ten"],
    returnWord: "den",
    distractorLetters: ["b", "m"]
  }
];

// Pin this choice when a visit starts. Hydrating more completions must
// never change the tiles or the word behind an unfinished response.
export function cvcVisitPlan(family, progress = {}) {
  const replay = progress[family.id] === "completed";
  return {
    version: 1,
    includeReturnWord: replay && Boolean(family.returnWord),
    contrast: replay && ["in", "en"].includes(family.id)
      && progress.in === "completed" && progress.en === "completed"
  };
}

export function familyForCvcVisit(family, plan) {
  if (!plan) return family;
  const extra = plan.includeReturnWord && family.returnWord ? [family.returnWord] : [];
  return { ...family, buildWords: [...family.buildWords, ...extra],
    magicSwaps: [...family.magicSwaps, ...extra], contrast: plan.contrast };
}

export function cvcBuildDistractors(family, word) {
  // Retain one consonant distractor. Only introduce the other vowel
  // after the learner has practised both pin and pen.
  if (family.contrast && ["pin", "pen"].includes(word)) {
    return [family.distractorLetters[0], word === "pin" ? "e" : "i"];
  }
  return family.distractorLetters;
}

export function getGraphemeAudioPath(letter, vowel = "") {
  const normalizedLetter = String(letter || "").toLowerCase();
  const normalizedVowel = String(vowel || "").toLowerCase();
  return getPreferredPhonemeAudioPath(normalizedVowel || normalizedLetter);
}

// Reviewed grapheme boundaries for the current Word Workshop curriculum.
// A new word must author its units here before it can become a playable model.
const CVC_WORD_GRAPHEMES = {
  cat: ['c', 'a', 't'], bat: ['b', 'a', 't'], hat: ['h', 'a', 't'],
  map: ['m', 'a', 'p'], cap: ['c', 'a', 'p'], nap: ['n', 'a', 'p'],
  pig: ['p', 'i', 'g'], dig: ['d', 'i', 'g'], wig: ['w', 'i', 'g'],
  pin: ['p', 'i', 'n'], fin: ['f', 'i', 'n'], bin: ['b', 'i', 'n'],
  pot: ['p', 'o', 't'], hot: ['h', 'o', 't'], dot: ['d', 'o', 't'],
  bug: ['b', 'u', 'g'], mug: ['m', 'u', 'g'], dug: ['d', 'u', 'g'],
  sun: ['s', 'u', 'n'], bun: ['b', 'u', 'n'],
  nut: ['n', 'u', 't'], cut: ['c', 'u', 't'], hut: ['h', 'u', 't'],
  net: ['n', 'e', 't'], wet: ['w', 'e', 't'], jet: ['j', 'e', 't'],
  hen: ['h', 'e', 'n'], pen: ['p', 'e', 'n'], ten: ['t', 'e', 'n'],
  vet: ['v', 'e', 't'], den: ['d', 'e', 'n'], run: ['r', 'u', 'n']
};

export function getCvcWordGraphemes(word) {
  const normalized = String(word || '').toLowerCase();
  const units = CVC_WORD_GRAPHEMES[normalized];
  if (!units || units.join('') !== normalized) throw new Error(`Missing authored Word Workshop graphemes: ${normalized}`);
  return [...units];
}
