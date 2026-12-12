import { readAssessmentDraft, writeAssessmentDraft, removeAssessmentDraft } from './assessmentDraftStorage.js';
import { literacyMockBoundaryLimits } from '../policy/literacyMockBoundaryPolicy.js';
import { isLiteracyItemEligible } from '../policy/literacyItemEligibility.js';

import { MOCK_OUTBOX_SCHEMA, MOCK_OUTBOX_REQUEST_LIMIT, mockOutboxKey, readMockOutboxRecord, validMockOutbox } from "./literacyMockFocusCache.js";
export { MOCK_OUTBOX_SCHEMA, MOCK_OUTBOX_REQUEST_LIMIT, mockOutboxKey, readCachedMockFocus } from "./literacyMockFocusCache.js";

export const MOCK_V5_DELIVERY_REQUEST_LIMIT = 12;
const clone = value => structuredClone(value);
const answer = value => ({ questionId:value.questionId, responseStatus:value.responseStatus, selected:value.selected ?? null });
const storageFor = storage => storage || globalThis.localStorage;
const retainedRecords = new WeakMap();

export function readMockOutbox(studentId, sessionId, storage) {
  const record = readMockOutboxRecord(studentId, sessionId, storage);
  if (!record) return null;
  retainedRecords.set(record.value, record.serialized);
  return record.value;
}

/** Polls and mutation receipts can arrive out of order. Only the server may
 * revise assistance/familiarity annotations on an otherwise immutable answer. */
export function mockRunExtends(previous, incoming) {
  if (!incoming || !Number.isInteger(incoming.revision) || !Array.isArray(incoming.responses)) return false;
  if (!previous) return true;
  return incoming.assignmentId === previous.assignmentId && incoming.studentId === previous.studentId
    && incoming.contentVersion === previous.contentVersion && incoming.plan?.seed === previous.plan?.seed
    && incoming.revision >= previous.revision && (incoming.eventRevision || 0) >= (previous.eventRevision || 0)
    && (previous.status !== 'completed' || incoming.status === 'completed')
    && incoming.responses.length >= previous.responses.length
    && previous.responses.every((row,index) => JSON.stringify(answer(row)) === JSON.stringify(answer(incoming.responses[index])))
    && (incoming.revision > previous.revision || JSON.stringify(incoming.plan?.itemIds) === JSON.stringify(previous.plan?.itemIds));
}

// Compact focus polls and batch receipts can carry different session revisions.
export function latestMockSettings(previous, incoming) {
  if (!incoming) return previous;
  if (!previous) return incoming;
  if (incoming.revision < previous.revision || (incoming.revision === previous.revision
    && Date.parse(incoming.server_now) < Date.parse(previous.server_now))) return previous;
  return previous.routing_policy && !incoming.routing_policy ? { ...incoming, routing_policy:previous.routing_policy } : incoming;
}

/** Verify durable readback before allowing the child to leave the current question. */
export function writeMockOutbox(value, storage, expected = value) {
  if (!validMockOutbox(value,value?.studentId,value?.sessionId)) return false;
  try {
    const target = storageFor(storage), key = mockOutboxKey(value.studentId,value.sessionId);
    const stored = target.getItem(key);
    // The sitting's Web Lock serializes writers. The revision also rejects a
    // stale in-memory queue when an older tab or privacy cleanup changes storage.
    const retained = retainedRecords.get(expected);
    if (stored === null ? retained || expected?.storageRevision : stored !== (retained || JSON.stringify(expected))) return false;
    const storageRevision = globalThis.crypto.randomUUID();
    const serialized = JSON.stringify({ ...value, storageRevision });
    if (serialized.length > 3 * 1024 * 1024 || !writeAssessmentDraft(key,serialized,value.studentId,target)
      || readAssessmentDraft(key,value.studentId,target) !== serialized) return false;
    value.storageRevision = storageRevision;
    retainedRecords.set(value, serialized);
    return true;
  } catch { return false; }
}

