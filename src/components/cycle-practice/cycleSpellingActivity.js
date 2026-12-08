import { longVowelSpellingAppearsInWord } from '../../data/longVowelCycles.js';

const ENDING_FOILS = ['ing', 'tion', 'ed', 'ment', 'less'];
const WORD_FAMILY_FOILS = ['ell', 'ill', 'oll', 'ull'];
const SOUND_FOILS = ['ar', 'or', 'er', 'ir', 'ur', 'aw', 'air', 'sh', 'ch', 'th'];

const isEnding = spelling => spelling === 'all' || spelling === 'ing' || spelling === 'tion';

export function supplementalSpellingLabel(spelling, answer = spelling) {
  return isEnding(answer) ? `-${spelling}` : spelling;
}

export function supplementalSpellingFoils(spellings, answer, word, { onlyTaughtChoices = false } = {}) {
  const review = answer === 'all' ? WORD_FAMILY_FOILS : isEnding(answer) ? ENDING_FOILS : SOUND_FOILS;
  const foils = onlyTaughtChoices ? [] : review;
  return [...new Set([...spellings.map(pattern => pattern.spelling), ...foils])]
    .filter(spelling => spelling !== answer && !longVowelSpellingAppearsInWord(spelling, word));
}
