import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { elSkillsBlockCycles } from '../../src/data/elSkillsBlockCycles.js';
import { longVowelCycle, longVowelSpellingAppearsInWord } from '../../src/data/longVowelCycles.js';
import { cycleSpellingExtension } from '../../src/data/cycleSpellingExtensions.js';
import { getApprovedPhonemeAudioPath } from '../../src/data/approvedPhonemeAudio.js';
import {
  buildCyclePracticePlan, buildCyclePracticePools, cyclePictureCoverage, cycleWordAudio,
  cycleFocusGraphemes, cycleTaughtGraphemes, cycleSoundMatches, cycleSoundsEquivalent,
  CYCLE_SOUND_WORDS, CYCLE_HFW_CONTEXTS, CYCLE_SYLLABLE_COUNTS, cyclePracticeSemanticKey, cyclePracticeReadiness,
} from '../../src/components/cycle-practice/cyclePracticeContent.js';
import { getCyclePracticeWordAudio, resolveCyclePracticeAudio, publishedCycleCheckRound, playableCycleCheckRound } from '../../src/components/cycle-practice/cyclePracticeAudio.js';
import { taughtCycleHighFrequencyWords } from '../../src/utils/cyclePracticeVariation.js';
import { CYCLE_WORD_BUILD_INVENTORY, CYCLE_WORD_BUILD_IMAGE_HOLDOUTS } from '../../src/data/cycleWordBuildInventory.js';
import { getChildWordAsset } from '../../src/data/childAssets.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const cycles = elSkillsBlockCycles.filter(cycle => cycle.cycleNumber);
const mechanics = ['pictureSound', 'letterMatch', 'rhymeMatch', 'wordBuild', 'soundSort', 'letterTrace'];
const exists = file => typeof file === 'string' && file.startsWith('/') && fs.existsSync(path.join(root, 'public', file));

test('every numbered cycle has six meaningful actions, all focus sounds, and its own HFW in pictured spoken context', () => {
  assert.equal(cycles.length, 27);
  for (const cycle of cycles) {
    const pools = buildCyclePracticePools(cycle, 'curriculum');
    assert.deepEqual(Object.keys(pools), mechanics);
    for (const [mechanic, rows] of Object.entries(pools)) assert.ok(rows.length, `${cycle.id}: ${mechanic}`);
    const rows = Object.values(pools).flat();
    for (const grapheme of cycleFocusGraphemes(cycle)) assert.ok(rows.some(round => round.targetGrapheme === grapheme), `${cycle.id}: ${grapheme}`);
    for (const word of cycle.highFrequencyWords) {
      const row = rows.find(round => round.variant === 'highFrequency' && round.targetWord === word.toLowerCase());
      assert.ok(row, `${cycle.id}: ${word}`);
      assert.equal(row.checkEligible, false);
      assert.ok(row.modelWord);
      assert.equal(row.contextText, CYCLE_HFW_CONTEXTS[word.toLowerCase()].contextText);
      assert.ok(row.contextText.toLowerCase().includes(word.toLowerCase()));
    }
    if (cycle.cycleNumber === 1) assert.equal(rows.some(round => round.construct === 'grapheme_word_building'), false, 'Cycle 1 does not require independent decoding/spelling');
  }
});

test('every authored question and picture choice uses real local media and a recorded exact instruction', () => {
  for (const cycle of cycles) for (const rows of Object.values(buildCyclePracticePools(cycle, 'media'))) for (const round of rows) {
    if (!['longVowelSpelling', 'supplementalSpelling', 'spellingTransfer'].includes(round.variant)) assert.ok(exists(round.image), `${round.id}: missing image ${round.image}`);
    assert.ok(exists(round.audio), `${round.id}: missing word recording ${round.audio}`);
    assert.equal(round.audioRequired, true);
    const resolved = resolveCyclePracticeAudio(round);
    assert.ok(exists(resolved.instructionAudio), `${round.id}: exact spoken action recording`);
    if (round.contextText) assert.ok(exists(resolved.contentAudio), `${round.id}: exact HFW context recording`);
    const sequence = resolved.sequence;
    assert.ok(sequence.length >= 1, `${round.id}: spoken action required`);
    for (const audio of sequence) assert.ok(exists(audio), `${round.id}: missing instructional audio ${audio}`);
    for (const object of round.objects || []) {
      assert.ok(exists(object.image) && exists(object.audio), `${round.id}: each sortable object has exact image and speech`);
    }
    for (const choice of round.choices || []) {
      if (['pictureSound', 'rhymeMatch'].includes(round.mechanicId) || round.variant === 'wordParts') {
        assert.ok(exists(choice.image), `${round.id}: choice ${choice.value} image`);
        assert.ok(exists(choice.audio), `${round.id}: choice ${choice.value} audio`);
      }
      if (choice.audio) assert.ok(exists(choice.audio), `${round.id}: choice audio ${choice.value}`);
    }
  }
});

