// Deterministic worksheet generator for the EL Skills Block cycles.
//
// Pure + deterministic: the SAME (cycleId, type, pages) recipe always produces
// the SAME worksheet, so a saved recipe in the bank re-downloads identically.
// Output is a self-contained printable HTML document (browser "Save as PDF").
//
// Every exercise is built from THE CYCLE'S OWN content - its focus letters,
// its example words, its sight words and its spelling patterns - and
// only ever tests against material taught by that point in the curriculum,
// so no two cycles print the same worksheet.
import { elSkillsBlockCycles, LETTER_EXAMPLES } from "../../data/elSkillsBlockCycles.js";
import { longVowelCycle } from "../../data/longVowelCycles.js";
import { cycleSpellingExtension } from "../../data/cycleSpellingExtensions.js";
import { cycleOptionLabel } from "../cycleTitles.js";
import { shuffleAnswerPositions } from "../answerPositionShuffle.js";
import { getChildWordAsset } from "../../data/childAssets.js";
import { makePictureCrossword } from "./pictureCrossword.js";
import { WORKSHEET_CHARACTER_ART } from "./worksheetCharacterArt.js";
import { WORKSHEET_PRINT_FONT } from "./worksheetPrintFont.js";
import { openHtmlDocument } from "../openHtmlDocument.js";

export const WORKSHEET_TYPES = [
  { id: "characterColouring", label: "Character colour by word", category: "colouring", format: "Colour", blurb: "Read the word code and colour Muddy, Chompy, Pip, Fluff, Chips and Socks." },
  { id: "crossword", label: "Picture crossword", category: "puzzles", format: "Puzzle", blurb: "Name the pictures and fill a small connected crossword, one letter per box." },
  { id: "pictureMatching", label: "Picture and word matching", category: "practice", format: "Match", blurb: "Match, choose and spell familiar pictured words with less help on each page." },
  { id: "writingPractice", label: "Read, draw and write", category: "practice", format: "Write", blurb: "Use a word, draw an idea and write on roomy handwriting guides." },
  { id: "wordTracing", label: "Word tracing", category: "practice", format: "Trace", blurb: "Follow a clear word model, trace, copy and then write from memory." },
  { id: "sentenceBuilder", label: "Sentence builder", category: "practice", format: "Write", blurb: "Read a model, order sentence strips and write your own sentence." },
  { id: "letterFormation", label: "Letter formation", category: "practice", format: "Write", blurb: "Trace and write the cycle's focus letters, then hunt for them." },
  { id: "wordBuilding", label: "Word building", category: "practice", format: "Write", blurb: "Read, complete and build words made from the cycle's sounds." },
  { id: "sightWords", label: "Sight words", category: "practice", format: "Write", blurb: "Trace, find and use the cycle's high-frequency words in real sentences." },
  { id: "soundSpelling", label: "Sound spelling practice", category: "practice", format: "Write", blurb: "Read, sort and complete words with the additional spellings taught in this cycle." },
  { id: "patternFluency", label: "Pattern and fluency", category: "practice", format: "Read", blurb: "Sort and read words that use this cycle's spelling patterns." },
  { id: "wordSearch", label: "Word search", category: "puzzles", format: "Puzzle", blurb: "Find cycle words in a print-friendly grid, then read and write them." },
  { id: "letterColouring", label: "Colour the letters", category: "colouring", format: "Colour", blurb: "Colour, trace and spot the cycle's focus letters or graphemes." },
  { id: "sightWordColouring", label: "Colour the sight words", category: "colouring", format: "Colour", blurb: "Use colour, dots and stripes to notice and remember high-frequency words." },
  { id: "cutAndSort", label: "Cut and sort", category: "crafts", format: "Cut", blurb: "Cut out word or letter cards and sort them by a visible spelling rule." },
  { id: "matchingCards", label: "Matching cards", category: "crafts", format: "Cut", blurb: "Make a set of cycle-matched cards for pairs, memory and quick reading." },
  { id: "miniBook", label: "Foldable mini-book", category: "crafts", format: "Fold", blurb: "Cut and fold a small read, trace and write book for this cycle." },
  { id: "rollAndRead", label: "Roll and read", category: "games", format: "Game", blurb: "Roll a die, read the matching row and record each completed round." }
];

export const WORKSHEET_CATEGORIES = [
  { id: "all", label: "All activities" },
  { id: "practice", label: "Core practice" },
  { id: "puzzles", label: "Puzzles" },
  { id: "colouring", label: "Colouring" },
  { id: "crafts", label: "Cut and make" },
  { id: "games", label: "Games" }
];

function isFluencyCycle(cycle) {
  return (cycle?.cycleNumber || 0) >= 25;
}

// Which worksheet types make sense for a given cycle.
export function availableWorksheetTypes(cycle) {
  if (!cycle) return [];
  const ids = ["characterColouring", "writingPractice", "wordTracing", "sentenceBuilder"];
  const hasRealLetters = !isFluencyCycle(cycle) && focusCards(cycle).length > 0;
  if (hasRealLetters) ids.push("letterFormation");
  // A word-building sheet must not ask a child to spell with untaught letters.
  // Early cycles may not yet have two decodable words with unambiguous picture
  // cues, so word building starts only when both the spelling and image contract
  // can be met.
  if (hasRealLetters && cycle.cycleNumber !== 24 && pictureWordPool(cycle).length >= 2) ids.push("wordBuilding");
  if ((cycle.highFrequencyWords || []).length > 0) ids.push("sightWords");
  if (cycleSpellingExtension(cycle.cycleNumber)) ids.push("soundSpelling");
  if (isFluencyCycle(cycle) || longVowelCycle(cycle.cycleNumber)) ids.push("patternFluency");
  if (pictureWordPool(cycle).length >= 3) ids.push("pictureMatching");
  if (Array.from({ length: 6 }, (_, page) => makePictureCrossword(pictureWordPool(cycle, page)).placements.length >= 2).every(Boolean)) ids.push("crossword");
  if (wordSearchPool(cycle).length >= 4) ids.push("wordSearch");
  if (hasRealLetters) ids.push("letterColouring");
  if ((cycle.highFrequencyWords || []).length > 0) ids.push("sightWordColouring");
  ids.push("cutAndSort", "matchingCards", "miniBook", "rollAndRead");
  return WORKSHEET_TYPES.filter(t => ids.includes(t.id)).map(t => t.id);
}

export function getWorksheetCycle(cycleId) {
  return elSkillsBlockCycles.find(c => c.id === cycleId) || null;
}

// Cycles a teacher can pick from (numbered cycles only). Each option carries
// its own finished label so the picker never has to re-derive one.
export function worksheetCycleOptions() {
  return elSkillsBlockCycles
    .filter(c => c.cycleNumber)
    .map(c => ({
      id: c.id,
      cycleNumber: c.cycleNumber,
      title: c.title,
      label: cycleOptionLabel(c)
    }));
}

// Every cycle picker in the app names what the cycle covers ("Cycle 2 · Tt and
// Ss"), never a bare "Cycle 2" - most cycle titles in the curriculum data carry
// no topic, so the topic is derived from the cycle's own focus letters.
// Callers may pass a picker option or a whole cycle record; when the caller
// only has the option shape, the full record is looked up for its letters.
export function worksheetCycleLabel(cycle = {}) {
  if (cycle.label) return cycle.label;
  const full = (cycle.focusLetters || cycle.reviewLetters)
    ? cycle
    : (cycle.id ? getWorksheetCycle(cycle.id) : null) || cycle;
  return cycleOptionLabel(full);
}

// ── Curriculum-aware content selectors (all deterministic) ───────────────────
const VOWELS = new Set(["a", "e", "i", "o", "u"]);
const CVC_POOL = [
  "ant", "can", "cap", "man", "dad", "mum", "pat", "sad", "fat", "hat", "bat", "rat", "cat", "map", "bag", "tap", "ham", "van", "mat", "sat", "pan", "fan",
  "bed", "ten", "net", "peg", "hen", "wet", "pet", "leg", "red", "men",
  "pig", "sit", "lip", "fin", "win", "dig", "pin", "bin", "hit", "zip",
  "dog", "hop", "pot", "mop", "log", "cot", "top", "pop", "fog", "box",
  "sun", "bug", "cup", "mud", "run", "hut", "bus", "nut", "rug", "jug"
];

// Consonant digraphs are added only after that exact grapheme is taught.
// Whole-word examples such as goat/boat are initial-sound teaching cues, not
// permission to ask beginners to decode untaught vowel teams.
const DIGRAPH_WORDS = {
  sh: ["ship", "shop", "shed", "shut", "fish", "dish"],
  ch: ["chin", "chat", "chip", "chop", "much", "rich"],
  th: ["thin", "moth", "bath"],
  wh: ["whip", "wham", "when", "whiz"],
  nk: ["tank", "ink", "sink", "mink", "wink"],
  ng: ["ring", "king", "wing", "sing", "song", "bang", "long", "hang"]
};

// These repository images are unsuitable as small worksheet cues: they either
// print the answer in the artwork, represent an abstract word through a busy
// scene, or have more than one ordinary label at cue size.
const WORKSHEET_IMAGE_EXCLUSIONS = new Set(["bank", "pink", "sat", "six", "thin", "think", "who"]);

function focusCards(cycle) {
  const cards = (cycle.focusLetters || []).length ? cycle.focusLetters : cycle.reviewLetters || [];
  return cards
    .flatMap(card => {
      const grapheme = card.grapheme || card.spelling || "";
      const rawSpelling = (card.spelling || "").toLowerCase().trim();
      // Legacy review cards store Aa as spelling "aa", Mm as "mm", and so
      // forth. That represents capital/lowercase forms, not a doubled grapheme.
      const isCasePair = /^[A-Z][a-z]$/.test(grapheme) && grapheme[0].toLowerCase() === grapheme[1];
      if (isCasePair) return [{
        grapheme,
        sound: card.sound || "",
        spelling: grapheme[1]
      }];
      // Cycle 24 stores the fizzle-letter spellings in one curriculum field.
      // Expand that field so ff, ss, zz and ll remain separate grapheme cards.
      const spellings = rawSpelling.split(/\s+/).filter(Boolean);
      return spellings.map(spelling => ({
        grapheme: spellings.length > 1 ? spelling : grapheme,
        sound: card.sound || "",
        spelling
      }));
    })
    .filter(card => /^[a-z]{1,2}$/.test(card.spelling));
}

