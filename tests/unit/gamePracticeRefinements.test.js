import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { gameRandom } from '../../src/utils/gameReplay.js';
import { buildRescueRounds } from '../../src/utils/adventureRounds.js';
import { getChildWordAsset } from '../../src/data/childAssets.js';
import { getLedaInstructionAudioPath, getLedaWordAudioPath } from '../../src/data/ledaProductionAudio.js';
import { AUDIO_QUEST_PATHS } from '../../src/data/generated/audioQuestPaths.generated.js';
import { SOUNDKEY_PROFILES, buildSoundKeySession } from '../../src/features/soundkeys/content.js';
import { SENTENCE_FIX, SENTENCES } from '../../src/data/learnGamesData.js';
import { WORD_MATCH_WORDS } from '../../src/utils/wordMatchProgression.js';
import { buildPhonicsGardenRounds, blendChoicePicture, blendFamilyChoices, buildPhonicsBlendMissions } from '../../src/components/learn/games/games/phonicsBuildingRounds.js';
import { soundKeyPictureClue, soundKeysOctave } from '../../src/components/learn/games/games/soundKeysOctave.js';
import { rescueChoices } from '../../src/components/learn/games/games/recognitionContrasts.js';
import { authenticRepairOptions, hopPhrases, repairExample } from '../../src/components/learn/games/games/sentencePhrasing.js';
import { wordMatchExample, wordMatchRecording } from '../../src/components/learn/games/games/wordMatchExamples.js';

for (const difficulty of ['easy', 'medium', 'hard']) {
  test(`${difficulty} garden has spaced, reversible edits in all three positions and only reviewed substitutions`, () => {
    const seen = new Set();
    for (let seed = 0; seed < 100; seed++) {
      const rounds = buildPhonicsGardenRounds(difficulty, gameRandom(seed));
      const counts = [0, 0, 0];
      assert.equal(rounds.length, 26);
      assert.equal(rounds[0].word, rounds[1].sourceWord);
      if (difficulty === 'easy') {
        const map = rounds.find(row => row.sourceWord === 'map' && row.word === 'mat');
        assert.deepEqual([...map.bank].sort(), ['n', 'p', 't']);
      }
      for (const [i, row] of rounds.entries()) {
        const { sourceWord, word, bank, changeIndex, contrastWord } = row;
        counts[changeIndex === 0 ? 0 : changeIndex === word.length - 1 ? 2 : 1]++;
        const offered = bank.map(letter => sourceWord.slice(0, changeIndex) + letter + sourceWord.slice(changeIndex + 1));
        assert.equal(new Set(offered).size, 3);
        assert.deepEqual(offered.sort(), [sourceWord, word, contrastWord].sort());
        assert.notEqual(rounds[i - 1]?.word, word);
        assert.equal(rounds[(i + 13) % 26].sourceWord, word);
        if (!seen.has(word)) {
          assert.ok(existsSync('public' + getChildWordAsset(word).image), word);
          assert.ok(AUDIO_QUEST_PATHS.has(getLedaWordAudioPath(word)), word);
          seen.add(word);
        }
      }
      assert.deepEqual(counts, [10, 8, 8]);
    }
  });

  test(`${difficulty} every Blend family has more than one opener and only illustrated joins`, () => {
    const starts = new Map();
    for (let seed = 1; seed < 101; seed++) {
      for (const mission of buildPhonicsBlendMissions(difficulty, gameRandom(seed))) {
        if (!starts.has(mission.rime)) starts.set(mission.rime, new Set());
        starts.get(mission.rime).add(mission.word);
        const words = blendFamilyChoices(mission);
        assert.ok(words.length >= 2 && new Set(words).size === words.length);
        for (const word of words) {
          assert.ok(word.endsWith(mission.rime) && word.length > mission.rime.length);
          assert.ok(blendChoicePicture(word) && existsSync("public" + blendChoicePicture(word)), word);
          assert.ok(AUDIO_QUEST_PATHS.has(getLedaWordAudioPath(word)), word);
        }
      }
    }
    for (const [rime, values] of starts) assert.ok(values.size >= 2, rime);
  });

  test(`${difficulty} SoundKeys first bank holds every complete unit and all other banks remain usable`, () => {
    const keys = difficulty === 'easy' ? SOUNDKEY_PROFILES.cvc : [...SOUNDKEY_PROFILES.cvc, ...SOUNDKEY_PROFILES.digraphs];
    const starts = new Map();
    for (let seed = 0; seed < 24; seed++) {
      for (const [round, target] of buildSoundKeySession(difficulty, seed, 24).entries()) {
        const bank = soundKeysOctave(keys, target, seed, round);
        assert.deepEqual(soundKeysOctave(keys, target, seed, round), bank);
        assert.deepEqual([...bank].sort(), [...keys].sort());
        const count = round < 8 ? 2 : 3;
        const players = new Set(target.tokens.map(token => Math.floor(bank.indexOf(token) * count / 8)));
        assert.equal(players.size, Math.min(count, new Set(target.tokens).size));
        assert.ok(target.tokens.every(token => bank.slice(0, 8).includes(token)), target.id);
        assert.ok(!bank.some((_, i) => target.tokens.every((token, j) => token === bank[i + j])), target.id);
        if (!starts.has(target.id)) starts.set(target.id, new Set());
        starts.get(target.id).add(bank.indexOf(target.tokens[0]));
      }
    }
    for (const [word, positions] of starts) assert.ok(positions.size > 3, word);
    assert.match(soundKeyPictureClue('hot'), /warm/);
  });

  test(`${difficulty} saved bridges keep the same plank positions and no competing homophones`, () => {
    const rounds = buildRescueRounds(difficulty, gameRandom(149));
    const restored = structuredClone(rounds);
    for (const [index, row] of rounds.entries()) {
      const choices = rescueChoices(row, rounds, index);
      assert.deepEqual(rescueChoices(restored[index], restored, index), choices);
      assert.equal(new Set(choices).size, 3);
      assert.ok(choices.includes(row.word));
      for (const group of [['there', 'their'], ['to', 'two', 'too'], ['one', 'won'], ['no', 'know']]) {
        if (group.includes(row.word)) assert.equal(choices.filter(word => group.includes(word)).length, 1);
      }
    }
  });
}

