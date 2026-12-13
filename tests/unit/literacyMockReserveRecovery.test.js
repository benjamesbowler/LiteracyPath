import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLiteracyMockRuntimeBank } from '../../src/data/literacyMockRuntimeBank.js';
import { LITERACY_MOCK_CONTINUOUS_ROUTING as routingPolicy } from '../../src/policy/literacyMockVersions.js';
import { createWholeClassMockSession, submitWholeClassMockAnswer } from '../../src/components/teacher/wholeClassPracticeModel.js';
import { adaptLiteracyMockPlan, adaptPreparedLiteracyMockPlan } from '../../src/utils/literacyMockPlanner.js';

for (const version of [16, 17, 18]) {
  test(`V${version} preserves the shown prefix and exact next demand when the prepared reserve runs out`, async () => {
    const bank = await loadLiteracyMockRuntimeBank({ contentVersion: 'literacy-mock-v' + version, mixed: true });
    const session = createWholeClassMockSession(bank, {
      sessionId: '90000000-0000-4000-8000-000000000002', studentId: 'test', itemCount: 15, routingPolicy
    });
    const [first, placeholder] = session.rounds;
    const answer = { questionId: first.id, responseStatus: 'answered', supportUsed: false, selected: first.answer,
      audioDelivery: Object.fromEntries(first.requiredAudioPaths.map(path => [path, 'completed'])) };
    const expected = submitWholeClassMockAnswer(session, first, answer);
    const { responses, presentations } = expected.run;
    const reserve = session.rounds;
    assert.notEqual(expected.rounds[1].adaptiveAreaBand, placeholder.adaptiveAreaBand);
    // Only the original plan is ready. Do not present the wrong placeholder
    // or invent an easier item when no additional media are available.
    assert.throws(() => adaptLiteracyMockPlan(reserve, session.run.plan, responses, [], presentations, session.options),
      { code: 'mock_fresh_capacity' });
    const recovered = submitWholeClassMockAnswer({ ...session, reserve }, first, answer);
    assert.equal(recovered.rounds[0].id, first.id);
    assert.equal(recovered.rounds[1].domainId, expected.rounds[1].domainId);
    assert.equal(recovered.rounds[1].adaptiveAreaBand, expected.rounds[1].adaptiveAreaBand);
    assert.equal(recovered.run.responses.length, 1);
    assert.equal(recovered.run.responses[0].questionId, first.id);
    assert.equal(recovered.run.responses[0].isCorrect, true);
    const held = new Set(reserve.map(item => item.id));
    const admitted = new Set([...held, ...recovered.run.plan.itemIds]);
    assert.deepEqual(new Set(recovered.reserve.map(item => item.id)), admitted);
    assert.ok(admitted.size > held.size && admitted.size < bank.length);
    assert.equal(session.run.responses.length, 0);
    const run = { ...session.run, responses, presentations };
    const expand = (available, options = session.options, history = run) =>
      adaptPreparedLiteracyMockPlan(reserve, history, options, available);
    assert.deepEqual(expand(bank).plan, recovered.run.plan);
    assert.throws(() => expand(null), { code: 'mock_fresh_capacity' });
    assert.throws(() => expand([...reserve, { ...expected.rounds[1], contentVersion: 'other' }]), { code: 'mock_fresh_capacity' });
    const historical = { ...session.options, routingPolicy: undefined };
    assert.deepEqual(expand(bank, historical), {
      plan: adaptLiteracyMockPlan(reserve, run.plan, responses, [], presentations, historical),
      additionalMediaItemIds: [],
    });
    const exhausted = bank.filter(item => item.domainId === expected.rounds[1].domainId
      && item.adaptiveAreaBand === expected.rounds[1].adaptiveAreaBand);
    assert.throws(() => expand(bank, { ...session.options, exposures: exhausted }), { code: 'mock_fresh_capacity' });
    const wrongPrefix = { ...run, responses: [{ ...responses[0], questionId: placeholder.id }] };
    assert.throws(() => expand(bank, session.options, wrongPrefix), /Invalid adaptive boundary history/);
    const available = adaptPreparedLiteracyMockPlan(session.reserve, run, session.options, bank);
    assert.deepEqual(available, { plan: expected.run.plan, additionalMediaItemIds: [] });
  });
}