test('reported picture contrasts use the inspected isolated cohort through the existing word resolver', () => {
  const words = ['monkey', 'moon', 'mountain', 'drum', 'tiger'];
  const seen = new Set();
  for (const word of words) {
    const path = `/images/child-mode/initial-sounds/reviewed/${word}.webp`;
    assert.equal(getChildWordAsset(word).image, path);
    assert.ok(exists(path));
  }
  for (const rows of Object.values(buildCyclePracticePools(cycles[1], 'picture-cohort'))) for (const round of rows) {
    for (const choice of round.choices || []) if (words.includes(choice.value) && choice.image) {
      assert.equal(choice.image, getChildWordAsset(choice.value).image, `${round.id}: ${choice.value}`);
      seen.add(choice.value);
    }
  }
  for (const word of ['monkey', 'moon', 'mountain', 'drum']) assert.ok(seen.has(word), word);
});

test('beginning sounds, endings, and rimes have exactly one defensible picture answer', () => {
  for (const cycle of cycles) for (let variant = 0; variant < 3; variant++) {
    const pools = buildCyclePracticePools(cycle, `ambiguity:${variant}`);
    for (const round of pools.pictureSound.filter(item => item.variant !== 'wordMeaning')) {
      const valid = round.choices.filter(choice => cycleSoundMatches(choice.value, round.targetGrapheme, round.soundPosition));
      assert.deepEqual(valid.map(choice => choice.value), [round.answer], `${round.id}: ${round.choices.map(c => c.value)}`);
    }
    for (const round of pools.rhymeMatch) {
      assert.equal(round.choices.filter(choice => round.rhymeFamily.includes(choice.value)).length, 1, round.id);
      assert.notEqual(round.answer, round.targetWord, round.id);
    }
    for (const round of pools.soundSort.filter(r => r.variant !== 'syllableSort')) {
      assert.equal(round.choices.filter(choice => cycleSoundMatches(round.targetWord, choice.value, round.soundPosition)).length, 1, `${round.id}: only one bin can describe the heard word ending`);
    }
    for (const round of [...pools.letterMatch, ...pools.soundSort.filter(r => r.variant !== 'syllableSort')]) {
      const matches = choice => round.variant === 'letterCase' || round.variant === 'wordListen'
        ? choice.value === round.answer : cycleSoundsEquivalent(choice.value, round.answer);
      assert.equal(round.choices.filter(matches).length, 1, round.id);
    }
  }
  assert.equal(cycleSoundMatches('sun', 'ss'), false, 'first s must not be mistaken for ending s');
  assert.equal(cycleSoundMatches('mouse', 'ss'), true, 'silent-e ending s remains a valid answer');
  assert.equal(cycleSoundMatches('apple', 'll'), true, 'final l cannot be a wrong distractor for ll');
  assert.equal(cycleSoundMatches('who', 'wh'), false, 'who starts with h');
  assert.equal(cycleSoundMatches('orange', 'o'), false, 'avoid accent-dependent orange for short o');
});

test('sound pictures expand beyond the old small examples without confusing short vowels or x', () => {
  const coverage = cyclePictureCoverage();
  assert.ok(new Set(Object.values(coverage).flat()).size >= 200);
  assert.ok(coverage.a.length > 4 && coverage.m.length > 4 && coverage.i.length >= 4);
  assert.ok(coverage.ung.includes('rung') && coverage.zz.includes('fizz'));
  for (const bad of ['ice', 'island', 'iguana']) assert.equal(CYCLE_SOUND_WORDS.i.includes(bad), false);
  for (const bad of ['eagle', 'ear', 'eraser']) assert.equal(CYCLE_SOUND_WORDS.e.includes(bad), false);
  for (const bad of ['unicorn', 'uniform', 'ukulele']) assert.equal(CYCLE_SOUND_WORDS.u.includes(bad), false);
  for (const word of coverage.x) assert.ok(word.endsWith('x'));
});

test('word construction stays inside taught print', () => {
  for (const cycle of cycles) {
    const taught = cycleTaughtGraphemes(cycle);
    for (const round of buildCyclePracticePools(cycle, 'spelling').wordBuild) {
      if (round.variant === 'highFrequency') continue;
      assert.equal(round.answer.join(''), round.targetWord);
      for (const token of round.answer) assert.ok(taught.includes(token), `${cycle.id}: ${round.targetWord}: ${token}`);
      for (const choice of round.choices) assert.ok(taught.includes(choice.value), `${cycle.id}: ${choice.value}`);
    }
  }
});

test('complete semantic decks are deterministic, rotate after exhaustion, and checks exclude supported copies and tracing', () => {
  for (const cycle of cycles) {
    const first = buildCyclePracticePlan(cycle, 'resume');
    assert.deepEqual(first, buildCyclePracticePlan(cycle, 'resume'));
    assert.notDeepEqual(first.rounds, buildCyclePracticePlan(cycle, 'resume', 1).rounds);
    for (let i = 1; i < Math.min(36, first.rounds.length); i++) assert.notEqual(first.rounds[i].mechanicId, first.rounds[i - 1].mechanicId);
    const check = buildCyclePracticePlan(cycle, 'resume', 0, true);
    assert.ok(check.rounds.every(round => round.checkEligible && round.mechanicId !== 'letterTrace' && round.variant !== 'highFrequency'));
    if (!longVowelCycle(cycle.cycleNumber)) {
      for (const focus of cycleFocusGraphemes(cycle)) assert.ok(check.rounds.some(round => round.targetGrapheme === focus));
    }
    assert.equal(new Set(check.rounds.map(round => round.id)).size, check.rounds.length);
    for (const word of cycle.highFrequencyWords) assert.ok(check.rounds.some(round => round.variant === 'wordListen' && round.targetWord === word.toLowerCase()), `${cycle.id}: assess heard print form ${word}`);
  }
});