test('every new Hop model retains its sentence, punctuation and accepted prefix while one group fades', () => {
  const sentences = [...Object.values(SENTENCES).flat(), ...Object.values(SENTENCE_FIX).flat().map(fix => fix.say)];
  for (const line of new Set(sentences)) {
    if (!getLedaInstructionAudioPath(line) || line.split(' ').length < 3) continue;
    const parts = hopPhrases(line, 0, false);
    assert.equal(parts.length, 2, line);
    assert.equal(parts.join(' '), line);
    assert.equal(hopPhrases(line, 0, true)[1], parts[1]);
    assert.equal(hopPhrases(line, parts[0].split(' ').length, true)[0], parts[0]);
    assert.ok(hopPhrases(line, 1, true).join(' ').startsWith(line.split(' ')[0]), line);
  }
  assert.deepEqual(hopPhrases('My dog can dig.', 1, true), ['My ___', 'can dig.']);
  assert.deepEqual(hopPhrases('My dog can dig.', 2, true), ['My dog', '___ ___.']);
});

test('capital repairs have two real forms and contrast position only when the word is not a name', () => {
  const source = Object.values(SENTENCE_FIX).flat();
  for (const [i, fix] of authenticRepairOptions(source).entries()) {
    if (fix.kind !== 'capital') { assert.deepEqual(source[i], fix); continue; }
    assert.deepEqual(fix.options, [fix.answer, fix.answer.toLowerCase()]);
    assert.equal(repairExample(fix.answer).word, /Names|Days|Places/.test(fix.prompt) ? fix.answer : fix.answer.toLowerCase());
  }
});

test('Memory speaks exact whole lines with a standalone occurrence of the matched word', () => {
  const covered = new Set();
  for (const { word } of WORD_MATCH_WORDS) {
    for (let board = 0; board < 32; board++) {
      const line = wordMatchRecording(word, board);
      if (!line) break;
      assert.ok(line.toLowerCase().split(/[^a-z']+/).includes(word.toLowerCase()));
      const voice = getLedaInstructionAudioPath(line);
      assert.ok(AUDIO_QUEST_PATHS.has(voice) && existsSync('public' + voice), line);
      assert.ok(!voice.includes('/assessment_'), line);
      covered.add(word);
    }
  }
  assert.ok(covered.size >= 120);
  for (const {word} of WORD_MATCH_WORDS) {
    for (const canSpeak of [()=>true,()=>false]) {
      const phrase=wordMatchExample(word,1,canSpeak);
      const tokens=phrase.toLowerCase().split(' ');
      assert.ok(tokens.length>=2 && tokens.length<=4 && tokens.includes(word.toLowerCase()),phrase);
    }
  }
});
