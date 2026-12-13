import test from 'node:test';
import assert from 'node:assert/strict';
import { boughContact, boughHeight, springSide } from '../../src/components/learn/games/games/wordClimbBoughs.js';

test('both boughs meet the trunks and only the occupied spring deck flexes', () => {
  const crossing = { side: 1, phase: 'out' };
  const world = { x: 600, step: 2, journey: { crossing, crossingSpan: 200, stageIndex: 0 } };
  assert.equal(springSide(2), 1);
  assert.equal(springSide(2, 1), -1);
  for (const side of [-1, 1]) {
    for (const t of [0, 1]) assert.equal(boughHeight(world, 2, side, 'out', t), 0);
  }
  assert.equal(boughContact(world), -29);
  assert.equal(boughHeight(world, 2, 1, 'back', .5), 0);
  assert.equal(boughHeight(world, 2, -1, 'out', .5), 18);
  world.x = 500;
  assert.equal(boughContact(world), 0);
});
