import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import * as park from '../../src/components/learn/games/games/spellSkatePark.js';
import {isInteractiveKeyTarget} from '../../src/utils/interactiveEventTarget.js';

// Exercise the engine's pad, keyboard, visibility and pause handlers together.
// Step the actual skater on an empty practice floor with test obstacles.
const source = readFileSync(new URL('../../src/components/learn/games/games/GrammarGrindGame.jsx', import.meta.url), 'utf8');
function section(start, end) {
  const from = source.indexOf(start), to = source.indexOf(end, from);
  assert.ok(from >= 0 && to > from, start);
  return source.slice(from, to);
}
const install = new Function('window', 'document', 'overlay', 'isInteractiveKeyTarget', 'THREE', 'park', `
  ${section('const ARENA_LIMIT =', 'const TOKEN_COUNT =')}
  ${section('  const keys = { left: false,', '  let practiceView = null;')}
  const {skateMotion, sampleSkateSurface, skateSurfaceTilt, resolveSkateObstacleContact} = park;
  const difficulty = 'easy', phase = 'playing', rampZones = [], platformZones = [], railZones = [], parkObstacles = [];
  let boostFlash = 0, styleWindow = 0, styleScore = 0;
  const heldKeys = new Map(), movementControls = overlay.querySelectorAll('[data-gg-btn]');
  const frameTelemetry = {markInput(){}, reset(){}}, physicsClock = {reset(){}};
  const running = true, presented = true, completed = false, assetsLoading = false;
  const introActive = false, wordDelivery = 'delivered', resultDwell = null, levelVoice = null, resultVoice = null;
  let graphicsLoading = false, selectedIntent, motorIntent, lastTime, paused = false, changingRenderer = false;
  function saveCurrentSession() {}
  ${section('  function setKey(', '  el.hear.addEventListener')}
  ${section('  function recoverSelectedRouteAfterContact(', '  function choiceButton(')}
  ${section('  function nearestRail(', '  function updatePickups(')}
  return {keys, player, parkObstacles, step:updatePlayer, switchRenderer() {
    ${section('    changingRenderer = presented;', '    setMovementReady(false);')}
  }, ${section('    pause() {', '    markSupported(')}};
`);

function controls() {
  const window = new EventTarget(), document = new EventTarget();
  const buttons = Object.fromEntries(['left', 'right', 'push', 'brake', 'jump'].map(name =>
    [name, Object.assign(new EventTarget(), {style:{}})]));
  const overlay = {
    querySelector: selector => buttons[selector.split('"')[1]],
    querySelectorAll: () => Object.values(buttons)
  };
  const fire = (target, type, detail = {}) => target.dispatchEvent(Object.assign(new Event(type, {cancelable:true}), detail));
  return {
    ...install(window, document, overlay, isInteractiveKeyTarget, THREE, park),
    buttons, window, document, fire
  };
}

test('each held steering source survives another source releasing, cancelling or losing capture', () => {
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    const {buttons, keys, player, window, fire} = controls();
    fire(window, 'keydown', {key:'ArrowLeft'});
    const heading = player.yaw;
    fire(buttons.left, 'pointerdown', {pointerId:1});
    fire(buttons.left, 'pointerdown', {pointerId:2});
    fire(buttons.left, end, {pointerId:1});
    assert.equal(keys.left, true, end);
    assert.ok(buttons.left.style.transform, 'one finger is still down');
    fire(window, 'keyup', {key:'ArrowLeft'});
    assert.equal(keys.left, true, 'releasing the keyboard must not cancel the second finger');
    assert.equal(player.yaw, heading, 'overlapping holds must not rotate the rider twice');
    fire(buttons.left, end, {pointerId:2});
    assert.equal(keys.left, false);
    assert.equal(buttons.left.style.transform, '');
  }
});

test('pause clears a held turn and late releases cannot cancel new movement after resuming', () => {
  const {buttons, keys, fire, window, pause, resume} = controls();
  fire(buttons.right, 'pointerdown', {pointerId:4});
  fire(window, 'keydown', {key:'w'});
  fire(buttons.jump, 'pointerdown', {pointerId:6});
  pause();
  fire(window, 'keydown', {key:'d', repeat:true});
  assert.ok(Object.values(keys).every(value => !value));
  assert.equal(buttons.right.style.transform, '');
  resume();
  fire(window, 'keydown', {key:'d'});
  fire(buttons.right, 'lostpointercapture', {pointerId:4});
  assert.equal(keys.right, true);
  assert.equal(keys.jumpPressed, false);
  fire(window, 'keyup', {key:'d'});
  assert.equal(keys.right, false);
});

test('pad activation keys release independently of keyboard steering, then focus loss clears all', () => {
  const {buttons, keys, window, document, fire} = controls();
  fire(window, 'keydown', {key:'w'});
  fire(buttons.push, 'keydown', {key:'Enter'});
  fire(buttons.push, 'blur');
  assert.equal(keys.push, true);
  fire(window, 'blur');
  assert.equal(keys.push, false);
  fire(buttons.brake, 'pointerdown', {pointerId:7});
  document.hidden = true;
  fire(document, 'visibilitychange');
  assert.equal(keys.brake, false);
  assert.equal(buttons.brake.style.transform, '');
});

test('switching to Canvas releases pad input and preserves held physical keys', () => {
  const {buttons, keys, fire, window, switchRenderer} = controls();
  fire(window, 'keydown', {key:'a'});
  fire(buttons.left, 'pointerdown', {pointerId:4});
  fire(buttons.push, 'pointerdown', {pointerId:5});
  switchRenderer();
  assert.equal(keys.left, true);
  assert.equal(keys.push, false);
  assert.equal(buttons.push.style.transform, '');
  fire(window, 'keyup', {key:'a'});
  assert.equal(keys.left, false);
});

test('a rider landing inside a park object can reverse away after pause and a stale pad release', () => {
  const {buttons, player, parkObstacles, step, fire, window, pause, resume} = controls();
  parkObstacles.push({x:0, z:23, radius:2});
  Object.assign(player, {air:.001, vy:-.5, onGround:false});
  step(1/60);
  assert.equal(player.landingRecoveries, 1);
  const startZ = player.pos.z;
  fire(buttons.brake, 'pointerdown', {pointerId:9});
  pause();
  resume();
  fire(window, 'keydown', {key:'s'});
  fire(buttons.brake, 'pointerup', {pointerId:9});
  for (let i = 0; i < 60; i++) step(1/60);
  assert.equal(player.stun, 0);
  assert.equal(player.motorRecoveries, 1, 'no further collisions');
  assert.ok(player.pos.z - startZ > 2.5, 'sustained reverse clears the obstacle');
});
