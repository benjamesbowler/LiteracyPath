import assert from 'node:assert/strict';
import test from 'node:test';
import { fixtureV15ForForwardMigration } from '../helpers/literacyMockV15Database.js';
import { classId, other, query, read, studentId, teacher } from '../helpers/literacyMockDatabase.js';
import { V18_SCHEMA_MIGRATION, literacyMockV18SchemaSql } from '../../tools/generateLiteracyMockV18Schema.mjs';
import { V18_CATALOGUE_MIGRATION } from '../../tools/generateLiteracyMockV18Catalogue.mjs';
import { createWholeClassMockSession, submitWholeClassMockAnswer } from '../../src/components/teacher/wholeClassPracticeModel.js';
import { loadLiteracyMockRuntimeBank } from '../../src/data/literacyMockRuntimeBank.js';
import { LITERACY_MOCK_DEMAND_ANCHORS as anchors } from '../../src/policy/literacyMockReviewedDemand.js';
import { pacedLiteracyMockNextBand } from '../../src/policy/literacyMockPacedRouting.js';
import { LITERACY_MOCK_FOLLOWUP_VERSION as version, LITERACY_MOCK_CONTINUOUS_ROUTING as routingPolicy } from '../../src/policy/literacyMockVersions.js';
import { literacyMockBoundarySchedule, literacyMockBoundaryState } from '../../src/policy/literacyMockBoundaryPolicy.js';
import { sameLiteracyMockPlan } from '../../src/utils/literacyMockPlanner.js';

const check = result => { assert.equal(result.ok, true, result.error); return result; };
const prepare = (db, cap) => query(db, "select teacher_prepare_literacy_mock_session_v18($1,$2,false,20,$3,$4,'untimed') value",
  [classId, [studentId], cap, `paced-${cap}`]);
const prepareV15 = db => query(db, "select teacher_prepare_literacy_mock_session_v15($1,$2,false,20,15,'old-assignment','untimed') value",
  [classId, [studentId]]);
const save = (db, id, request, revision, plan, response) => query(db,
  "select student_save_literacy_mock_run('synthetic-token',$1,$2,$3,$4,$5) value", [id, request, revision, plan, response]);
const present = (db, id, item, request) => query(db,
  "select student_record_literacy_mock_event('synthetic-token',$1,$2,'presented',$3) value", [id, item, request]);
const batch = (db, id, request, lease, requests) => query(db,
  "select student_sync_literacy_mock_batch('synthetic-token',$1,$2,$3,$4,null) value", [id, request, lease, JSON.stringify(requests)]);
const priorDigest = db => query(db,
  "select md5(string_agg(md5(item::text),'' order by content_version,id)) value from literacy_mock_items where content_version in ('literacy-mock-v15','literacy-mock-v16','literacy-mock-v17')");

function compareHistories(db) {
  const snapshots = Object.entries(anchors).flatMap(([domainId, values]) => values.map((_, adaptiveAreaBand) =>
    ({ domainId, adaptiveAreaBand, adaptiveAreaVersion: 'areas-v6' })));
  const statuses = [{ isCorrect: true }, { isCorrect: false }, { isCorrect: true, supportUsed: true },
    { isCorrect: false, knownFamiliar: true }, { isCorrect: true, helpPending: true },
    { isCorrect: false, responseStatus: 'skipped' }, { isCorrect: false, responseStatus: 'media_failed' }];
  const histories = snapshots.flatMap((itemSnapshot, offset) => statuses.map(status => [
    ...Array.from({ length: 9 }, (_, index) => ({ responseStatus: 'answered', evidenceType: 'independent',
      itemSnapshot: snapshots[(offset + index * 7) % snapshots.length], isCorrect: (offset + index) % 5 < 3 })),
    { responseStatus: 'answered', evidenceType: 'independent', itemSnapshot, ...status },
  ]));
  const cases = [[], ...histories].flatMap(rows => Object.keys(anchors).map(domain =>
    ({ rows, domain, expected: pacedLiteracyMockNextBand(rows, new Map(), domain, [domain, domain, 'listening', 'reading']) })));
  return query(db, `select count(*)::integer value from jsonb_to_recordset($1) c(domain text,rows jsonb,expected integer)
    where public.lp_mock_area_paced_next_band(c.rows,c.domain,jsonb_build_array(c.domain,c.domain,'listening','reading')) is distinct from c.expected`, [JSON.stringify(cases)]);
}