// Single letters the child has been TAUGHT by the end of this cycle. Hunts and
// distractors never use letters the class has not met yet.
function taughtLettersThrough(cycleNumber) {
  const taught = [];
  for (const cycle of elSkillsBlockCycles) {
    if (!cycle.cycleNumber || cycle.cycleNumber > cycleNumber) continue;
    for (const item of cycle.focusLetters || []) {
      const spellings = (item.spelling || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
      for (const spelling of spellings) {
        if (/^[a-z]{1,2}$/.test(spelling) && !taught.includes(spelling)) taught.push(spelling);
      }
    }
  }
  return taught;
}

// Words made only of taught letters, preferring words that USE a focus letter.
function cycleWords(cycle) {
  const longVowel = longVowelCycle(cycle.cycleNumber);
  if (longVowel) return longVowel.spellings.flatMap(pattern => pattern.words);
  const cards = focusCards(cycle);
  const taught = new Set(taughtLettersThrough(cycle.cycleNumber || 1));
  const usesTaught = word => word.split("").every(ch => taught.has(ch));
  const permittedWords = new Set([...CVC_POOL, ...Object.entries(DIGRAPH_WORDS).filter(([grapheme]) => taught.has(grapheme)).flatMap(([, words]) => words)]);
  const fromExamples = cards
    .flatMap(card => LETTER_EXAMPLES[card.spelling] || [])
    .filter(word => permittedWords.has(word));
  const seen = [];
  // 1) Focus-letter example words fully decodable with taught letters.
  for (const word of fromExamples) if (usesTaught(word) && !seen.includes(word)) seen.push(word);
  // 2) CVC words that use a focus letter and only taught letters.
  const focusSet = new Set(cards.map(c => c.spelling));
  for (const word of permittedWords) {
    if (seen.length >= 10) break;
    if (usesTaught(word) && word.split("").some(ch => focusSet.has(ch)) && !seen.includes(word)) seen.push(word);
  }
  // 3) Fill from any other CVC words composed only of taught letters.
  for (const word of CVC_POOL) if (seen.length < 8 && usesTaught(word) && !seen.includes(word)) seen.push(word);
  return seen;
}

function sightWords(cycle) {
  const own = [];
  for (const w of cycle.highFrequencyWords || []) {
    const clean = String(w).toLowerCase();
    if (clean && !own.includes(clean)) own.push(clean);
  }
  return own;
}

// "I" is always written as a capital - never teach children to trace "i".
function displayWord(word) {
  return word === "i" ? "I" : word;
}

// Sight words from EARLIER cycles only - used as hunt-grid distractors.
function earlierSightWords(cycle) {
  const words = [];
  for (const other of elSkillsBlockCycles) {
    if (!other.cycleNumber || other.cycleNumber >= (cycle.cycleNumber || 1)) continue;
    for (const w of other.highFrequencyWords || []) {
      const clean = String(w).toLowerCase();
      if (clean && !words.includes(clean)) words.push(clean);
    }
  }
  return words;
}

// One real cloze sentence per sight word in the curriculum (K-level language).
const HFW_SENTENCES = {
  am: "I ___ six.",
  i: "___ can hop and run.",
  a: "I see ___ cat.",
  the: "Please shut ___ door.",
  an: "I see ___ ant on the log.",
  and: "Mum ___ I hop.",
  is: "The cat ___ on the mat.",
  of: "I see a lot ___ ants.",
  go: "We ___ to the park.",
  no: "\"___, not yet!\" said Mum.",
  so: "I am ___ happy.",
  do: "We ___ our best.",
  my: "This is ___ red hat.",
  to: "We run ___ the bus.",
  into: "The frog hops ___ the pond.",
  said: "\"Hop in!\" ___ Dad.",
  not: "The cat is ___ big.",
  that: "Look at ___ big dog!",
  he: "___ is my dad.",
  me: "Come and sit with ___.",
  she: "___ is my mum.",
  are: "We ___ at school.",
  as: "Run ___ fast as you can.",
  you: "Can ___ see the sun?",
  see: "I can ___ a little bug.",
  was: "The dog ___ wet.",
  for: "This hat is ___ you.",
  or: "Is it red ___ blue?",
  her: "The bag belongs to Mum. It is ___ bag.",
  his: "The cap belongs to Dad. It is ___ cap.",
  this: "___ is my pet hen.",
  with: "I dig ___ my dad.",
  your: "Is this ___ cup?",
  good: "The cake is so ___.",
  look: "___ at the stars!",
  all: "We ___ like to sing.",
  says: "Mum ___ it is bedtime.",
  they: "___ run to the bus.",
  each: "___ pal gets a turn.",
  like: "I ___ to hop and skip.",
  little: "The bug is so ___.",
  from: "This gift is ___ Gran.",
  have: "I ___ a red hat.",
  more: "Can I have some ___?",
  about: "This book is ___ dogs.",
  out: "The sun came ___.",
  put: "___ the cup on the mat.",
  be: "I will ___ six soon.",
  get: "Can you ___ the ball?",
  very: "The hill is ___ big.",
  what: "___ is in the box?",
  when: "___ do we eat?",
  who: "___ is at the door?",
  does: "___ the dog like ham?",
  goes: "The bus ___ up the hill.",
  only: "I have ___ one pet.",
  other: "Where is my ___ sock?",
  off: "The cat got ___ the mat.",
  which: "___ hat do you like?",
  again: "Let's play ___!",
  day: "It is a sunny ___.",
  say: "What did you ___?",
  by: "The cat sat ___ the door.",
  why: "___ is the sky blue?",
  try: "I will ___ my best.",
  first: "I am ___ in line.",
  friend: "You are my best ___.",
  half: "I ate ___ of the plum."
};

// A sight word keeps its normal form in a word list, but takes a capital
// when it opens a sentence. Mark the authored blank, never a substring of
// another word (for example, "he" inside "the").
function sentenceTargetWord(word) {
  const shown = displayWord(word);
  return /^["“\s]*___/.test(HFW_SENTENCES[word] || "") ? shown[0].toUpperCase() + shown.slice(1) : shown;
}

function sentenceText(word) {
  return HFW_SENTENCES[word]?.replace("___", sentenceTargetWord(word));
}

function markedSentence(word) {
  const [before, after] = HFW_SENTENCES[word].split("___");
  return `${esc(before)}<b>${esc(sentenceTargetWord(word))}</b>${esc(after)}`;
}

// ── Fluency cycle data (25-27): each cycle drills ITS OWN pattern ─────────────
const CYCLE_PATTERNS = {
  24: [
    { label: "end with -ff", yes: ["off", "puff", "huff", "cuff"], no: ["sun", "map", "run", "top"] },
    { label: "end with -ss", yes: ["mess", "kiss", "moss", "hiss"], no: ["cat", "dog", "hen", "rug"] },
    { label: "end with -zz", yes: ["buzz", "fizz", "jazz", "fuzz"], no: ["bed", "cup", "log", "fan"] },
    { label: "end with -ll", yes: ["bell", "fill", "hill", "doll"], no: ["pig", "net", "van", "red"] }
  ],
  25: [
    { label: "end with -ay", yes: ["day", "say", "may", "play", "stay", "way"], no: ["sun", "map", "run", "top"] },
    { label: "end with -ll", yes: ["ball", "fall", "call", "tall", "bell", "fill"], no: ["bat", "mop", "net", "pin"] }
  ],
  26: [
    { label: "end with y", yes: ["by", "my", "why", "try", "fly", "sky"], no: ["bed", "cup", "ten", "log"] },
    { label: "have -ng", yes: ["ring", "king", "song", "bang", "hang", "long"], no: ["rat", "pig", "red", "tap"] }
  ],
  27: [
    { label: "end with -ck", yes: ["duck", "sock", "kick", "lock", "back", "pick"], no: ["dog", "sun", "ten", "fan"] },
    { label: "start with sh", yes: ["ship", "shop", "shed", "shell", "shut", "shin"], no: ["pig", "top", "bed", "map"] }
  ]
};
const CYCLE_CHAINS = {
  25: [["day", "say", "way", "may"], ["man", "mat", "map", "cap"]],
  26: [["my", "by", "be", "he"], ["pig", "pin", "pan", "pat"]],
  27: [["sat", "sit", "sip", "lip"], ["hot", "hop", "top", "tap"]]
};

// Deterministic rotation so each page differs without randomness.
function rotate(list, by) {
  if (!list.length) return list;
  const n = ((by % list.length) + list.length) % list.length;
  return [...list.slice(n), ...list.slice(0, n)];
}

function uniqueTokens(values) {
  const seen = new Set();
  return values.filter(value => {
    const clean = String(value || "").trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function cyclePatternWords(cycle) {
  return (CYCLE_PATTERNS[cycle.cycleNumber] || [])
    .flatMap(pattern => [...pattern.yes, ...pattern.no]);
}

function cumulativeSightWords(cycle) {
  return uniqueTokens([...sightWords(cycle), ...earlierSightWords(cycle).reverse()]);
}

// A shared, cycle-owned token shelf for the printable games and crafts. Current
// cycle content always comes first; review material only fills spare spaces.
function activityTokens(cycle) {
  return uniqueTokens([
    ...focusCards(cycle).map(card => card.spelling),
    ...sightWords(cycle).map(displayWord),
    ...cycleWords(cycle),
    ...cyclePatternWords(cycle),
    ...earlierSightWords(cycle).reverse().map(displayWord)
  ]).filter(token => /^[a-z]{1,8}$/i.test(token));
}

function wordSearchPool(cycle) {
  return uniqueTokens([
    ...sightWords(cycle).map(displayWord),
    ...cycleWords(cycle),
    ...cyclePatternWords(cycle),
    ...earlierSightWords(cycle).reverse().map(displayWord)
  ]).filter(token => /^[a-z]{2,8}$/i.test(token));
}

function wordImage(word) {
  if (WORKSHEET_IMAGE_EXCLUSIONS.has(word)) return "";
  const asset = getChildWordAsset(word) || {};
  return asset.image || "";
}

const IMAGE_MIME_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml"
};

function imageMimeType(source, suppliedType = "") {
  if (suppliedType.startsWith("image/")) return suppliedType;
  if (suppliedType) return "";
  const extension = source.split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
  return IMAGE_MIME_TYPES[extension] || "";
}

function bytesToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  // Avoid spreading a whole image into one call: large argument lists can
  // overflow the browser stack.
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

// The worksheet itself is opened from a temporary Blob URL. Embed every image
// before navigating that print window so the browser/PDF engine never has to
// resolve late site-relative requests from a temporary document.
export async function embedWorksheetImages(html, { fetchImpl = globalThis.fetch } = {}) {
  if (typeof fetchImpl !== "function") throw new Error("Worksheet pictures cannot be loaded in this browser.");
  const sources = [...new Set([...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)].map(match => match[1]))];
  if (!sources.length) return html;

  const embedded = await Promise.all(sources.map(async source => {
    const response = await fetchImpl(source, { credentials: "same-origin", cache: "force-cache" });
    if (!response?.ok) throw new Error(`Worksheet picture could not be loaded: ${source}`);
    const blob = await response.blob();
    const mimeType = imageMimeType(source, blob.type || "");
    if (!mimeType) throw new Error(`Worksheet picture has an unsupported file type: ${source}`);
    return [source, `data:${mimeType};base64,${bytesToBase64(await blob.arrayBuffer())}`];
  }));

  const sourceMap = new Map(embedded);
  return html.replace(/(<img\b[^>]*\bsrc=")([^"]+)(")/gi, (whole, before, source, after) => {
    const dataUrl = sourceMap.get(source);
    return dataUrl ? `${before}${dataUrl}${after}` : whole;
  });
}

// ── HTML helpers ─────────────────────────────────────────────────────────────
function esc(value) {
  return String(value).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

function pageHeader(cycle, typeLabel) {
  const vowel = longVowelCycle(cycle.cycleNumber);
  const extension = cycleSpellingExtension(cycle.cycleNumber);
  const heading = vowel && extension
    ? `Cycle ${cycle.cycleNumber} · ${vowel.topic} and ${extension.spellings.map(card => card.display).join(", ")}`
    : worksheetCycleLabel(cycle);
  return `<div class="ws-head">
    <div class="ws-name">Name: <span class="ws-line"></span> &nbsp; Date: <span class="ws-line short"></span></div>
    <div class="ws-meta"><strong>${esc(heading)}</strong> <span class="ws-type">${esc(typeLabel)}</span></div>
  </div>`;
}

function traceLines(count = 2) {
  return `<div class="ws-write">${Array.from({ length: count }, () => '<div class="ws-rule"></div>').join("")}</div>`;
}

// Letter hunt: 24 letters where the target is GUARANTEED to appear exactly six
// times among letters the class has already been taught.
function letterHunt(cycle, target, page) {
  const taught = taughtLettersThrough(cycle.cycleNumber || 1).filter(l => l !== target);
  const fillers = taught.length ? taught : [target === "a" ? "m" : "a"];
  const cells = [];
  for (let i = 0; i < 24; i += 1) {
    // Deterministic scatter: target lands on 6 pseudo-scattered positions.
    const isTarget = (i * 5 + page * 3) % 4 === 1;
    cells.push(isTarget ? target : fillers[(i + page) % fillers.length]);
  }
  // Guarantee exactly six targets even if the scatter formula drifts.
  let count = cells.filter(c => c === target).length;
  for (let i = 0; count < 6 && i < 24; i += 1) {
    if (cells[i] !== target) { cells[i] = target; count += 1; }
  }
  for (let i = 23; count > 6 && i >= 0; i -= 1) {
    if (cells[i] === target) { cells[i] = fillers[i % fillers.length]; count -= 1; }
  }
  return cells;
}

// Picture row: circle the pictures that start with the focus sound.
function startSoundPictures(cycle, card, page) {
  if (!card) return "";
  const targets = rotate((LETTER_EXAMPLES[card.spelling] || []).filter(w => wordImage(w)), page).slice(0, 2);
  if (!targets.length) return "";
  const taught = taughtLettersThrough(cycle.cycleNumber || 1).filter(l => l !== card.spelling);
  const decoys = [];
  for (const letter of rotate(taught, page + 1)) {
    if (decoys.length >= 2) break;
    const candidate = (LETTER_EXAMPLES[letter] || []).find(w => wordImage(w) && !targets.includes(w));
    if (candidate) decoys.push(candidate);
  }
  if (decoys.length < 2) return "";
  const items = rotate([...targets, ...decoys], page).map(word =>
    `<span class="ws-pic"><img src="${esc(wordImage(word))}" alt="${esc(word)}"/></span>`).join("");
  return `<div class="ws-block" data-task-kind="initial-sound-pictures" data-task-id="initial-${esc(card.spelling)}-${page}" data-answer="${esc(targets.join("|"))}">
      <div class="ws-block-title small ws-instruction">Circle the pictures that start with the <b class="ws-school-model">${esc(card.spelling)}</b> sound.</div>
      <div class="ws-pics">${items}</div>
    </div>`;
}

function childSoundExample(card) {
  const example = (LETTER_EXAMPLES[card.spelling] || []).find(word => word.startsWith(card.spelling))
    || (LETTER_EXAMPLES[card.spelling] || [])[0]
    || "";
  return example ? `as in ${example}` : `Say the ${card.spelling} sound`;
}

export const WORKSHEET_PAGE_STAGES = [
  { id: "model", label: "Watch and try", purpose: "Look at the example. Then have a go." },
  { id: "guided", label: "Try with help", purpose: "Use the clue to help you." },
  { id: "discriminate", label: "Pick the right one", purpose: "Choose or match the right answer." },
  { id: "construct", label: "Make it", purpose: "Finish it or make it yourself." },
  { id: "transfer", label: "Use it", purpose: "Use what you know in a new way." },
  { id: "retrieve", label: "Remember it", purpose: "Have a go on your own. Then check your work." }
];

function stageFor(page) {
  return WORKSHEET_PAGE_STAGES[page % WORKSHEET_PAGE_STAGES.length];
}

function traceCardRows(cards, page, lineCount = 2) {
  return cards.slice(0, 2).map((card, index) => {
    const big = card.spelling.length === 1 ? `${card.spelling.toUpperCase()}${card.spelling}` : card.spelling;
    const trace = Array.from({ length: 4 }, () => `<span class="ws-trace ws-school-model">${esc(big)}</span>`).join("");
    return `<div class="ws-block" data-task-kind="letter-trace" data-task-id="trace-${esc(card.spelling)}-${page}-${index}" data-answer="${esc(big)}">
      <div class="ws-block-title ws-school-model">${esc(big)} <span class="ws-sound">${esc(childSoundExample(card))}</span></div>
      <div class="ws-trace-row">${trace}</div>
      ${traceLines(lineCount)}
    </div>`;
  }).join("");
}

function letterHuntBlock(cycle, target, page) {
  const hunt = letterHunt(cycle, target, page);
  const huntHtml = hunt.map(l => `<span>${esc(page % 2 === 0 ? l.toUpperCase() : l)}</span>`).join("");
  const display = page % 2 === 0 ? target.toUpperCase() : target;
  return `<div class="ws-block" data-task-kind="letter-hunt" data-task-id="hunt-${esc(target)}-${page}" data-answer="${esc(display)}">
      <div class="ws-block-title small ws-instruction">Circle every <b>${esc(display)}</b>. There are 6.</div>
      <div class="ws-find">${huntHtml}</div>
    </div>`;
}

function capitalLowercaseMatchBlock(cycle, cards, page) {
  const taught = taughtLettersThrough(cycle.cycleNumber || 1);
  const letters = [...new Set([...cards.map(card => card.spelling), ...rotate(taught, page)])]
    .filter(letter => /^[a-z]$/.test(letter))
    .slice(0, 4);
  if (letters.length < 2) return letterHuntBlock(cycle, cards[0]?.spelling || "a", page);
  const answers = rotate(letters, 1);
  return `<div class="ws-block" data-task-kind="capital-lowercase-match" data-task-id="case-match-${cycle.cycleNumber}-${page}">
      <div class="ws-block-title small ws-instruction">Draw a line from each capital letter to its small letter.</div>
      <div class="ws-match">
        <div>${letters.map(letter => `<span data-answer="${esc(letter)}">${esc(letter.toUpperCase())}</span>`).join("")}</div>
        <div>${answers.map(letter => `<span>${esc(letter)}</span>`).join("")}</div>
      </div>
    </div>`;
}

function initialLetterPictureBlock(cards, page) {
  const words = [];
  for (const card of cards) {
    for (const word of LETTER_EXAMPLES[card.spelling] || []) {
      if (word.startsWith(card.spelling) && wordImage(word) && !words.includes(word)) words.push(word);
    }
  }
  const selected = rotate(words, page).slice(0, 4);
  if (!selected.length) return "";
  return `<div class="ws-block" data-task-kind="opening-letter-picture" data-task-id="opening-picture-${page}">
      <div class="ws-block-title small ws-instruction">Write the first letter or letters for each picture.</div>
      <div class="ws-fill-grid">${selected.map(word => {
        const card = cards.find(item => word.startsWith(item.spelling));
        return `<div class="ws-fill" data-answer="${esc(card?.spelling || word[0])}"><img class="ws-cue" src="${esc(wordImage(word))}" alt="${esc(word)}"/><span class="ws-box"></span></div>`;
      }).join("")}</div>
    </div>`;
}

function letterMemoryBlock(cards, page) {
  const single = cards.every(card => card.spelling.length === 1);
  return `<div class="ws-block" data-task-kind="letter-retrieval" data-task-id="letter-memory-${page}">
      <div class="ws-block-title small ws-instruction">${single ? "Cover the models. Ask an adult to say each letter. Write its capital and small form." : "Cover the models. Ask an adult to say each sound. Write its letters."}</div>
      <div class="ws-memory">${cards.slice(0, 2).map((card,index) => `<div data-answer="${esc(single ? card.spelling.toUpperCase() + card.spelling : card.spelling)}"><b>${index + 1}.</b>${traceLines(2)}</div>`).join("")}</div>
    </div>`;
}

function letterConstructBlock(cards, page) {
  const single = cards.every(card => card.spelling.length === 1);
  return `<div class="ws-block" data-task-kind="letter-construct" data-task-id="letter-construct-${page}">
    <div class="ws-block-title small ws-instruction">${single ? "Write the missing capital or small letter." : "Read the letter or letter pair. Copy it in the boxes."}</div>
    <div class="ws-build-rows">${cards.slice(0,3).map((card,index) => `<div class="ws-build-row" data-answer="${esc(single ? (index % 2 ? card.spelling.toUpperCase() : card.spelling) : card.spelling)}"><b class="ws-school-model">${esc(single ? (index % 2 ? card.spelling : card.spelling.toUpperCase()) : card.spelling)}</b><span class="ws-boxes">${Array(single ? 1 : card.spelling.length).fill('<span class="ws-box"></span>').join('')}</span></div>`).join('')}</div>
  </div>`;
}

function letterFormationPage(cycle, page) {
  const cards = rotate(focusCards(cycle), page);
  const target = cards[0]?.spelling || "a";
  switch (page % 6) {
    case 0: {
      const pictureTask = startSoundPictures(cycle, cards[0], page);
      return `${traceCardRows(cards, page, 2)}${pictureTask || letterHuntBlock(cycle, target, page)}`;
    }
    case 1:
      return `${letterHuntBlock(cycle, target, page)}${traceCardRows(cards.slice(0, 1), page, 2)}`;
    case 2:
      return `${capitalLowercaseMatchBlock(cycle, cards, page)}${traceCardRows(cards, page, 1)}`;
    case 3:
      return `${letterConstructBlock(cards, page)}${traceCardRows(cards.slice(0,1), page, 1)}`;
    case 4: {
      const pictureTask = initialLetterPictureBlock(cards, page);
      return `${pictureTask || letterHuntBlock(cycle, target, page)}${traceCardRows(cards, page, 1)}`;
    }
    default:
      return `${letterMemoryBlock(cards, page)}${letterHuntBlock(cycle, target, page)}`;
  }
}

const LONG_VOWEL_PICTURE_HOLDOUTS = new Set(["buy", "chief", "cry", "day", "few", "foe", "food", "grow", "no", "piece", "play", "weight"]);

function pictureWordPool(cycle, page = 0) {
  if (longVowelCycle(cycle.cycleNumber)) {
    const words = cycleWords(cycle).filter(word => word.length <= 7 && !LONG_VOWEL_PICTURE_HOLDOUTS.has(word) && wordImage(word));
    return rotate(words, page * 2);
  }
  const taught = taughtLettersThrough(cycle.cycleNumber || 1);
  const decodable = [...new Set([
    ...cycleWords(cycle),
    ...CVC_POOL.filter(word => word.split("").every(letter => taught.includes(letter)))
  ])].filter(word => wordImage(word));
  const rotated = rotate(decodable, page * 2 + (cycle.cycleNumber || 1) * 3);
  if (page === 0 && decodable.includes("ant")) return ["ant", ...rotated.filter(word => word !== "ant")];
  return rotated;
}

function missingLetterBlock(words, position, page) {
  const isFirst = position === "first";
  const selected = words.filter(word => isFirst || (word.length === 3 && VOWELS.has(word[1]))).slice(0, 4);
  const prompts = selected.map(word => {
    const before = isFirst ? "" : word[0];
    const after = isFirst ? word.slice(1) : word.slice(2);
    const answer = isFirst ? word[0] : word[1];
    return `<div class="ws-fill" data-answer="${esc(answer)}"><img class="ws-cue" src="${esc(wordImage(word))}" alt="${esc(word)}"/>${esc(before)}<span class="ws-blank"></span>${esc(after)}</div>`;
  }).join("");
  const label = isFirst ? "first" : "middle";
  return `<div class="ws-block" data-task-kind="missing-letter" data-task-id="missing-${position}-${page}">
      <div class="ws-block-title small ws-instruction">Write the missing ${label} letter.</div>
      <div class="ws-fill-grid">${prompts}</div>
    </div>`;
}

function copyWordsBlock(words, page, label = "Trace each word. Write it once.") {
  return `<div class="ws-block" data-task-kind="word-copy" data-task-id="copy-words-${page}">
      <div class="ws-block-title small ws-instruction">${esc(label)}</div>
      ${words.slice(0, 3).map(word => `<div class="ws-copy" data-answer="${esc(word)}"><span class="ws-trace">${esc(word)}</span>${traceLines(1)}</div>`).join("")}
    </div>`;
}

function scrambledLetters(word, page, index) {
  const letters = word.split("");
  const shuffled = shuffleAnswerPositions(letters, `worksheet:${page}:${index}:${word}`);
  // A shuffle can reproduce the word, even when repeated letters swap places.
  return shuffled.join("") === word ? rotate(letters, 1) : shuffled;
}

function pictureBuildBlock(words, page, independent = false) {
  const selected = words.slice(0, independent ? 4 : 3);
  return `<div class="ws-block" data-task-kind="${independent ? "word-spell" : "word-build"}" data-task-id="${independent ? "spell" : "build"}-${page}">
      <div class="ws-block-title small ws-instruction">${independent ? "Name each picture. Write the whole word in the boxes." : "Put the letters in order. Write the whole word in the boxes."}</div>
      <div class="ws-build-rows">${selected.map((word, index) => {
        const tiles = independent ? "" : `<span class="ws-tiles" aria-label="letters to order">${scrambledLetters(word, page, index).map(letter => `<span>${esc(letter)}</span>`).join("")}</span>`;
        const boxes = word.split("").map(() => '<span class="ws-box"></span>').join("");
        return `<div class="ws-build-row" data-answer="${esc(word)}"><img class="ws-cue" src="${esc(wordImage(word))}" alt="${esc(word)}"/>${tiles}<span class="ws-boxes">${boxes}</span></div>`;
      }).join("")}</div>
    </div>`;
}

function pictureWordMatchBlock(words, page) {
  const selected = words.slice(0, 4);
  const answerWords = rotate(selected, 1);
  return `<div class="ws-block" data-task-kind="picture-word-match" data-task-id="picture-match-${page}">
      <div class="ws-block-title small ws-instruction">Draw a line from each picture to its word.</div>
      <div class="ws-picture-match">
        <div>${selected.map(word => `<img class="ws-cue large" src="${esc(wordImage(word))}" alt="${esc(word)}" data-answer="${esc(word)}"/>`).join("")}</div>
        <div>${answerWords.map(word => `<span>${esc(word)}</span>`).join("")}</div>
      </div>
    </div>`;
}

function pictureWordChoiceBlock(words, page) {
  const selected = words.slice(0, 4);
  return `<div class="ws-block" data-task-kind="picture-word-choice" data-task-id="picture-choice-${page}">
      <div class="ws-block-title small ws-instruction">Circle the word that names each picture.</div>
      <div class="ws-choice-rows">${selected.map((word, index) => {
        const distractors = rotate(words.filter(candidate => candidate !== word), index + page).slice(0, 2);
        const options = rotate([word, ...distractors], index + 1);
        return `<div class="ws-choice-row" data-answer="${esc(word)}"><img class="ws-cue" src="${esc(wordImage(word))}" alt="${esc(word)}"/><span>${options.map(option => `<b>${esc(option)}</b>`).join(" &nbsp; ○ &nbsp; ")}</span></div>`;
      }).join("")}</div>
    </div>`;
}

function missingVowelSpellingBlock(words, lesson, page) {
  const prompts = words.slice(0, 4).map(word => {
    const { spelling } = lesson.spellings.find(pattern => pattern.words.includes(word));
    const split = spelling.includes("_");
    const start = split ? word.lastIndexOf(spelling[0], word.length - 2) : word.indexOf(spelling);
    const blank = '<span class="ws-blank"></span>';
    const filled = split
      ? esc(word.slice(0, start)) + blank + esc(word.slice(start + 1, -1)) + blank
      : esc(word.slice(0, start)) + `<span class="ws-blank" style="width:${Math.max(30, spelling.length * 18)}px"></span>`
        + esc(word.slice(start + spelling.length));
    return `<div class="ws-fill" data-answer="${esc(`${word} · ${spelling}`)}"><img class="ws-cue" src="${esc(wordImage(word))}" alt="${esc(word)}"/>${filled}</div>`;
  });
  const splitHelp = lesson.spellings.some(({ spelling }) => spelling.includes("_"))
    ? " Fill both lines when the letters are split."
    : "";
  return `<div class="ws-block" data-task-kind="missing-letter" data-task-id="missing-vowel-spelling-${page}">
    <div class="ws-block-title small ws-instruction">Write the letters that spell ${esc(lesson.soundLabel)}.${splitHelp}</div>
    <div class="ws-fill-grid">${prompts.join("")}</div>
  </div>`;
}

function wordBuildingPage(cycle, page) {
  const words = pictureWordPool(cycle, page);
  const lesson = longVowelCycle(cycle.cycleNumber);
  if (lesson && page % 6 < 3) {
    const vowelPractice = missingVowelSpellingBlock(words, lesson, page);
    if (page % 6 === 0) return `${vowelPractice}${copyWordsBlock(words, page)}`;
    if (page % 6 === 1) return `${vowelPractice}${pictureBuildBlock(words, page, false)}`;
    return `${vowelPractice}${pictureWordChoiceBlock(words, page)}`;
  }
  switch (page % 6) {
    case 0:
      return `${exampleBlock(`<img class="ws-example-cue" src="${esc(wordImage(words[0]))}" alt="${words[0]}"/> <b>${words[0]}</b> starts with <b>${words[0][0]}</b>.`)}${missingLetterBlock(words, "first", page)}${copyWordsBlock(words, page)}`;
    case 1:
      return `${missingLetterBlock(words, "middle", page)}${copyWordsBlock(words.slice().reverse(), page, "Read each word. Copy it once.")}`;
    case 2:
      return `${pictureWordChoiceBlock(words, page)}${missingLetterBlock(words.slice().reverse(), "first", page)}`;
    case 3:
      return `${pictureBuildBlock(words, page, false)}${copyWordsBlock(words, page)}`;
    case 4:
      return `${pictureWordMatchBlock(words, page)}${copyWordsBlock(words, page, "Read each matched word. Copy it once.")}`;
    default:
      return `${pictureBuildBlock(words, page, true)}<div class="ws-block" data-task-kind="spelling-review" data-task-id="spelling-review-${page}"><div class="ws-block-title small ws-instruction">Read your spellings to an adult. Check them together.</div>${traceLines(1)}</div>`;
  }
}

function sightWordTraceBlock(words, page) {
  const trace = words.slice(0, 3).map(word => `<div class="ws-copy" data-answer="${esc(displayWord(word))}"><span class="ws-trace">${esc(displayWord(word))}</span>${traceLines(1)}</div>`).join("");
  return `<div class="ws-block" data-task-kind="sight-word-trace" data-task-id="sight-trace-${page}">
      <div class="ws-block-title small ws-instruction">Trace each sight word. Write it once.</div>
      ${trace}
    </div>`;
}

function sightWordHuntBlock(cycle, words, page) {
  const target = words[0] || "the";
  const earlier = rotate(earlierSightWords(cycle), page * 2);
  const distractors = earlier.length >= 3 ? earlier : [...earlier, ...words.slice(1)];
  const gridWords = [];
  for (let i = 0; i < 24; i += 1) {
    gridWords.push((i * 7 + page) % 4 === 1 ? target : distractors[i % distractors.length] || target);
  }
  let count = gridWords.filter(w => w === target).length;
  for (let i = 0; count < 6 && i < 24; i += 1) {
    if (gridWords[i] !== target) { gridWords[i] = target; count += 1; }
  }
  const grid = `<div class="ws-grid">${gridWords.map(w => `<span>${esc(displayWord(w))}</span>`).join("")}</div>`;
  return `<div class="ws-block" data-task-kind="sight-word-hunt" data-task-id="sight-hunt-${esc(target)}-${page}" data-answer="${esc(displayWord(target))}">
      <div class="ws-block-title small ws-instruction">Circle every <b>${esc(displayWord(target))}</b>. There are 6.</div>
      ${grid}
    </div>`;
}

function sightWordClozeBlock(words, page, limit = 3) {
  const clozeWords = rotate(words, page).slice(0, limit).filter(w => HFW_SENTENCES[w]);
  const sentences = clozeWords.map(word =>
    `<div class="ws-cloze-model">Model: ${esc(sentenceText(word))}</div><div class="ws-sentence" data-answer="${esc(sentenceTargetWord(word))}">${esc(HFW_SENTENCES[word]).replace("___", '<span class="ws-line"></span>')}</div>`).join("");
  const bank = clozeWords.map(w => esc(displayWord(w))).join(" &nbsp;·&nbsp; ");
  return sentences ? `<div class="ws-block" data-task-kind="sight-word-cloze" data-task-id="sight-cloze-${page}">
      <div class="ws-block-title small ws-instruction">Read the model. Write its missing word: <b>${bank}</b></div>
      ${sentences}
    </div>` : "";
}

function sightWordCoverWriteBlock(words, page) {
  return `<div class="ws-block" data-task-kind="sight-word-cover-write" data-task-id="cover-write-${page}">
      <div class="ws-block-title small ws-instruction">Read each word. Cover it. Write it. Check it.</div>
      <div class="ws-cover-grid">${words.slice(0, 4).map(word => `<div data-answer="${esc(displayWord(word))}"><b>${esc(displayWord(word))}</b><span class="ws-cover">cover</span>${traceLines(2)}</div>`).join("")}</div>
    </div>`;
}

function sightWordSentenceFindBlock(words, page) {
  const entries = words.filter(word => HFW_SENTENCES[word]).slice(0, 4);
  return `<div class="ws-block" data-task-kind="sight-word-in-sentence" data-task-id="sentence-find-${page}">
      <div class="ws-block-title small ws-instruction">Read each sentence. Circle the bold sight word.</div>
      ${entries.map(word => {
        return `<div class="ws-sentence" data-answer="${esc(sentenceTargetWord(word))}">${markedSentence(word)}</div>`;
      }).join("")}
    </div>`;
}

function sightWordSentenceCopyBlock(words, page) {
  const entries = words.filter(word => HFW_SENTENCES[word]).slice(0, 3);
  return `<div class="ws-block" data-task-kind="sentence-copy" data-task-id="sentence-copy-${page}">
      <div class="ws-block-title small ws-instruction">Read each sentence. Copy it on the line.</div>
      ${entries.map(word => `<div class="ws-sentence-copy" data-answer="${esc(sentenceText(word))}"><span>${esc(sentenceText(word))}</span>${traceLines(1)}</div>`).join("")}
    </div>`;
}

function sightWordDictationBlock(words, page) {
  return `<div class="ws-block" data-task-kind="sight-word-dictation" data-task-id="sight-dictation-${page}">
      <div class="ws-block-title small ws-instruction">Ask an adult to say each sight word. Write what you hear.</div>
      <div class="ws-dictation">${words.slice(0, 4).map((word, index) => `<div data-answer="${esc(displayWord(word))}"><b>${index + 1}.</b>${traceLines(1)}</div>`).join("")}</div>
    </div>`;
}

function sightWordsPage(cycle, page) {
  const words = rotate(sightWords(cycle), page);
  switch (page % 6) {
    case 0:
      return `${sightWordTraceBlock(words, page)}${sightWordHuntBlock(cycle, words, page)}${sightWordClozeBlock(words, page, 2)}`;
    case 1:
      return `${sightWordCoverWriteBlock(words, page)}${sightWordTraceBlock(words.slice().reverse(), page)}`;
    case 2:
      return `${sightWordClozeBlock(words, page)}${sightWordHuntBlock(cycle, words, page)}`;
    case 3:
      return `${sightWordSentenceFindBlock(words, page)}${sightWordCoverWriteBlock(words, page)}`;
    case 4:
      return `${sightWordSentenceCopyBlock(words, page)}${sightWordTraceBlock(words, page)}`;
    default:
      return `${sightWordDictationBlock(words, page)}<div class="ws-block" data-task-kind="dictation-review" data-task-id="dictation-review-${page}"><div class="ws-block-title small ws-instruction">Read your words. Ask an adult to check them.</div>${traceLines(2)}</div>`;
  }
}

function patternSortBlock(sort, words, page) {
  return `<div class="ws-block" data-task-kind="pattern-sort" data-task-id="pattern-sort-${page}">
      <div class="ws-block-title small ws-instruction">Sort the words. Write each word under the right heading.</div>
      <div class="ws-wordstrip">${words.map(w => `<span class="ws-chip">${esc(w)}</span>`).join("")}</div>
      <div class="ws-sort">
        <div class="ws-col"><div class="ws-col-head">Words that ${esc(sort.label)}</div>${'<div class="ws-rule"></div>'.repeat(4)}</div>
        <div class="ws-col"><div class="ws-col-head">Other words</div>${'<div class="ws-rule"></div>'.repeat(4)}</div>
      </div>
    </div>`;
}

function wordChainBlock(chains, page) {
  return `<div class="ws-block" data-task-kind="word-chain" data-task-id="word-chain-${page}">
      <div class="ws-block-title small ws-instruction">Change one letter each time. Use the hint words.</div>
      ${chains.map(chain => `<div class="ws-chain" data-answer="${esc(chain.join("|"))}"><span class="ws-chip">${esc(chain[0])}</span>${chain.slice(1).map(() => '<span class="ws-arrow">→</span><span class="ws-chip blank"></span>').join("")}<small>Hints: ${chain.slice(1).map(word => esc(word)).join(", ")}</small></div>`).join("")}
    </div>`;
}

function patternCompareBlock(patterns, page) {
  const words = rotate(patterns.flatMap(pattern => pattern.yes.slice(0, 4)), page);
  return `<div class="ws-block" data-task-kind="pattern-compare" data-task-id="pattern-compare-${page}">
      <div class="ws-block-title small ws-instruction">Put each word in the right spelling group.</div>
      <div class="ws-wordstrip">${words.map(word => `<span class="ws-chip">${esc(word)}</span>`).join("")}</div>
      <div class="ws-sort">${patterns.map(pattern => `<div class="ws-col"${pattern.answer ? ` data-answer="${esc(pattern.answer)}"` : ""}><div class="ws-col-head">${esc(pattern.label)}</div>${'<div class="ws-rule"></div>'.repeat(4)}</div>`).join("")}</div>
    </div>`;
}

function patternDetectiveBlock(patterns, page) {
  return `<div class="ws-block" data-task-kind="pattern-detective" data-task-id="pattern-detective-${page}">
      <div class="ws-block-title small ws-instruction">Underline the spelling part in each word.</div>
      ${patterns.map(pattern => `<div class="ws-pattern-row" data-answer="${esc(pattern.answer || pattern.yes.join("|"))}"><b>${esc(pattern.label)}</b><span>${pattern.yes.map(word => esc(word)).join(" &nbsp; ")}</span></div>`).join("")}
    </div>`;
}

function wordFluencyBlock(patterns, page) {
  const words = rotate([...new Set(patterns.flatMap(pattern => pattern.yes))], page).slice(0, 8);
  return `<div class="ws-block" data-task-kind="word-fluency" data-task-id="word-fluency-${page}" data-answer="${esc(words.join("|"))}">
      <div class="ws-block-title small ws-instruction">Read each word. Read the row again smoothly.</div>
      <div class="ws-wordstrip">${words.map(word => `<span class="ws-chip">${esc(word)}</span>`).join("")}</div>
      <div class="ws-read-checks" aria-label="three reading checks"><span>Read 1 □</span><span>Read 2 □</span><span>Read 3 □</span></div>
    </div>`;
}

function longVowelSpellingLabel(spelling) {
  if (spelling.includes("_")) return `${spelling[0]} and final e (${spelling})`;
  return spelling.length === 1 ? `${spelling} on its own` : spelling;
}

const LONG_VOWEL_SENTENCES = {
  A: [["We ate a slice of ___.", "cake", "rain"], ["The ___ fell from the clouds.", "rain", "gate"]],
  I: [["It gets dark at ___.", "night", "pie"], ["We ate a slice of ___.", "pie", "light"]],
  O: [["The ___ sailed away.", "boat", "snow"], ["White ___ fell from the sky.", "snow", "goat"]],
  U: [["The ___ shines at night.", "moon", "glue"], ["Pour the ___ into a cup.", "juice", "spoon"]],
  E: [["A ___ makes honey.", "bee", "key"], ["Use the ___ to lock the door.", "key", "leaf"]]
};

function spellingSentenceChoices(items, kind, id) {
  const sentences = items.map(([sentence, answer, foil], index) => {
    const choices = rotate([answer, foil], index).map(word => `<span class="ws-chip">${esc(word)}</span>`).join("");
    return `<div class="ws-copy" data-answer="${esc(answer)}"><p class="ws-sentence">${esc(sentence)}</p><div class="ws-wordstrip">${choices}</div></div>`;
  }).join("");
  const direction = items.length === 1 ? "Choose a word for the sentence." : "Choose a word for each sentence.";
  return `<div class="ws-block" data-task-kind="${kind}" data-task-id="${id}">
    <div class="ws-block-title small ws-instruction">${direction}</div>${sentences}</div>`;
}

function longVowelPatternPage(lesson, page) {
  const patterns = lesson.spellings.map(({ spelling, words }) => {
    return { label: longVowelSpellingLabel(spelling), yes: words, answer: `${spelling}: ${words.join(", ")}` };
  });
  const pair = start => rotate(patterns, start).slice(0, 2);
  switch (page) {
    case 0: {
      const words = new Intl.ListFormat("en").format(patterns.map(pattern => pattern.yes[0]));
      return `${exampleBlock(esc(`Read ${words}. Listen for ${lesson.soundLabel}.`))}${patternDetectiveBlock(patterns, page)}${wordFluencyBlock(patterns, page)}`;
    }
    case 1:
      return `${patternCompareBlock(pair(3), page)}${wordFluencyBlock(pair(3), page)}`;
    case 2:
      return `${patternDetectiveBlock(pair(5), page)}${patternCompareBlock(pair(7), page)}`;
    case 3:
      return `${patternCompareBlock(pair(9), page)}${copyWordsBlock(pair(9).flatMap(pattern => pattern.yes), page, "Copy each word. Underline the letters that spell the vowel sound.")}`;
    case 4:
      return `${spellingSentenceChoices(LONG_VOWEL_SENTENCES[lesson.vowel], "pattern-sentence", `vowel-sentence-${page}`)}${wordFluencyBlock(patterns, page)}`;
    default:
      return `${wordFluencyBlock(patterns, page)}
        <div class="ws-wordstrip ws-memory-words">${patterns.slice(-3).map(pattern => `<span class="ws-chip">${esc(pattern.yes.at(-1))}</span>`).join('')}</div>
        ${foldForRecall("Ask an adult to say the words in the last row.")}
        <div class="ws-block" data-task-kind="spelling-review" data-task-id="spelling-review-${page}">
          <div class="ws-block-title small ws-instruction">Write one word on each line. Unfold to check.</div>
          ${patterns.slice(-3).map(pattern => `<div data-answer="${esc(pattern.yes.at(-1))}">${traceLines(1)}</div>`).join('')}</div>`;
  }
}

const EXTENSION_SENTENCES = {
  16: [["Kick the ___ into the net.", "ball", "wall"], ["The picture hangs on the ___.", "wall", "call"]],
  21: [["Use a ___ to eat.", "fork", "cow"], ["The family lives in a ___.", "house", "corn"]],
  22: [["A ___ has wings.", "bird", "fern"]],
  23: [["Zoe is ___ the tune.", "singing", "looking"], ["The frog is ___ over the log.", "jumping", "singing"]],
  24: [["The cat licks its ___.", "paw", "chair"], ["My teddy bear is a ___.", "toy", "oil"]],
  26: [["We caught a train at the ___.", "station", "motion"], ["A wheel that spins is in ___.", "motion", "station"]]
};

function extensionSpellingPage(cycle, page) {
  const extension = cycleSpellingExtension(cycle.cycleNumber);
  const examples = extension.spellings.map(({ display, spelling, words }) => ({
    label: display,
    yes: words,
    spelling,
    answer: `${display}: ${words.join(", ")}`
  }));
  const rowWords = examples.map(example => example.yes[page % example.yes.length]);
  const textBlock = (kind, instruction, content) => `<div class="ws-block" data-task-kind="${kind}" data-task-id="${kind}-extension-${page}">
    <div class="ws-block-title small ws-instruction">${instruction}</div>${content}</div>`;
  switch (page) {
    case 0:
      return `${exampleBlock(esc(extension.goal))}${patternDetectiveBlock(examples, page)}${wordFluencyBlock(examples, page)}`;
    case 1:
      return `${patternDetectiveBlock(examples.map((example, index) => ({ ...example, yes: [rowWords[index]] })), page)}${copyWordsBlock(rowWords, page, "Read each word. Copy it once.")}`;
    case 2: {
      const pair = examples.slice(0, 2);
      const otherPair = examples.slice(2);
      if (otherPair.length === 2) return `${patternCompareBlock(pair, page)}${patternCompareBlock(otherPair, page + 6)}`;
      if (pair.length === 2) return `${patternCompareBlock(pair, page)}${wordFluencyBlock(examples, page)}`;
      return `${patternDetectiveBlock(examples, page)}${wordFluencyBlock(examples, page)}`;
    }
    case 3: {
      const pieces = examples.map((example, index) => {
        const word = rowWords[index];
        const start = word.lastIndexOf(example.spelling);
        return `<div class="ws-fill" data-answer="${esc(word)}">${esc(word.slice(0, start))}<span class="ws-blank" style="width:65px"></span>${esc(word.slice(start + example.spelling.length))}</div>`;
      }).join("");
      const model = examples[0];
      return `${exampleBlock(esc(`Read ${model.yes[0]}. Find ${model.label} in the word.`))}${textBlock("word-build", "Write the missing spelling.", `<div class="ws-wordstrip">${examples.map(example => `<span class="ws-chip">${esc(example.label)}</span>`).join("")}</div><div class="ws-fill-grid">${pieces}</div>`)}${copyWordsBlock(rowWords.slice(0, 1), page, "Read and copy the completed word.")}`;
    }
    case 4: {
      const items = EXTENSION_SENTENCES[cycle.cycleNumber];
      const useNurseInContext = cycle.cycleNumber === 22
        ? textBlock("pattern-detective", "Underline the letters that spell the vowel sound in nurse.", '<p class="ws-sentence" data-answer="ur in nurse">The nurse checked my temperature.</p>')
        : "";
      return `${spellingSentenceChoices(items, "sight-word-cloze", `sight-word-cloze-extension-${page}`)}${useNurseInContext}${copyWordsBlock(rowWords, page, "Copy a word. Circle its spelling pattern.")}`;
    }
    default:
      return `${textBlock("word-fluency", "Read these words aloud.", `<div class="ws-wordstrip">${rowWords.map(word => `<span class="ws-chip">${esc(word)}</span>`).join("")}</div>`)}${textBlock("spelling-review", "Cover the words. Write them. Uncover to check.", `<div data-answer="${esc(rowWords.join("|"))}">${traceLines(rowWords.length)}</div>`)}`;
  }
}

function patternFluencyPage(cycle, page) {
  const longVowel = longVowelCycle(cycle.cycleNumber);
  if (longVowel) return longVowelPatternPage(longVowel, page);
  const patterns = CYCLE_PATTERNS[cycle.cycleNumber] || CYCLE_PATTERNS[27];
  const chains = CYCLE_CHAINS[cycle.cycleNumber] || CYCLE_CHAINS[27];
  const firstWords = rotate([...patterns[0].yes.slice(0, 4), ...patterns[0].no], page);
  const secondWords = rotate([...patterns[1].yes.slice(0, 4), ...patterns[1].no], page + 1);
  switch (page % 6) {
    case 0:
      return `${patternSortBlock(patterns[0], firstWords, page)}${wordChainBlock([chains[0]], page)}`;
    case 1:
      return `${patternSortBlock(patterns[1], secondWords, page)}${wordChainBlock([chains[1]], page)}`;
    case 2:
      return `${patternCompareBlock(patterns, page)}${patternDetectiveBlock(patterns.slice(0, 1), page)}`;
    case 3:
      return `${wordChainBlock(chains, page)}${patternSortBlock(patterns[page % 2], page % 2 ? secondWords : firstWords, page)}`;
    case 4:
      return `${patternDetectiveBlock(patterns, page)}${patternCompareBlock(patterns.slice().reverse(), page)}`;
    default:
      return `${wordFluencyBlock(patterns, page)}${patternDetectiveBlock(patterns, page)}`;
  }
}

// ── Printable puzzles, colouring, crafts and games ──────────────────────────
function makeWordSearch(cycle, page) {
  const words = rotate(wordSearchPool(cycle), page * 2).slice(0, 6).map(word => word.toLowerCase());
  const size = 10;
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  const directions = page === 0 ? [[0, 1]] : page === 1 ? [[0, 1], [1, 0]] : rotate([[1, 0], [0, 1], [1, 1]], page);
  const candidates = [];
  for (const [rowStep, colStep] of directions) {
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) candidates.push({ row, col, rowStep, colStep });
    }
  }

  for (const [wordIndex, word] of words.entries()) {
    const ordered = rotate(candidates, page * 17 + wordIndex * 23);
    const position = ordered.find(({ row, col, rowStep, colStep }) => {
      const endRow = row + rowStep * (word.length - 1);
      const endCol = col + colStep * (word.length - 1);
      if (endRow >= size || endCol >= size) return false;
      return word.split("").every((letter, index) => {
        const current = grid[row + rowStep * index][col + colStep * index];
        return !current || current === letter;
      });
    });
    if (!position) throw new Error(`Could not place worksheet word: ${word}`);
    word.split("").forEach((letter, index) => {
      grid[position.row + position.rowStep * index][position.col + position.colStep * index] = letter;
    });
  }

  const fillers = taughtLettersThrough(cycle.cycleNumber || 1).filter(letter => letter.length === 1);
  const safeFillers = fillers.length >= 2 ? fillers : ["a", "m"];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (!grid[row][col]) grid[row][col] = safeFillers[(row * 7 + col * 3 + page) % safeFillers.length];
    }
  }
  return { words, grid };
}

