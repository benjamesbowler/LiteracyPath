import assert from 'node:assert/strict';
import test from 'node:test';
import { LITERACY_MOCK_RUNTIME_V18 as bank } from '../../src/data/generated/literacyMockRuntimeV18.generated.js';
import { literacyMockTutorialIdsForVersion, scoreLiteracyMockResponse } from '../../src/data/literacyMockRuntimeContract.js';
import { literacyMockReviewIssue } from '../../src/policy/literacyItemEligibility.js';
import { LITERACY_MOCK_DEMAND_ANCHORS as anchors } from '../../src/policy/literacyMockReviewedDemand.js';
import { mockControlType, selectLiteracyMockTutorials } from '../../src/utils/literacyMockReadiness.js';
import { createWholeClassMockSession, submitWholeClassMockAnswer } from '../../src/components/teacher/wholeClassPracticeModel.js';
import { buildLiteracyMockReport } from '../../src/utils/literacyMockReport.js';
import { adaptLiteracyMockPlan } from '../../src/utils/literacyMockPlanner.js';

const version = 'literacy-mock-v18';
const routingPolicy = 'continuous-v1';

test('alphabet practice uses its own readiness and never changes the published example or shows the test word', () => {
  const ids = literacyMockTutorialIdsForVersion(version);
  const original = bank.find(item => item.id === ids.build_word);
  const mixed = selectLiteracyMockTutorials(bank, ids, { plan_kind:'mixed' });
  assert.equal(mixed.length, 5);
  const example = mixed.find(item => item.format === 'build_word');
  assert.equal(example.alphabetSpelling, true);
  assert.equal(example.answer, 'cat');
  assert.deepEqual(example.choices, []);
  assert.equal(original.choices.length, 4);
  assert.deepEqual(example.requiredAudioCues, original.requiredAudioCues);
  assert.equal(scoreLiteracyMockResponse(example, 'cap'), false);
  assert.equal(scoreLiteracyMockResponse(example, 'cat'), true);
  const actual = bank.find(item => item.alphabetSpelling && item.answer !== 'cat');
  const fresh = { plan_kind:'fresh_check', candidate_item_ids:[actual.id] };
  assert.deepEqual(selectLiteracyMockTutorials(bank, ids, fresh, { build_word:1 }), [example]);
  assert.deepEqual(selectLiteracyMockTutorials(bank, ids, fresh, { [mockControlType(example)]:1 }), []);
});

test('ambiguous snapshots remain visible but cannot produce successes, mistakes or group suggestions', () => {
  const reviewed = bank.filter(literacyMockReviewIssue);
  assert.equal(reviewed.filter(q => literacyMockReviewIssue(q).code === 'ambiguous_picture').length, 10);
  assert.deepEqual(reviewed.filter(q => q.alphabetSpelling).map(q => q.answer).sort(), ['crude','disk','grade']);
  const responses = reviewed.map((item, index) => ({
    questionId:item.id, skillId:item.skillId, domainId:item.domainId, level:item.level, itemSnapshot:item.itemSnapshot,
    selected:index % 2 ? item.answer : item.choices.find(c => c.id !== item.answer).id,
    responseStatus:'answered', isCorrect:Boolean(index % 2), evidenceType:'independent', serverReceivedAt:new Date().toISOString(),
  }));
  const report = buildLiteracyMockReport({
    session:{id:'review',content_version:version,mock:{item_count:15}},
    members:[{student_id:'example',run:{plan:{itemIds:reviewed.map(item=>item.id)},responses}}],
  });
  const pupil = report.pupils[0];
  assert.equal(pupil.totals.unscored, reviewed.length);
  assert.equal(pupil.totals.independent, 0);
  assert.equal(report.reviewCandidates.length, 0);
  assert.deepEqual(pupil.responses.map(row => row.originalIsCorrect), responses.map(row => row.isCorrect));
  assert.ok(pupil.responses.every(row => row.classification === 'content_invalid' && row.isCorrect === null));
  for (const item of reviewed) {
    const distinct = { ...item.itemSnapshot, choices:[], alphabetSpelling:false };
    assert.equal(literacyMockReviewIssue(distinct), null);
  }
});