export function createMockOutbox({ studentId, sessionId, run, mock, focusSession, mediaItemIds = [], receivedAt = new Date().toISOString() }) {
  const focus = Object.fromEntries(['id','class_id','teacher_id','target','status','content_version','resolved_config','started_at','expires_at']
    .filter(key => focusSession?.[key] !== undefined).map(key => [key,clone(focusSession[key])]));
  const value = { schemaVersion:MOCK_OUTBOX_SCHEMA, studentId, sessionId, serverRun:clone(run), run:clone(run),
    mock:clone(mock), focusSession:focus, mediaItemIds:clone(mediaItemIds), requests:[], lastServerContactAt:receivedAt };
  if (!validMockOutbox(value,studentId,sessionId)) throw new Error('Invalid initial device record');
  return value;
}

/** A local projection is never a server receipt or teacher-visible result. */
export function projectMockMutation(run, request, { item, isCorrect, itemCount, occurredAt = new Date().toISOString() } = {}) {
  const next = clone(run);
  if (request.type === 'event') {
    if (!item || request.questionId !== item.id || !['presented','help_requested','help_cancelled'].includes(request.event)) throw new Error('Invalid local event');
    next.eventRevision = (next.eventRevision || 0) + 1;
    if (request.event === 'presented') {
      next.presentations ||= [];
      if (!next.presentations.some(value => value.questionId === item.id)) next.presentations.push({ questionId:item.id,
        skillId:item.skillId, domainId:item.domainId, level:item.level, itemSnapshot:clone(item), clientOccurredAt:occurredAt });
    } else {
      next.helpRequests ||= [];
      let help = next.helpRequests.find(value => value.questionId === item.id);
      if (!help) { help = { questionId:item.id }; next.helpRequests.push(help); }
      help.localOnly = true;
      help.status = request.event === 'help_requested' ? 'pending' : 'cancelled';
      help.pending = request.event === 'help_requested';
      help.helpRequested ||= request.event === 'help_requested';
      help.helpCancelled ||= request.event === 'help_cancelled';
    }
    return next;
  }
  if (request.expectedRevision !== next.revision) throw new Error('Invalid local revision');
  if (request.plan) {
    const variable = ['literacy-mock-v9','literacy-mock-v10','literacy-mock-v11','literacy-mock-v12','literacy-mock-v13','literacy-mock-v14','literacy-mock-v15','literacy-mock-v16','literacy-mock-v17','literacy-mock-v18'].includes(next.contentVersion);
    if (request.plan.seed !== next.plan.seed || !Array.isArray(request.plan.itemIds)
      || (variable ? request.plan.itemIds.length < next.responses.length || request.plan.itemIds.length > (itemCount ?? literacyMockBoundaryLimits(next.contentVersion).maximum)
        || next.status === 'completed' && request.plan.itemIds.length !== next.plan.itemIds.length : request.plan.itemIds.length !== next.plan.itemIds.length)
      || next.responses.some((value,index) => request.plan.itemIds[index] !== value.questionId)
      || variable && (next.presentations || []).some(value => {
        const index = next.plan.itemIds.indexOf(value.questionId);
        if (index < 0 || request.plan.itemIds[index] === value.questionId) return false;
        const snapshot = value.itemSnapshot || value;
        const paths = [...(snapshot.requiredAudioPaths || []), ...(snapshot.requiredImagePaths || [])].map(path => path.split('#')[0]);
        const failed = (next.mediaFailures || []).some(failure => failure.questionId === value.questionId
          || failure.failedMediaPaths?.some(path => paths.includes(path.split('#')[0])));
        return !failed && isLiteracyItemEligible(value);
      })) throw new Error('Invalid local plan prefix');
    next.plan = clone(request.plan);
  }
  if (request.response) {
    const response = request.response;
    if (!item || response.questionId !== item.id || next.plan.itemIds[next.responses.length] !== item.id
      || (response.responseStatus === 'answered' && typeof isCorrect !== 'boolean')
      || !['answered','media_failed','skipped'].includes(response.responseStatus)) throw new Error('Invalid local response');
    const helped = next.helpRequests?.find(value => value.questionId === item.id);
    if (helped?.status === 'pending') throw new Error('Assistance has not been resolved');
    const supported = response.supportUsed === true || helped?.assistanceType === 'answer';
    const saved = { ...clone(response), skillId:item.skillId, domainId:item.domainId, level:item.level,
      itemSnapshot:clone(item), isCorrect:response.responseStatus === 'answered' ? isCorrect : null,
      supportUsed:supported, evidenceType:response.responseStatus !== 'answered' ? 'unscored' : supported ? 'supported' : 'independent',
      clientOccurredAt:occurredAt, localOnly:true };
    if (response.responseStatus === 'media_failed') { next.mediaFailures ||= []; next.mediaFailures.push(saved); }
    else next.responses.push(saved);
  }
  next.revision += 1;
  next.status = next.responses.length === next.plan.itemIds.length ? 'completed' : 'running';
  return next;
}