const WORD_SEARCH_FOLLOW_UPS = [
  "Copy two words on the lines.",
  "Read each found word to an adult.",
  "Put a star beside the shortest word.",
  "Write one found word from memory.",
  "Choose a word and use it in a sentence.",
  "Cover the word list. Write three words you remember."
];

function wordSearchPage(cycle, page) {
  const { words, grid } = makeWordSearch(cycle, page);
  const answer = words.map(displayWord).join("|");
  const wordList = words.map(word => `<span>${esc(displayWord(word))}</span>`).join("");
  const cells = grid.flat().map(letter => `<span>${esc(letter.toUpperCase())}</span>`).join("");
  return `<div class="ws-block" data-task-kind="word-search" data-task-id="word-search-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">Find and circle ${words.length} words. ${page === 0 ? "Look across." : page === 1 ? "Look across and down." : "Look across, down and diagonally."}</div>
      <div class="ws-search-layout">
        <div class="ws-word-search" aria-label="Word search letter grid">${cells}</div>
        <div class="ws-search-words"><b>Words to find</b>${wordList}</div>
      </div>
    </div>
    <div class="ws-block" data-task-kind="word-search-review" data-task-id="word-search-review-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">${esc(WORD_SEARCH_FOLLOW_UPS[page % WORD_SEARCH_FOLLOW_UPS.length])}</div>
      ${traceLines(page === 5 ? 3 : 2)}
    </div>`;
}

