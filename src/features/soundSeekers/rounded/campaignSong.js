import { campaignCanWalk, campaignSegmentWalkable } from './campaignWorldLayouts.js';

// The first three notes sit on spring stones. Each of the other five belongs
// to a different stretch of an authored road. IDs survive scenery changes.
const tunes = [
  ['02454210', '20425420', '04214020', '01245420', '24574210',
   '02420540', '54201240', '42024570', '02475420', '45754210'],
  ['02045420', '24025420', '42024210', '54024240', '75420420',
   '20454020', '04205420', '45024540', '24075420', '04754210'],
  ['75424540', '54245740', '40245750', '24575420', '54754240',
   '72045740', '45204210', '74542020', '52457420', '02457540'],
];
const roots = [392, 329.63, 440];
export const SONG_SIZE = 8;
export const isSongNote = id => typeof id === 'string' && /^note-[0-7]$/.test(id);

export function campaignSong(layout, stones) {
  const stage = Number(layout.stageId.split('-')[1]) - 1;
  const world = Math.floor(stage / 10);
  const pitches = Array.from(tunes[world][stage % 10], degree => roots[world] * 2 ** (Number(degree) / 12));
  const segments = layout.roads.flatMap(road => road.points.slice(1).map((end, index) => [road.points[index], end]))
    .filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 7);
  const points = stones.map(({ x, z, top }) => ({ x, z, top, raised: true }));
  for (let i = 0; i < SONG_SIZE - stones.length; i++) {
    const [a, b] = segments[Math.floor((i + .5) * segments.length / (SONG_SIZE - stones.length))];
    const fraction = [.45, .56, .5][(stage + i) % 3];
    points.push({ x: a[0] + (b[0] - a[0]) * fraction, z: a[1] + (b[1] - a[1]) * fraction, raised: false });
  }
  return points.map((point, i) => ({ ...point, id: 'note-' + i, pitch: pitches[i] }));
}

export function touchedNote(notes, found, player) {
  return notes.find(note => !found.has(note.id)
    && (!note.raised || (!player.lift && !player.liftSpeed))
    && Math.hypot(note.x - player.x, note.z - player.z) <= (note.raised ? 1 : 1.12));
}

// Prefer a single hop from one pad to the next. Else approach from the
// player's side on the ground, then launch from clear ground. Every leg
// still runs through the same player collider and gravity as manual input.
export function songRoute(layout, player, note, groundRoute) {
  if (!note.raised) return groundRoute(layout, player, note);
  const dx = player.x - note.x, dz = player.z - note.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= 3.05 && distance >= 1.7 && campaignSegmentWalkable(layout, player, note)
    && !layout.springSteps.some(step => Math.hypot(step.x - player.x, step.z - player.z) <= 1 && step.top < note.top - .55)) {
    return [{ ...player, launch: true }, note];
  }
  for (let i = 0; i < 16; i++) {
    const angle = Math.atan2(dz, dx) + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 8;
    const takeoff = { x: note.x + 2.35 * Math.cos(angle), z: note.z + 2.35 * Math.sin(angle) };
    if (!campaignCanWalk(layout, takeoff.x, takeoff.z, .68) || !campaignSegmentWalkable(layout, takeoff, note, .58)
      || layout.springSteps.some(step => Math.hypot(step.x - takeoff.x, step.z - takeoff.z) < 1.6)) continue;
    const route = groundRoute(layout, player, takeoff);
    if (route.length) return [...route.slice(0, -1), { ...takeoff, launch: true }, note];
  }
  return [];
}