test('a resumed sitting preserves a presented question but replaces disputed unseen slots', () => {
  const options = { sessionId:'audio-class-3', itemCount:15, routingPolicy };
  const { run, rounds } = createWholeClassMockSession(bank, options);
  const previous = bank.filter(q => q.domainId === 'vocabulary' && literacyMockReviewIssue(q));
  assert.equal(previous.length, 2);
  assert.deepEqual(rounds.slice(0, 2).map(q => q.domainId), ['vocabulary', 'vocabulary']);
  const ids = previous.map(q => q.id);
  const oldPlan = { ...run.plan, itemIds:[...ids, ...run.plan.itemIds.slice(2)] };
  const before = adaptLiteracyMockPlan(bank, oldPlan, [], [], [], options);
  assert.ok(before.itemIds.every(id => !ids.includes(id)));
  const after = adaptLiteracyMockPlan(bank, oldPlan, [], [], [{ questionId:ids[0] }], options);
  assert.equal(after.itemIds[0], ids[0]);
  assert.ok(after.itemIds.slice(1).every(id => !ids.includes(id)));
  assert.deepEqual(oldPlan.itemIds.slice(0, 2), ids);
});

test('new offline reserves omit disputed tasks and introduce word comparisons before advanced reading matches', () => {
  for (const studentId of ['c0', 'c3', 'c6', 'c16']) {
    let session = createWholeClassMockSession(bank, {sessionId:'2',studentId,itemCount:15,routingPolicy});
    assert.ok(session.reserve.every(item => !literacyMockReviewIssue(item) && item.id !== 'mock.v14.read.paper-kite'));
    assert.ok(session.reserve.some(q => q.format === 'choice' && q.level === 1 && q.adaptiveDemand.operation === 'relate_word_meanings'));
    for (let index = 0; index < 4; index++) {
      const q = session.rounds[index];
      if (index >= 2) {
        assert.equal(q.domainId, 'vocabulary');
        assert.equal(q.adaptiveAreaBand, 2);
        assert.equal(q.level, 1);
        assert.notEqual(q.format, 'match');
      }
      session = submitWholeClassMockAnswer(session, q, {questionId:q.id,responseStatus:'answered',selected:q.answer});
    }
  }
});

test('V18 follows the direction of accumulating evidence and recovers after an uneven start at every question limit', () => {
  for (const itemCount of [15, 25, 40]) {
    const run = correct => {
      let session = createWholeClassMockSession(bank, {sessionId:'direction-0',itemCount,routingPolicy});
      const levels = [], seen = new Set();
      while (session.run.status !== 'completed') {
        const q = session.rounds[levels.length];
        const anchor = anchors[q.domainId][q.adaptiveAreaBand];
        assert.ok(!seen.has(q.id) && levels.length < itemCount);
        assert.ok(!levels.length || Math.abs(anchor - levels.at(-1)) <= 2);
        seen.add(q.id);
        const right = correct(levels.length);
        const other = q.choices.find(c => ![q.answer].flat().includes(c.id))?.id;
        const wrong = q.alphabetSpelling ? 'xyz' : Array.isArray(q.answer)
          ? other ? [other, ...q.answer.slice(1)] : [...q.answer].reverse() : other;
        session = submitWholeClassMockAnswer(session,q,{
          questionId:q.id, responseStatus:'answered', selected:right ? q.answer : wrong,
          audioDelivery:Object.fromEntries(q.requiredAudioPaths.map(path => [path,'completed'])),
        });
        assert.equal(session.run.responses.at(-1).isCorrect, right);
        levels.push(anchor);
      }
      assert.equal(new Set(session.run.responses.map(r=>r.domainId)).size, 8);
      return levels;
    };
    const high = run(() => true), low = run(() => false), rebound = run(index => index >= 6);
    assert.equal(high[0], low[0]);
    assert.ok(high.at(-1) > high[0]);
    assert.equal(low.at(-1), 0);
    assert.deepEqual(rebound.slice(0, 6), low.slice(0, 6));
    assert.ok(rebound.at(-1) > rebound[5]);
  }
});