test('Cycles 16–20 introduce and assess only the selected long vowel spellings', () => {
  const expectedByCycle = {
    16: ['a_e', 'ai', 'ay'],
    17: ['ie', 'igh'],
    18: ['oa', 'ow'],
    19: ['oo', 'ue', 'ui'],
    20: ['ea', 'ee', 'ey']
  };
  for (const cycle of cycles.slice(15, 20)) {
    const lesson = longVowelCycle(cycle.cycleNumber);
    const patterns = new Map(lesson.spellings.map(pattern => [pattern.spelling, pattern.words]));
    const expected = expectedByCycle[cycle.cycleNumber];
    assert.deepEqual([...patterns.keys()].sort(), expected);
    const prompt = round => round.variant === 'longVowelSpelling';
    for (const seed of ['opening', 'fresh words']) {
      const practice = buildCyclePracticePlan(cycle, seed);
      assert.equal(practice.rounds[0].variant, 'longVowelSpelling');
      const early = practice.rounds.slice(0, 36).filter(prompt);
      assert.deepEqual([...new Set(early.map(round => round.answer))].sort(), expected);
      assert.deepEqual(practice.blueprint.requiredCoverageTags.filter(tag => tag.startsWith('focus:long-vowel:')).sort(),
        expected.map(pattern => `focus:long-vowel:${pattern}`));
      const check = buildCyclePracticePlan(cycle, seed, 0, true).rounds.filter(prompt);
      assert.deepEqual([...new Set(check.map(round => round.answer))].sort(), expected);
      for (const round of [...early, ...check]) {
        assert.ok(patterns.get(round.answer).includes(round.model));
        assert.equal(round.variant, 'longVowelSpelling');
        assert.equal(round.checkEligible, true);
        assert.equal(round.audioRequired, true);
        assert.equal(round.audio, cycleWordAudio(round.model));
        assert.ok(exists(round.soundAudio), `${cycle.id}: missing exact sound model for ${round.model}`);
        assert.equal(round.choices.filter(choice => choice.value === round.answer).length, 1);
        assert.deepEqual(round.choices.map(choice => choice.value).sort(), expected, round.id);
        assert.ok(round.choices.every(choice => choice.value === round.answer || !longVowelSpellingAppearsInWord(choice.value, round.model)));
      }
    }
  }
  const longU = cycles.find(cycle => cycle.cycleNumber === 19);
  const examples = buildCyclePracticePools(longU, 'long-u-audio').letterMatch.filter(round => round.isLongVowel);
  for (const round of examples) {
    assert.equal(round.soundAudio, getApprovedPhonemeAudioPath('oo'), round.id);
  }
});

test('later-cycle spelling turns add the new sounds alongside original practice and assessment', () => {
  const revisedExtensions = { 21: ['or', 'ou', 'ow'], 24: ['air', 'aw', 'oi', 'oy'] };
  for (const cycle of cycles.filter(item => item.cycleNumber > 16 && cycleSpellingExtension(item.cycleNumber))) {
    const lesson = cycleSpellingExtension(cycle.cycleNumber);
    const spellings = new Map(lesson.spellings.map(pattern => [pattern.spelling, pattern.words]));
    const expected = revisedExtensions[cycle.cycleNumber];
    if (expected) assert.deepEqual([...spellings.keys()].sort(), expected, cycle.id);
    const supplemental = round => round.variant === 'supplementalSpelling';
    const assessment = buildCyclePracticePlan(cycle, 'added-patterns', 0, true).rounds;
    const check = assessment.filter(supplemental);
    assert.deepEqual([...new Set(check.map(round => round.answer))].sort(), [...spellings.keys()].sort());
    for (const focus of cycleFocusGraphemes(cycle)) {
      assert.ok(assessment.some(round => !supplemental(round) && round.targetGrapheme === focus), `${cycle.id}: keeps ${focus}`);
    }
    for (const pass of [0, 1]) {
      const practice = buildCyclePracticePlan(cycle, 'added-patterns', pass).rounds.slice(0, 36);
      assert.deepEqual([...new Set(practice.filter(supplemental).map(round => round.answer))].sort(), [...spellings.keys()].sort());
      const records = practice.map(round => ({ semanticKey: round.semanticKey, activityCompleted: true }));
      assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true, cycle.id);
      for (const round of [...practice.filter(supplemental), ...check]) {
        assert.ok(spellings.get(round.answer).includes(round.model));
        assert.ok(exists(round.audio) && exists(round.soundAudio), round.id);
        assert.ok(round.checkEligible && round.audioRequired, round.id);
        assert.equal(round.choices.length, 3);
        if (expected) assert.ok(round.choices.every(choice => expected.includes(choice.value)), round.id);
        assert.equal(round.choices.filter(choice => choice.value === round.answer).length, 1);
        assert.ok(round.choices.every(choice => choice.value === round.answer || !longVowelSpellingAppearsInWord(choice.value, round.model)));
      }
    }
  }
});