export function appendMockOutbox(value, request, projectionOptions, storage) {
  if (!value || value.requests.length >= MOCK_OUTBOX_REQUEST_LIMIT || !request.requestId
    || value.requests.some(row => row.requestId === request.requestId)) throw new Error('Invalid device queue request');
  const run = projectMockMutation(value.run,request,{...projectionOptions,itemCount:value.mock.item_count});
  const next = { ...value, run, requests:[...value.requests,clone(request)] };
  if (projectionOptions?.additionalMediaItemIds?.length) {
    const extra = projectionOptions.additionalMediaItemIds;
    if (!request.plan || extra.some(id => !request.plan.itemIds.includes(id))) throw new Error('Invalid replacement media reserve');
    next.mediaItemIds = [...new Set([...value.mediaItemIds, ...extra])];
  }
  if (!writeMockOutbox(next,storage,value)) throw Object.assign(new Error('The iPad could not save this answer.'),{ code:'device_storage_failed' });
  return next;
}

export function prepareMockDelivery(value, { batchId, collectionId = null }, storage) {
  if (value.delivery) return value;
  const requests=['literacy-mock-v5','literacy-mock-v6','literacy-mock-v7','literacy-mock-v8','literacy-mock-v9','literacy-mock-v10','literacy-mock-v11','literacy-mock-v12','literacy-mock-v13','literacy-mock-v14','literacy-mock-v15','literacy-mock-v16','literacy-mock-v17','literacy-mock-v18'].includes(value.run.contentVersion) ? value.requests.slice(0,MOCK_V5_DELIVERY_REQUEST_LIMIT) : value.requests;
  const complete=requests.length===value.requests.length;
  // This is the receipt watermark for the sent prefix. The full local sitting
  // stays intact until every chunk has its own canonical acknowledgement.
  const lastMutation=requests.filter(request=>request.type!=='event').at(-1);
  const nextPlan=requests.filter(request=>request.plan).at(-1)?.plan || value.serverRun.plan;
  const count=value.serverRun.responses.length+requests.filter(request=>request.response && request.response.responseStatus!=='media_failed').length;
  const sentRun=complete ? value.run : {...value.serverRun,plan:nextPlan,
    revision:lastMutation ? lastMutation.expectedRevision+1 : value.serverRun.revision,
    eventRevision:(value.serverRun.eventRevision || 0)+requests.filter(request=>request.type==='event').length,
    responses:value.run.responses.slice(0,count),status:'running'};
  // The receipt watermark needs only ownership/version, revision thresholds,
  // the plan seed and immutable answer identities. Keep full snapshots and
  // presentation/support evidence in run/serverRun, where they remain durable;
  // copying them into every uncertain delivery can exceed the 3 MiB limit.
  const watermark = { contentVersion:sentRun.contentVersion, plan:{seed:sentRun.plan.seed},
    revision:sentRun.revision, eventRevision:sentRun.eventRevision || 0,
    responses:sentRun.responses.map(answer) };
  const next = { ...value, delivery:{ batchId, collectionId:complete ? collectionId : null, leaseId:value.serverRun.offlineLeaseId ?? null,
    sent:clone({studentId:value.studentId,sessionId:value.sessionId,run:watermark,requests,batchId}) } };
  if (!writeMockOutbox(next,storage,value)) throw Object.assign(new Error('The iPad could not retain its delivery request.'),{code:'device_storage_failed'});
  return next;
}

