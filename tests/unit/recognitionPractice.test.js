import test from 'node:test';
import assert from 'node:assert/strict';
import { hasSpokenFoil, hfwOptions, memoryBoards, popWordLabel, popWordOptions, sentencePractice, sentenceTiles, sightWordPool } from '../../src/utils/recognitionPractice.js';
import { gameRandom } from '../../src/utils/gameReplay.js';
import { SENTENCES, SIGHT_WORDS } from '../../src/data/learnGamesData.js';

test('Pop prints names, languages and the pronoun I without changing the saved words', () => {
  const labels = ['America', 'Indian', "I'll", 'English', 'Europe', 'Africa', 'French', 'England',
    'Japanese', 'British', 'France', 'Greek', 'Washington', 'I', 'march', 'rose', 'may', "it's"];
  for (const label of labels) {
    assert.equal(popWordLabel(label.toLowerCase()), label);
    assert.equal(popWordLabel(label), label);
  }
});

for (const level of ['medium', 'hard']) {
  test(`Pop keeps capitals in company for both targets and distractors in ${level}`, () => {
    const pool = sightWordPool(level);
    const capital = word => /^[A-Z]/.test(popWordLabel(word));
    let capitalDistractors = 0;
    for (const target of pool) {
      const options = popWordOptions(target, pool, gameRandom(target));
      assert.ok(options.includes(target) && options.every(word => pool.includes(word)));
      assert.equal(options.length, 6);
      assert.equal(new Set(options.map(popWordLabel)).size, 6);
      assert.equal(hasSpokenFoil(target, options), false);
      const count = options.filter(capital).length;
      assert.notEqual(count, 1, target);
      if (!capital(target) && count) capitalDistractors++;
    }
    assert.ok(capitalDistractors > 0, 'two capitals must not signal a capitalised target');
  });
}

test('spoken hard word choices exclude both directions of ambiguous pairs', () => {
  const pool = sightWordPool('hard');
  for (const pair of ['site sight', 'passed past', 'wait weight', 'weather whether', 'cents sense', 'lead led']) {
    const words = pair.split(' ');
    for (const target of words) {
      assert.ok(pool.includes(target), target);
      const options = hfwOptions(target, pool, () => 0.5, pool.length);
      assert.deepEqual(options.filter(word => words.includes(word)), [target]);
      assert.equal(hasSpokenFoil(target, words), true);
      assert.equal(hasSpokenFoil(target, options), false);
    }
  }
});

for (const [difficulty, level, pairs] of [['easy', 'level1', 32], ['medium', 'level2', 28], ['hard', 'level3', 24]]) {
  test(`${difficulty} memory keeps every pair exactly twice in bounded boards`, () => {
    const {boards, cards} = memoryBoards(difficulty);
    assert.equal(cards.length, pairs * 2);
    assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
    assert.equal(new Set(cards.map(c => c.word)).size, pairs);
    assert.ok(cards.every(c => c.object));
    for (const board of boards) {
      assert.equal(board.length, 8);
      for (const card of board) {
        assert.equal(board.filter(c => c.pairId === card.pairId).length, 2);
        assert.ok(card.cycle >= 1 && card.cycle <= 27);
      }
    }
  });
  test(`${difficulty} recognition offers unique tier words without ambiguous spoken foils`, () => {
    const pool = sightWordPool(difficulty);
    for (const target of pool) {
      const options = hfwOptions(target, pool);
      assert.equal(options.length, 6);
      assert.equal(new Set(options).size, 6);
      assert.equal(options.filter(w => w === target).length, 1);
      const printedTier = SIGHT_WORDS[level].map(word => word === 'i' ? 'I' : word);
      assert.ok(options.every(w => printedTier.includes(w)));
      for (const group of [['to','too','two'], ['there','their'], ['no','know'], ['for','four'], ['here','hear']]) {
        if (group.includes(target)) assert.equal(options.filter(w => group.includes(w)).length, 1);
      }
    }
  });
  test(`${difficulty} sentence targets are fresh after a separate worked example`, () => {
    const {modelSentence, sentences} = sentencePractice(difficulty, 10);
    assert.ok(!sentences.includes(modelSentence));
    assert.equal(new Set(sentences).size, sentences.length);
    assert.ok(sentences.every(s => SENTENCES[level].includes(s)));
    assert.equal(sentences.length, SENTENCES[level].length - 1);
  });
}

test('high frequency neighbours take priority and repeated words retain separate occurrences', () => {
  const options = hfwOptions('the', ['the','then','them','they','there','at','it','is','big','play'], () => .5);
  for (const word of ['then','them','they','there']) assert.ok(options.includes(word));
  const tiles = sentenceTiles('The cat and the dog can run.');
  assert.equal(tiles.length, 7);
  assert.equal(new Set(tiles.map(t => t.id)).size, 7);
  assert.equal(tiles.filter(t => t.word.toLowerCase() === 'the').length, 2);
});
