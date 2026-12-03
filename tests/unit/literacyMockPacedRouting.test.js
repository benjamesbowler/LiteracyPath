import assert from 'node:assert/strict';
import test from 'node:test';
import { LITERACY_MOCK_DEMAND_ANCHORS as anchors, reviewedLiteracyMockNextBand } from '../../src/policy/literacyMockReviewedDemand.js';
import { pacedLiteracyMockNextBand } from '../../src/policy/literacyMockPacedRouting.js';
import { literacyMockBoundarySchedule } from '../../src/policy/literacyMockBoundaryPolicy.js';

const evidence = (domainId, adaptiveAreaBand, isCorrect, extra = {}) => ({
  itemSnapshot: { domainId, adaptiveAreaBand }, isCorrect, responseStatus: 'answered',
  evidenceType: 'independent', ...extra,
});

function runRoute(version, nextBand, rotation, outcome, maximum = 40) {
  const rows = [], byId = new Map(), shown = [];
  for (let index = 0; index < maximum; index++) {
    const domainId = literacyMockBoundarySchedule(rows, { bank: byId, sessionId: String(rotation), contentVersion: version })[index];
    if (!domainId) break;
    const band = nextBand(rows, byId, domainId);
    const row = { ...evidence(domainId, band, outcome(index, domainId)), questionId: `q${index}` };
    shown.push(anchors[domainId][band]);
    byId.set(row.questionId, row.itemSnapshot);
    rows.push(row);
  }
  return { rows, shown };
}

test('sustained successes build gradually from Starter and sample all eight areas', () => {
  const historic = runRoute('literacy-mock-v15', reviewedLiteracyMockNextBand, 0, () => true);
  assert.deepEqual(historic.shown.slice(0, 6), [1, 2, 3, 4, 6, 8]);
  for (let rotation = 0; rotation < 8; rotation++) {
    const { rows, shown } = runRoute('literacy-mock-v16', pacedLiteracyMockNextBand, rotation, () => true);
    assert.ok(Math.max(...shown.slice(0, 6)) <= 4, JSON.stringify(shown));
    assert.ok(shown.slice(15).includes(8), JSON.stringify(shown));
    assert.equal(new Set(rows.slice(0, 15).map(row => row.itemSnapshot.domainId)).size, 8);
  }
});

test('mixed, alternating, and extreme profiles stay within two authored anchor points', () => {
  const mixed = index => index % 9 < 6;
  const historic = runRoute('literacy-mock-v15', reviewedLiteracyMockNextBand, 0, mixed);
  assert.ok(historic.shown.some((anchor, index) => historic.shown[index - 1] - anchor === 3));
  for (let rotation = 0; rotation < 8; rotation++) {
    for (const outcome of [mixed, index => index % 2 === 0, () => false,
      (_, domain) => domain === 'reading' || domain === 'phonics']) {
      const { rows, shown } = runRoute('literacy-mock-v16', pacedLiteracyMockNextBand, rotation, outcome);
      assert.ok(shown.length >= 15, JSON.stringify(shown));
      assert.equal(new Set(rows.slice(0, 15).map(row => row.itemSnapshot.domainId)).size, 8);
      assert.ok(shown.slice(1).every((anchor, index) => Math.abs(anchor - shown[index]) <= 2), JSON.stringify(shown));
      if (!outcome(0, 'reading') && !outcome(1, 'reading')) assert.ok(shown.includes(0));
    }
  }
});

test('a single response carries less weight than the sitting history', () => {
  const correct = evidence('reading', 1, true), incorrect = evidence('reading', 1, false);
  const emptyBank = new Map();
  assert.equal(pacedLiteracyMockNextBand([], emptyBank, 'reading'), 1);
  assert.equal(pacedLiteracyMockNextBand([correct], emptyBank, 'reading'), 1);
  assert.equal(pacedLiteracyMockNextBand([incorrect], emptyBank, 'reading'), 1);
  assert.equal(pacedLiteracyMockNextBand([correct, correct], emptyBank, 'reading'), 2);
  assert.equal(pacedLiteracyMockNextBand([correct, correct, correct, incorrect], emptyBank, 'reading'), 2);
  assert.equal(pacedLiteracyMockNextBand([incorrect, incorrect, incorrect], emptyBank, 'reading'), 0);
  assert.equal(pacedLiteracyMockNextBand([incorrect, incorrect, incorrect, correct], emptyBank, 'reading'), 1);
  assert.equal(pacedLiteracyMockNextBand([correct, correct, correct, correct], emptyBank, 'reading'), 2);
});

test('a paced sitting preserves the five distinct letter target limit', () => {
  const lowRoute = '1001101100101100101000110100110001111110';
  const { rows } = runRoute('literacy-mock-v16', pacedLiteracyMockNextBand, 0, index => lowRoute[index] === '1');
  const lowerPrint = rows.filter(({ itemSnapshot }) => itemSnapshot.domainId === 'print' && itemSnapshot.adaptiveAreaBand <= 1);
  assert.equal(lowerPrint.length, 5);
});

test('help, familiarity, skips, and media failure leave the estimate intact', () => {
  const correct = evidence('vocabulary', 1, true), incorrect = evidence('vocabulary', 1, false);
  const first = [correct, correct];
  const emptyBank = new Map();
  const expected = pacedLiteracyMockNextBand(first, emptyBank, 'vocabulary');
  assert.equal(expected, 2);
  for (const neutral of [{ supportUsed: true }, { knownFamiliar: true }, { responseStatus: 'skipped', isCorrect: null },
    { classification: 'supported' }, { helpPending: true }, { responseStatus: 'media_failed' }]) {
    assert.equal(pacedLiteracyMockNextBand([...first, { ...incorrect, ...neutral }], emptyBank, 'vocabulary'), expected);
  }
  assert.equal(pacedLiteracyMockNextBand([{ responseStatus: 'media_failed' }], emptyBank, 'writing'), 1);
});
