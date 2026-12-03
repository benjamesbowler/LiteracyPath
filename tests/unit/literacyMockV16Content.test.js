import test from 'node:test';
import assert from 'node:assert/strict';
import { LITERACY_MOCK_RUNTIME_V14 } from '../../src/data/generated/literacyMockRuntimeV14.generated.js';
import { LITERACY_MOCK_RUNTIME_V15 } from '../../src/data/generated/literacyMockRuntimeV15.generated.js';
import { loadLiteracyMockBank } from '../../src/data/literacyMockBank.js';
import { buildLiteracyMockV16 } from '../../src/data/literacyMockV16.js';
import { scoreLiteracyMockResponse } from '../../src/data/literacyMockRuntimeContract.js';
import { auditLiteracyMockItem } from '../../tools/lib/literacyMockContracts.mjs';

const bank = buildLiteracyMockV16(LITERACY_MOCK_RUNTIME_V15, LITERACY_MOCK_RUNTIME_V14);
const selected = bank.filter(item => item.sourceProvenance?.v16Review);
const find = id => bank.find(item => item.id === id);
const label = (item, id) => item.choices.find(choice => choice.id === id).label;

test('evening route uses distinct listening and reading evidence for the original task family', () => {
  const id = domain => `mock.v8.comprehension.${domain}.main_idea.evening-route.b4.v11`;
  const listening = find(id('listening'));
  const reading = find(id('reading'));
  assert.equal(listening.exposureFamilyId, reading.exposureFamilyId);
  assert.equal(listening.displayPassageDuringResponse, false);
  assert.equal(label(listening, listening.answer), 'How lights and arrows help visitors walk and return.');
  assert.equal(listening.requiredAudioCues.find(cue => cue.role === 'passage').text, listening.passage);
  assert.equal(reading.displayPassageDuringResponse, true);
  assert.ok(reading.requiredAudioCues.every(cue => cue.role === 'instruction'));
  assert.ok(scoreLiteracyMockResponse(reading, [...reading.answer].reverse()));
  assert.ok(!scoreLiteracyMockResponse(reading, [reading.answer[0], 'c0']));
  assert.ok(reading.passage.includes('The concert began at seven.'));
  assert.ok(reading.passage.includes('The band played five songs.'));
  assert.equal(LITERACY_MOCK_RUNTIME_V15.find(item => item.id === id('listening')).format, 'multi_select');
});

test('spring asks how the word works in a sentence and uses two genuinely different senses at the higher band', () => {
  const entry = find('mock.v4.context.spring.l1.v11');
  const combined = find('mock.v4.context.spring.l2.v11');
  assert.equal(entry.exposureFamilyId, combined.exposureFamilyId);
  assert.equal(entry.adaptiveAreaBand, 3);
  assert.match(entry.passage, /watched it push the lid up/);
  assert.doesNotMatch(entry.passage, /curled|metal/);
  assert.equal(label(entry, entry.answer), 'a part that pushes back when pressed');
  assert.equal(combined.adaptiveAreaBand, 5);
  assert.deepEqual(combined.answer.map(id => label(combined, id)),
    ['the season that follows winter', 'a part that pushes back when pressed']);
  assert.ok(scoreLiteracyMockResponse(combined, combined.answer));
  assert.ok(!scoreLiteracyMockResponse(combined, [...combined.answer].reverse()));
});

test('reviewed V16 questions meet scoring, modality, literal cue and local-media contracts', async () => {
  assert.equal(selected.length, 66);
  assert.ok(selected.some(item => item.adaptiveDemand.operation === 'infer-writer-purpose'));
  assert.ok(selected.some(item => item.adaptiveDemand.operation === 'integrate-two-texts'));
  const previousItems = new Map(LITERACY_MOCK_RUNTIME_V14.map(item => [item.id, item.itemSnapshot]));
  const source = await loadLiteracyMockBank({ contentVersion: 'literacy-mock-v16', includeUnavailable: true });
  const sourceItems = new Map(source.map(item => [item.id, item.itemSnapshot]));
  for (const item of selected) assert.deepEqual(auditLiteracyMockItem(item, { previousItems, sourceItems }), [], item.id);
});
