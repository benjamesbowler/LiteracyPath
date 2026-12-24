import test from 'node:test';
import assert from 'node:assert/strict';
import { reelReadV2Ladder } from '../../src/utils/reelReadV2Levels.js';
import { fillReelReadSchool } from '../../src/utils/reelReadSimulation.js';
import { reelReadClues, reelReadStationaryChoices } from '../../src/components/learn/games/games/reelReadClues.js';

test('every fishing trip has a short picture clue that conceals its target and answers', () => {
  for (const difficulty of ['easy','medium','hard']) {
    for (const level of reelReadV2Ladder(difficulty)) {
      const clue = reelReadClues[level.target];
      assert.ok(clue && clue.length <= 16, level.target);
      const words = clue.toLowerCase().split(/[^a-z]+/);
      for (const word of [level.target, ...level.correctWords]) assert.ok(!words.includes(word.replace(/^-|-$/g,'')), level.target);
    }
  }
});

test('fish cards use every seeded slot, never answer-first construction order', () => {
  for (const difficulty of ['easy','medium','hard']) {
    for (const [stage, level] of reelReadV2Ladder(difficulty).entries()) {
      const seen = new Set();
      for (let seed = 0; seed < level.visibleFish; seed++) {
        const state = { fish:[], landedWords:[], nextId:1, level, stage };
        fillReelReadSchool(state, seed);
        const original = structuredClone(state.fish);
        const choices = reelReadStationaryChoices(state.fish);
        assert.deepEqual(state.fish, original);
        assert.deepEqual(choices, reelReadStationaryChoices([...state.fish].reverse()));
        assert.equal(choices.length, state.fish.length);
        seen.add(choices.findIndex(row => row.word === level.correctWords[0]));
      }
      assert.equal(seen.size,level.visibleFish);
    }
  }
});
