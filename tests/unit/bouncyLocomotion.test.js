import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { PHYSICAL_PAL_ART } from '../../src/components/learn/games/shared/physicalPalArtData.js';
import { composeBouncyLocomotion } from '../../src/components/learn/games/shared/bouncyLocomotion.js';
import {
  addAuthoredPalArt, animateAuthoredPalArt, physicalPalCanvasFrame, physicalPalFrame, preloadPhysicalPalArt
} from '../../src/components/learn/games/shared/physicalPalArt.js';

test('only the measured Bouncy locomotion sheet needs arms, never another character or action', () => {
  const source = {};
  for (const actor of Object.values(PHYSICAL_PAL_ART)) {
    for (const atlas of [actor, ...Object.values(actor.actionAtlases)]) {
      if (atlas !== PHYSICAL_PAL_ART.bouncy) assert.equal(composeBouncyLocomotion(atlas, source), source);
    }
  }
});

test('WebGL and Canvas attach props to the visible walking hoof when an action is unavailable', async t => {
  const original = globalThis.Image;
  globalThis.Image = class {
    naturalWidth = 1254;
    naturalHeight = 1254;
    set src(url) {
      queueMicrotask(() => url.includes('bouncy-locomotion-') ? this.onload() : this.onerror());
    }
  };
  t.after(() => {
    if (original) globalThis.Image = original;
    else delete globalThis.Image;
  });
  const root = addAuthoredPalArt(THREE, new THREE.Group(), { world: 'meadow' });
  const actor = root.userData.authoredPal;
  t.after(() => { actor.material.map?.dispose(); actor.material.dispose(); });
  await preloadPhysicalPalArt('meadow');
  assert.equal(actor.delivery, 'delivered');
  for (const direction of ['left', 'right', 'front', 'back']) {
    for (const [moving, time] of [[false, 0], [true, 0], [true, .13]]) {
      const action = ['left', 'right'].includes(direction) ? 'smash' : 'forehand';
      const desired = { direction, action, phase: .6 };
      const visible = physicalPalFrame('meadow', time, moving, { direction });
      assert.equal(animateAuthoredPalArt(root, time, moving, desired), true);
      assert.equal(actor.atlas, 'locomotion');
      assert.equal(actor.material.map.repeat.x < 0, direction === 'left');
      assert.deepEqual(root.userData.artHands.right.position.toArray(), visible.rightHand);
      assert.deepEqual(root.userData.artHands.left.position.toArray(), visible.leftHand);
      assert.deepEqual(physicalPalCanvasFrame('meadow', time, moving, desired), visible);
    }
  }
});