test('Cycle 16 practises and checks -all alongside every long A spelling without changing saved checks', () => {
  const cycle = cycles.find(item => item.cycleNumber === 16);
  const expected = new Set(longVowelCycle(16).spellings.map(card => card.spelling));
  const words = cycleSpellingExtension(16).spellings[0].words;
  const spellingTurn = round => round.variant === 'supplementalSpelling' && round.answer === 'all';
  const seed = 'cycle-16-saved-check';
  for (const checkRevision of [1, 2]) {
    const earlier = buildCyclePracticePlan(cycle, seed, 0, true, { checkRevision }).rounds;
    assert.equal(createHash('sha256').update(JSON.stringify(earlier)).digest('hex'), 'eaddbeb855a532463725e40c1a676937fc24d811c7718a9eba5a35b76979b0b1');
  }
  const previousCheck = buildCyclePracticePlan(cycle, seed, 0, true, { checkRevision: 3 }).rounds;
  assert.equal(createHash('sha256').update(JSON.stringify(previousCheck)).digest('hex'), 'bc13f3a6a7325cd86941043953db050c133d247632ba7ca041b1253e781eac2a');
  const check = buildCyclePracticePlan(cycle, seed, 0, true).rounds;
  assert.ok(check.length <= 24);
  assert.deepEqual(new Set(check.filter(round => round.isLongVowel).map(round => round.answer)), expected);
  assert.equal(check.filter(spellingTurn).length, 1);
  for (const pass of [0, 1, 2]) {
    const practice = buildCyclePracticePlan(cycle, seed, pass);
    const opening = practice.rounds.slice(0, 36);
    const records = opening.map(round => ({ semanticKey: round.semanticKey, activityCompleted: true }));
    assert.ok(practice.blueprint.requiredCoverageTags.includes('focus:extension:all'));
    assert.deepEqual(new Set(opening.filter(round => round.isLongVowel).map(round => round.answer)), expected);
    assert.ok(opening.some(spellingTurn));
    assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true);
    const withoutEnding = cyclePracticeReadiness(cycle, records.filter((_, index) => !spellingTurn(opening[index])), 1800);
    assert.ok(withoutEnding.missingCategories.includes('focus:extension:all'));
    for (const round of [...opening, ...check].filter(spellingTurn)) {
      assert.ok(words.includes(round.targetWord));
      assert.deepEqual(resolveCyclePracticeAudio(round).targetAudio, ['/audio/phonemes/all.mp3', cycleWordAudio(round.targetWord)]);
      assert.equal(round.choices.find(choice => choice.value === 'all').label, '-all');
      assert.equal(round.choices.length, 3);
    }
  }
});

test('later cycle spelling transfer uses fresh masked words with exact audio and stays out of Cycle Check', () => {
  for (const cycle of cycles) {
    const lesson = longVowelCycle(cycle.cycleNumber) || cycleSpellingExtension(cycle.cycleNumber);
    const practice = buildCyclePracticePlan(cycle, 'spelling-transfer');
    const transfers = practice.rounds.filter(round => round.variant === 'spellingTransfer');
    assert.equal(transfers.length, lesson ? 2 : 0, cycle.id);
    if (!lesson) continue;
    const teachingExamples = lesson.spellings.flatMap(pattern => pattern.words);
    const check = buildCyclePracticePlan(cycle, 'spelling-transfer', 0, true);
    assert.ok(check.rounds.every(round => round.variant !== 'spellingTransfer'));
    assert.ok(!practice.blueprint.requiredCoverageTags.includes('construct:supported_spelling_pattern_completion'));
    const oldPass = buildCyclePracticePlan(cycle, 'spelling-transfer', 0, false, { includeSpellingTransfer: false });
    assert.deepEqual(oldPass.rounds.map(round => round.id), practice.rounds.filter(round => round.variant !== 'spellingTransfer').map(round => round.id));
    const records = practice.rounds.slice(0, 36).map(round => ({ semanticKey: round.semanticKey, activityCompleted: true }));
    assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true, cycle.id);
    const selectedPatterns = cycle.cycleNumber <= 21 || cycle.cycleNumber === 24
      ? new Set(lesson.spellings.map(pattern => pattern.spelling)) : null;
    for (const round of transfers) {
      if (selectedPatterns) {
        assert.ok(round.choices.length >= 2 && round.choices.every(choice => selectedPatterns.has(choice.value)), round.id);
      }
      assert.ok(!teachingExamples.includes(round.targetWord), round.id);
      assert.equal(round.model, undefined, round.id);
      assert.equal(round.image, '', round.id);
      assert.equal(round.wordBeforeGap + round.answer + round.wordAfterGap, round.targetWord, round.id);
      assert.equal(round.choices.filter(choice => choice.value === round.answer).length, 1, round.id);
      assert.equal(round.construct, 'supported_spelling_pattern_completion');
      assert.equal(round.checkEligible, false);
      assert.equal(round.audio, getCyclePracticeWordAudio(round.targetWord), round.id);
      assert.ok(exists(round.audio), round.id);
      const audio = resolveCyclePracticeAudio(round);
      assert.ok(exists(audio.instructionAudio), round.id);
      assert.deepEqual(audio.targetAudio, [round.audio]);
      const modelIndex = practice.rounds.findIndex(model => ['longVowelSpelling', 'supplementalSpelling'].includes(model.variant)
        && model.targetGrapheme === round.targetGrapheme);
      const transferIndex = practice.rounds.indexOf(round);
      assert.ok(modelIndex >= 0 && transferIndex >= modelIndex + 4 && transferIndex < 50, round.id);
      assert.notEqual(practice.rounds[transferIndex - 1].mechanicId, round.mechanicId, round.id);
      assert.notEqual(practice.rounds[transferIndex + 1].mechanicId, round.mechanicId, round.id);
    }
  }
});

