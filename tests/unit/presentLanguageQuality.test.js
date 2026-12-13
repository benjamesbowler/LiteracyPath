import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCyclePresentation, PRESENTATION_DAYS } from '../../src/utils/present/presentationBuilder.js';

function checkContrast(turn) {
  const { answer, choices, target, languageObjective: objective, languageStem: stem } = turn;
  const wrong = choices.find(choice => !choice.correct).text;
  assert.deepEqual(choices.filter(choice => choice.correct), [{ text: answer, correct: true }]);
  assert.notEqual(answer, wrong);
  assert.ok(turn.languageExplanation.includes(target));
  assert.ok(turn.languageRetry.endsWith('.') || turn.languageRetry.endsWith('?'));
  assert.doesNotMatch(turn.languageRetry, /look at the sentence and try again/i);
  assert.equal(turn.teacher.correction, turn.languageRetry);

  if (objective === 'sentence-order') {
    const tokens = text => text.slice(0, -1).split(' ').sort();
    assert.equal(answer, target);
    assert.equal(wrong.split(' ')[0], answer.split(' ')[0]);
    assert.match(wrong, /^[A-Z][^A-Z]*[.?]$/);
    assert.equal(wrong.at(-1), answer.at(-1));
    assert.deepEqual(tokens(wrong), tokens(answer));
    const phrase = turn.languageExplanation.match(/“(.+?)”/)[1];
    assert.ok(answer.includes(phrase) && !wrong.includes(phrase));
  } else if (objective === 'word-spaces') {
    assert.equal(answer, target);
    assert.equal(wrong.length, answer.length - 1);
    assert.equal(wrong.replaceAll(' ', ''), answer.replaceAll(' ', ''));
  } else if (objective === 'sentence-capital') {
    assert.equal(answer, target);
    assert.equal(wrong, answer[0].toLowerCase() + answer.slice(1));
  } else if (objective === 'question-mark' || objective === 'full-stop') {
    assert.equal(stem.replace(' ___', answer), target);
    assert.deepEqual(new Set([answer, wrong]), new Set(['.', '?']));
  } else {
    assert.equal(stem.replace('___', answer), target);
    assert.equal(stem.split('___').length, 2);
    assert.deepEqual(new Set([answer, wrong]), new Set(objective.split('-and-')));
    if (objective === 'a-and-an') {
      // All pictured words here start with their ordinary vowel/consonant sound.
      assert.equal(answer, /___ [aeiou]/.test(stem) ? 'an' : 'a');
    }
    if (/\bdoes\b/i.test(stem)) assert.equal(answer, 'have');
  }
}

test('all 27 weeks teach deliberate picture contrasts and preserve their feedback in the deck', () => {
  const positions = new Map();
  const answers = [];
  const fullAnswers = [];
  const stages = { monday: 'model', tuesday: 'guided', wednesday: 'partner', thursday: 'independent', friday: 'transfer' };
  for (let cycle = 1; cycle <= 27; cycle++) {
    const core = [];
    for (const { value: day } of PRESENTATION_DAYS) {
      const deck = buildCyclePresentation(`cycle-${cycle}`, { day });
      const slides = deck.manifest.slides;
      const language = slides.filter(slide => slide.languageObjective);
      assert.equal(language.length, day === 'friday' ? 4 : 2);
      for (const turn of language) {
        const caption = slides[turn.index - 1];
        assert.equal(caption.construct, 'supported-shared-reading');
        assert.equal(turn.sourceCaption, caption.target);
        assert.equal(turn.imagePath, caption.imagePath);
        assert.equal(turn.languageStage, stages[day]);
        assert.equal(turn.childReadingClaim, false);
        assert.ok(turn.languagePrompt && turn.languageCue);
        if (turn.construct === 'supported-print-conventions') assert.equal(turn.target, caption.target);
        checkContrast(turn);
        const objective = turn.languageObjective;
        if (!positions.has(objective)) positions.set(objective, new Set());
        positions.get(objective).add(turn.choices.findIndex(choice => choice.correct));
        if (turn.construct === 'supported-basic-grammar') fullAnswers.push(turn.answer);
        if (turn.priority === 'core') core.push(turn);
        else {
          const first = core.find(slide => slide.sourceCaption === turn.sourceCaption);
          assert.ok(first);
          // A reread may contrast agreement within a pair. For example,
          // “The ring has …” becomes “Does the ring have …?”
          if (first.languageObjective === objective) {
            assert.notEqual(first.target, turn.target);
            assert.notEqual(first.answer, turn.answer);
          }
        }
      }
    }
    const print = core.filter(turn => turn.construct === 'supported-print-conventions');
    const grammar = core.filter(turn => turn.construct === 'supported-basic-grammar');
    assert.deepEqual(new Set(print.map(turn => turn.languageObjective)),
      new Set(['sentence-capital', 'word-spaces', 'question-mark', 'full-stop']));
    assert.deepEqual(new Set(grammar.map(turn => turn.languageObjective)),
      new Set(['sentence-order', 'a-and-an', 'has-and-have', 'is-and-are']));
    answers.push(...grammar.map(turn => turn.answer));
  }
  for (const [objective, seen] of positions) assert.equal(seen.size, 2, objective);
  for (const [left, right] of [['is', 'are'], ['has', 'have'], ['a', 'an']]) {
    for (const bank of [answers, fullAnswers]) {
      const count = word => bank.filter(answer => answer === word).length;
      assert.ok(count(left) && count(right));
      assert.ok(Math.abs(count(left) - count(right)) <= 3, `${left}/${right} no longer balanced`);
    }
  }
});
