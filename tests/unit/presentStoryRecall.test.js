import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CYCLE_SHORTS } from '../../src/content/cycle-shorts/passages.js';
import { buildCyclePresentation, PRESENTATION_DAYS } from '../../src/utils/present/presentationBuilder.js';

test('all 81 shared story questions rotate their four choices without changing the story, answer or evidence', () => {
  for (const passage of CYCLE_SHORTS) {
    const snapshots = passage.questions.map(q => [...q.options]);
    const days = PRESENTATION_DAYS.map(({ value: day }) => {
      const { manifest } = buildCyclePresentation(`cycle-${passage.cycleNumber}`, { day });
      const [story, ...questions] = manifest.slides.slice(-4);
      assert.equal(story.storyText, passage.text);
      const positions = questions.map((item, i) => {
        const q = passage.questions[i];
        const key = `${q.id} ${day}`;
        assert.equal(item.questionId, q.id, key);
        assert.equal(item.target, q.prompt, key);
        assert.equal(item.answer, q.answer, key);
        assert.deepEqual(item.evidence, q.evidence, key);
        assert.equal(item.options.length, 4, key);
        assert.deepEqual(new Set(item.options), new Set(snapshots[i]), key);
        assert.equal(Boolean(item.recallPrompt), day !== 'monday', key);
        if (item.recallPrompt) assert.ok(item.teacher.model.includes(item.recallPrompt), key);
        else assert.match(item.teacher.model, /Model how to find a clue/, key);
        return item.options.indexOf(item.answer);
      });
      assert.equal(new Set(positions).size, 3, `${passage.id} ${day}`);
      return questions;
    });
    passage.questions.forEach((q, i) => {
      const week = days.map(questions => questions[i]);
      const positions = week.map(item => item.options.indexOf(item.answer));
      assert.equal(new Set(positions.slice(0, 4)).size, 4, q.id);
      assert.notEqual(positions[3], positions[4], q.id);
      assert.equal(new Set(week.map(item => JSON.stringify(item.options))).size, 5, q.id);
      assert.equal(new Set(week.slice(1).map(item => item.recallPrompt)).size, 4, q.id);
      assert.deepEqual(q.options, snapshots[i], q.id);
    });
  }
});
