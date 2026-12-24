import { SOUND_RACER_CONTENT_VERSION, SOUND_RACER_LEGACY_CONTENT_VERSION } from '../data/arcadeContentVersions.js';
import { gameRandom, replayShuffle } from './gameReplay.js';
import { buildTrack, soundRacerLadder } from './soundRacerTracks.js';
import { wordsStartingWithTargetSound, isBeginnerSoundGameDifficulty, isBeginnerSoundGameWord } from './rocketRunRounds.js';
import { onsetGrapheme, sharesSound } from '../components/elQuest/elQuestEngine.js';
import { getLedaWordAudioPath } from '../data/ledaProductionAudio.js';
import { AUDIO_QUEST_PATHS } from '../data/generated/audioQuestPaths.generated.js';
import { isKnownBadAudioPath } from '../data/knownBadWordAudio.js';

function hasReleasedWord(word) {
  const path = getLedaWordAudioPath(word);
  return !!path && AUDIO_QUEST_PATHS.has(path) && !isKnownBadAudioPath(path);
}
let releasedVocabulary;
function releasedRaceVocabulary() {
  if (!releasedVocabulary) releasedVocabulary = [...new Set(['easy', 'medium', 'hard'].flatMap(difficulty =>
    soundRacerLadder(difficulty).flatMap((target, seed) => buildTrack(target, { difficulty, seed }).gates.filter(gate => gate.word).map(gate => gate.word))))].filter(hasReleasedWord);
  return releasedVocabulary;
}

/** Three driven laps share one authored circuit, with fresh reviewed word gates. */
export function buildSoundRacerRace(target, options = {}) {
  const circuit = buildTrack(target, options);
  const variants = Array.from({ length: 3 }, (_, index) => index === 0 ? circuit
    : buildTrack(target, { ...options, seed: `${options.seed ?? 0}:race:${index}` }));
  const band = { easy: [2, 4], low: [2, 4], medium: [3, 5], mid: [3, 5], hard: [4, 6], high: [4, 6] }[options.difficulty] || [2, 4];
  const beginner = isBeginnerSoundGameDifficulty(options.difficulty || 'easy');
  const reviewed = wordsStartingWithTargetSound(target).filter(word => (!beginner || isBeginnerSoundGameWord(word)) && word.length >= band[0] && word.length <= band[1] && hasReleasedWord(word));
  const correct = [...new Set([...circuit.gates.filter(gate => gate.correct).map(gate => gate.word), ...reviewed])].filter(word => reviewed.includes(word)).slice(0, 18);
  const distractors = releasedRaceVocabulary().filter(word => (!beginner || isBeginnerSoundGameWord(word)) && word.length >= band[0] && word.length <= band[1] && !sharesSound(onsetGrapheme(word), target));
  if (correct.length < 9 || distractors.length < 12) throw new Error(`Sound Racer lacks recorded race vocabulary for ${target}`);
  const laps = 3;
  let wordIndex = 0, distractorIndex = 0;
  const lapGoals = Array.from({ length: laps }, (_, lap) => Math.floor(correct.length / laps) + (lap < correct.length % laps ? 1 : 0));
  const gates = [];
  const legacy = options.version === SOUND_RACER_LEGACY_CONTENT_VERSION;
  const random = gameRandom(`${target}:${options.seed}:forks`);
  const foils = replayShuffle(distractors, `${target}:${options.seed}:foils`);
  // Keep the onset decision in the same difficulty band. Prefer a contrast
  // with the same ending (bat/hat), followed by a word of similar length.
  const takeFoil = word => {
    let index = foils.findIndex(other => other.slice(1) === word.slice(1));
    if (index < 0) index = foils.findIndex(other => other.length === word.length);
    return foils.splice(Math.max(0, index), 1)[0];
  };
  for (let lap = 0; lap < laps; lap++) {
    const layout = variants[lap].gates;
    if (!legacy) {
      // Each of these six stretches has a clear entry on the authored
      // Catmull-Rom route. No fork sits on the 350m return hairpin.
      const scale = circuit.totalLength / 560;
      const chosen = [36, 138, 189, 300, 393, 489];
      while (chosen.length > lapGoals[lap]) {
        const gaps = chosen.map((_, i) => (chosen[i+1] ?? 596) - (chosen[i-1] ?? -71));
        const candidates = gaps.map((_, i) => i).filter(i => i > 0 && gaps[i] <= Math.min(...gaps.slice(1)) + 18);
        chosen.splice(candidates[Math.floor(random()*candidates.length)], 1);
      }
      const stations = chosen.map(position => (position + random() * 6 - 3) * scale);
      const start = lap * circuit.totalLength;
      const laneOrder = [];
      for (const station of stations) {
        const word = correct[wordIndex++];
        const foil = takeFoil(word);
        let lane = random() < .5 ? 0 : 2;
        if (laneOrder.length >= 2 && laneOrder.slice(-2).every(previous => previous === lane)) lane = 2 - lane;
        laneOrder.push(lane);
        for (const side of [0, 2]) gates.push({
          kind: 'word', word: side === lane ? word : foil, correct: side === lane,
          lane: side, z: start + station, lap: lap + 1
        });
      }
      // Use the free road between decisions for motor-only boost ribbons
      // and the original number of hazards. Leave every approach clear.
      const motor = [];
      for (let z = 19; z < circuit.totalLength - 14; z += 19) {
        if (stations.every(position => z < position - 30 || z > position + 12)) motor.push(z);
      }
      const positions = replayShuffle(motor, `${target}:${options.seed}:${lap}:road`);
      const hazards = layout.filter(gate => gate.kind === 'obstacle').length;
      for (const [index, position] of positions.slice(0, hazards + 7).entries()) {
        gates.push({kind: index < hazards ? 'obstacle' : 'boost', lane: Math.floor(random() * 3),
          z: start + position, lap: lap + 1});
      }
      continue;
    }
    // Already-started v3 cups keep their exact words, positions and history.
    const slots = layout.map((gate, index) => gate.kind === 'word' ? index : -1).filter(index => index >= 0);
    const targetSlots = new Set(Array.from({ length: lapGoals[lap] }, (_, index) => slots[Math.floor((index + .5) * slots.length / lapGoals[lap])]));
    for (let index = 0; index < layout.length; index++) {
      const original = layout[index];
      const gate = { ...original, lap: lap + 1, z: original.z + lap * circuit.totalLength };
      if (gate.kind === 'word') {
        gate.correct = targetSlots.has(index);
        gate.word = gate.correct ? correct[wordIndex++] : distractors[distractorIndex++ % distractors.length];
      }
      gates.push(gate);
    }
  }
  gates.sort((a,b) => a.z - b.z || a.lane - b.lane);
  return { ...circuit, version: legacy ? SOUND_RACER_LEGACY_CONTENT_VERSION : SOUND_RACER_CONTENT_VERSION, laps, raceLength: circuit.totalLength * laps, gates,
    needed: correct.length, lapGoals, circuitCheckpoints: circuit.checkpoints,
    checkpoints: Array.from({ length: laps * 3 + 1 }, (_, index) => index * circuit.totalLength / 3) };
}