function wrongAnswer(item) {
  if (item.format === 'build_word') return `${item.answer}x`;
  if (Array.isArray(item.answer)) return item.answer.slice(1);
  return item.choices.find(choice => choice.id !== item.answer).id;
}

test('V18 accepts the paced class route in PostgreSQL, including offline collection receipts', async t => {
  const migration = read(V18_SCHEMA_MIGRATION);
  assert.equal(migration, literacyMockV18SchemaSql());
  const db = await fixtureV15ForForwardMigration();
  try {
    await db.exec(read('20261203090000_literacy_mock_paced_v16.sql'));
    await db.exec(read('20261203090100_literacy_mock_catalogue_v16.sql'));
    // Compare all item bytes in a fixed order, including inherited Skills
    // sources. An unchanged row count cannot detect a re-authored picture.
    const publicationDigest = label => query(db,
      `select md5(string_agg(md5(item::text), '' order by id collate "C")) value
       from literacy_mock_items where content_version=$1`, [label]);
    assert.equal(await publicationDigest('literacy-mock-v15'), '421cc68d985e957dd87b48044a48c5aa');
    assert.equal(await publicationDigest('literacy-mock-v16'), '10e704ae2dc4911ae2f1c147798dafe0');
    await db.exec(read('20261212090000_literacy_mock_area_paced_v17.sql'));
    await db.exec(read('20261212090100_literacy_mock_catalogue_v17.sql'));
    assert.equal(await publicationDigest('literacy-mock-v17'), '0271e326829ab79aacefd414d1b3718c');
    const historical = await priorDigest(db);
    const historicalAssignment = check(await prepareV15(db)).session.id;
    await db.exec(migration);
    assert.equal(await query(db, 'select teacher_literacy_mock_v18_available() value'), false);
    assert.equal((await prepare(db, 15)).error, 'mock_v18_unavailable');
    await db.exec(read(V18_CATALOGUE_MIGRATION));
    assert.equal(await priorDigest(db), historical);
    const tail = label => query(db,
      `select item #>> '{itemSnapshot,image}' value from literacy_mock_items
       where content_version=$1 and id='lp3.final_sounds.l1.C.l.v6'`, [label]);
    assert.equal(await tail('literacy-mock-v16'), '/images/assessment/language/variants/homophones-homonyms/tail-tale-01.webp');
    assert.equal(await tail(version), '/images/assessment/literacy-mock/clarity/tail-v1.webp');
    const historicalRetry = check(await prepareV15(db));
    assert.equal(historicalRetry.duplicate, true);
    assert.equal(historicalRetry.session.id, historicalAssignment);
    assert.equal(historicalRetry.session.content_version, 'literacy-mock-v15');
    assert.equal(await query(db, 'select teacher_literacy_mock_v18_available() value'), true);
    for (const role of ['anon', 'authenticated']) {
      assert.equal(await query(db, "select has_function_privilege($1,'lp_mock_area_paced_next_band(jsonb,text,jsonb,boolean)','execute') value", [role]), false);
      assert.equal(await query(db, "select has_function_privilege($1,'teacher_prepare_literacy_mock_session_v18(uuid,uuid[],boolean,integer,integer,text,text)','execute') value", [role]), role === 'authenticated');
    }
    await db.exec(`set fixture.actor='${other}'`);
    assert.equal((await prepare(db, 15)).ok, false);
    await db.exec(`set fixture.actor='${teacher}'`);
    assert.equal((await prepare(db, null)).error, 'invalid_mock_options');
    assert.equal(await compareHistories(db), 0);
    const row = (domainId, adaptiveAreaBand, questionId, isCorrect) => ({ questionId, isCorrect,
      responseStatus: 'answered', evidenceType: 'independent', itemSnapshot: { domainId, adaptiveAreaBand, adaptiveAreaVersion: 'areas-v6' } });
    const reason = rows => query(db, "select lp_mock_boundary_state_for_version($1,$2)#>>'{print,stopReason}' value", [JSON.stringify(rows), version]);
    const misses = Array.from({ length: 3 }, (_, index) => {
      const record = row('print', 2, 'miss-' + index, false);
      record.itemSnapshot.adaptiveDemand = { operation: 'track' };
      return record;
    });
    assert.equal(await reason(misses), 'repeated_task_misses');
    assert.equal(await reason(misses.slice(0,2)), null);
    assert.equal(await query(db, "select lp_mock_boundary_state_for_version($1,'literacy-mock-v17')#>>'{print,stopReason}' value",
      [JSON.stringify(misses)]), null);
    assert.equal(await reason([misses[0], { ...misses[1], itemSnapshot: {
      ...misses[1].itemSnapshot, adaptiveDemand: { operation:'different' },
    } }, misses[2]]), null);
    t.diagnostic('V18 publication ' + await publicationDigest(version));
    for (const flag of [{supportUsed:true},{responseStatus:'skipped'},{knownFamiliar:true}]) {
      assert.equal(await reason([misses[0],{...misses[1],...flag},misses[2]]), null);
    }
    const fiveLetters = Array.from({ length: 5 }, (_, index) => row('print', 1, `letter-${index}`, index % 2 === 0));
    const stronger = [...fiveLetters, ...Array.from({ length: 6 }, (_, index) => row('reading', 2, `reading-${index}`, true))];
    assert.equal(await reason(fiveLetters), 'letter_limit');
    assert.equal(await reason(stronger), null);
    const exhausted = fiveLetters.map(item => ({ ...item, isCorrect:false }));
    assert.equal(await reason([...exhausted, row('vocabulary',2,'vocab-a',true), row('vocabulary',3,'vocab-b',true)]), 'letter_limit');

    const bank = await loadLiteracyMockRuntimeBank({ contentVersion: version, mixed: true });
    for (const cap of [15, 25, 40]) {
      const prepared = check(await prepare(db, cap));
      const id = prepared.session.id;
      assert.equal(prepared.session.content_version, version);
      assert.equal(prepared.session.mock.routing_policy, routingPolicy);
      assert.equal(check(await prepare(db, cap)).duplicate, true);
      const pupil = check(await query(db, "select student_get_literacy_mock_run('synthetic-token',$1) value", [id]));
      assert.equal(pupil.mock.capabilities.offlineDelivery, true);
      assert.equal((await query(db, "select student_get_literacy_mock_run('foreign-token',$1) value", [id])).ok, false);
      const started = check(await query(db, "select teacher_control_literacy_mock_session($1,'start',0,'start') value", [id]));
      let session = createWholeClassMockSession(bank, { sessionId: id, studentId, itemCount: cap, routingPolicy });
      let result = check(await save(db, id, 'entry', 0, session.run.plan, null));
      const lease = cap === 15 ? check(await batch(db, id, 'bootstrap', null, [])).run.offlineLeaseId : null;
      if (cap === 15) assert.ok(lease);
      let rejectedStale = false;
      while (result.run.status !== 'completed') {
        const index = result.run.responses.length;
        const item = session.rounds[index];
        const correct = cap === 40 ? item.domainId !== 'phonics' : index % 10 < 6;
        const response = { questionId: item.id, responseStatus: 'answered', supportUsed: false,
          selected: correct ? item.answer : wrongAnswer(item),
          audioDelivery: Object.fromEntries(item.requiredAudioPaths.map(path => [path, 'completed'])) };
        const next = submitWholeClassMockAnswer(session, item, response);
        if (lease && index === 2) {
          const expectedRevision = result.run.revision;
          const requests = [
            { type: 'event', requestId: `show-${index}`, questionId: item.id, event: 'presented' },
            { type: 'save', requestId: `answer-${index}`, expectedRevision, plan: null, response },
          ];
          if (!sameLiteracyMockPlan(next.run.plan, result.run.plan)) {
            requests.push({ type: 'save', requestId: `plan-${index}`, expectedRevision: expectedRevision + 1, plan: next.run.plan });
          }
          result = check(await batch(db, id, 'offline-resume', lease, requests));
          assert.deepEqual(result.acknowledged, requests.map(request => request.requestId));
          assert.deepEqual(check(await batch(db, id, 'offline-resume', lease, requests)), { ...result, duplicate: true });
        } else {
          check(await present(db, id, item.id, `show-${index}`));
          result = check(await save(db, id, `answer-${index}`, result.run.revision, null, response));
          const placeholder = session.byId.get(result.run.plan.itemIds[index + 1]);
          const desired = next.rounds[index + 1];
          if (!rejectedStale && placeholder && desired && placeholder.domainId === desired.domainId && placeholder.adaptiveAreaBand !== desired.adaptiveAreaBand) {
            assert.equal((await present(db, id, placeholder.id, 'stale-placeholder')).error, 'invalid_adaptation');
            rejectedStale = true;
          }
          if (!sameLiteracyMockPlan(next.run.plan, result.run.plan)) {
            result = check(await save(db, id, `plan-${index}`, result.run.revision, next.run.plan, null));
          }
        }
        assert.equal(result.run.responses.at(-1).isCorrect, correct);
        assert.deepEqual(result.run.responses.map(row => row.questionId), next.run.responses.map(row => row.questionId));
        session = next;
      }
      assert.ok(rejectedStale);
      if (cap === 40) {
        // The session seed can change the bands and operations a child
        // misses. The class planner and database must agree on the exact
        // final item, the reason for stopping and the unused slots.
        const actual = result.run.responses;
        const options = { bank, sessionId:id, contentVersion:version };
        const schedule = literacyMockBoundarySchedule(actual, options);
        assert.deepEqual(actual.map(row => row.itemSnapshot.domainId), schedule.slice(0, cap));
        const sqlStates = await query(db, 'select lp_mock_boundary_state_for_version($1,$2) value',
          [JSON.stringify(actual), version]);
        const jsStates = literacyMockBoundaryState(actual, options);
        for (const [domain, state] of Object.entries(jsStates)) {
          assert.equal(sqlStates[domain].stopReason, state.stopReason, domain);
          assert.equal(sqlStates[domain].answered, state.answered, domain);
        }
        const phonics = actual.filter(r => r.itemSnapshot.domainId === 'phonics');
        assert.ok(phonics.length > 0 && phonics.every(r => r.isCorrect === false));
        if (jsStates.phonics.stopReason === 'repeated_task_misses') {
          const misses = phonics.slice(-3);
          assert.equal(misses.length, 3);
          assert.equal(new Set(misses.map(r => r.itemSnapshot.adaptiveDemand.operation)).size, 1);
          assert.equal(new Set(misses.map(r => r.itemSnapshot.adaptiveAreaBand)).size, 1);
          assert.ok(misses[0].itemSnapshot.adaptiveAreaBand > 0);
        }
      } else {
        assert.equal(result.run.responses.length, cap);
      }
      assert.equal(new Set(result.run.responses.map(row => row.itemSnapshot.domainId)).size, 8);
      check(await query(db, "select teacher_control_literacy_mock_session($1,'collect',$2,'collect') value", [id, started.session.mock.revision]));
      const report = check(await query(db, 'select teacher_get_literacy_mock_report($1) value', [id]));
      assert.deepEqual(report.members[0].run.responses.map(row => row.questionId), session.run.responses.map(row => row.questionId));
      t.diagnostic(`${result.run.responses.length} of ${cap} canonical ${version} answers with the same Teach and pupil route`);
      await db.query('delete from literacy_mock_events where student_id=$1', [studentId]);
      await db.query('delete from literacy_mock_runs where student_id=$1', [studentId]);
    }
  } finally { await db.close(); }
});
