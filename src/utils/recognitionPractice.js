import { SENTENCES, SIGHT_WORDS } from "../data/learnGamesData.js";
import { hasKnownBadWordAudio } from "../data/knownBadWordAudio.js";
import { WORD_MATCH_PAIRS, WORD_MATCH_VERSION, wordMatchBoardWords, normalizeWordMatchBoard } from './wordMatchProgression.js';

export function shuffled(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const WORD_NEIGHBOURS = [
  ["the", "they", "then", "them", "there"], ["he", "her", "here", "she"],
  ["was", "saw", "has", "had"], ["of", "off", "for", "from"],
  ["on", "no", "in", "an"], ["is", "it", "if", "its"],
  ["with", "what", "when", "which", "where"], ["could", "would", "should"],
  ["some", "same", "come", "came"], ["were", "where", "we", "went"],
  ["through", "though", "thought", "thorough"], ["every", "ever", "very"],
  ["because", "become", "before", "between"], ["their", "there", "these", "those"]
];

// A bare spoken word cannot distinguish these spellings. Do not offer one as
// a wrong answer to its homophone; the game does not supply sentence context.
const SAME_SPOKEN_WORD = [
  ["to", "too", "two"], ["there", "their", "they're"], ["here", "hear"],
  ["one", "won"], ["no", "know"], ["for", "four"], ["by", "buy", "bye"],
  ["see", "sea"], ["be", "bee"], ["i", "eye"], ["are", "our", "hour"],
  ["right", "write", "rite"], ["which", "witch"], ["son", "sun"],
  ["ate", "eight"], ["read", "red", "reed"], ["new", "knew"],
  ["whole", "hole"], ["some", "sum"], ["blue", "blew"], ["would", "wood"],
  ["made", "maid"], ["meet", "meat"], ["week", "weak"], ["wear", "where", "ware"],
  ["piece", "peace"], ["plain", "plane"], ["pair", "pear", "pare"],
  ["break", "brake"], ["flower", "flour"], ["site", "sight"], ["passed", "past"],
  ["wait", "weight"], ["weather", "whether"], ["cents", "sense"], ["lead", "led"]
];

export function sightWordPool(difficulty = "easy") {
  const level = difficulty === "hard" ? "level3" : difficulty === "medium" ? "level2" : "level1";
  return [...new Set(SIGHT_WORDS[level])]
    .filter(word => !hasKnownBadWordAudio(word))
    .map(word => word === 'i' ? 'I' : word);
}

function sameSpokenWords(normalized) {
  return new Set(SAME_SPOKEN_WORD.filter(group => group.includes(normalized)).flat());
}

// A saved balloon board can predate the spoken-word filter. Keep the old
// choices in place and switch that turn to a supported printed match.
export function hasSpokenFoil(target, options) {
  const normalized = target.toLowerCase();
  const ambiguous = sameSpokenWords(normalized);
  return options.some(word => word.toLowerCase() !== normalized && ambiguous.has(word.toLowerCase()));
}

function rankedWordFoils(target, pool, random) {
  const normalized = target.toLowerCase();
  const ambiguous = sameSpokenWords(normalized);
  const neighbours = new Set(WORD_NEIGHBOURS.filter(group => group.includes(normalized)).flat());
  const candidates = shuffled([...new Set(pool)], random)
    .filter(word => word.toLowerCase() !== normalized && !ambiguous.has(word.toLowerCase()));
  candidates.sort((a, b) => {
    const rank = word => neighbours.has(word.toLowerCase()) ? 0 : word[0] === target[0] ? 1 : Math.abs(word.length - target.length) <= 1 ? 2 : 3;
    return rank(a) - rank(b);
  });
  return candidates;
}

export function hfwOptions(target, pool, random = Math.random, foilCount = 5) {
  return shuffled([target, ...rankedWordFoils(target, pool, random).slice(0, foilCount)], random);
}

// These standalone spellings have capital initials. Audio, scoring and
// checkpoints still use the original curriculum keys.
const POP_CAPITALS = new Map([
  'I', "I'll", 'America', 'Indian', 'English', 'Europe', 'Africa', 'French',
  'England', 'Japanese', 'British', 'France', 'Greek', 'Washington'
].map(label => [label.toLowerCase(), label]));

export function popWordLabel(word) {
  return POP_CAPITALS.get(word.toLowerCase()) ?? word;
}

export function popWordOptions(target, pool, random = Math.random) {
  const candidates = rankedWordFoils(target, pool, random);
  const foils = candidates.slice(0, 5);
  const capital = word => POP_CAPITALS.has(word.toLowerCase());
  // Pair capitals even when they are distractors. Keep the strongest contrasts
  // and never reach outside the tier (Easy has only the pronoun I).
  if ([target, ...foils].filter(capital).length === 1) {
    const partner = candidates.find(word => capital(word) && !foils.includes(word));
    if (partner) foils[foils.findLastIndex(word => !capital(word))] = partner;
  }
  return shuffled([target, ...foils], random);
}

const COLLECTION_OBJECTS = ["cat", "bat", "fan", "hat", "tree", "flag", "frog", "lamp", "fish", "train"];

export function memoryBoards(difficulty = "easy", random = Math.random, startBoard = 0) {
  const count = difficulty === "hard" ? 6 : difficulty === "medium" ? 7 : 8;
  const firstBoard = normalizeWordMatchBoard(startBoard);
  const boards = [];
  for (let boardOffset = 0; boardOffset < count; boardOffset += 1) {
    const board = firstBoard + boardOffset;
    const cards = wordMatchBoardWords(board).flatMap(({ word, cycle }, offset) => {
      const pairId = `${WORD_MATCH_VERSION}:${board}:${offset}`;
      const object = COLLECTION_OBJECTS[(board * WORD_MATCH_PAIRS + offset) % COLLECTION_OBJECTS.length];
      return ["a", "b"].map(side => ({ id: `${pairId}-${side}`, pairId, word, cycle, object }));
    });
    boards.push(shuffled(cards, random));
  }
  return { boards, cards: boards.flat(), startBoard: firstBoard, curriculumVersion: WORD_MATCH_VERSION };
}

export function sentencePractice(difficulty = "easy", limit = 6, random = Math.random) {
  const level = difficulty === "hard" ? "level3" : difficulty === "medium" ? "level2" : "level1";
  const source = SENTENCES[level];
  // One worked example is excluded from every target in this session.
  return { modelSentence: source[0], sentences: shuffled(source.slice(1), random).slice(0, limit), routeSeed: Math.floor(random() * 0xffffffff) };
}

export function sentenceTiles(sentence) {
  return String(sentence).replace(/[.?!]/g, "").split(/\s+/).filter(Boolean)
    .map((word, index) => ({ id: `word-${index}`, word, index }));
}