const COLOUR_ACTIONS = [
  ["blue", "green"],
  ["red", "yellow"],
  ["purple", "orange"],
  ["dots", "stripes"],
  ["zigzags", "circles"],
  ["your favourite colour", "a different colour"]
];

function colourTileValues(targets, distractors, page, total = 24) {
  const values = targets.flatMap(target => Array(6).fill(target));
  const fillers = distractors.length ? distractors : targets;
  while (values.length < total) values.push(fillers[(values.length + page) % fillers.length]);
  return rotate(values, page * 5 + 3).slice(0, total);
}

function letterOutlineColourBlock(cards, page) {
  const selected = rotate(cards, page).slice(0, 2);
  const models = selected.map(card => card.spelling.length === 1
    ? `${card.spelling.toUpperCase()}${card.spelling}`
    : card.spelling);
  const [firstAction, secondAction] = COLOUR_ACTIONS[page % COLOUR_ACTIONS.length];
  return `<div class="ws-block" data-task-kind="letter-colour-model" data-task-id="letter-colour-model-${page}" data-answer="${esc(models.join("|"))}">
      <div class="ws-block-title small ws-instruction">Fill each model with ${esc(firstAction)}. Trace it below.</div>
      <div class="ws-colour-models">${models.map((model, index) => `<span aria-label="outline letter ${esc(model)}" data-mark="${esc(index ? secondAction : firstAction)}">${esc(model)}</span>`).join("")}</div>
      ${traceLines(2)}
    </div>`;
}

