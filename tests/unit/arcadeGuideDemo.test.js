import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_LIST } from '../../src/data/learnGamesData.js';
import { ARCADE_GUIDE_EXAMPLES, arcadeGuideForGame } from '../../src/components/learn/games/shared/arcadeGuideExamples.js';
import { rhymeSightGeometry } from '../../src/components/learn/games/games/rhymePopWorld.js';
import { soundKeysPressure } from '../../src/components/learn/games/games/soundKeysWorld.js';
import { rhymeLauncherGeometry } from '../../src/utils/rhymePopMotion.js';

test('illustrations never use the active challenge or record play', () => {
  assert.equal(Object.keys(ARCADE_GUIDE_EXAMPLES).length, 18);
  for (const game of GAME_LIST.filter(game => game.id in ARCADE_GUIDE_EXAMPLES)) {
    const live = { ...game, get answer() { return assert.fail('used a live answer'); },
      get target() { return assert.fail('used a live target'); }, onProgressUpdate() { assert.fail('recorded play'); } };
    const story = arcadeGuideForGame(live);
    assert.deepEqual(story, arcadeGuideForGame(game));
    assert.ok(story.pieces.every(piece => piece && piece !== '?'));
    assert.equal(story.frames.length, 3);
    assert.deepEqual(story.steps, story.frames.map(frame => frame.caption));
    for (const frame of story.frames) {
      assert.ok(frame.touch && frame.keys);
      if (frame.point !== null) assert.ok(story.pieces[frame.point]);
      for (const index of frame.marked) assert.ok(story.pieces[index]);
    }
    assert.ok(story.frames.at(-1).marked.length);
  }
});

test('a focused Rhyme Pop balloon moves the sight, a queued shot keeps its own release angle', () => {
  const bubble = {id: 12, x: 220, y: 152};
  const scene = { elapsed: 10, actionAt: 9, balloons: [bubble], keyboardBubbleId: 12, aim: {x: 100, y: 164} };
  const draw = () => rhymeSightGeometry(scene, 930, 640);
  assert.deepEqual(draw(), rhymeLauncherGeometry(930, 640, bubble));
  scene.actionAt = scene.elapsed;
  scene.releaseAim = {x: bubble.x, y: bubble.y};
  bubble.x += 45;
  scene.elapsed += .09;
  assert.deepEqual(draw(), rhymeLauncherGeometry(930, 640, scene.releaseAim));
  scene.elapsed += .13;
  assert.deepEqual(draw(), rhymeLauncherGeometry(930, 640, bubble));
  scene.keyboardBubbleId = null;
  assert.deepEqual(draw(), rhymeLauncherGeometry(930, 640, scene.aim));
});

test('SoundKeys holds the bar under the actual contact and settles on release', () => {
  assert.equal(soundKeysPressure(true, 4, false), 4);
  assert.equal(soundKeysPressure(false, .1, false), 4);
  assert.ok(soundKeysPressure(false, .2, false) < 4);
  assert.equal(soundKeysPressure(false, .34, false), 0);
  assert.equal(soundKeysPressure(true, .08, true), 0);
  assert.equal(soundKeysPressure(false, .19, true), 0);
});