/** All acknowledged requests and every immutable answer must be present before deletion. */
export function verifyMockOutboxReceipt(result, sent) {
  const fail = () => { throw Object.assign(new Error('Device delivery receipt is incomplete.'),{code:'invalid_receipt'}); };
  if (result?.ok !== true || (sent.batchId && result.batchId !== sent.batchId) || result.run?.assignmentId !== sent.sessionId || result.run?.studentId !== sent.studentId
    || result.run?.contentVersion !== sent.run.contentVersion || result.run.plan?.seed !== sent.run.plan.seed
    || !Array.isArray(result.acknowledged) || result.acknowledged.length !== sent.requests.length
    || sent.requests.some((request,index) => result.acknowledged[index] !== request.requestId)
    || !Array.isArray(result.run.responses) || result.run.responses.length < sent.run.responses.length
    || sent.run.responses.some((value,index) => JSON.stringify(answer(value)) !== JSON.stringify(answer(result.run.responses[index])))
    || !Number.isInteger(result.run.revision) || result.run.revision < sent.run.revision
    || !Number.isInteger(result.run.eventRevision) || result.run.eventRevision < (sent.run.eventRevision || 0)) fail();
  for (const request of sent.requests) {
    if (request.type === 'event' && request.event === 'presented' && !result.run.presentations?.some(value => value.questionId === request.questionId)) fail();
    if (request.type === 'event' && request.event !== 'presented') {
      const help=result.run.helpRequests?.find(value=>value.questionId===request.questionId);
      if (!help || (request.event==='help_requested' && help.helpRequested!==true)
        || (request.event==='help_cancelled' && help.helpCancelled!==true)) fail();
    }
    if (request.response?.responseStatus === 'media_failed' && !result.run.mediaFailures?.some(value =>
      value.questionId === request.response.questionId && request.response.failedMediaPaths?.every(path => value.failedMediaPaths?.includes(path)))) fail();
  }
  return result;
}

export function acknowledgeMockOutbox(current, sent, result, projectionFor, storage) {
  verifyMockOutboxReceipt(result,sent);
  if (sent.requests.some((request,index) => current.requests[index]?.requestId !== request.requestId)) throw new Error('Device queue changed owner or prefix');
  const remaining = current.requests.slice(sent.requests.length);
  let run = clone(result.run);
  for (const request of remaining) run = projectMockMutation(run,request,projectionFor(request));
  const next = { ...current, serverRun:clone(result.run), run, requests:remaining, delivery:null, mock:clone(latestMockSettings(current.mock,result.mock)), lastServerContactAt:new Date().toISOString() };
  if (!writeMockOutbox(next,storage,current)) throw Object.assign(new Error('The delivery receipt could not be retained.'),{ code:'device_storage_failed' });
  return next;
}

/** Retire only fully received completed replicas; keep every pending/uncertain queue. */
export function pruneReceivedMockOutboxes({ exceptStudentId, exceptSessionId, storage }={}) {
  const target=storageFor(storage);let removed=0;
  try {
    const keys=Array.from({length:target.length},(_,index)=>target.key(index)).filter(key=>key?.startsWith('lp-mock-outbox:'));
    for (const key of keys) {
      const [,studentId,sessionId]=key.split(':');
      if (!studentId || !sessionId || studentId===exceptStudentId && sessionId===exceptSessionId) continue;
      const box=readMockOutbox(studentId,sessionId,target);
      if (!box || box.requests.length || box.delivery || box.run.status!=='completed' || box.serverRun.status!=='completed'
        || box.run.responses.length!==box.serverRun.responses.length || box.run.responses.some((row,index)=>
          JSON.stringify(answer(row))!==JSON.stringify(answer(box.serverRun.responses[index]))
          || !Number.isFinite(Date.parse(box.serverRun.responses[index].serverReceivedAt)))) continue;
      removeAssessmentDraft(key,target);
      if (target.getItem(key)===null) {removeAssessmentDraft(`lp-mock-pool:${studentId}:${sessionId}`,target);removed++;}
    }
  } catch { /* Storage denial cannot authorize dropping pending work. */ }
  return removed;
}