function letterColourGridBlock(cycle, cards, page) {
  const targets = rotate(cards.map(card => card.spelling), page).slice(0, 2);
  const taught = taughtLettersThrough(cycle.cycleNumber || 1);
  const distractors = uniqueTokens([...cards.map(card => card.spelling), ...rotate(taught, page)])
    .filter(value => !targets.includes(value));
  const tiles = colourTileValues(targets, distractors, page);
  const [firstAction, secondAction] = COLOUR_ACTIONS[page % COLOUR_ACTIONS.length];
  const directions = targets.map((target, index) =>
    `Fill each <b>${esc(target)}</b> box with ${esc(index ? secondAction : firstAction)}.`).join(" ");
  return `<div class="ws-block" data-task-kind="letter-colour-code" data-task-id="letter-colour-code-${page}" data-answer="${esc(targets.join("|"))}">
      <div class="ws-block-title small ws-instruction">${directions}</div>
      <div class="ws-colour-grid">${tiles.map(value => `<span>${esc(value)}</span>`).join("")}</div>
    </div>`;
}

function letterColouringPage(cycle, page) {
  const cards = rotate(focusCards(cycle), page);
  const colour = letterOutlineColourBlock(cards, page), code = letterColourGridBlock(cycle, cards, page);
  switch (page) {
    case 0: return `${colour}${code}`;
    case 1: return `${colour}${letterHuntBlock(cycle,cards[0].spelling,page)}`;
    case 2: return `${code}${capitalLowercaseMatchBlock(cycle,cards,page)}`;
    case 3: return `${colour}${letterConstructBlock(cards,page)}`;
    case 4: return `${code}${initialLetterPictureBlock(cards,page) || traceCardRows(cards,page,1)}`;
    default: return `${colour}${letterMemoryBlock(cards,page)}`;
  }
}

function sightWordOutlineBlock(words, page) {
  const selected = rotate(words, page).slice(0, 2);
  const [firstAction, secondAction] = COLOUR_ACTIONS[page % COLOUR_ACTIONS.length];
  return `<div class="ws-block" data-task-kind="sight-word-colour-model" data-task-id="sight-colour-model-${page}" data-answer="${esc(selected.map(displayWord).join("|"))}">
      <div class="ws-block-title small ws-instruction">Colour each word. Read it as you colour.</div>
      <div class="ws-colour-words">${selected.map((word, index) => `<span data-mark="${esc(index ? secondAction : firstAction)}">${esc(displayWord(word))}</span>`).join("")}</div>
      ${traceLines(1)}
    </div>`;
}

function sightWordColourGridBlock(cycle, words, page) {
  const targets = rotate(words, page).slice(0, 2);
  const distractors = cumulativeSightWords(cycle).filter(word => !targets.includes(word));
  const tiles = colourTileValues(targets, distractors, page, 20);
  const [firstAction, secondAction] = COLOUR_ACTIONS[page % COLOUR_ACTIONS.length];
  const directions = targets.map((word, index) =>
    `Fill each <b>${esc(displayWord(word))}</b> box with ${esc(index ? secondAction : firstAction)}.`).join(" ");
  return `<div class="ws-block" data-task-kind="sight-word-colour-code" data-task-id="sight-colour-code-${page}" data-answer="${esc(targets.map(displayWord).join("|"))}">
      <div class="ws-block-title small ws-instruction">${directions}</div>
      <div class="ws-colour-word-grid">${tiles.map(word => `<span>${esc(displayWord(word))}</span>`).join("")}</div>
    </div>`;
}

function sightWordColouringPage(cycle, page) {
  const words = sightWords(cycle);
  const colour = sightWordOutlineBlock(words,page), code = sightWordColourGridBlock(cycle,words,page);
  switch (page) {
    case 0: return `${colour}${code}`;
    case 1: return `${code}${sightWordTraceBlock(words,page)}`;
    case 2: return `${code}${sightWordClozeBlock(words,page,2)}`;
    case 3: return `${colour}${sightWordCoverWriteBlock(words,page)}`;
    case 4: return `${code}${sightWordSentenceCopyBlock(words.slice(0,2),page)}`;
    default: return `${colour}${sightWordCoverWriteBlock(words,page)}`;
  }
}

const SORT_FINISHES = [
  "Say each card after you sort it.",
  "Trace each sorted card with your finger.",
  "Put matching cards beside each other.",
  "Copy one card from each group.",
  "Choose one card from each group and copy it.",
  "Mix the cards and sort them once more."
];

function cutSortSpec(cycle, page) {
  const longVowel = longVowelCycle(cycle.cycleNumber);
  if (longVowel) {
    const pair = rotate(longVowel.spellings, page * 2).slice(0, 2);
    const pieces = pair.flatMap(({ spelling, words }) => words.map(text => ({ text, group: spelling })));
    return { labels: pair.map(({ spelling }) => longVowelSpellingLabel(spelling)), pieces: rotate(pieces, page * 3) };
  }
  const patterns = CYCLE_PATTERNS[cycle.cycleNumber] || [];
  if (patterns.length) {
    const pattern = patterns[page % patterns.length];
    const yes = rotate(pattern.yes, page).slice(0, 4);
    const no = rotate(pattern.no, page).slice(0, 4);
    return {
      labels: [`Words that ${pattern.label}`, "Other words"],
      pieces: rotate([
        ...yes.map(text => ({ text, group: pattern.label })),
        ...no.map(text => ({ text, group: "other" }))
      ], page * 3)
    };
  }

  const cards = rotate(focusCards(cycle), page);
  if (cards.length >= 2) {
    const selected = cards.slice(0, 2);
    const pieces = selected.flatMap(card => {
      const display = card.spelling.length === 1 ? [card.spelling.toUpperCase(), card.spelling] : [card.spelling, card.spelling];
      return [...display, ...display].map(text => ({ text, group: card.spelling }));
    });
    return {
      labels: selected.map(card => `${card.spelling} cards`),
      pieces: rotate(pieces, page * 3)
    };
  }

  const target = cards[0]?.spelling || sightWords(cycle)[0] || "a";
  const otherLetters = taughtLettersThrough(cycle.cycleNumber || 1).filter(letter => letter !== target);
  const others = rotate(otherLetters.length ? otherLetters : ["m", "s"], page).slice(0, 2);
  const targetForms = target.length === 1 ? [target.toUpperCase(), target, target.toUpperCase(), target] : Array(4).fill(target);
  const pieces = [
    ...targetForms.map(text => ({ text, group: target })),
    ...others.flatMap(text => [text.toUpperCase(), text].map(value => ({ text: value, group: "other" })))
  ];
  return { labels: [`${target} cards`, "Other letter cards"], pieces: rotate(pieces, page * 2) };
}

function cutAndSortPage(cycle, page) {
  const spec = cutSortSpec(cycle, page);
  const answer = spec.pieces.map(piece => `${piece.text}:${piece.group}`).join("|");
  return `<div class="ws-block" data-task-kind="cut-sort-cards" data-task-id="cut-sort-cards-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">Ask an adult to help cut out the cards.</div>
      <div class="ws-cut-grid">${spec.pieces.map(piece => `<span data-sort="${esc(piece.group)}">${esc(displayWord(piece.text))}<small>cut</small></span>`).join("")}</div>
    </div>
    <div class="ws-block" data-task-kind="cut-sort-mats" data-task-id="cut-sort-mats-${page}" data-answer="${esc(spec.labels.join("|"))}">
      <div class="ws-block-title small ws-instruction">Sort the cards. ${esc(SORT_FINISHES[page % SORT_FINISHES.length])}</div>
      <div class="ws-sort-mats">${spec.labels.map(label => `<div><b>${esc(label)}</b><span aria-hidden="true" class="ws-places"><i></i><i></i><i></i><i></i></span></div>`).join("")}</div>
    </div>`;
}

const PAIR_CHALLENGES = [
  "Read each pair aloud.",
  "Spell each pair aloud.",
  "Put the pairs in alphabet order.",
  "Choose two pairs and copy them.",
  "Name the first letter in each pair.",
  "Turn the cards over and play memory."
];

function matchingCardsPage(cycle, page) {
  const tokens = rotate(activityTokens(cycle), page * 2).slice(0, 6);
  const pairs = rotate(tokens.flatMap(token => [token, token]), page * 5);
  const answer = tokens.map(displayWord).join("|");
  return `<div class="ws-block" data-task-kind="matching-card-set" data-task-id="matching-cards-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">Ask an adult to help cut. Match the pairs.</div>
      <div class="ws-matching-cards">${pairs.map(token => `<span>${esc(displayWord(token))}<small>cut</small></span>`).join("")}</div>
    </div>
    <div class="ws-block" data-task-kind="matching-card-review" data-task-id="matching-review-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">${esc(PAIR_CHALLENGES[page % PAIR_CHALLENGES.length])}</div>
      ${traceLines(2)}
    </div>`;
}

