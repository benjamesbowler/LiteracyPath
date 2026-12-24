import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { phonicsTargetHint } from '../../src/utils/phonicsTargetPresentation.js';
import { GAME_LIST } from '../../src/data/learnGamesData.js';
import { buildSortRounds } from '../../src/utils/adventureRounds.js';
import { phonicsPicture, phonicsPictureClue } from '../../src/utils/phonicsPicturePrompts.js';
import { gameRandom } from '../../src/utils/gameReplay.js';
import { SOUNDKEY_WORDS } from '../../src/features/soundkeys/content.js';
import { soundKeyPicture, soundKeyPictureClue } from '../../src/components/learn/games/games/soundKeysOctave.js';
import { WORKSHOP_OBJECTS } from '../../src/utils/workshopObjects.js';
import { BUILDING_FAMILIES, GARDEN_LETTER_CONTRASTS } from '../../src/components/learn/games/games/phonicsBuildingRounds.js';

import { grammarGrindLadder } from '../../src/utils/grammarGrindLevels.js';
import { getLetterLeapEncodingPlans } from '../../src/data/letterLeapEncodingContent.js';
import { buildBurrowMissions } from '../../src/utils/burrowBuildersRules.js';
import { buildTowerTumbleRounds } from '../../src/utils/towerTumbleRules.js';
import { SOUND_SAFARI_WORDS } from '../../src/utils/soundSafariRounds.js';
import { wordBridgeContentLadder, wordBridgeMeaningClue, WORD_BRIDGE_V3_SENTENCES } from '../../src/components/learn/games/games/wordBridgeContent.js';

test('arcade picture loss leaves a meaning cue without printing the target spelling', () => {
  const words = new Set(['grump']);
  for (const difficulty of ['easy', 'medium', 'hard']) {
    SOUND_SAFARI_WORDS[difficulty].forEach(word => words.add(word));
    for (let chapter = 0; chapter < 3; chapter++) {
      grammarGrindLadder(difficulty, 0, chapter).forEach(level => words.add(level.audioWord));
      buildTowerTumbleRounds(difficulty, 0, chapter).forEach(item => words.add(item.word));
      buildBurrowMissions(difficulty, 0, chapter).filter(item => item.kind === 'spelling').forEach(item => words.add(item.word));
    }
    for (let seed = 0; seed < 12; seed++) {
      getLetterLeapEncodingPlans(difficulty, seed).flatMap(plan => plan.targets)
        .filter(word => typeof word === 'string').forEach(word => words.add(word));
      wordBridgeContentLadder(difficulty, seed).filter(level => typeof level.target === 'string')
        .forEach(level => words.add(level.target));
    }
  }
  for (const word of words) {
    const clue = phonicsPictureClue(word);
    assert.ok(clue && clue.length <= 30, word);
    assert.doesNotMatch(clue, new RegExp(`\\b${word}\\b`, 'i'), word);
  }
});

test('current and restored sentence bridges keep a topic clue without showing the word order', () => {
  for (const sentence of WORD_BRIDGE_V3_SENTENCES.flat()) {
    const text = sentence.replace(/[.!?]$/, '');
    const clue = wordBridgeMeaningClue(text.split(' '));
    assert.ok(clue && clue !== 'Build the sentence', sentence);
    assert.equal(wordBridgeMeaningClue(sentence.split(' ')), clue);
    assert.ok(!clue.includes(text));
  }
});

test('picture-first games retain a real picture and an answer-neutral clue with sound off', () => {
  const targets = new Set([
    ...Object.keys(WORKSHOP_OBJECTS),
    ...Object.values(GARDEN_LETTER_CONTRASTS).flat(2),
    ...Object.values(BUILDING_FAMILIES).flat().flatMap(family => family.slice(1))
  ]);
  for (const difficulty of ['easy', 'medium', 'hard']) for (let seed = 1; seed <= 32; seed++) {
    for (const { word } of buildSortRounds(difficulty, gameRandom(seed)).items) targets.add(word);
  }
  for (const word of targets) {
    const asset = phonicsPicture(word);
    assert.ok([asset?.image, asset?.fallbackImage].some(src => src && existsSync(new URL(`../../public${src}`, import.meta.url))), word);
  }
  for (const word of [...targets, 'that', 'end', 'wolf', 'zap']) {
    const clue = phonicsPictureClue(word);
    assert.ok(clue && clue.length <= 30, word);
    assert.doesNotMatch(clue, new RegExp(`\\b${word}\\b`, 'i'));
  }
});

test('every SoundKeys word has a useful fallback that does not print the spelling', () => {
  for (const { id } of SOUNDKEY_WORDS) {
    const clue = soundKeyPictureClue(id) || phonicsPictureClue(id);
    const image = id === 'room' ? '/images/sound-seekers/questions/room-1hgohme-17z7pta.webp' : phonicsPicture(soundKeyPicture(id))?.image;
    assert.ok(image && existsSync(new URL(`../../public${image}`, import.meta.url)), id);
    assert.ok(clue, id);
    assert.doesNotMatch(clue, new RegExp(`\\b${id}\\b`, 'i'));
  }
});

test('partial spelling help starts after two mistakes and never supplies the whole answer', () => {
  for (const word of ['sock','ship','cat','rain','go','sh']) {
    assert.equal(phonicsTargetHint(word,0),'');
    assert.equal(phonicsTargetHint(word,1),'');
    const hint=phonicsTargetHint(word,2);
    assert.ok(hint.includes('*'));
    assert.equal(hint.length,word.length);
    assert.notEqual(hint,word);
  }
  assert.equal(phonicsTargetHint('sock',2),'**ck');
  for (const word of ['', 'a', 'two words', 'a_e']) assert.equal(phonicsTargetHint(word,4),'');
});

test('every menu game has its own matching generated icon and recorded prompt', () => {
  const manifest=JSON.parse(readFileSync(new URL('../../public/images/learn-games/menu/manifest.json',import.meta.url)));
  assert.equal(GAME_LIST.length,27);
  assert.equal(new Set(GAME_LIST.map(game=>game.menuArt)).size,27);
  for (const game of GAME_LIST) {
    const asset=readFileSync(new URL(`../../public${game.menuArt}`,import.meta.url));
    assert.ok(asset.length>1000);
    assert.ok(JSON.stringify(manifest).includes(game.id));
  }
});

test('audio-first sound sorting never asks children to distinguish w from wh', () => {
  for (const difficulty of ['easy','medium','hard']) {
    const round=buildSortRounds(difficulty,()=>.4);
    assert.ok(round.items.length>0);
    assert.ok(round.items.every(item=>![item.binA,item.binB].includes('wh')));
  }
});
