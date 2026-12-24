// Offline QA only. SPRITE_GEN_BIN can point at a local SpriteGen installation.
// Render registered poses at the two in-game sizes. These are controlled
// samples of the renderer, not recorded player inputs or a measured gait.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { LETTER_LEAP_ATLASES } from '../src/components/learn/games/games/letterLeapArt.generated.js';
import { createLetterLeapMotion } from '../src/components/learn/games/games/letterLeapMotion.js';
import { LETTER_LEAP_CAST, letterLeapRegisteredPose } from '../src/components/learn/games/games/letterLeapSceneKit.js';

const out = path.resolve('.artifacts/quest-tools/letter-leap');
const spriteGen = process.env.SPRITE_GEN_BIN || 'sprite-gen';
const width = 192, height = 128, anchor = [width / 2, 112];
const blank = { width, height, channels: 4, background: '#00000000' };
const review = [];

// Compress contiguous 60 Hz holds into single timed frames, retaining the
// second passing frame that intentionally separates the two extended strides.
function samples() {
  const runner = { x: 0, y: 77, h: 46, onGround: true, vx: 4.8, vy: 0, squash: 0 };
  const states = [];
  for (let tick = 0; tick < 25; tick++) {
    states.push({ actor: { ...runner, anim: tick * runner.vx * .07 }, duration: 1 / 60 });
  }
  const motion = createLetterLeapMotion();
  const actor = { ...runner };
  const state = { level: {}, player: actor };
  motion.capture(state, [actor]);
  Object.assign(actor, { onGround: false, vy: -12.98, y: 64.02 });
  states.push({ actor: { ...motion.actor(actor, .5) }, duration: 1 / 120 });
  states.push({ actor: { ...actor, vy: -5 }, duration: 1 / 60 });
  Object.assign(actor, { vy: 13, y: 65 });
  const shelf = { y: 100 };
  motion.capture(state, [actor, shelf]);
  Object.assign(actor, { onGround: true, vy: 0, y: 76.75, squash: .28 });
  shelf.y = 99.75;
  for (const alpha of [0, .5, 1]) {
    const pose = { ...motion.actor(actor, alpha) };
    const gap = motion.actor(shelf, alpha).y - pose.y - pose.h / 2;
    states.push({ actor: pose, gap, duration: 1 / 120 });
  }
  return states;
}

async function inspect(world, size, mirror) {
  const facing = mirror ? 'left' : 'right';
  const folder = path.join(out, LETTER_LEAP_CAST[world] + '-' + size + '-' + facing);
  await mkdir(folder, { recursive: true });
  const frames = [], poses = [];
  for (const { actor, gap = 0, duration } of samples()) {
    const { id, action, registration } = letterLeapRegisteredPose(world, actor,
      { x: anchor[0], y: anchor[1] - gap, height: size, mirror });
    if (poses.at(-1)?.action === action && poses.at(-1).gap === gap) {
      frames.at(-1).duration += duration;
      continue;
    }
    const { source, destination, origin } = registration;
    const left = Math.round(origin.x + destination.x);
    const top = Math.round(origin.y + destination.y);
    const image = sharp('public' + LETTER_LEAP_ATLASES[id].runtime)
      .extract({ left: source.x, top: source.y, width: source.width, height: source.height })
      .resize(Math.round(destination.width), Math.round(destination.height), { fit: 'fill', kernel: sharp.kernel.linear });
    // Flop after extracting the selected cell, never the complete source atlas.
    const raster = await image.png().toBuffer();
    const input = mirror ? await sharp(raster).flop().png().toBuffer() : raster;
    const file = frames.length + '-' + action + '.png';
    await sharp({ create: blank }).composite([{ input, left, top }]).png().toFile(path.join(folder, file));
    frames.push({ file, duration });
    poses.push({ action, gap });
  }
  const asset = { kind: 'sprite-gen-asset', version: 1, anchor, frames };
  await writeFile(path.join(folder, 'poses.json'), JSON.stringify(asset, null, 2));
  execFileSync(spriteGen, ['inspect-motion', '--source', 'poses.json', '--facing', facing, '--out', 'motion.json'],
    { cwd: folder, stdio: ['ignore', 'ignore', 'inherit'] });
  const report = JSON.parse(await readFile(path.join(folder, 'motion.json'), 'utf8'));
  assert.deepEqual(poses.map(p => p.action), ['run-extended-a', 'run-passing', 'run-extended-b', 'run-passing',
    'takeoff', 'rise', 'fall', 'fall', 'land']);
  assert.equal(report.frame_count, frames.length);
  assert.deepEqual(report.edge_contact.frames, []);
  assert.ok(report.frames.every(frame => frame.opaque_pixels > 0));
  assert.equal(report.duplicate_frames.adjacent_exact, 0);
  assert.equal(report.duplicate_frames.exact, 1, 'only the authored passing pose should repeat');
  const bottom = report.frames.map(frame => frame.bbox[3]);
  // SpriteGen's exclusive lower alpha bound includes the raster filter fringe.
  // Compare to the actual platform line as well as to the landing sample.
  for (const index of [0, 1, 2, 3, 6, 7, 8]) {
    const baseline = bottom[index] + poses[index].gap;
    assert.ok(Math.abs(anchor[1] - baseline) <= 2 && Math.abs(bottom.at(-1) - baseline) <= 1,
      `${path.basename(folder)} ${frames[index].file} misses the registered shelf`);
  }
  if (size === 76 && !mirror) {
    const top = review.length / frames.length * height;
    frames.forEach(({ file }, index) => review.push({ input: path.join(folder, file), left: width * index, top }));
  }
  console.log(path.basename(folder), 'lower bounds', bottom.join(', '), 'stride verified:', report.stride_verified);
}

for (const world of Object.keys(LETTER_LEAP_CAST)) {
  for (const size of [56, 76]) for (const mirror of [false, true]) await inspect(world, size, mirror);
}

await sharp({ create: { ...blank, width: width * 9, height: height * Object.keys(LETTER_LEAP_CAST).length,
  background: '#eff5fa' } }).composite(review).png().toFile(path.join(out, 'review.png'));