const MINI_BOOK_MODES = [
  { title: "My read and trace book", action: "Read", prompt: "Trace the word with your finger." },
  { title: "My careful looking book", action: "Find", prompt: "Circle the word on each page." },
  { title: "My matching book", action: "Match", prompt: "Say the word and copy it." },
  { title: "My word building book", action: "Build", prompt: "Say each letter in order." },
  { title: "My sentence book", action: "Use", prompt: "Read the word in a sentence." },
  { title: "My remember it book", action: "Remember", prompt: "Cover the word and write it." }
];

function miniBookPanel(word, mode, index, upsideDown = false) {
  const display = displayWord(word);
  const sentence = sentenceText(String(word).toLowerCase());
  const body = mode.action === "Use" && sentence
    ? `<span>${esc(sentence)}</span>`
    : mode.action === "Build"
      ? `<span class="ws-mini-boxes">${display.split("").map(() => "□").join(" ")}</span>`
      : mode.action === "Remember"
        ? '<span class="ws-mini-line"></span>'
        : `<span class="ws-mini-word">${esc(display)}</span>`;
  return `<div class="ws-mini-panel${upsideDown ? " ws-mini-upside-down" : ""}" data-panel="${index + 1}"><small>${esc(mode.action)}</small>${body}</div>`;
}

function miniBookPage(cycle, page) {
  const mode = MINI_BOOK_MODES[page % MINI_BOOK_MODES.length];
  const tokens = rotate(activityTokens(cycle), page * 2).slice(0, 7);
  const answer = tokens.map(displayWord).join("|");
  const logicalPanels = [
    `<div class="ws-mini-panel ws-mini-cover" data-panel="cover"><small>Mini-book</small><b>${esc(mode.title)}</b></div>`,
    ...tokens.map((word, index) => miniBookPanel(word, mode, index + 1))
  ];
  const layoutOrder = [4, 3, 2, 1, 5, 6, 7, 0];
  const laidOutPanels = layoutOrder.map((logicalIndex, layoutIndex) => (
    layoutIndex < 4
      ? logicalPanels[logicalIndex].replace('class="ws-mini-panel', 'class="ws-mini-panel ws-mini-upside-down')
      : logicalPanels[logicalIndex]
  )).join("");
  return `<div class="ws-block ws-fold-guide" data-task-kind="mini-book-fold" data-task-id="mini-book-fold-${page}" data-answer="fold|centre cut|push together">
      <div class="ws-block-title small ws-instruction">Ask an adult to help with the folds and centre cut.</div>
      <div class="ws-fold-steps"><span>1. Fold longways</span><span>2. Fold into four columns</span><span>3. Open it. Adult cuts the centre line</span><span>4. Fold longways and push the ends together</span></div>
    </div>
    <div class="ws-block" data-task-kind="mini-book-panels" data-task-id="mini-book-panels-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">${esc(mode.prompt)}</div>
      <div class="ws-mini-book">
        ${laidOutPanels}
        <span class="ws-mini-centre-cut">Adult cut</span>
      </div>
    </div>`;
}

const ROLL_CHALLENGES = [
  "Read one row with an adult.",
  "Read each word slowly, then smoothly.",
  "Circle two words that look different.",
  "Copy one word from every row you roll.",
  "Use a rolled word in a spoken sentence.",
  "Play again. Try to read without help."
];

function rollAndReadPage(cycle, page) {
  const tokens = rotate(uniqueTokens([...sightWords(cycle).map(displayWord), ...cycleWords(cycle), ...cyclePatternWords(cycle), ...earlierSightWords(cycle).map(displayWord)]), page * 3);
  const rows = Array.from({ length: 6 }, (_unused, row) => {
    const rowWords = Array.from({ length: 4 }, (_item, col) => tokens[(row * 3 + col + page) % tokens.length]);
    return { number: row + 1, words: rowWords };
  });
  const answer = uniqueTokens(rows.flatMap(row => row.words)).map(displayWord).join("|");
  return `<div class="ws-block" data-task-kind="roll-read-board" data-task-id="roll-read-board-${page}" data-answer="${esc(answer)}">
      <div class="ws-block-title small ws-instruction">Roll a die. Read every word in that numbered row.</div>
      <div class="ws-roll-board">${rows.map(row => `<div><b>${row.number}</b>${row.words.map(word => `<span>${esc(displayWord(word))}</span>`).join("")}</div>`).join("")}</div>
    </div>
    <div class="ws-block" data-task-kind="roll-read-tracker" data-task-id="roll-read-tracker-${page}" data-answer="six rounds">
      <div class="ws-block-title small ws-instruction">${esc(ROLL_CHALLENGES[page % ROLL_CHALLENGES.length])}</div>
      <div class="ws-round-checks"><span>Round 1 □</span><span>Round 2 □</span><span>Round 3 □</span><span>Round 4 □</span><span>Round 5 □</span><span>Round 6 □</span></div>
    </div>`;
}

function exampleBlock(text) {
  return `<div class="ws-example"><b>Example</b><span>${text}</span></div>`;
}

function crosswordPage(cycle, page) {
  const { grid, placements } = makePictureCrossword(pictureWordPool(cycle, page), page < 2 ? 3 : 4);
  const starts = new Map(placements.map(p => [`${p.row},${p.col}`, p.number]));
  const shown = new Map();
  if (page === 0) {
    const model = placements[0];
    [...model.word].forEach((letter, i) => shown.set(`${model.row + (model.direction === 'down' ? i : 0)},${model.col + (model.direction === 'across' ? i : 0)}`, letter));
  } else if (page === 1) {
    placements.forEach(p => shown.set(`${p.row},${p.col}`, p.word[0]));
  }
  const cells = grid.map((row, r) => row.map((letter, c) => {
    const key = `${r},${c}`, number = starts.get(key);
    return letter ? `<span class="ws-cross-cell" data-row="${r}" data-col="${c}" data-answer="${letter}">${number ? `<small>${number}</small>` : ''}<b>${shown.get(key) || ''}</b></span>` : '<span class="ws-cross-gap"></span>';
  }).join('')).join('');
  const clues = placements.map(p => `<div class="ws-cross-clue" data-answer="${esc(p.word)}" data-direction="${p.direction}" data-row="${p.row}" data-col="${p.col}"><b>${p.number} ${p.direction === 'across' ? '→ Across' : '↓ Down'}</b><img class="ws-cue large" src="${esc(wordImage(p.word))}" alt="${esc(p.word)}"/></div>`).join('');
  return `<div class="ws-block" data-task-kind="picture-crossword" data-task-id="crossword-${page}">
    <div class="ws-block-title small ws-instruction">Name each picture. Write one letter in each box.</div>
    ${page < 2 ? exampleBlock(page === 0 ? `The first picture is <b>${esc(placements[0].word)}</b>. Its word is filled in.` : 'The first letter helps you start. Shared boxes use the same letter.') : ''}
    <div class="ws-cross-layout"><div class="ws-crossword" style="--cross-columns:${grid[0].length}" aria-label="Picture crossword grid">${cells}</div><div class="ws-cross-clues">${clues}</div></div>
    ${page < 3 ? `<div class="ws-wordstrip ws-cross-bank"><b>Word bank</b>${rotate(placements.map(p => p.word), 1).map(w => `<span class="ws-chip">${esc(w)}</span>`).join('')}</div>` : ''}
  </div><div class="ws-block" data-task-kind="crossword-review" data-task-id="crossword-review-${page}">
    <div class="ws-block-title small ws-instruction">${['Read the words with an adult.', 'Copy two words from the crossword.', 'Circle the letters shared by two words.', 'Write one crossword word from memory.', 'Use one word in a spoken sentence.', 'Cover the clues. Write two words you remember.'][page]}</div>${traceLines(page === 0 ? 1 : 2)}
  </div>`;
}

function characterColouringPage(cycle, page, { characterIndex = 0 } = {}) {
  const art = WORKSHEET_CHARACTER_ART[(page + characterIndex) % WORKSHEET_CHARACTER_ART.length];
  const words = rotate(cumulativeSightWords(cycle), page).slice(0, page < 2 ? 2 : 3).map(displayWord);
  const colours = ['blue', 'green', 'yellow'];
  const labels = art.regions.map(([x, y, group], i) => `<span class="ws-art-label" style="left:${x / 10.24}%;top:${y / 10.24}%" data-region="${i + 1}" data-answer="${esc(words[group % words.length])}:${colours[group % words.length]}">${esc(words[group % words.length])}</span>`).join('');
  return `<div class="ws-block" data-task-kind="character-colour-code" data-task-id="character-colour-${page}" data-character="${art.id}" data-answer="${esc(words.map((w,i) => `${w}:${colours[i]}`).join('|'))}">
    <div class="ws-block-title small ws-instruction">Read each word. Use the code to colour ${art.name}.</div>
    <div class="ws-colour-key">${words.map((word, i) => `<span><b>${esc(word)}</b><span class="ws-colour-swatch" data-colour="${colours[i]}"></span>${colours[i]}</span>`).join('')}</div>
    ${page === 0 ? exampleBlock(`<b>${esc(words[0])}</b> means blue. Colour a part with that word blue.`) : ''}
    <div class="ws-character-art"><img src="/images/worksheets/${art.id}-colouring.webp" alt="${art.name} with large outlined colouring areas, leaves and stars"/>${labels}</div>
    <p class="ws-colour-note">Leave unlabelled parts white, or choose your own colour.</p>
  </div><div class="ws-block" data-task-kind="character-word-review" data-task-id="character-review-${page}">
    <div class="ws-block-title small ws-instruction">${['Trace the code words. Write each once.', 'Read the code words. Copy two.', 'Write the word you coloured green.', 'Cover the code. Write one word.', 'Say a sentence with a code word. Write it.', 'Cover the picture and code. Write the words you remember.'][page]}</div>
    ${page === 0 ? `<div class="ws-trace-row">${words.map(w => `<span class="ws-trace">${esc(w)}</span>`).join('')}</div>` : ''}${traceLines(page > 3 ? 2 : 1)}
  </div>`;
}

function pictureMatchingPage(cycle, page) {
  const words = pictureWordPool(cycle, page);
  switch (page) {
    case 0: return `${exampleBlock(`<img class="ws-example-cue" src="${esc(wordImage(words[0]))}" alt="${words[0]}"/> → <b>${esc(words[0])}</b>. Draw a line to match.`)}${pictureWordMatchBlock(words.slice(1), page)}${copyWordsBlock(words, page)}`;
    case 1: return `${pictureWordChoiceBlock(words, page)}${copyWordsBlock(words.slice().reverse(), page)}`;
    case 2: return `${pictureWordMatchBlock(words, page)}${missingLetterBlock(words, 'first', page)}`;
    case 3: return `${pictureBuildBlock(words, page)}${copyWordsBlock(words.slice().reverse(), page)}`;
    case 4: return `${pictureWordChoiceBlock(words, page)}${pictureBuildBlock(words.slice().reverse(), page)}`;
    default: return `${pictureBuildBlock(words, page, true)}<div class="ws-block" data-task-kind="spelling-review" data-task-id="matching-spelling-review-${page}"><div class="ws-block-title small ws-instruction">Read your spellings to an adult. Check them together.</div>${traceLines(2)}</div>`;
  }
}

function writingPracticePage(cycle, page) {
  const words = rotate(cumulativeSightWords(cycle), page).slice(0, 2);
  const modelWord = words[0], model = sentenceText(modelWord);
  const prompts = ['Read the model with an adult. Copy the bold word.', 'Choose a word. Say your idea to an adult.', 'Draw your idea. Label one part with a word.', 'Write a sentence about your drawing.', 'Write two sentences about your drawing.', 'Write your idea. Read it back to an adult.'];
  return `<div class="ws-block" data-task-kind="writing-plan" data-task-id="writing-plan-${page}">
    <div class="ws-block-title small ws-instruction">${prompts[page]}</div>
    <div class="ws-wordstrip">${words.map(word => `<span class="ws-chip">${esc(displayWord(word))}</span>`).join('')}</div>
    ${page < 2 && model ? exampleBlock(markedSentence(modelWord)) : ''}
    <div class="ws-drawing-space"><span>My picture</span></div>
  </div><div class="ws-block" data-task-kind="writing-compose" data-task-id="writing-compose-${page}">
    <div class="ws-block-title small ws-instruction">${page === 0 ? 'Trace the word. Copy it on the lines.' : page === 2 ? 'Write a label or sentence for your picture.' : 'Write your idea on the lines.'}</div>
    ${page === 0 ? `<span class="ws-trace ws-writing-model">${esc(sentenceTargetWord(modelWord))}</span>` : ''}${traceLines(page < 3 ? 3 : 4)}
    ${page >= 3 ? '<div class="ws-writing-checks"><span>□ Capital letter</span><span>□ Finger spaces</span><span>□ Full stop</span></div>' : ''}
  </div>`;
}

function wordTracingPage(cycle, page) {
  const words = rotate(uniqueTokens([...sightWords(cycle).map(displayWord), ...cycleWords(cycle)]), page).slice(0, 3);
  const instructions = ['Read the model. Trace each word. Copy it.', 'Trace each word. Write it once.', 'Read each word. Trace it with your finger. Copy it.', 'Write each word twice. Use the model.', 'Read each word. Cover it. Write it. Check it.', 'Ask an adult to say the words. Write what you hear.'];
  const rows = words.map((word, index) => `<div class="ws-tracing-card" data-answer="${esc(word)}"><span class="ws-tracing-number">${index + 1}</span>${page < 5 ? `<b class="ws-tracing-model">${esc(word)}</b>` : '<span>Listen and write</span>'}${page < 3 ? `<div class="ws-guided-trace">${Array(page === 0 && word.length <= 4 ? 3 : 2).fill(`<span class="ws-trace">${esc(word)}</span>`).join('')}</div>` : ''}${traceLines(page < 3 ? 1 : 2)}</div>`).join('');
  return `<div class="ws-block" data-task-kind="guided-word-tracing" data-task-id="word-tracing-${page}">
    <div class="ws-block-title small ws-instruction">${instructions[page]}</div>${rows}
  </div><div class="ws-block" data-task-kind="tracing-review" data-task-id="tracing-review-${page}">
    <div class="ws-block-title small ws-instruction">${['Circle the word you traced most carefully.', 'Read your words aloud.', 'Circle the shortest word.', 'Say a sentence with one word.', 'Write one word from memory.', 'Ask an adult to help check your spellings.'][page]}</div>${traceLines(1)}
  </div>`;
}

