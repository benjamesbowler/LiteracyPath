import { replayShuffle } from '../../../../utils/gameReplay.js';

// Fill a first octave from a balanced sound palette. The other banks retain
// every remaining token exactly once. The word's units are never placed in
// order and returning to a saved word restores its exact keyboard.
const vowelUnits = new Set(['a', 'e', 'i', 'o', 'u', 'ai', 'ee', 'oa', 'oo', 'ar', 'or']);
export function soundKeysOctave(keys, word, seed, round) {
  const id = `${seed}:${round}:${word.id}:keys`;
  const siblings = replayShuffle(keys, id + ':foils');
  const first = new Set(word.tokens);
  const add = (filter, count) => {
    for (const token of siblings) {
      if (first.size >= 8 || [...first].filter(filter).length >= count) break;
      if (filter(token)) first.add(token);
    }
  };
  add(token => vowelUnits.has(token), 3);
  if (word.tokens.some(token => token.length > 1)) add(token => token.length > 1, 3);
  add(() => true, 8);
  // The physical players cover consecutive groups of keys. Spread the
  // required units between them so the duet or trio can answer in turn.
  const players = round < 8 ? 2 : 3;
  const tokens = replayShuffle([...new Set(word.tokens)], id + ':parts');
  const slots = replayShuffle(Array.from({ length: 8 }, (_, i) => i), id + ':positions');
  const byPlayer = Array.from({ length: players }, (_, actor) => slots.filter(i => Math.floor(i * players / 8) === actor));
  const order = replayShuffle(byPlayer, id + ':actors');
  const start = Array(8);
  tokens.forEach((part, i) => { start[order[i % players].pop()] = part; });
  const extra = replayShuffle([...first].filter(token => !tokens.includes(token)), id + ':extras');
  for (let i = 0; i < start.length; i++) start[i] ??= extra.pop();
  // A contiguous spelling could accidentally display the answer.
  if (start.some((_, i) => word.tokens.every((token, n) => start[i + n] === token))) {
    const i = start.indexOf(word.tokens[0]);
    [start[i], start[i + 1]] = [start[i + 1], start[i]];
  }
  return [...start, ...keys.filter(token => !first.has(token))];
}

const clues = {
  hot: 'Too warm to touch', sat: 'Took a seat', nap: 'A short sleep', dig: 'Make a hole', dug: 'Made a hole',
  dot: 'A tiny spot', mug: 'A tall cup', cut: 'Use scissors', fin: 'Part of a fish', bin: 'Put rubbish in it', bat: 'A flying animal',
  chat: 'Talk together', rich: 'Has lots of money', check: 'A tick mark', shut: 'Close it', thin: 'Not thick',
  long: 'Not short', sing: 'Use a tune', song: 'Music with words', chop: 'Cut up food', kick: 'Hit with a foot',
  shop: 'Buy things here', born: 'Just came into the world', deep: 'Far down', keep: 'Hold on to it',
  room: 'Part of a home', sport: 'An active game', toast: 'Heated bread', torch: 'A light to carry',
  food: 'Things to eat', cook: 'Make a meal', mail: 'Letters in the post', park: 'A place to play'
};

export const soundKeyPictureClue = id => clues[id] || '';

// Use unlabelled cues during construction. The full classroom scene for
// “born” makes the hatchling too small to recognise on a phone.
export const soundKeyPicture = id => ({ food: 'lunch', cook: 'pan', keep: 'toy', check: 'list', born: 'baby' })[id] || id;
