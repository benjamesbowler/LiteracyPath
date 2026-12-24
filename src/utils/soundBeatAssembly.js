import { replayShuffle } from './gameReplay.js';

// The final phrase of each set is reconstructed once, away from the beat
// clock. A rhythm miss can neither solve nor spoil the reading choice.
export function newSoundBeatAssembly(item, stage, seed) {
  const order = replayShuffle(item.beats, `rebuild:${seed}:${stage}`);
  if (order.every((part, i) => part === item.beats[i])) order.push(order.shift());
  return { stage, word:item.word, order, prefix:[], first:[], mistakes:0, practiceOnly:true };
}

export function chooseSoundBeatPart(item, build, part) {
  const slot = build.prefix.length, pool = build.order.slice();
  for (const placed of build.prefix) pool.splice(pool.indexOf(placed), 1);
  if (!pool.includes(part)) return build;
  const correct = item.beats[slot] === part;
  const first = build.first.length === slot
    ? [...build.first, { slot, selected:part, correct }] : build.first;
  return { ...build, first, mistakes:build.mistakes + Number(!correct),
    prefix:correct ? [...build.prefix, part] : build.prefix };
}

export function isSoundBeatAssembly(build, item, stage, seed, complete) {
  if (!item || !build || build.word !== item.word || build.stage !== stage ||
      build.practiceOnly !== true || !Number.isSafeInteger(build.mistakes) || build.mistakes < 0 ||
      !Array.isArray(build.prefix) || !Array.isArray(build.first) || build.first.length > item.beats.length ||
      build.prefix.length > item.beats.length || complete !== (build.prefix.length === item.beats.length) ||
      build.first.length < build.prefix.length || build.first.length > build.prefix.length + 1 ||
      build.first.filter(row => !row?.correct).length > build.mistakes ||
      JSON.stringify(build.order) !== JSON.stringify(newSoundBeatAssembly(item, stage, seed).order)) return false;
  return build.prefix.every((part, i) => part === item.beats[i]) &&
    build.first.every((row, i) => row?.slot === i && item.beats.slice(i).includes(row.selected) &&
      row.correct === (row.selected === item.beats[i]) && (!row.correct || i < build.prefix.length));
}