test('practice keeps complete taught-content decks with a small oral-language share and honest replay capacity', () => {
  for (const cycle of cycles) {
    const first = buildCyclePracticePlan(cycle, 'full-path');
    assert.ok(first.rounds.length >= first.blueprint.minimumCompletedTasks, `${cycle.id}: a full coverage pass precedes replay`);
    assert.equal(new Set(first.rounds.map(round => cyclePracticeSemanticKey(round))).size, first.rounds.length, `${cycle.id}: semantic uniqueness excludes rearrangements`);
    assert.equal(first.blueprint.distinctTasks, first.rounds.length);
    if (cycle.cycleNumber >= 3) assert.ok(first.blueprint.plannedMinutes[0] >= 30, `${cycle.id}: at least 30 minutes of planned content`);
    assert.ok(first.blueprint.byActivity.rhymeMatch * 10 <= first.rounds.length, `${cycle.id}: rhyme remains a small part of the deck`);
    assert.ok(first.rounds.filter(round => round.variant === 'syllableSort').length <= 4, `${cycle.id}: beats do not become filler`);
    assert.ok(first.rounds.filter(round => ['rhymeMatch', 'letterTrace'].includes(round.mechanicId) || round.variant === 'syllableSort').length < first.rounds.length / 2, `${cycle.id}: recognition and phonics remain the majority`);
    assert.ok(first.rounds.every(round => round.semanticKey && round.coverageTags.length));
    const next = buildCyclePracticePlan(cycle, 'full-path', 1);
    const authored = new Set(Object.values(buildCyclePracticePools(cycle, 'full-inventory')).flat().map(round => round.semanticKey));
    for (const round of [...first.rounds, ...next.rounds]) assert.ok(authored.has(round.semanticKey), `${cycle.id}: replay selects actual authored content`);
    assert.notDeepEqual(first.rounds.map(round => round.semanticKey), next.rounds.map(round => round.semanticKey), `${cycle.id}: select and order fresh examples`);
    const traceKeys = first.rounds.filter(round => round.mechanicId === 'letterTrace').map(round => round.targetGrapheme);
    assert.equal(new Set(traceKeys).size, traceKeys.length, 'same tracing path with different pictures is one task');
  }
});

test('every active cycle excludes compound deletion, two-step word changes and poems from practice, check and readiness', () => {
  for (const cycle of cycles) for (const seed of ['simple-first-visit', 'simple-replay']) for (const check of [false, true]) {
    const pools = Object.values(buildCyclePracticePools(cycle, seed, check)).flat();
    const plan = buildCyclePracticePlan(cycle, seed, 0, check);
    for (const round of [...pools, ...plan.rounds]) {
      assert.equal(['wordParts', 'wordChange', 'poem'].includes(round.variant), false, `${cycle.id}: ${round.variant}`);
      assert.equal(/compound|substitution|poem/u.test(round.construct), false, `${cycle.id}: ${round.construct}`);
    }
    if (!check) {
      assert.equal(plan.blueprint.requiredCoverageTags.some(tag => /compound|wordChange|poem/u.test(tag)), false);
      const records = plan.rounds.slice(0, 36).map(round => ({ semanticKey: round.semanticKey, activityCompleted: true }));
      assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true, `${cycle.id}: direct activities complete the existing breadth requirement`);
    }
  }
});

test('every practice pass models each high-frequency word before independent recognition without delaying core breadth', () => {
  for (const cycle of cycles) for (const seed of ['first-visit', 'returning-child', 'fresh-start']) for (const pass of [0, 1, 2]) {
    const { rounds } = buildCyclePracticePlan(cycle, seed, pass);
    const modeled = new Set();
    for (const round of rounds) {
      if (round.variant === 'highFrequency') modeled.add(round.targetWord);
      if (round.variant === 'wordListen' && !round.decodableWord) assert.ok(modeled.has(round.targetWord), `${cycle.id}: ${seed}/${pass}: ${round.targetWord} is modeled first`);
    }
    for (const word of cycle.highFrequencyWords) {
      assert.ok(modeled.has(word.toLowerCase()));
      assert.ok(rounds.some(round => round.variant === 'wordListen' && round.targetWord === word.toLowerCase()));
    }
    for (let index = 1; index < 36; index++) assert.notEqual(rounds[index].mechanicId, rounds[index - 1].mechanicId, `${cycle.id}: ${seed}/${pass}: varied core sequence`);
    const records = rounds.slice(0, 36).map(round => ({ semanticKey: round.semanticKey, activityCompleted: true }));
    assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true, `${cycle.id}: ${seed}/${pass}: first 36 retain all required coverage`);
    const check = buildCyclePracticePlan(cycle, seed, pass, true).rounds;
    assert.equal(check.some(round => round.variant === 'highFrequency'), false);
    for (const word of cycle.highFrequencyWords) assert.ok(check.some(round => round.variant === 'wordListen' && round.targetWord === word.toLowerCase()));
  }
});

