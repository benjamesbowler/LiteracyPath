import assert from 'node:assert/strict';
import { LITERACY_MOCK_V12_COMPETING_TENSE_IMAGES, LITERACY_MOCK_V13_WITHDRAWN } from '../../src/data/literacyMockV13.js';

// Independent expectations for the published mixed pools. A random session
// can still draw a retired picture when replaying a frozen historical route.
const draw = 'mock.v8.language.action.0.draw.v11';
const blanket = 'mock.v8.vocabulary.1.blanket.v11';
const withdrawals = {
  'literacy-mock-v11': new Set([draw, blanket]),
  'literacy-mock-v12': new Set([draw, blanket, ...Object.keys(LITERACY_MOCK_V12_COMPETING_TENSE_IMAGES), ...Object.keys(LITERACY_MOCK_V13_WITHDRAWN)]),
  'literacy-mock-v13': new Set([draw])
};

export function assertHistoricalMockEvidence(pupil, saved) {
  const excluded = withdrawals[pupil.contentVersion];
  const expected = saved.filter(row => excluded.has(row.questionId));
  const reported = pupil.responses.filter(row => row.classification === 'content_invalid');
  assert.deepEqual(pupil.responses.map(row => row.questionId), saved.map(row => row.questionId));
  assert.deepEqual(reported.map(row => row.questionId), expected.map(row => row.questionId));
  for (const row of reported) {
    const original = saved[row.index];
    assert.deepEqual(row.selected, original.selected);
    assert.deepEqual(row.itemSnapshot, original.itemSnapshot);
    assert.equal(row.originalIsCorrect, original.isCorrect);
    assert.equal(row.isCorrect, null);
    assert.equal(row.evidenceType, 'unscored');
  }
  assert.equal(pupil.totals.independent, saved.length - expected.length);
  assert.equal(pupil.totals.unscored, expected.length);
  return saved.filter(row => !excluded.has(row.questionId));
}