function foldForRecall(direction) {
  return `<div class="ws-fold">Ask an adult to fold the top back here.</div>
    <p class="ws-recall-cue">${esc(direction)}</p>`;
}

function sentenceBuilderPage(cycle, page) {
  // An adult reads the sentence model: this is composition/transcription
  // practice, never a claim that every word in the model is independently decodable.
  const words = rotate(cumulativeSightWords(cycle).filter(w => HFW_SENTENCES[w]), page);
  const selected = words.slice(0, 2);
  if (page === 5) {
    const models = selected.map((word, i) =>
      `<div class="ws-sentence-model">${i + 1}. ${markedSentence(word)}</div>`).join('');
    const spaces = selected.map((word, i) => {
      const target = sentenceTargetWord(word);
      return `<div class="ws-block" data-task-kind="sight-word-recall" data-task-id="sentence-builder-5-${i}" data-answer="${esc(target)}" data-independent-word="${esc(target)}">
        <div class="ws-block-title small ws-instruction">${i + 1}. Write just the word you hear.</div>
        ${traceLines(1)}</div>`;
    }).join('');
    return `<div class="ws-block-title small">Read together. Point to each underlined word.</div>${models}
      ${foldForRecall("Ask an adult to say each underlined word.")}
      ${spaces}<p class="ws-open-response">Say a new sentence. Ask your adult to write it for you.</p>${traceLines(1)}`;
  }
  return selected.map((word, index) => {
    const sentence = sentenceText(word);
    const tiles = sentence.split(' ');
    return `<div class="ws-block" data-task-kind="sentence-construction" data-task-id="sentence-builder-${page}-${index}" data-answer="${esc(sentence)}">
      <div class="ws-block-title small ws-instruction">${['Read with an adult. Trace the sentence.', 'Read with an adult. Copy the sentence.', 'Read with an adult. Number the words in order.', 'Read with an adult. Order the words. Write the sentence.', 'Read with an adult. Write a new sentence using the bold word.'][page]}</div>
      ${page === 0 ? `<div class="ws-trace ws-sentence-model">${esc(sentence)}</div>` : page === 2 || page === 3 ? `<div class="ws-sentence-tiles">${rotate(tiles, 1 + index).map(tile => `<span>${esc(tile)}<small>□</small></span>`).join('')}</div>` : `<div class="ws-sentence-model">${markedSentence(word)}</div>`}
      ${page === 2 ? exampleBlock(`Start with <b>${esc(tiles[0])}</b>. It has the capital letter.`) : ''}${traceLines(2)}
      ${page === 4 ? '<p class="ws-open-response">Your own idea can be different from the model.</p>' : ''}
    </div>`;
  }).join('');
}

const PAGE_BUILDERS = {
  characterColouring: characterColouringPage,
  crossword: crosswordPage,
  pictureMatching: pictureMatchingPage,
  writingPractice: writingPracticePage,
  wordTracing: wordTracingPage,
  sentenceBuilder: sentenceBuilderPage,
  letterFormation: letterFormationPage,
  wordBuilding: wordBuildingPage,
  sightWords: sightWordsPage,
  soundSpelling: extensionSpellingPage,
  patternFluency: patternFluencyPage,
  wordSearch: wordSearchPage,
  letterColouring: letterColouringPage,
  sightWordColouring: sightWordColouringPage,
  cutAndSort: cutAndSortPage,
  matchingCards: matchingCardsPage,
  miniBook: miniBookPage,
  rollAndRead: rollAndReadPage
};

const WS_STYLES = `
  @page { size: A4 portrait; margin: 13mm; }
  * { box-sizing: border-box; }
  html { --ws-school-font: "Worksheet Andika", Arial, sans-serif; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  body { margin: 0; background: #fff; font-family: Andika, Atkinson Hyperlegible, Arial, sans-serif; color: #14110c; font-size: 16px; line-height: 1.35; }
  .page { min-height: 267mm; padding: 0 0 5mm; page-break-after: always; break-after: page; display: flex; flex-direction: column; }
  .page:last-child { page-break-after: auto; }
  .ws-head { border-bottom: 3px solid #0C6B65; padding-bottom: 8px; margin-bottom: 14px; }
  .ws-name { font-size: 14px; color: #334155; }
  .ws-line { display: inline-block; border-bottom: 1.5px solid #64748b; width: 180px; height: 14px; vertical-align: middle; }
  .ws-line.short { width: 110px; }
  .ws-meta { margin-top: 6px; font-size: 18px; }
  .ws-type { float: right; color: #0C6B65; font-weight: 700; }
  .ws-stage { display: flex; align-items: baseline; gap: 10px; margin: -4px 0 12px; padding: 7px 10px; border: 2px solid #0C6B65; border-radius: 10px; background: #eef8f6; }
  .ws-stage strong { font-size: 18px; color: #064e49; }
  .ws-stage span { font-size: 14px; color: #334155; }
  .ws-block { margin: 0 0 14px; break-inside: avoid; page-break-inside: avoid; }
  .ws-block-title { font-size: 30px; font-weight: 700; color: #0C6B65; margin-bottom: 6px; }
  .ws-block-title.small { font-size: 17px; color: #8a4109; }
  .ws-instruction { max-width: 68ch; }
  .ws-sound { font-size: 18px; color: #475569; font-weight: 400; }
  .ws-school-model,
  .ws-trace-row,
  .ws-find,
  .ws-fill-grid,
  .ws-copy,
  .ws-tiles,
  .ws-match,
  .ws-picture-match,
  .ws-choice-rows,
  .ws-memory,
  .ws-cover-grid,
  .ws-grid,
  .ws-sentence,
  .ws-sentence-copy,
  .ws-wordstrip,
  .ws-chain,
  .ws-pattern-row,
  .ws-word-search,
  .ws-search-words,
  .ws-colour-models,
  .ws-colour-words,
  .ws-colour-grid,
  .ws-colour-word-grid,
  .ws-cut-grid,
  .ws-matching-cards,
  .ws-mini-book,
  .ws-roll-board { font-family: var(--ws-school-font); }
  .ws-trace-row { display: flex; gap: 26px; font-size: 52px; line-height: 1; margin-bottom: 6px; }
  .ws-trace { color: #aeb8c2; }
  .ws-write { display: grid; gap: 14px; }
  .ws-rule { height: 25px; border-bottom: 2px solid #94a3b8; position: relative; }
  .ws-rule::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; border-top: 1px dashed #cbd5e1; }
  .ws-find { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; font-size: 24px; text-align: center; }
  .ws-find span { border: 1.5px solid #94a3b8; border-radius: 8px; padding: 6px 0; }
  .ws-pics { display: flex; gap: 16px; flex-wrap: wrap; }
  .ws-pic img { width: 88px; height: 88px; object-fit: contain; border: 2px solid #94a3b8; border-radius: 12px; padding: 6px; }
  .ws-fill-grid { display: flex; flex-wrap: wrap; gap: 18px; font-size: 28px; align-items: center; }
  .ws-fill { display: inline-flex; align-items: center; gap: 6px; }
  .ws-cue { width: 58px; height: 58px; object-fit: contain; }
  .ws-cue.large { width: 72px; height: 72px; }
  .ws-blank { display: inline-block; width: 30px; border-bottom: 2px solid #475569; margin-right: 2px; height: 24px; }
  .ws-copy { margin-bottom: 8px; }
  .ws-copy .ws-trace { font-size: 32px; }
  .ws-box { display: inline-block; width: 40px; height: 40px; border: 2px solid #64748b; border-radius: 6px; margin: 4px; }
  .ws-boxes { white-space: nowrap; }
  .ws-build-rows, .ws-choice-rows, .ws-dictation { display: grid; gap: 10px; }
  .ws-build-row, .ws-choice-row { display: flex; align-items: center; gap: 16px; min-height: 62px; }
  .ws-tiles { display: inline-flex; gap: 5px; }
  .ws-tiles span { min-width: 32px; padding: 4px 8px; border: 1.5px solid #475569; border-radius: 6px; text-align: center; font-size: 21px; }
  .ws-match, .ws-picture-match { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
  .ws-match > div, .ws-picture-match > div { display: grid; gap: 10px; }
  .ws-match span, .ws-picture-match span { min-height: 42px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #64748b; border-radius: 8px; font-size: 22px; }
  .ws-picture-match img { justify-self: center; }
  .ws-memory, .ws-cover-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 22px; }
  .ws-cover-grid > div { border: 1.5px solid #94a3b8; border-radius: 10px; padding: 10px; }
  .ws-cover { display: inline-block; margin-left: 16px; padding: 3px 10px; border: 1px dashed #475569; color: #475569; }
  .ws-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; font-size: 19px; text-align: center; }
  .ws-grid span { border: 1.5px solid #94a3b8; border-radius: 8px; padding: 8px 0; }
  .ws-sentence { font-size: 21px; margin: 10px 0; }
  .ws-sentence-copy { margin-bottom: 12px; font-size: 19px; }
  .ws-wordstrip, .ws-chain { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }
  .ws-chip { border: 2px solid #0C6B65; border-radius: 10px; padding: 6px 14px; font-size: 21px; }
  .ws-chip.blank { min-width: 70px; border-style: dashed; }
  .ws-arrow { font-size: 24px; align-self: center; }
  .ws-sort { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .ws-col-head { font-weight: 700; margin-bottom: 8px; }
  .ws-pattern-row { display: grid; grid-template-columns: 190px 1fr; gap: 14px; margin: 12px 0; padding: 10px; border: 1.5px solid #94a3b8; border-radius: 8px; font-size: 20px; }
  .ws-read-checks { display: flex; gap: 24px; margin-top: 8px; font-size: 17px; }
  .ws-search-layout { display: grid; grid-template-columns: minmax(0, 1fr) 42mm; gap: 12mm; align-items: start; }
  .ws-word-search { width: 112mm; display: grid; grid-template-columns: repeat(10, 1fr); border: 2px solid #334155; }
  .ws-word-search span { aspect-ratio: 1; display: grid; place-items: center; border: 0.5px solid #cbd5e1; font-size: 18px; font-weight: 700; }
  .ws-search-words { display: grid; gap: 6px; padding: 10px; border: 2px solid #64748b; border-radius: 8px; font-size: 18px; }
  .ws-search-words b { margin-bottom: 4px; font-family: Andika, Atkinson Hyperlegible, Arial, sans-serif; }
  .ws-colour-models, .ws-colour-words { min-height: 38mm; display: flex; align-items: center; justify-content: space-around; gap: 18px; }
  .ws-colour-models span, .ws-colour-words span { color: #fff; -webkit-text-stroke: 2px #334155; paint-order: stroke fill; font-size: 94px; font-weight: 800; line-height: 1; letter-spacing: 4px; }
  .ws-colour-words span { font-size: 66px; letter-spacing: 1px; }
  .ws-colour-grid { display: grid; grid-template-columns: repeat(8, 1fr); border: 2px solid #64748b; }
  .ws-colour-grid span { min-height: 18mm; display: grid; place-items: center; border: 1px solid #94a3b8; font-size: 30px; font-weight: 700; }
  .ws-colour-word-grid { display: grid; grid-template-columns: repeat(5, 1fr); border: 2px solid #64748b; }
  .ws-colour-word-grid span { min-height: 20mm; display: grid; place-items: center; border: 1px solid #94a3b8; font-size: 21px; font-weight: 700; }
  .ws-cut-grid, .ws-matching-cards { display: grid; grid-template-columns: repeat(4, 1fr); border-top: 2px dashed #475569; border-left: 2px dashed #475569; }
  .ws-cut-grid > span, .ws-matching-cards > span { min-height: 29mm; padding: 8px; border-right: 2px dashed #475569; border-bottom: 2px dashed #475569; display: grid; place-items: center; position: relative; font-size: 28px; font-weight: 700; text-align: center; }
  .ws-cut-grid small, .ws-matching-cards small { position: absolute; right: 4px; bottom: 2px; color: #64748b; font: 10px Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.08em; }
  .ws-fold { border-top: 2px dashed #475569; margin: 8mm 0 3mm; padding-top: 2mm; font-weight: bold; text-align: center; }
  .ws-recall-cue { font-size: 14pt; margin: 2mm 0; }
  .ws-memory-words { margin: 4mm 0; }
  .ws-cut-grid { grid-template-columns: repeat(4, minmax(0,1fr)); width: 80%; margin: auto; }
  .ws-cut-grid > span { min-height: 23mm; padding: 3px; font-size: 22px; }
  .ws-sort-mats { display: grid; grid-template-columns: 1fr 1fr; gap: 12mm; }
  .ws-sort-mats > div { min-height: 64mm; padding: 6px; border: 2px solid #64748b; border-radius: 10px; text-align: center; }
  .ws-sort-mats b { font-size: 19px; }
  .ws-places { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm; margin-top: 2mm; }
  .ws-places i { display: block; height: 27mm; border: 1px dotted #94a3b8; }
  .ws-fold-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .ws-fold-steps span { flex: 1; padding: 8px 10px; border: 1.5px solid #64748b; border-radius: 8px; text-align: center; }
  .ws-mini-book { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); border: 2px solid #334155; }
  .ws-mini-panel { min-height: 48mm; padding: 8px; border-right: 1.5px dashed #64748b; border-bottom: 1.5px dashed #64748b; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; }
  .ws-mini-panel:nth-child(4n) { border-right: 0; }
  .ws-mini-panel:nth-child(n + 5) { border-bottom: 0; }
  .ws-mini-upside-down { transform: rotate(180deg); }
  .ws-mini-panel small { align-self: flex-start; color: #475569; font: 11px Arial, sans-serif; }
  .ws-mini-cover b { font-size: 21px; }
  .ws-mini-word { color: #fff; -webkit-text-stroke: 1.5px #334155; paint-order: stroke fill; font-size: 38px; font-weight: 800; }
  .ws-mini-boxes { font-size: 27px; letter-spacing: 3px; }
  .ws-mini-line { width: 85%; height: 24px; border-bottom: 2px solid #64748b; }
  .ws-mini-centre-cut { position: absolute; left: 25%; top: 50%; width: 50%; border-top: 3px dashed #8a4109; color: #8a4109; font: 10px Arial, sans-serif; text-align: center; text-transform: uppercase; letter-spacing: 0.08em; }
  .ws-roll-board { display: grid; border: 2px solid #475569; }
  .ws-roll-board > div { min-height: 14mm; display: grid; grid-template-columns: 14mm repeat(4, 1fr); border-bottom: 1.5px solid #94a3b8; }
  .ws-roll-board > div:last-child { border-bottom: 0; }
  .ws-roll-board b, .ws-roll-board span { display: grid; place-items: center; border-right: 1.5px solid #cbd5e1; font-size: 21px; }
  .ws-roll-board b { background: #eef8f6; color: #064e49; font-family: Andika, Atkinson Hyperlegible, Arial, sans-serif; }
  .ws-round-checks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .ws-round-checks span { padding: 10px; border: 1.5px solid #64748b; border-radius: 8px; text-align: center; }
  .ws-footer { margin-top: auto; padding-top: 8px; text-align: center; color: #475569; font-size: 12px; }
  /* A shared reading face is embedded in the document and available offline. */
  @font-face { font-family: "Worksheet Andika"; src: url(data:font/woff2;base64,${WORKSHEET_PRINT_FONT}) format("woff2"); font-weight: 400; font-display: block; }
  body { font-family: var(--ws-school-font); font-size: 14pt; color: #192a42; }
  .ws-head { border-color: #243d68; margin-bottom: 4mm; }
  .ws-meta { font-size: 16pt; display: flex; justify-content: space-between; gap: 5mm; }
  .ws-type { float: none; color: #243d68; font-size: 14pt; text-align: right; }
  .ws-stage { border: 0; border-left: 3px solid #243d68; background: #f3f5f8; border-radius: 0; padding: 2mm 3mm; margin: 0 0 4mm; }
  .ws-stage strong { color: #243d68; font-size: 14pt; white-space: nowrap; }
  .ws-stage span { font-size: 14pt; }
  .ws-block { margin-bottom: 4mm; }
  .ws-block-title { color: #243d68; }
  .ws-block-title.small { font-size: 14pt; line-height: 1.4; color: #192a42; }
  .ws-trace { color: white; -webkit-text-stroke: 1px #64748b; paint-order: fill stroke; }
  .ws-rule { height: 9mm; border-color: #64748b; }
  .ws-rule::before { border-color: #8994a3; }
  .ws-write { gap: 3mm; }
  .ws-trace-row { font-size: 40pt; }
  .ws-copy .ws-trace { font-size: 27pt; }
  .ws-copy .ws-write { margin-top: 1mm; }
  .ws-cloze-model { font-size: 14pt; color: #334155; margin-top: 2mm; }
  .ws-colour-note, .ws-open-response { font-size: 14pt; margin: 2mm 0 0; }
  .ws-example { display: flex; align-items: center; gap: 3mm; border: 1.3px dashed #64748b; padding: 2mm 3mm; margin-bottom: 3mm; font-size: 14pt; }
  .ws-example > b { flex-shrink: 0; color: #243d68; }
  .ws-example-cue { width: 14mm; height: 14mm; object-fit: contain; }
  .ws-cross-layout { display: grid; grid-template-columns: 1fr 45mm; gap: 6mm; align-items: start; margin: 3mm 0; }
  .ws-crossword { display: grid; grid-template-columns: repeat(var(--cross-columns), 12mm); width: max-content; }
  .ws-cross-cell, .ws-cross-gap { width: 12mm; height: 12mm; position: relative; display: grid; place-items: center; }
  .ws-cross-cell { border: 1.5px solid #334155; font-size: 22pt; }
  .ws-cross-cell small { position: absolute; top: 0; left: 1mm; font: 8pt Arial, sans-serif; }
  .ws-cross-clues { display: grid; gap: 3mm; }
  .ws-cross-clue { display: flex; align-items: center; justify-content: space-between; font-size: 14pt; }
  .ws-cross-clue b { max-width: 25mm; }
  .ws-cross-clue img { width: 18mm; height: 18mm; }
  .ws-cross-bank { align-items: center; }
  .ws-colour-key { display: flex; justify-content: space-between; gap: 4mm; margin-bottom: 3mm; }
  .ws-colour-key > span { display: flex; align-items: center; gap: 2mm; font-size: 14pt; border: 1.5px solid #334155; border-radius: 2mm; padding: 1.5mm 3mm; }
  .ws-colour-key b { font-size: 18pt; }
  .ws-colour-swatch { width: 5mm; height: 5mm; border: 1px solid #334155; border-radius: 50%; }
  .ws-colour-swatch[data-colour="blue"] { background: #93c5fd; }
  .ws-colour-swatch[data-colour="green"] { background: #86efac; }
  .ws-colour-swatch[data-colour="yellow"] { background: #fde68a; }
  .ws-character-art { width: 136mm; height: 136mm; margin: 0 auto; position: relative; }
  .ws-character-art img { display: block; width: 100%; height: 100%; }
  .ws-block[data-task-kind="character-word-review"] .ws-trace-row { font-size: 27pt; line-height: 1.15; }
  .ws-art-label { background: #fff; padding: 0 0.5mm; border-radius: 1mm; position: absolute; transform: translate(-50%, -50%); font-size: 14pt; font-weight: 700; color: #172333; white-space: nowrap; }
  .ws-tracing-card { position: relative; padding: 3mm 0 3mm 8mm; border-bottom: 1px solid #cbd5e1; margin-bottom: 3mm; }
  .ws-tracing-number { position: absolute; left: 0; top: 4mm; font-size: 14pt; }
  .ws-tracing-model { display: inline-block; font-size: 25pt; margin-bottom: 2mm; }
  .ws-guided-trace { display: flex; justify-content: space-between; align-items: end; padding: 2mm 0; border-bottom: 1.5px solid #64748b; background: repeating-linear-gradient(transparent 0 7mm, #eef1f5 7mm 7.2mm); font-size: 30pt; }
  .ws-drawing-space { height: 72mm; border: 1.5px solid #64748b; border-radius: 2mm; padding: 3mm; margin-top: 3mm; }
  .ws-drawing-space span { font-size: 14pt; color: #475569; }
  .ws-writing-model { font-size: 32pt; }
  .ws-writing-checks { display: flex; justify-content: space-between; gap: 3mm; margin-top: 3mm; font-size: 14pt; }
  .ws-sentence-model b { text-decoration: underline; text-underline-offset: 3px; }
  .ws-sentence-model { font-size: 20pt; line-height: 1.6; margin: 3mm 0; }
  .ws-sentence-tiles { display: flex; flex-wrap: wrap; gap: 2mm; margin: 3mm 0; }
  .ws-sentence-tiles span { display: flex; flex-direction: column; align-items: center; gap: 1mm; border: 1.5px dashed #64748b; border-radius: 2mm; padding: 1mm 3mm; font-size: 18pt; }
  .ws-sentence-tiles small { font-size: 14pt; }
  .ws-chip { border-color: #64748b; color: #192a42; }
  .ws-answer-task { margin-bottom: 5mm; padding-bottom: 2mm; border-bottom: 1px solid #cbd5e1; }
  .ws-answer-task h2 { font-size: 16pt; margin: 0 0 1mm; }
  .ws-answer-task p { font-size: 14pt; margin: 1mm 0; }
  .ws-answer-task .ws-answer-values { font-weight: 700; }
  @media screen { body { padding: 13mm; } .page { width: 184mm; } }

  @media print { body { background: #fff; } }
`;

