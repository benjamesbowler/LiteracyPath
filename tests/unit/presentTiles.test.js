import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCyclePresentation, PRESENTATION_DAYS } from '../../src/utils/present/presentationBuilder.js';
import { mixTeachingTiles } from '../../src/utils/present/presentationTiles.js';

function assertIdentities(ids, size, label) {
  assert.deepEqual([...ids].sort((a, b) => a - b), Array.from({ length: size }, (_, i) => i), label);
}

function assertMixed(visible, answer, label) {
  // Check every possible starting position, including after a distractor.
  for (let start = 0; start <= visible.length - answer.length; start++) {
    assert.notDeepEqual(visible.slice(start, start + answer.length), answer,
      `${label} shows the answer at tile ${start + 1} in ${visible.join(' ')}`);
  }
}

test('mixing keeps identical tiles selectable and the answer out of the visible order', () => {
  const cases = [
    { answer: ['d', 'a', 'd'], extra: ['t'] },
    { answer: ['a', 'a'], extra: ['b'] },
    { answer: ['l', 'e', 't', 't', 'er'], extra: [] },
    { answer: ['the', 'cat', 'and', 'the', 'dog'], extra: [] }
  ];
  for (const { answer, extra } of cases) {
    const tiles = [...answer, ...extra];
    for (let attempt = 0; attempt < 64; attempt++) {
      const seed = `${answer.join('-')}:${attempt}`;
      const order = mixTeachingTiles(tiles, seed, answer.length);
      assertIdentities(order, tiles.length, seed);
      assertMixed(order.map(i => tiles[i]), answer, seed);
      assert.deepEqual(order, mixTeachingTiles(tiles, seed, answer.length), seed);
      assert.deepEqual(tiles, [...answer, ...extra]);
    }
  }
});

test('every web spelling bank hides its answer and each three-round rhyme set uses both sides', t => {
  let decks = 0, banks = 0, distractors = 0, repeated = 0, rhymeSets = 0;
  for (let cycle = 1; cycle <= 27; cycle++) for (const { value: day } of PRESENTATION_DAYS) {
    const deck = buildCyclePresentation(`cycle-${cycle}`, { day });
    const sections = [...deck.html.matchAll(/<section class="slide [\s\S]*?<\/section>/g)].map(match => match[0]);
    const label = `Cycle ${cycle} ${day}`;
    decks++;
    const spelling = deck.manifest.slides.filter(slide => slide.construct === 'encoding');
    assert.equal(spelling.length, cycle === 1 && day === 'monday' ? 0 : day === 'friday' ? 3 : 1, label);
    assert.equal((deck.html.match(/data-build-target=/g) || []).length, spelling.length, label);
    for (const slide of spelling) {
      const html = sections[slide.index];
      const target = JSON.parse(/data-build-target="([^"]+)"/.exec(html)[1].replaceAll('&quot;', '"'));
      const buttons = [...html.matchAll(/data-build-part="([^"]+)" data-tile-id="(\d+)"[^>]*>([^<]+)<\/button>/g)];
      const ids = buttons.map(match => Number(match[2]));
      const visible = buttons.map(match => match[3]);
      assert.equal(target.join(''), slide.answer, slide.id);
      assert.ok(buttons.length === target.length || buttons.length === target.length + 1, slide.id);
      assertIdentities(ids, buttons.length, slide.id);
      for (const [, part, id, text] of buttons) {
        assert.equal(text, part, slide.id);
        if (Number(id) < target.length) assert.equal(part, target[id], slide.id);
        else assert.ok(!target.includes(part), slide.id);
      }
      assertMixed(visible, target, slide.id);
      banks++;
      if (buttons.length > target.length) distractors++;
      if (new Set(target).size < target.length) repeated++;
    }

    const rounds = deck.manifest.slides.filter(slide => slide.construct === 'rhyme-recognition');
    assert.equal(rounds.length, ['tuesday', 'friday'].includes(day) ? 3 : 0, label);
    if (!rounds.length) continue;
    assert.deepEqual(rounds.map(round => round.oralRound), [1, 2, 3], label);
    const sides = new Set();
    for (const round of rounds) {
      const buttons = [...sections[round.index].matchAll(/data-language-correct="(true|false)"[^>]*><img [^>]*><span>([^<]+)<\/span>/g)];
      const choices = buttons.map(([, correct, text]) => ({ correct: correct === 'true', text }));
      assert.equal(choices.length, 2, round.id);
      assert.deepEqual(choices, round.choices, round.id);
      assert.deepEqual(choices.filter(item => item.correct).map(item => item.text), [round.rhymingWord], round.id);
      sides.add(choices.findIndex(item => item.correct));
    }
    assert.deepEqual(sides, new Set([0, 1]), label);
    rhymeSets++;
  }
  assert.equal(decks, 135);
  assert.ok(distractors > 0 && distractors < banks);
  t.diagnostic(`${decks} decks, ${banks} spelling banks, ${distractors} with distractors, ${repeated} with repeated tokens, ${rhymeSets} rhyme sets (${rhymeSets * 3} rounds)`);
});