test('Cycle 4 opens with cumulative HFW, taught sounds, CVC recognition and only a little rhyme', () => {
  const cycle = cycles[3];
  const words = taughtCycleHighFrequencyWords(4).map(word => word.toLowerCase());
  for (const seed of ['classroom-one', 'classroom-two', 'classroom-three']) {
    const { rounds, blueprint } = buildCyclePracticePlan(cycle, seed);
    const opening = rounds.slice(0, 48);
    for (const word of words) {
      const copy = opening.findIndex(round => round.variant === 'highFrequency' && round.targetWord === word);
      const listen = opening.findIndex(round => round.variant === 'wordListen' && round.targetWord === word);
      assert.ok(copy >= 0 && listen > copy, `${seed}: teach then recognise ${word}`);
    }
    for (const target of cycleTaughtGraphemes(cycle)) assert.ok(opening.some(round => round.targetGrapheme === target), `${seed}: review ${target}`);
    for (const construct of ['grapheme_phoneme_matching', 'grapheme_word_building', 'ending_sound_picture_identification']) assert.ok(opening.some(round => round.construct === construct), `${seed}: ${construct}`);
    assert.ok(opening.some(round => round.decodableWord), `${seed}: heard CVC to print is available early`);
    assert.ok(opening.filter(round => round.mechanicId === 'rhymeMatch').length <= 3, `${seed}: low rhyme frequency`);
    assert.ok(blueprint.plannedMinutes[0] >= 30);
  }
});

test('all cycles review taught sight words while independent checks retain the assigned word scope', () => {
  for (const cycle of cycles) {
    const rounds = buildCyclePracticePlan(cycle, 'cumulative-hfw').rounds;
    const taught = taughtCycleHighFrequencyWords(cycle.cycleNumber).map(word => word.toLowerCase());
    for (const word of taught) {
      assert.ok(rounds.some(round => round.variant === 'highFrequency' && round.targetWord === word), `${cycle.id}: model ${word}`);
      assert.ok(rounds.some(round => round.variant === 'wordListen' && !round.decodableWord && round.targetWord === word), `${cycle.id}: recognise ${word}`);
    }
    const checkWords = buildCyclePracticePlan(cycle, 'cumulative-hfw', 0, true).rounds.filter(round => round.variant === 'wordListen').map(round => round.targetWord).sort();
    assert.deepEqual(checkWords, cycle.highFrequencyWords.map(word => word.toLowerCase()).sort(), `${cycle.id}: check the assigned HFW targets`);
  }
});

test('new word recognition uses taught CVC print and reviewed pictures without creating HFW-copy evidence', () => {
  const inventory = new Map(CYCLE_WORD_BUILD_INVENTORY.map(item => [item.word, item]));
  for (const cycle of cycles) {
    const taught = cycleTaughtGraphemes(cycle);
    for (const round of buildCyclePracticePlan(cycle, 'heard-cvc').rounds.filter(round => round.decodableWord)) {
      assert.equal(round.construct, 'auditory_word_recognition');
      assert.equal(round.checkEligible, false);
      assert.equal(round.image, inventory.get(round.targetWord).image);
      assert.equal(round.coverageTags.some(tag => /^hfw/u.test(tag)), false);
      assert.ok(round.choices.length >= 2);
      assert.equal(round.choices.filter(choice => choice.value === round.answer).length, 1);
      for (const choice of round.choices) {
        const item = inventory.get(choice.value);
        assert.ok(item && item.authorizedFromCycle <= cycle.cycleNumber, `${cycle.id}: ${choice.value}`);
        assert.ok(item.graphemes.every(grapheme => taught.includes(grapheme)), `${cycle.id}: taught code for ${choice.value}`);
      }
    }
    for (const check of [false, true]) for (const round of buildCyclePracticePools(cycle, 'reviewed-build-pictures', check).wordBuild) {
      if (round.variant === 'highFrequency') continue;
      assert.equal(CYCLE_WORD_BUILD_IMAGE_HOLDOUTS.includes(round.targetWord), false, `${cycle.id}: rejected target picture`);
      assert.equal(CYCLE_WORD_BUILD_IMAGE_HOLDOUTS.includes(round.beforeWord), false, `${cycle.id}: rejected source picture`);
      if (inventory.has(round.targetWord)) assert.equal(round.image, inventory.get(round.targetWord).image);
    }
  }
});

