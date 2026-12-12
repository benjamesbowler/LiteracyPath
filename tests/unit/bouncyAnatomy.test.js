import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { animatePalFigure, createBouncyFigure } from '../../src/components/learn/games/shared/physicalArcadeWorld.js';
import { physicalPalFallbackPose } from '../../src/components/learn/games/shared/physicalPalFallback.js';

const models = [
  ['demos/sound-seekers/assets/characters/bouncy.glb', 3],
  ['public/game-assets/sound-racer/models/bouncy-kart-v2.glb', 6],
  ['public/game-assets/spell-skate/models/bouncy-skater-v2.glb', 10],
  ['public/game-assets/rocket-run/models/bouncy-spacecraft-v1.glb', 7]
];

async function loadModel(file) {
  const loader = new GLTFLoader();
  // Node has no image decoder. Keep the source material identities and the
  // full geometry, weights, hierarchy and clips, skipping texture uploads.
  loader.register(parser => ({
    name: 'test-materials',
    loadMaterial(index) {
      return Promise.resolve(new THREE.MeshBasicMaterial({ name: parser.json.materials[index].name }));
    }
  }));
  const data = readFileSync(new URL('../../' + file, import.meta.url));
  return loader.parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '');
}

function skinnedParts(scene) {
  const parts = new Map();
  scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const joints = mesh.geometry.attributes.skinIndex;
    for (let i = 0; i < joints.count; i += 1) {
      const bone = mesh.skeleton.bones[joints.getX(i)].name;
      const material = mesh.material.name;
      const key = bone + '/' + material;
      if (!parts.has(key)) parts.set(key, { bone, material, mesh, indices: [] });
      parts.get(key).indices.push(i);
    }
  });
  return [...parts.values()];
}

function vertices(part) {
  return part.indices.map(i => part.mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(part.mesh.matrixWorld));
}

function nearestDistance(first, second) {
  let distanceSquared = Infinity;
  const box = new THREE.Box3().setFromPoints(second);
  for (const point of first) {
    if (box.distanceToPoint(point) ** 2 >= distanceSquared) continue;
    for (const other of second) distanceSquared = Math.min(distanceSquared, point.distanceToSquared(other));
  }
  return Math.sqrt(distanceSquared);
}

for (const [file, clipCount] of models) {
  test(file + ' has two wool arms and two attached springs throughout its clips', async () => {
    const { scene, animations } = await loadModel(file);
    const parts = skinnedParts(scene);
    const campaign = file.includes('seekers');
    const mixer = new THREE.AnimationMixer(scene);
    const names = pattern => [...new Set(parts.filter(p => pattern.test(p.bone)).map(p => p.bone))].sort();
    assert.equal(animations.length, clipCount);
    assert.deepEqual(names(/foot/i), campaign ? ['FootL', 'FootR'] : ['footL', 'footR']);
    assert.deepEqual(names(/^(?:forearm|arm|upperarm)/i), campaign ? ['ArmL', 'ArmR'] :
      file.includes('skate') ? ['armL', 'armR', 'forearmL', 'forearmR'] : ['forearmL', 'forearmR', 'upperarmL', 'upperarmR']);
    assert.deepEqual(names(/leg|shin|thigh/i), campaign ? [] : ['shinL', 'shinR', 'thighL', 'thighR']);
    for (const part of parts.filter(p => /shin|thigh/i.test(p.bone))) assert.equal(part.material, 'Metal');

    // Nearest deformed vertices have a small nonzero separation even on
    // intersecting surfaces. Bounds allow for the authored mesh resolution.
    const limits = { ankle: .022, knee: .038, hip: .025, wrist: .015, elbow: .025, shoulder: .036 };
    const points = (joint, material) => parts.filter(p => joint.test(p.bone) && material.test(p.material)).flatMap(vertices);
    for (const clip of animations) {
      mixer.stopAllAction();
      mixer.clipAction(clip).reset().play();
      for (const phase of [0, .25, .5, .75, .99]) {
        mixer.setTime(clip.duration * phase);
        scene.updateMatrixWorld(true);
        const chest = points(/^(chest|Body)$/, /wool/i);
        const socket = campaign ? points(/^Body$/, /hooves/) : chest;
        for (const side of ['L', 'R']) {
          const bySide = name => new RegExp('^(' + name + ')' + side + '$');
          const shin = points(bySide(campaign ? 'Foot' : 'shin'), /Metal|spring/);
          const hoof = points(bySide(campaign ? 'Foot' : 'foot'), /hoof|hooves/i);
          const forearm = points(bySide(campaign ? 'Arm' : 'forearm'), /wool/i);
          const upper = campaign ? forearm : points(bySide('upperarm|arm'), /wool/i);
          const hand = points(bySide(campaign ? 'Arm' : 'hand'), /hoof|hooves/i);
          const thigh = campaign
            ? points(/^Body$/, /spring/).filter(p => side === 'L' ? p.x < 0 : p.x > 0)
            : points(bySide('thigh'), /Metal/);
          const pairs = {
            ankle: [shin, hoof], knee: [shin, thigh], hip: [thigh, socket],
            wrist: [forearm, hand], elbow: [upper, forearm], shoulder: [upper, chest]
          };
          for (const [joint, pair] of Object.entries(pairs)) {
            const distance = nearestDistance(...pair);
            assert.ok(distance < limits[joint], [clip.name, phase, side, joint, distance].join(' '));
          }
        }
      }
    }
    mixer.stopAllAction();
    mixer.uncacheRoot(scene);
  });
}