// Character choice fits the existing saved recipe's text type field, so it
// follows the teacher across devices without a new hosted schema or column.
export function resolveWorksheetType(type) {
  const [baseType, characterId, ...extra] = String(type).split(":");
  const characterIndex = characterId ? WORKSHEET_CHARACTER_ART.findIndex(art => art.id === characterId) : 0;
  if (extra.length || (characterId && (baseType !== "characterColouring" || characterIndex < 0))) throw new Error("Unknown worksheet character");
  return { baseType, characterIndex, characterId: WORKSHEET_CHARACTER_ART[characterIndex]?.id };
}

// Build the full printable HTML document for a recipe. Returns { title, html }.
export function buildWorksheetDocument({ cycleId, type, pages = 1 }) {
  const cycle = getWorksheetCycle(cycleId);
  if (!cycle) throw new Error("Unknown cycle");
  const { baseType, characterIndex } = resolveWorksheetType(type);
  const builder = PAGE_BUILDERS[baseType];
  const typeMeta = WORKSHEET_TYPES.find(t => t.id === baseType);
  if (!builder || !typeMeta) throw new Error("Unknown worksheet type");
  if (!availableWorksheetTypes(cycle).includes(baseType)) {
    throw new Error(`${typeMeta.label} is not available for Cycle ${cycle.cycleNumber}`);
  }
  const isLetterReview = longVowelCycle(cycle.cycleNumber) && ["letterFormation", "letterColouring"].includes(baseType);
  const displayLabel = isLetterReview ? `${typeMeta.label} · Earlier letter review` : typeMeta.label;
  const count = Math.max(1, Math.min(6, Math.floor(Number(pages) || 1)));
  const pagesHtml = Array.from({ length: count }, (_unused, i) => {
    const stage = stageFor(i);
    return `
    <section class="page" data-worksheet-page="${i + 1}" data-worksheet-stage="${esc(stage.id)}" aria-labelledby="worksheet-title-${i + 1}">
      ${pageHeader(cycle, displayLabel)}
      <div class="ws-stage"><strong id="worksheet-title-${i + 1}">${esc(stage.label)}</strong><span>${esc(stage.purpose)}</span></div>
      ${builder(cycle, i, { characterIndex })}
      <div class="ws-footer">Literacy Guide - Cycle ${esc(cycle.cycleNumber)} - ${esc(typeMeta.label)} - Page ${i + 1} of ${count}</div>
    </section>`;
  }).join("");
  const title = `Cycle ${cycle.cycleNumber} - ${displayLabel}${baseType === "characterColouring" ? ` - ${WORKSHEET_CHARACTER_ART[characterIndex].name}` : ""}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
    <style>${WS_STYLES}</style></head>
    <body>${pagesHtml}</body></html>`;
  return { title, html, pageCount: count };
}

// Open the worksheet in a new window and trigger the print / save-as-PDF dialog.
export function printWorksheet(recipe, { answerKey = false } = {}) {
  const { html } = answerKey ? buildWorksheetAnswerKeyDocument(recipe) : buildWorksheetDocument(recipe);
  return openHtmlDocument({
    prepareHtml: () => embedWorksheetImages(html),
    name: "lp-worksheet",
    features: "width=900,height=1100",
    autoPrint: true
  });
}

export function buildWorksheetPreviewDocument(recipe, pageIndex = 0) {
  const { html, title, pageCount } = buildWorksheetDocument(recipe);
  const sections = [...html.matchAll(/<section class="page"[\s\S]*?<\/section>/g)].map(match => match[0]);
  const index = Math.max(0, Math.min(pageCount - 1, Math.floor(Number(pageIndex) || 0)));
  return { title, html: html.replace(/<body>[\s\S]*?<\/body>/, `<body>${sections[index]}</body>`), pageIndex: index, pageCount };
}

function plainWorksheetText(value) {
  return value.replace(/<[^>]*>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

// Teacher answers are derived from the same task metadata used by policy QA.
// They are printed separately, so a child pack never acquires answer pages.
export function worksheetAnswerRecords(recipe) {
  const { html } = buildWorksheetDocument(recipe);
  const sections = [...html.matchAll(/<section class="page"[\s\S]*?<\/section>/g)].map(match => match[0]);
  return sections.map((section, pageIndex) => {
    const starts = [...section.matchAll(/<div class="ws-block[^>]*data-task-kind="([^"]+)"[^>]*>/g)];
    const tasks = starts.map((start, index) => {
      const body = section.slice(start.index, starts[index + 1]?.index || section.indexOf('<div class="ws-footer">'));
      const kind = start[1];
      const instruction = body.match(/<div class="ws-block-title[^>]*>([\s\S]*?)<\/div>/)?.[1] || kind.replaceAll('-', ' ');
      let answers = [...body.matchAll(/data-answer="([^"]+)"/g)].map(match => plainWorksheetText(match[1]));
      if (kind === 'picture-crossword') answers = [...body.matchAll(/class="ws-cross-clue" data-answer="([^"]+)" data-direction="([^"]+)"[^>]*><b>(\d+)/g)].map(m => `${m[3]} ${m[2]}: ${m[1]}`);
      if (kind === 'character-colour-code') answers = [answers[0].replaceAll('|', '; ').replaceAll(':', ' = ')];
      const openResponse = ['writing-plan', 'writing-compose', 'tracing-review', 'word-search-review', 'crossword-review', 'character-word-review', 'matching-card-review'].includes(kind) || (kind === 'sentence-construction' && pageIndex === 4);
      // Each prompt gets a position in the key, even when two answers are identical.
      return { kind, instruction: plainWorksheetText(instruction), answers: openResponse ? [] : answers, review: openResponse ? 'Responses vary. Check against the printed direction, taught words and the child\'s idea.' : answers.length ? '' : 'Use the printed model to check formation, reading or matching. This task does not have one written key.' };
    });
    return { page: pageIndex + 1, stage: WORKSHEET_PAGE_STAGES[pageIndex].label, tasks };
  });
}

export function buildWorksheetAnswerKeyDocument(recipe) {
  const { title } = buildWorksheetDocument(recipe);
  const records = worksheetAnswerRecords(recipe);
  const pages = records.map(record => `<section class="page" data-answer-key-page="${record.page}">
    <div class="ws-head"><div class="ws-meta"><strong>Teacher answers</strong><span class="ws-type">Page ${record.page}</span></div><p>${esc(title)} · ${esc(record.stage)}</p></div>
    ${records.length > 1 && record.page === 1 ? '<p>Print separately from the child pack. Adult-read tasks practise transcription, not independent decoding.</p>' : ''}
    ${record.tasks.map((task, i) => `<div class="ws-answer-task"><h2>${i + 1}. ${esc(task.kind.replaceAll('-', ' '))}</h2><p>${esc(task.instruction)}</p><p class="ws-answer-values">${esc(task.answers.join(' · ').replaceAll('|', ', '))}</p>${task.review ? `<p>${esc(task.review)}</p>` : ''}</div>`).join('')}
    <div class="ws-footer">Literacy Guide · Teacher copy · Student page ${record.page}</div></section>`).join('');
  return { title: `${title} - Teacher answers`, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} - Teacher answers</title><style>${WS_STYLES}</style></head><body>${pages}</body></html>`, pageCount: records.length };
}