test('sorting requires three real classified objects across two unambiguous sound categories', () => {
  for (const cycle of cycles) for (const round of buildCyclePracticePools(cycle, 'sort-groups').soundSort.filter(r => r.variant !== 'syllableSort')) {
    assert.equal(round.objects.length, 3, round.id);
    assert.equal(new Set(round.objects.map(object => object.word)).size, 3, round.id);
    assert.equal(new Set(round.objects.map(object => object.answer)).size, 2, round.id);
    for (const object of round.objects) {
      const validBins = round.choices.filter(choice => cycleSoundMatches(object.word, choice.value, round.soundPosition));
      assert.deepEqual(validBins.map(bin => bin.value), [object.answer], `${round.id}: ${object.word}`);
    }
    assert.equal(cyclePracticeSemanticKey(round), cyclePracticeSemanticKey({ ...round, objects: [...round.objects].reverse() }));
  }
});

test('beat sorting has explicitly authored oral counts and word-level pictures, with no reading requirement', () => {
  assert.equal(CYCLE_SYLLABLE_COUNTS.apple, 2);
  assert.equal(CYCLE_SYLLABLE_COUNTS.alligator, 4);
  assert.equal(CYCLE_SYLLABLE_COUNTS.lion, 2);
  assert.equal(CYCLE_SYLLABLE_COUNTS['yo-yo'], 2);
  assert.equal(CYCLE_SYLLABLE_COUNTS.camera, undefined, 'accent-variable syllable counts are not forced');
  for (const cycle of cycles) for (const round of buildCyclePracticePools(cycle, 'beats').soundSort.filter(r => r.variant === 'syllableSort')) {
    assert.equal(round.beats, CYCLE_SYLLABLE_COUNTS[round.targetWord]);
    assert.equal(round.answer, String(round.beats));
    assert.deepEqual(round.choices.map(choice => choice.beats), [1, 2, 3, 4]);
  }
});

test('readiness combines active 30 minutes with meaningful completed breadth, not elapsed time or retries', () => {
  for (const cycle of cycles) {
    const deck = buildCyclePracticePlan(cycle, 'core-coverage').rounds;
    const records = deck.slice(0, 36).map(round => ({ semanticKey: round.semanticKey, coverageTags: round.coverageTags, activityCompleted: true }));
    assert.equal(cyclePracticeReadiness(cycle, records, 1799).ready, false);
    assert.equal(cyclePracticeReadiness(cycle, [], 1800).ready, false);
    assert.equal(cyclePracticeReadiness(cycle, records, 1800).ready, true, cycle.id);
    assert.equal(cyclePracticeReadiness(cycle, Array(40).fill(records[0]), 1800).ready, false, 'retries do not manufacture completed learning');
    assert.equal(cyclePracticeReadiness(cycle, records.map(record => ({ ...record, activityCompleted: false })), 1800).ready, false);
    assert.equal(cyclePracticeReadiness(cycle, records.map((record, index) => ({ ...record, semanticKey: `not-an-authored-task:${index}` })), 1800).ready, false, 'stale or invented task IDs cannot manufacture coverage');
    const nested = records.map(({ activityCompleted, semanticKey, coverageTags }) => ({ evidence: { activityCompleted, semanticKey, coverageTags } }));
    assert.equal(cyclePracticeReadiness(cycle, nested, 1800).ready, true);
    const withoutHfw = records.filter(record => !record.coverageTags.some(tag => tag.startsWith('hfw:')));
    assert.equal(cyclePracticeReadiness(cycle, withoutHfw, 1800).coverageReady, false);
    const allCompleted = deck.map(round => ({ semanticKey: round.semanticKey, activityCompleted: true }));
    const onlyCopies = allCompleted.filter(record => !record.semanticKey.startsWith('wordListen:'));
    const onlyRecognition = allCompleted.filter(record => !record.semanticKey.startsWith('highFrequency:'));
    for (const word of cycle.highFrequencyWords) {
      assert.ok(cyclePracticeReadiness(cycle, onlyCopies, 1800).missingCategories.includes(`hfwListen:${word.toLowerCase()}`));
      assert.ok(cyclePracticeReadiness(cycle, onlyRecognition, 1800).missingCategories.includes(`hfwCopy:${word.toLowerCase()}`));
    }
    assert.deepEqual(buildCyclePracticePlan(cycle, 'scope').blueprint.curriculumPhonemicAwareness, cycle.phonemicAwareness);

  }
});


test('practice retains every taught predecessor in sound pictures, matching, sorting and formation', () => {
  for (const cycle of cycles) {
    const pools = buildCyclePracticePools(cycle, 'cumulative-review');
    for (const grapheme of cycleTaughtGraphemes(cycle)) {
      for (const mechanic of ['pictureSound', 'letterMatch', 'soundSort', 'letterTrace']) {
        assert.ok(pools[mechanic].some(round => round.targetGrapheme === grapheme), `${cycle.id} ${mechanic} reviews ${grapheme}`);
      }
    }
  }
});

test('early cycles mix every taught sound into the opening activities with varied n pictures', () => {
  for (const cycle of cycles.slice(0, 3)) {
    const rounds = buildCyclePracticePlan(cycle, 'child-surface-preview:preview').rounds;
    const opening = rounds.slice(0, 36);
    for (const grapheme of cycleTaughtGraphemes(cycle)) assert.ok(opening.some(round => (round.focusGrapheme || round.targetGrapheme?.toLowerCase()) === grapheme), `${cycle.id}: ${grapheme} is visible in initial play`);
    if (cycle.cycleNumber === 3) {
      const nWords = opening.filter(round => round.targetGrapheme === 'n').map(round => round.targetWord);
      assert.ok(new Set(nWords).size >= 3);
      assert.ok(opening.filter(round => round.targetWord === 'net').length <= 1);
    }
  }
});