test('the 3D fallback compresses both coils between fleece and hooves without drifting soles', () => {
  const hero = createBouncyFigure(THREE);
  const { supports, body, leftArm, rightArm } = hero.userData.rig;
  assert.equal(supports.length, 2);
  const lengths = new Set();
  for (const action of ['idle', 'jump', 'fall', 'celebrate']) {
    for (const time of [0, .18, .36, .52]) {
      animatePalFigure(hero, time, true, { action });
      hero.updateMatrixWorld(true);
      for (const arm of [leftArm, rightArm]) {
        assert.equal(arm.children.length, 2);
        const [sleeve, hand] = arm.children;
        const box = new THREE.Box3().setFromObject(sleeve);
        assert.ok(box.intersectsBox(new THREE.Box3().setFromObject(hand)));
        assert.ok(box.intersectsBox(new THREE.Box3().setFromObject(body)));
      }
      for (const { leg, coil, foot } of supports) {
        assert.deepEqual(leg.children, [coil, foot]);
        const helix = coil.geometry.parameters.path;
        const top = coil.localToWorld(helix.getPoint(0));
        const bottom = coil.localToWorld(helix.getPoint(1));
        lengths.add(top.distanceTo(bottom).toFixed(3));
        assert.ok(body.children[0].worldToLocal(top).length() < 1, 'spring enters wool');
        assert.ok(foot.worldToLocal(bottom).length() < 1, 'spring enters foot');
        const sole = foot.localToWorld(new THREE.Vector3(0, -1, 0));
        const height = action === 'fall' || action === 'jump' ? .06 : 0;
        assert.ok(Math.abs(sole.y - height) < 1e-6);
      }
    }
  }
  assert.ok(lengths.size > 3, 'springs respond to movement');
});

test('Canvas recovery has two continuous springs with independent feet in every pose', () => {
  for (const action of ['idle', 'jump', 'fall', 'celebrate']) for (const time of [0, .7, 2, 4.4]) {
    const pose = physicalPalFallbackPose({ action, time, moving: true });
    assert.deepEqual(Object.keys(pose.hands), ['leftHand', 'rightHand']);
    assert.equal(pose.springs.length, 2);
    for (const [i, spring] of pose.springs.entries()) {
      const [x, y] = spring.at(-1);
      assert.ok(Math.abs(x - pose.feet[i].x) < 1e-6);
      assert.ok(y < pose.feet[i].y && y > pose.feet[i].y - 10);
      assert.ok(spring.every(([sx]) => i ? sx > 0 : sx < 0));
      const turns = spring.filter(([sx], index) =>
        index > 0 && index < spring.length - 1 && sx > spring[index - 1][0] && sx > spring[index + 1][0]);
      assert.equal(turns.length, 5);
    }
    assert.equal(pose.soles[0].y, pose.soles[1].y);
  }
});
