import test from 'node:test';
import assert from 'node:assert/strict';
import { bridgeRepair, bridgeSag } from '../../src/components/learn/games/games/wordBridgeRepair.js';

test('a second span replaces a single sound and keeps intact graphemes', () => {
  for (let seed = 0; seed < 16; seed++) {
    const repair = bridgeRepair('ship', seed);
    assert.deepEqual(repair.current, ['SH', 'I', 'P']);
    assert.deepEqual(repair.next, ['SH', 'O', 'P']);
    assert.equal(repair.index, 1);
    assert.equal(new Set(repair.choices).size, 3);
    assert.ok(repair.choices.includes('O'));
  }
  const last = bridgeRepair('moth');
  assert.deepEqual(last.current, ['M', 'O', 'TH']);
  assert.deepEqual(last.next, ['M', 'O', 'P']);
  assert.equal(last.index, 2);
  assert.equal(bridgeRepair('The ship sails.'), null);
});

test('only a crossing pal deflects the bridge and the ends stay on the banks', () => {
  const gap = { x: 0, w: 100 };
  const pal = { x: 50, state: 'walking' };
  assert.equal(bridgeSag(50, gap, [pal]), 10);
  assert.equal(bridgeSag(0, gap, [pal]), 0);
  assert.ok(bridgeSag(100, gap, [pal]) < 1e-10);
  pal.state = 'waiting';
  assert.equal(bridgeSag(50, gap, [pal]), 0);
});