test('shortened checks preserve assigned spellings, words and the original in-progress decks', () => {
  for (const [number, seed, previousHash] of [
    [19, 'check-contract', 'a7338c15c43f9f9fe34bc94789bba2c27c86801947f485cb19d556ae048aef2e'],
    [26, 'bounds-80', 'b5455e0c4e031676ca10fbf04890e8445f21f3021f108b468665b509ea8e437a'],
  ]) {
    const cycle = cycles.find(row => row.cycleNumber === number);
    const previous = buildCyclePracticePlan(cycle, seed, 0, true, { checkRevision: 1 }).rounds;
    assert.equal(createHash('sha256').update(JSON.stringify(previous)).digest('hex'), previousHash);
    assert.equal(previous.length, 25);
    const bounded = buildCyclePracticePlan(cycle, seed, 0, true, { checkRevision: 2 }).rounds;
    assert.equal(bounded.length, 24);
    const covered = round => round.coverageTags.filter(tag => tag.startsWith('focus:') || tag.startsWith('hfw:'));
    assert.deepEqual(new Set(bounded.flatMap(covered)), new Set(previous.flatMap(covered)));
    const expected = new Set(previous.map(round => round.construct));
    if (number === 19) {
      expected.delete('visual_letter_identity');
      assert.ok(buildCyclePracticePlan(cycle, seed).rounds.some(row => row.variant === 'letterCase'));
    }
    assert.deepEqual(new Set(bounded.map(round => round.construct)), expected);
  }
});

test('Cycle Check retakes preserve saved cues and play the same repaired target and options as practice', () => {
  const saved = {
    mechanicId: 'soundSort',
    audio: '/audio/production/en-US/isolated_word/hill-16bddeb667.mp3',
    choices: [{ audio: '/audio/production/en-US/isolated_word/me-54f7634f80.mp3' }, { value: 'h' }],
    objects: [{ audio: '/audio/production/en-US/isolated_word/call-2f95d30428.mp3' }],
  };
  const before = JSON.stringify(saved);
  const playable = playableCycleCheckRound(saved);
  const delivered = resolveCyclePracticeAudio(playable);
  assert.deepEqual(delivered.targetAudio, [getCyclePracticeWordAudio('hill')]);
  assert.deepEqual(delivered.choiceAudio, ['me', 'call'].map(getCyclePracticeWordAudio));
  assert.notEqual(playable.audio, saved.audio);
  assert.notEqual(playable.choices[0].audio, saved.choices[0].audio);
  assert.notEqual(playable.objects[0].audio, saved.objects[0].audio);
  assert.deepEqual(publishedCycleCheckRound(playable), saved);
  assert.equal(JSON.stringify(saved), before);
});

test('older Cycle 21 and 24 checks retain their original spelling questions', () => {
  for (const [number, hash] of [
    [21, '96224930c7b2f0928802b0e23b2492633a19aee80dd3f928574005494c05f9ea'],
    [24, 'aee9d117ed16a7b03a8cd11f21639a9e030dfc079bb2c17e536cc5e55ab7206f']
  ]) {
    const cycle = cycles.find(row => row.cycleNumber === number);
    for (const checkRevision of [1, 2]) {
      const { rounds } = buildCyclePracticePlan(cycle, 'check-contract', 0, true, { checkRevision });
      assert.equal(createHash('sha256').update(JSON.stringify(rounds)).digest('hex'), hash);
    }
  }
});

test('Cycle Checks outside the new later-cycle spelling weeks keep their existing decks', () => {
  // A new shared Mock MAP recording must not silently change the vocabulary
  // underlying this existing Cycle revision's saved seeded plans.
  assert.ok(exists(cycleWordAudio('skunk')), 'shared skunk recording remains available');
  assert.deepEqual(cyclePictureCoverage().nk, ['sink', 'bank']);
  // Reviewed CVC pictures, rejected-image exclusions and retiring multi-step
  // activities change affected items. Focus, HFW, independent-response and
  // media validity are checked above; pin this corrected check selection.
  // Final-phoneme exceptions and /kw/, /ks/ overlaps remove false-negative
  // distractors. The assigned target scope and independent check stay fixed.
  const hashes = cycles.filter(cycle => cycle.cycleNumber === 16 || !cycleSpellingExtension(cycle.cycleNumber))
    .map(cycle => createHash('sha256').update(JSON.stringify(buildCyclePracticePlan(cycle, 'check-contract', 0, true, { checkRevision: 2 }).rounds)).digest('hex'));
  // The beginner vocabulary revision removes niche targets and distractors.
  // Recovery tests keep pending saves and completed results unchanged.
  // Earlier image repairs remain selected through the same media resolver.
  // Includes the corrected Cycle 16 ei vocabulary and the bounded Cycle 19 check.
  assert.equal(createHash('sha256').update(hashes.join('|')).digest('hex'), '5e3bbb0e605fec54680e0d7b59fadbffb8c0e56e44617b5b7702192fa79cf275');
});
