import test from 'node:test';
import assert from 'node:assert/strict';
import { flySafariInsect, speciesOf } from '../../src/components/learn/games/games/soundSafariHabitats.js';

test('habitat changes the flight path without moving the resting target or crossing cell edges', () => {
  const insect = { type: 0, spriteFrame: 0, homeX: 55, homeY: 76, travelX: 20, travelY: 15, speedScale: 1, phase: 0 };
  const species = new Set();
  for (const habitat of [0, 1, 2]) {
    species.add(speciesOf(insect, habitat));
    for (let frame = 0; frame <= 300; frame++) {
      flySafariInsect(insect, habitat, frame / 60, false);
      assert.ok(Math.abs(insect.x - insect.homeX) <= insect.travelX);
      assert.ok(Math.abs(insect.y - insect.homeY) <= insect.travelY);
      if (frame <= 72 || frame === 300) assert.equal(insect.perched, true);
    }
    flySafariInsect(insect, habitat, 3, true);
    assert.deepEqual([insect.x, insect.y, insect.perched], [55, 76, true]);
  }
  assert.equal(species.size, 3);
});
