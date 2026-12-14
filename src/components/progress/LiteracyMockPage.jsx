import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, SpeakerHigh, CheckCircle } from '@phosphor-icons/react';
import { loadLiteracyMockRuntimeBank, literacyMockTutorialIdsForVersion, scoreLiteracyMockResponse } from '../../data/literacyMockRuntimeBank.js';
import { getStudentLiteracyMockRun, saveStudentLiteracyMockRun, recordLiteracyMockEvent, literacyMockMutationReceiptContext, verifyLiteracyMockMutationReceipt, syncStudentLiteracyMockBatch } from '../../data/literacyMockSessionCore.js';
import { selectLiteracyMockPlan, selectLiteracyMockFreshCheck, adaptPreparedLiteracyMockPlan, replaceFailedLiteracyMockMedia, replaceInvalidLiteracyMockContent, sameLiteracyMockPlan } from '../../utils/literacyMockPlanner.js';
import { readAssessmentDraft, writeAssessmentDraft, removeAssessmentDraft } from '../../utils/assessmentDraftStorage.js';
import { LiteracyMockHeader } from './LiteracyMockHeader.jsx';
import { LiteracyMockQuestion } from './LiteracyMockQuestion.jsx';
import { buildLiteracyExposureIndex, canonicalLiteracyIdentity, getLiteracyExposure, readLiteracyExposures, recordLiteracyExposures } from '../../utils/literacyEvidence.js';
import { useMockAudio } from '../../hooks/useMockAudio.js';
import { MOCK_RUNTIME_INSTRUCTION_AUDIO } from '../../data/generated/literacyMockRuntimeAudio.generated.js';
import { mockControlExample, mockControlType, readLiteracyMockReadiness, recordLiteracyMockReadiness, selectLiteracyMockTutorials } from '../../utils/literacyMockReadiness.js';
import { LITERACY_MOCK_EVIDENCE_VERSIONS, LITERACY_MOCK_CONTINUOUS_ROUTING } from '../../policy/literacyMockVersions.js';
import { literacyItemQualityIssue } from '../../policy/literacyItemEligibility.js';
import { mockRunExtends, latestMockSettings, mockOutboxKey, readMockOutbox, pruneReceivedMockOutboxes, createMockOutbox, writeMockOutbox, appendMockOutbox, prepareMockDelivery, acknowledgeMockOutbox } from '../../utils/literacyMockOutbox.js';
import { warmMockOfflineExecutable } from '../../utils/offlineShell.js';
import { mockOfflineMediaPaths, createMockOfflineMedia } from '../../utils/literacyMockOfflineMedia.js';
import { literacyMockReadingInstructionPath } from '../../utils/literacyMockNarration.js';
import '../../styles/literacy-mock.css';

function MockSoundCheck({ onReady, disabled }) {
  const [selected, setSelected] = useState(false);
  const cue = { path: MOCK_RUNTIME_INSTRUCTION_AUDIO.circle };
  const audio = useMockAudio([cue]);
  const ready = selected && audio.delivery[cue.path] === 'completed';
  return <section className="literacy-mock-welcome">
    <h2>Let’s try the buttons.</h2>
    <p data-child-instruction>Listen. Choose the circle, then tap Next.</p>
    <button type="button" className="literacy-mock-speaker" aria-label="Check my sound" onClick={() => audio.play()}><SpeakerHigh weight="fill" aria-hidden="true"/></button>
    <div className="literacy-mock-warmup" role="group" aria-label="Practice shapes" data-child-choices>
      <button type="button" aria-label="Circle" aria-pressed={selected} onClick={() => setSelected(true)}><span className="literacy-mock-circle"/></button>
      <button type="button" aria-label="Square" aria-pressed={false} onClick={() => setSelected(false)}><span className="literacy-mock-square"/></button>
    </div>
    <p data-child-progress>Button practice · not a test question</p>
    {Object.values(audio.delivery).includes('failed') && <p role="alert">The sound did not load. Ask your teacher, then try the speaker again.</p>}
    <button type="button" className="literacy-mock-next" data-child-primary disabled={!ready || disabled} onClick={onReady}>Next <ArrowRight aria-hidden="true"/></button>
  </section>;
}

const requestId = () => globalThis.crypto?.randomUUID?.() || `mock-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const makeMediaPreparation = (key = null) => ({ key, pending: false, failures: 0, missingCounts: new Map(), retryAt: 0 });
function readPending(key, studentId) { try { return JSON.parse(readAssessmentDraft(key, studentId) || 'null'); } catch { return null; } }
function containsWithdrawnRequest(request, answeredCount, itemIssue) {
  return Boolean(request?.response && (literacyItemQualityIssue(request.response) || itemIssue(request.response.questionId))
    || request?.plan?.itemIds?.slice(answeredCount).some(itemIssue));
}

function OwnedLiteracyMockPage({ studentId, studentName, token, focusSession, client, onContentAvailabilityChange }) {
  const sessionId = focusSession?.id;
  const storageKey = `lp-mock-pending:${studentId}:${sessionId}`;
  const poolKey = `lp-mock-pool:${studentId}:${sessionId}`;
  const [savedPool, setSavedPool] = useState(() => {
    try { const ids = JSON.parse(readAssessmentDraft(poolKey, studentId, globalThis.localStorage)); return Array.isArray(ids) && ids.length ? ids : null; }
    catch { return null; }
  });
  const [bank, setBank] = useState(null);
  const [bankError, setBankError] = useState('');
  const [cached] = useState(() => readMockOutbox(studentId,sessionId));
  const [run, setRun] = useState(cached?.run || null);
  const [mock, setMock] = useState(cached?.mock || focusSession?.mock || null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [pending, setPending] = useState(() => readPending(storageKey, studentId));
  const [ready, setReady] = useState(Boolean(cached));
  const [boxState,setBoxState] = useState(cached);
  const [offlineMedia,setOfflineMedia] = useState(null);
  const [deviceReady, setDeviceReady] = useState(false);
  const [, setMediaRevision] = useState(0);
  const questionPreparation = useRef(makeMediaPreparation());
  const unavailableDirections = useRef(new Set());
  const [confirmedMediaFailure, setConfirmedMediaFailure] = useState(null);
  const [deviceError, setDeviceError] = useState('');
  const [preparationNotice, setPreparationNotice] = useState('');
  // Pause only the blocked preparation. Optional prefetches must never interrupt a usable question.
  const [cacheBlock, setCacheBlock] = useState(null);
  const setupBlocked = cacheBlock === 'setup';
  const [preparationProgress, setPreparationProgress] = useState(0);
  const deliveryRef = useRef(null);
  const device = useRef({ box:cached, media:null, preparing:false, flushing:false, failures:0, retryAt:0, preparationFailures:0, preparationRetryAt:0 });
  const [soundChecked, setSoundChecked] = useState(false);
  const [tutorialIndex, setTutorialIndex] = useState(0);
  const [serverExposures, setServerExposures] = useState([]);
  const [controlReadiness] = useState(() => readLiteracyMockReadiness(studentId));
  const [tutorialMessage, setTutorialMessage] = useState('');
  const [reminderFor, setReminderFor] = useState(null);
  const [tutorialAttempt, setTutorialAttempt] = useState(0);
  const adaptRef = useRef(null);
  const [now, setNow] = useState(() => Date.now());
  const owner = useRef({ active: true, writing: false, pending: readPending(storageKey, studentId), run: cached?.run || null, mock: cached?.mock || null, bank: null, clockOffset: 0, exposures: new Map() });
  const contentCallback = useRef(onContentAvailabilityChange);
  useEffect(() => { contentCallback.current = onContentAvailabilityChange; }, [onContentAvailabilityChange]);
  const [clockOffset, setClockOffset] = useState(0);
  const contentVersion = run?.contentVersion || mock?.content_version || focusSession?.content_version || 'literacy-mock-v1';
  const publishedItems = useMemo(() => new Map(bank?.map(item => [item.id,item])),[bank]);
  const itemIssue = id => literacyItemQualityIssue(publishedItems.get(id) || {id,contentVersion});
  const hasWithdrawnQuestions = Boolean(run?.plan?.itemIds?.slice(run.responses?.length || 0).some(itemIssue));
  const mixedRuntime = ['literacy-mock-v10','literacy-mock-v11','literacy-mock-v12','literacy-mock-v13','literacy-mock-v14','literacy-mock-v15','literacy-mock-v16','literacy-mock-v17','literacy-mock-v18'].includes(contentVersion) && mock?.plan_kind === 'mixed';
  const continuous = mock?.routing_policy === LITERACY_MOCK_CONTINUOUS_ROUTING && mock?.plan_kind === 'mixed';
  const mediaItemIds = boxState?.mediaItemIds || (continuous ? savedPool : null);
  const savePool = useCallback(ids => {
    const retained = writeAssessmentDraft(poolKey,JSON.stringify(ids),studentId,globalThis.localStorage);
    // Timed runs can recover the canonical plan from the server on reload.
    if (!retained && mock?.capabilities?.offlineDelivery) return false;
    setSavedPool(ids);
    return true;
  }, [poolKey,studentId,mock?.capabilities?.offlineDelivery]);

  // A timed sitting can resume on a different browser. Rebuild the same seeded
  // reserve against earlier exposure, then include the canonical frozen prefix.
  useEffect(() => {
    if (!continuous || !bank || !run || boxState) return;
    try {
      if (savedPool?.length) {
        const held = new Set(savedPool);
        const extra = run.plan.itemIds.filter(id => !held.has(id));
        if (extra.length && !savePool([...savedPool,...extra])) throw new Error('pool_storage_failed');
        return;
      }
      const encountered = [...run.responses,...(run.presentations || []),...(run.mediaFailures || [])];
      const current = buildLiteracyExposureIndex({ exposures:encountered });
      const earlier = [...owner.current.exposures.values(),...readLiteracyExposures(studentId)]
        .filter(value => !getLiteracyExposure(value,current).knownFamiliar);
      let ids;
      selectLiteracyMockPlan(bank,{sessionId,studentId,itemCount:mock.item_count,seed:run.plan.seed,
        routingPolicy:mock.routing_policy,exposures:earlier,onOfflineItems:values => { ids=values; }});
      if (!savePool([...new Set([...ids,...run.plan.itemIds])])) throw new Error('pool_storage_failed');
    } catch { setDeviceError('This device could not restore your questions. Your saved answers are safe. Ask your teacher for help.'); }
  },[continuous,bank,run,boxState,savedPool,mock,savePool,sessionId,studentId]);
  const reloadBank = useCallback(async () => {
    setBankError('');
    const runtimeKey = `${contentVersion}:${mixedRuntime}`;
    owner.current.loadingContentVersion = runtimeKey;
    try {
      const items = await loadLiteracyMockRuntimeBank({ contentVersion, mixed:mixedRuntime });
      if (!owner.current.active || owner.current.loadingContentVersion !== runtimeKey) return;
      if (Object.values(literacyMockTutorialIdsForVersion(contentVersion)).some(id => !items.some(item => item.id === id))) throw new Error('missing_practice_media');
      owner.current.bank = items; setBank(items); contentCallback.current?.(true);
    } catch {
      if (owner.current.active) { setBankError('Your questions did not load. Ask your teacher, then try again.'); contentCallback.current?.(false); }
    }
  }, [contentVersion,mixedRuntime]);
  const accept = useCallback(result => {
    if (!owner.current.active) return;
    const received = [...(result.exposures || []), ...(result.run?.responses || []), ...(result.run?.mediaFailures || []), ...(result.run?.presentations || [])];
    const ledger = owner.current.exposures;
    const previousSize = ledger.size;
    for (const value of received) {
      const identity = canonicalLiteracyIdentity(value);
      if (identity.itemId || identity.passageKey || identity.familyId) ledger.set(JSON.stringify(identity), {
        exposureItemId: identity.itemId, exposurePassageKey: identity.passageKey, exposureFamilyId: identity.familyId,
      });
    }
    if (ledger.size !== previousSize) setServerExposures([...ledger.values()]);
    recordLiteracyExposures(studentId, received);
    const settings = latestMockSettings(owner.current.mock,result.mock);
    if (settings && settings !== owner.current.mock) {
      owner.current.mock = settings; setMock(settings);
      if (device.current.box) { const next = { ...device.current.box, mock:settings }; if (writeMockOutbox(next, undefined, device.current.box)) { device.current.box = next; setBoxState(next); } }
      setClockOffset(Date.parse(settings.server_now) - Date.now());
    }
    if (!device.current.box && mockRunExtends(owner.current.run,result.run)) {
      owner.current.run = result.run; setRun(result.run); setReady(true);
    }
  }, [studentId]);
  useEffect(()=>{if (focusSession?.mock?.server_now) accept({mock:focusSession.mock});},[focusSession?.mock,accept]);
  const refresh = useCallback(async () => {
    if (owner.current.polling || device.current.flushing) return;
    const controller = new AbortController();
    owner.current.polling = controller; owner.current.lastPollAt=Date.now();
    let timeout;
    try {
      const result = await Promise.race([
        getStudentLiteracyMockRun({ client, token, sessionId, signal: controller.signal }),
        new Promise((_, reject) => { timeout = setTimeout(() => { controller.abort(); reject(new Error('read_timeout')); }, 10000); })
      ]);
      if (!owner.current.active) return;
      if (!result?.ok) {
        if (result?.ok===false && ['invalid_session','assignment_not_found','assessment_finished'].includes(result.error) && device.current.box) setDeviceError('Your answers are safe on this iPad. Ask your teacher to check this session.');
        throw new Error(result?.error || 'unavailable');
      }
      accept(result); setConnected(true); setLoading(false);
      if (device.current.box && !device.current.box.requests.length && !device.current.box.delivery
        && mockRunExtends(device.current.box.serverRun,result.run)) {
        const next = { ...device.current.box, run:result.run, serverRun:result.run, mock:owner.current.mock,
          lastServerContactAt:new Date().toISOString() };
        if (writeMockOutbox(next, undefined, device.current.box)) { device.current.box=next; setBoxState(next); owner.current.run=next.run; setRun(next.run); }
      }
      void deliveryRef.current?.();
    } catch { if (owner.current.active) { setConnected(false); setLoading(false); } }
    finally { clearTimeout(timeout); if (owner.current.polling === controller) owner.current.polling = null; }
  }, [client, token, sessionId, accept]);
  useEffect(() => {
    const lifetime = owner.current; lifetime.active = true;
    queueMicrotask(() => void reloadBank());
    queueMicrotask(() => void refresh()); const interval = setInterval(() => {
      setNow(Date.now());
      const urgent=owner.current.mock?.collection_id || owner.current.run?.helpRequests?.some(row=>row.status==='pending');
      const delay=device.current.box && owner.current.mock?.delivery_mode!=='live' && !urgent ? 15000 : 2000;
      if (Date.now()-(owner.current.lastPollAt || 0)>=delay) void refresh();
    }, 2000);
    window.addEventListener('online', refresh);
    return () => { lifetime.active = false; lifetime.polling?.abort(); clearInterval(interval); window.removeEventListener('online', refresh); };
  }, [refresh, reloadBank]);

  const projectionFor = useCallback(request => {
    const item = owner.current.bank?.find(value => value.id === (request.questionId || request.response?.questionId));
    return { item, isCorrect:request.response?.responseStatus === 'answered' ? scoreLiteracyMockResponse(item,request.response.selected) : undefined };
  },[]);
  const flushDevice = useCallback(async () => {
    const current = device.current, state = owner.current.mock;
    if (!owner.current.active || current.flushing || !current.box || (!current.media && !state?.collection_id) || Date.now()<current.retryAt) return;
    const urgent = current.box.run.status === 'completed' || state?.collection_id || current.box.requests.some(row=>row.event==='help_requested' || row.event==='help_cancelled');
    if (!current.box.delivery && (!current.box.requests.length && !state?.collection_id || state?.delivery_mode !== 'live' && !urgent)) return;
    if (!current.box.delivery && state?.collection_id && current.box.serverRun.collectionAckId === state.collection_id && !current.box.requests.length) return;
    current.flushing=true;
    // A full progress snapshot can be as large as the upload receipt. Give
    // durable answer delivery the slow link; the session follower still
    // receives lightweight teacher controls while this transfer is active.
    owner.current.polling?.abort();
    const controller=new AbortController(); let timer; let delivered=false;
    current.deliveryController = controller;
    try {
      current.box=prepareMockDelivery(current.box,{batchId:requestId(),collectionId:state?.collection_id || null});
      const delivery=current.box.delivery;
      const result=await Promise.race([
        syncStudentLiteracyMockBatch({client,token,sessionId,batchId:delivery.batchId,leaseId:delivery.leaseId,
          requests:delivery.sent.requests,collectionId:delivery.collectionId,signal:controller.signal}),
        new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('delivery_timeout'));},30000);})
      ]);
      if (!owner.current.active) return;
      current.box=acknowledgeMockOutbox(current.box,delivery.sent,result,projectionFor);
      setBoxState(current.box); owner.current.run=current.box.run; setRun(current.box.run); accept(result); setConnected(true);
      current.failures=0; current.retryAt=0; delivered=true;
    } catch (failure) {
      current.failures++; current.retryAt=Date.now()+Math.min(30000,1000*2**Math.min(current.failures,5));
      if (failure.code==='device_storage_failed' && owner.current.active) setDeviceError('This iPad could not save your work. Keep it open and ask your teacher for help.');
      // Uncertain delivery retains the exact batch and all newer answers.
    } finally { clearTimeout(timer); current.flushing=false; current.deliveryController=null; if(delivered && current.box?.requests.length) setTimeout(()=>deliveryRef.current?.(),0); }
  },[client,token,sessionId,projectionFor,accept]);
  useEffect(()=>{deliveryRef.current=flushDevice;},[flushDevice]);
  useEffect(() => {
    if (setupBlocked || !run || !bank || !mock?.capabilities?.offlineDelivery || pending || device.current.media || device.current.preparing || Date.now() < device.current.preparationRetryAt) return undefined;
    const current=device.current, controller=new AbortController(); current.preparing=true;
    current.preparationController=controller;
    let timer, media;
    (async () => {
      try {
        let box=current.box;
        const ids=box?.mediaItemIds || savedPool;
        if (!Array.isArray(ids) || !ids.length || run.plan.itemIds.some(id=>!ids.includes(id))) throw new Error('device_pool_missing');
        if (!box) {
          pruneReceivedMockOutboxes({exceptStudentId:studentId,exceptSessionId:sessionId});
          const lease=await Promise.race([
            syncStudentLiteracyMockBatch({client,token,sessionId,batchId:`device-ready:${run.plan.seed}`,requests:[],signal:controller.signal}),
            new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('lease_timeout'));},10000);})
          ]);
          clearTimeout(timer);
          if (!owner.current.active || controller.signal.aborted) return;
          if (!lease?.ok || lease.run?.studentId!==studentId || lease.run?.assignmentId!==sessionId || !lease.run.offlineLeaseId) throw new Error('lease_unconfirmed');
          box=createMockOutbox({studentId,sessionId,run:lease.run,mock:lease.mock,mediaItemIds:ids,
            focusSession:{...focusSession,expires_at:lease.run.offlineLeaseExpiresAt}});
          if (!writeMockOutbox(box)) throw Object.assign(new Error('device_storage_failed'),{code:'device_storage_failed'});
          current.box=box; setBoxState(box);
        }
        let lastProgress=0;
        const progress=value=>{if(owner.current.active && Date.now()-lastProgress>=250){lastProgress=Date.now();setPreparationProgress(value);}};
        await warmMockOfflineExecutable({contentVersion,mixed:mixedRuntime,signal:controller.signal,onProgress:state=>progress(Math.round(20*state.completed/state.total))});
        const mediaIds=new Set([...ids,...Object.values(literacyMockTutorialIdsForVersion(contentVersion))]);
        const mediaItems=bank.filter(item=>mediaIds.has(item.id));
        const extraInstructions = mediaItems.map(literacyMockReadingInstructionPath).filter(Boolean);
        media=await createMockOfflineMedia(mockOfflineMediaPaths(mediaItems,extraInstructions),{signal:controller.signal,contentVersion});
        if (!owner.current.active || controller.signal.aborted) { media.dispose(); return; }
        current.media=media; current.preparationFailures=0; current.preparationRetryAt=0; setPreparationNotice(''); setOfflineMedia(media); setBoxState(current.box); owner.current.run=current.box.run; setRun(current.box.run); setReady(true); setLoading(false); setDeviceReady(true);
      } catch (failure) {
        media?.dispose();
        if (failure.name === 'QuotaExceededError') {
          if (owner.current.active) {
            setPreparationNotice('');
            setLoading(false);
            setCacheBlock('setup');
          }
          return;
        }
        if (owner.current.active && failure.code==='device_storage_failed') setDeviceError('This iPad could not save your work. Keep it open and ask your teacher for help.');
        current.preparationFailures++;
        current.preparationRetryAt=Date.now()+Math.min(30000,1000*2**Math.min(current.preparationFailures,5));
        if (owner.current.active && current.preparationFailures>=3) setPreparationNotice('The pictures or sounds are not ready yet. Your work is safe. Keep this iPad open and ask your teacher.');
        // Retry quietly; no question opens before its exact media and durable lease are retained.
      } finally { clearTimeout(timer); current.preparing=false; }
    })();
    return undefined;
  },[bank,run,mock,pending,client,token,sessionId,studentId,focusSession,contentVersion,mixedRuntime,now,savedPool,setupBlocked]);
  useEffect(() => {
    const timer=setInterval(()=>{
      void deliveryRef.current?.();
    },2000);
    const wake=()=>{device.current.retryAt=0;void deliveryRef.current?.();};
    window.addEventListener('online',wake);
    return ()=>{clearInterval(timer);window.removeEventListener('online',wake);};
  },[]);
  useEffect(()=>()=>{device.current.preparationController?.abort();device.current.deliveryController?.abort();device.current.media?.dispose();},[]);

  async function mutate(mutation, { additionalMediaItemIds = [] } = {}) {
    if (!owner.current.active || owner.current.writing) return;
    if (mutation && device.current.box && device.current.media) {
      try {
        if (additionalMediaItemIds.length) {
          const extra = new Set(additionalMediaItemIds);
          const items = owner.current.bank.filter(candidate => extra.has(candidate.id));
          if (!device.current.media.admit(mockOfflineMediaPaths(items, items.map(literacyMockReadingInstructionPath).filter(Boolean)))) {
            setDeviceError('No replacement question fits this iPad. Your saved answers are safe. Ask your teacher for help.');
            return;
          }
        }
        const item = owner.current.bank?.find(value => value.id === (mutation.questionId || mutation.response?.questionId));
        const next = appendMockOutbox(device.current.box, mutation, { item, additionalMediaItemIds,
          isCorrect:mutation.response?.responseStatus === 'answered' ? scoreLiteracyMockResponse(item,mutation.response.selected) : undefined });
        device.current.box=next; setBoxState(next); owner.current.run=next.run; setRun(next.run); setError('');
        void deliveryRef.current?.();
      } catch (failure) { setDeviceError(failure.code==='device_storage_failed' ? 'This iPad could not save your work. Keep it open and ask your teacher for help.' : 'This question needs your teacher’s help. Your saved answers are safe.'); }
      return;
    }
    if (!mutation && containsWithdrawnRequest(owner.current.pending, owner.current.run?.responses?.length || 0, itemIssue)
      && !owner.current.mock?.capabilities?.contentQuarantineRepair) {
      setError('A question is being checked. Your saved answers are safe.');
      return;
    }
    owner.current.writing = true; setBusy(true); setError('');
    const request = mutation ? { ...mutation, receiptContext: literacyMockMutationReceiptContext(owner.current.run, contentVersion) } : owner.current.pending;
    owner.current.pending = request; setPending(request);
    // The request is scoped to the learner and assignment, contains no token,
    // and is replayed byte-for-byte after an uncertain network result.
    try { writeAssessmentDraft(storageKey, JSON.stringify(request), studentId); } catch { /* The server receipt remains the source of truth. */ }
    try {
      let saveTimeout;
      let result;
      try {
        result = await Promise.race([
          request.type === 'event' ? recordLiteracyMockEvent({ client, token, sessionId, ...request }) : saveStudentLiteracyMockRun({ client, token, sessionId, ...request }),
          new Promise((_, reject) => { saveTimeout = setTimeout(() => reject(new Error('save_timeout')), 10000); })
        ]);
      } finally { clearTimeout(saveTimeout); }
      if (!owner.current.active) return;
      if (result?.ok === false) {
        accept(result);
        adaptRef.current = null;
        owner.current.pending = null; setPending(null); try { removeAssessmentDraft(storageKey); } catch { /* no durable local entry */ }
        await refresh();
        setError(['assessment_finished', 'assessment_not_running'].includes(result?.error) ? '' : request.type === 'event'
          ? 'Your question status was not saved. Check with your teacher, then try again.'
          : request.response ? 'Your answer was not saved. Check with your teacher, then try again.'
            : 'Your questions could not be updated. Check with your teacher, then try again.');
        return;
      }
      verifyLiteracyMockMutationReceipt(result, request, { sessionId, studentId, contentVersion });
      if (continuous && savedPool && request.plan) {
        const reserved = new Set(savedPool);
        const added = request.plan.itemIds.filter(id => !reserved.has(id));
        if (added.length && !savePool([...savedPool,...added])) throw new Error('pool_storage_failed');
      }
      accept(result);
      owner.current.pending = null; setPending(null); try { removeAssessmentDraft(storageKey); } catch { /* server receipt already verified */ }
      if (request.response && result.run?.plan?.seed) {
        try { removeAssessmentDraft(`lp-mock-selection:${result.run.plan.seed}:${request.response.questionId}`); } catch { /* receipt is authoritative */ }
      }
      setConnected(true);
    } catch {
      if (owner.current.active) { setConnected(false); setError('Your work is waiting to save. Reconnect, then tap Try again.'); }
    } finally {
      owner.current.writing = false;
      if (owner.current.active) setBusy(false);
    }
  }
  function retryRejected() {
    setError(''); adaptRef.current = null; void refresh();
  }
  async function register() {
    try {
      let offlineIds=[];
      const options = { sessionId, studentId, itemCount: mock.item_count, routingPolicy: mock.routing_policy, onOfflineItems:ids=>{offlineIds=ids;}, exposures: [...owner.current.exposures.values(), ...readLiteracyExposures(studentId)] };
      const fresh = mock.plan_kind === 'fresh_check' ? selectLiteracyMockFreshCheck(bank, { ...options, focus: mock.focus, eligibleItemIds: mock.candidate_item_ids }) : null;
      if (fresh?.unavailable) throw new Error('fresh_items_unavailable');
      const plan = fresh?.plan || selectLiteracyMockPlan(bank, options);
      if (continuous || mock.capabilities?.offlineDelivery) {
        pruneReceivedMockOutboxes({exceptStudentId:studentId,exceptSessionId:sessionId});
        const ids = offlineIds.length ? offlineIds : plan.itemIds;
        if (!savePool(ids)) throw new Error('device_storage_failed');
      }
      setReady(true);
      await mutate({ requestId: requestId(), expectedRevision: 0, plan, response: null });
    } catch { setBankError('There are not enough new questions for this check. Ask your teacher to choose a different check. Your saved answers are safe.'); }
  }
  async function submit(response) {
    const latest = owner.current.run;
    if (!latest || owner.current.pending || (!connected && !deviceReady) || literacyItemQualityIssue(response) || itemIssue(response.questionId)) return;
    if (response.responseStatus === 'media_failed' && latest.mediaFailures?.some(row => row.questionId === response.questionId)) return;
    await mutate({ requestId: requestId(), expectedRevision: latest.revision, plan: null, response });
  }
  function recordEvent(question, event) {
    if (!mock?.capabilities?.presentationReceipts) return;
    if (event === 'presented' && owner.current.run?.presentations?.some(value => value.questionId === question.id)) return;
    void mutate({ type: 'event', requestId: requestId(), questionId: question.id, event });
  }
  const availableBank=useMemo(()=>{if(!bank || !mediaItemIds)return bank;const ids=new Set(mediaItemIds);return bank.filter(candidate=>ids.has(candidate.id));},[bank,mediaItemIds]);
  // Repair withdrawn content and unavailable media before adapting. Neither changes a saved
  // answer or advances the child; the server must accept the plan before display.
  const {adaptivePlan,additionalMediaItemIds,mediaUnavailable,contentUnavailable,capacityUnavailable}=useMemo(()=>{
    let adaptivePlan = null;
    let additionalMediaItemIds = [];
    let mediaUnavailable = false;
    let contentUnavailable = false;
    let capacityUnavailable = false;
    if (bank && run && (!continuous || mediaItemIds) && mock?.state === 'running' && run.status !== 'completed') {
    try {
      const repairBank = mock.plan_kind === 'fresh_check' ? availableBank.filter(candidate => mock.candidate_item_ids?.includes(candidate.id)) : availableBank;
      const exposures = [...serverExposures, ...readLiteracyExposures(studentId)];
      const options = {exposures, routingPolicy:mock.routing_policy};
      const canExpand = connected && (deviceReady || continuous && !mock.capabilities?.offlineDelivery)
        && globalThis.navigator?.onLine !== false && mediaItemIds && mock.plan_kind === 'mixed';
      let replacementBank = repairBank;
      let contentReplacement = hasWithdrawnQuestions && !mock?.capabilities?.contentQuarantineRepair
        ? { plan:run.plan, unavailable:true }
        : replaceInvalidLiteracyMockContent(repairBank, run.plan, run.responses, run.mediaFailures || [], run.presentations || [], options);
      if (contentReplacement.unavailable && continuous && canExpand && mock.capabilities?.contentQuarantineRepair) {
        replacementBank=bank;
        contentReplacement=replaceInvalidLiteracyMockContent(bank,run.plan,run.responses,run.mediaFailures || [],run.presentations || [],options);
      }
      contentUnavailable = contentReplacement.unavailable;
      if (!contentUnavailable) {
        let replacement = replaceFailedLiteracyMockMedia(replacementBank, contentReplacement.plan, run.responses, run.mediaFailures || [], run.presentations || [], options);
        if (replacement.unavailable && canExpand && replacementBank !== bank) {
          replacementBank=bank;
          replacement=replaceFailedLiteracyMockMedia(bank,contentReplacement.plan,run.responses,run.mediaFailures || [],run.presentations || [],options);
        }
        if (!replacement.unavailable && replacementBank !== repairBank) {
          const reserved = new Set(mediaItemIds);
          additionalMediaItemIds = replacement.plan.itemIds.filter(id => !reserved.has(id));
        }
        mediaUnavailable = replacement.unavailable;
        // Persist a same-level content/media repair before evaluating later
        // assistance. Neither kind of invalid evidence changes task demand.
        const repairNeeded = !sameLiteracyMockPlan(replacement.plan, run.plan);
        if (!mediaUnavailable) {
          if (mock.plan_kind === 'fresh_check' || repairNeeded) adaptivePlan = replacement.plan;
          else {
            const adapted = adaptPreparedLiteracyMockPlan(repairBank, run, {
              ...options, resetUnsupported: run.presentationTracking === true, itemCount: mock.item_count, sessionId,
            }, canExpand ? bank : null);
            adaptivePlan = adapted.plan;
            additionalMediaItemIds = adapted.additionalMediaItemIds;
          }
        }
      }
    } catch (failure) { if (hasWithdrawnQuestions) contentUnavailable = true; else if (failure.code === 'mock_fresh_capacity') capacityUnavailable = true; else mediaUnavailable = true; }
    }
    return {adaptivePlan,additionalMediaItemIds,mediaUnavailable,contentUnavailable,capacityUnavailable};
  },[bank,availableBank,run,mock,hasWithdrawnQuestions,serverExposures,studentId,sessionId,connected,deviceReady,mediaItemIds,continuous]);
  const adaptationNeeded = Boolean(adaptivePlan && !sameLiteracyMockPlan(adaptivePlan, run.plan));
  useEffect(() => {
    if (!adaptationNeeded || (!connected && !deviceReady) || (mock?.capabilities?.offlineDelivery && !deviceReady) || pending || busy || error || adaptRef.current === run.revision) return;
    adaptRef.current = run.revision;
    void mutate({ requestId: requestId(), expectedRevision: run.revision, plan: adaptivePlan, response: null }, { additionalMediaItemIds });
  });
  const clockFinished = mock?.state === 'running' && Date.parse(mock.deadline_at) <= now + clockOffset;
  const finished = mock?.state === 'completed' || run?.status === 'completed';
  const itemIndex = run?.responses?.length || 0;
  const item = bank?.find(candidate => candidate.id === run?.plan?.itemIds?.[itemIndex]);
  const planKind = mock?.plan_kind;
  const candidates = mock?.candidate_item_ids;
  const tutorials = useMemo(() => bank
    ? selectLiteracyMockTutorials(bank, literacyMockTutorialIdsForVersion(contentVersion),
      { plan_kind: planKind, candidate_item_ids: candidates }, controlReadiness)
    : [], [bank, contentVersion, planKind, candidates, controlReadiness]);
  const example = useMemo(() => item && mockControlExample(
    publishedItems.get(literacyMockTutorialIdsForVersion(contentVersion)[item.format]), item
  ), [item, publishedItems, contentVersion]);
  const reminder = item && reminderFor === item.id && example;
  const tutorial = reminder || (soundChecked && !run && !ready ? tutorials[tutorialIndex] : null);
  const mediaTarget = tutorial || item;
  const currentMediaPaths = useMemo(() => mediaTarget ? mockOfflineMediaPaths([mediaTarget]) : [], [mediaTarget]);
  const skippedMediaPaths = useMemo(() => new Set((run?.mediaFailures || [])
    .flatMap(failure => (failure.failedMediaPaths || []).map(path => path.split('#')[0]))), [run?.mediaFailures]);
  const readingInstruction = mediaTarget && literacyMockReadingInstructionPath(mediaTarget);
  const includeLayoutInstruction = !mock?.capabilities?.offlineDelivery || !readingInstruction || Boolean(offlineMedia?.has([readingInstruction]));
  const currentMediaReady = !mock?.capabilities?.offlineDelivery || Boolean(offlineMedia?.has(currentMediaPaths));
  const questionBlocked = !currentMediaReady && cacheBlock === mediaTarget?.id;
  const missingCurrentPath = !currentMediaReady && mediaTarget?.id === confirmedMediaFailure?.key ? confirmedMediaFailure?.path : null;
  useEffect(() => {
    if (!offlineMedia || !mediaTarget || adaptationNeeded || finished || questionBlocked) return;
    const key=mediaTarget.id;
    if (questionPreparation.current.key !== key) questionPreparation.current = makeMediaPreparation(key);
    const preparation = questionPreparation.current;
    if (!missingCurrentPath && !offlineMedia.has(currentMediaPaths) && !preparation.pending && Date.now() >= preparation.retryAt) {
      preparation.pending=true;
      void offlineMedia.ensure(currentMediaPaths,{priority:2}).then(()=>{
        if (owner.current.active && questionPreparation.current === preparation) {
          Object.assign(preparation, makeMediaPreparation(key));
          setMediaRevision(value=>value+1);
        }
      }).catch(failure=>{
        if (!owner.current.active || questionPreparation.current !== preparation) return;
        if (failure.name === 'QuotaExceededError') {
          setCacheBlock(key);
          return;
        }
        preparation.failures++;
        preparation.retryAt=Date.now()+Math.min(30000,1000*2**Math.min(preparation.failures,5));
        const missing = failure.missingPath;
        if (currentMediaPaths.includes(missing) && !offlineMedia.has([missing])) {
          const count = (preparation.missingCounts.get(missing) || 0) + 1;
          preparation.missingCounts.set(missing, count);
          if (count >= 2) setConfirmedMediaFailure({ key, path: missing });
        }
      }).finally(()=>{preparation.pending=false;});
    }
    // Keep the next planned questions ahead of unused alternatives. Selection
    // still uses the complete authorized bank, regardless of what is cached.
    if (readingInstruction && !unavailableDirections.current.has(readingInstruction) && !offlineMedia.has([readingInstruction])) {
      void offlineMedia.ensure([readingInstruction],{priority:1}).catch(failure=>{
        if (failure.missingPath === readingInstruction) unavailableDirections.current.add(readingInstruction);
      });
    }
    const nextIds=new Set(run.plan.itemIds.slice(itemIndex+1,itemIndex+4));
    const nextItems=bank.filter(value=>nextIds.has(value.id));
    const extras=nextItems.map(literacyMockReadingInstructionPath).filter(Boolean);
    const upcomingPaths=mockOfflineMediaPaths(nextItems,extras).filter(path=>!skippedMediaPaths.has(path) && !unavailableDirections.current.has(path));
    void offlineMedia.ensure(upcomingPaths,{priority:1}).catch(()=>{});
  },[offlineMedia,mediaTarget,currentMediaPaths,adaptationNeeded,finished,run,itemIndex,bank,now,missingCurrentPath,readingInstruction,skippedMediaPaths,questionBlocked]);
  useEffect(() => {
    if (!offlineMedia) return;
    if (finished) { offlineMedia.dispose(); return; }
    if (questionBlocked) return;
    let pending=false, retryAt=0;
    const warm=()=>{
      if (pending || Date.now()<retryAt) return;
      pending=true;
      // A cache miss only waits for its bytes; it cannot alter the route.
      const paths = mockOfflineMediaPaths(availableBank, availableBank.map(literacyMockReadingInstructionPath).filter(Boolean));
      void offlineMedia.ensure(paths.filter(path=>!skippedMediaPaths.has(path) && !unavailableDirections.current.has(path)),{priority:0})
        .catch(()=>{retryAt=Date.now()+30000;}).finally(()=>{pending=false;});
    };
    warm(); const interval=setInterval(warm,30000);
    window.addEventListener('online',warm);
    return ()=>{clearInterval(interval);window.removeEventListener('online',warm);};
  },[offlineMedia,availableBank,finished,skippedMediaPaths,questionBlocked]);
  async function finishTutorial(response) {
    if (response.responseStatus !== 'answered') { setTutorialMessage('Ask your teacher to check the sound and pictures, then try again.'); return; }
    if (!scoreLiteracyMockResponse(tutorial, response.selected)) { setTutorialMessage('Look at the example, then try the buttons again.'); return; }
    recordLiteracyMockReadiness(studentId, mockControlType(tutorial));
    try { removeAssessmentDraft(`lp-mock-selection:warmup:${sessionId}:${studentId}:${tutorial.id}`); } catch { /* unscored practice only */ }
    setTutorialMessage('');
    if (reminder) { setReminderFor(null); return; }
    if (tutorialIndex + 1 === tutorials.length) await register();
    else setTutorialIndex(value => value + 1);
  }
  const stopped = mock?.state !== 'running' || finished || clockFinished || (!connected && !deviceReady) || Boolean(mock?.collection_id) || (deviceReady && Date.parse(boxState?.serverRun.offlineLeaseExpiresAt) <= now + clockOffset) || (mock?.capabilities?.offlineDelivery && !deviceReady);
  const skipUnavailableMedia = missingCurrentPath && !tutorial && mock?.capabilities?.preRenderMediaFailure;
  function retryCurrentMedia() {
    questionPreparation.current = makeMediaPreparation(mediaTarget?.id);
    setConfirmedMediaFailure(null);
    setNow(Date.now());
  }
  function retryTutorial() {
    setTutorialMessage('');
    setTutorialAttempt(value => value + 1);
    retryCurrentMedia();
  }
  function closeReminder() {
    setTutorialMessage('');
    setReminderFor(null);
  }
  function replaceUnavailableQuestion() {
    if (!skipUnavailableMedia || stopped || busy || error || run.helpRequests?.some(row => row.questionId === item.id && row.status === 'pending')) return;
    const failedMediaPaths = [...item.requiredAudioPaths,...item.requiredImagePaths].filter(path => path.split('#')[0] === missingCurrentPath);
    if (!failedMediaPaths.length) return;
    void submit({ questionId:item.id, selected:null, responseStatus:'media_failed', audioDelivery:{}, supportUsed:false, failedMediaPaths });
  }
  const withdrawnPendingRequest = containsWithdrawnRequest(pending, itemIndex, itemIssue);
  const contentReviewBlocked = hasWithdrawnQuestions && (contentUnavailable || mediaUnavailable || Boolean(error) || !adaptationNeeded)
    || withdrawnPendingRequest && !busy && !mock?.capabilities?.contentQuarantineRepair;
  const contentReviewState = <><h2>Ask your teacher.</h2><p role="alert" data-child-instruction>A question is being checked. Your saved answers are safe.</p><p data-child-progress>{itemIndex} questions finished</p><button type="button" className="literacy-mock-next" data-child-primary onClick={retryRejected}>Try again</button></>;
  const storageNotice = <>
    <h2>Ask your teacher.</h2>
    <p role="alert" data-child-instruction>This iPad needs more storage space. Keep this page open.</p>
    <p>Free up space without clearing website data.</p>
    <p data-child-progress>{itemIndex} {itemIndex === 1 ? 'question' : 'questions'} finished</p>
    <button type="button" className="literacy-mock-next" data-child-primary onClick={() => setCacheBlock(null)}>Try again</button>
  </>;
  let stateContent;
  if (bankError) stateContent = <><p role="alert" data-child-instruction>{bankError}</p><button type="button" className="literacy-mock-next" data-child-primary onClick={reloadBank}>Try again</button></>;
  else if (loading || !bank || (continuous && run && !mediaItemIds && !deviceError)) stateContent = <p role="status">Getting your questions…</p>;
  else if (pending && contentReviewBlocked && !mock?.capabilities?.contentQuarantineRepair) stateContent = contentReviewState;
  else if (deviceError) stateContent = <><h2>Ask your teacher.</h2><p role="alert">{deviceError}</p></>;
  else if (pending) stateContent = <><p data-child-instruction>{busy ? 'Saving your work…' : 'Your work is waiting to save.'}</p><button className="literacy-mock-next" type="button" disabled={busy} data-child-primary onClick={() => mutate()}>Try again</button></>;
  else if (!connected && !deviceReady && !(run && mock?.capabilities?.offlineDelivery)) stateContent = <><p data-child-instruction>Ask your teacher to check the connection.</p><button className="literacy-mock-next" type="button" data-child-primary onClick={refresh}>Try again</button></>;
  else if (finished) stateContent = <><CheckCircle size={64} aria-hidden="true"/><h2>All done. Thank you!</h2><p data-child-instruction>{boxState?.requests.length ? 'Your answers are saved on this iPad. Wait for your teacher.' : 'Your answers are saved. Wait for your teacher.'}</p><p data-child-progress>{itemIndex} questions finished</p></>;
  else if (mock?.collection_id) stateContent = <><h2>All done. Thank you!</h2><p data-child-instruction>Your teacher is collecting your answers. Leave this iPad open.</p></>;
  else if (setupBlocked) stateContent = storageNotice;
  else if (run && mock?.capabilities?.offlineDelivery && !deviceReady) stateContent = <div><p role="status">{preparationNotice || 'Getting your questions ready on this iPad…'}</p><progress max="100" value={preparationProgress} aria-label="Getting the test ready"/></div>;
  else if (deviceReady && Date.parse(boxState?.serverRun.offlineLeaseExpiresAt) <= now + clockOffset) stateContent = <><h2>Ask your teacher.</h2><p>Your answers are safe on this iPad. This assessment session has ended.</p></>;
  else if (clockFinished) stateContent = <><p data-child-instruction>Checking with your teacher…</p><p data-child-progress>{itemIndex} questions finished</p></>;
  else if (!run && !ready && !soundChecked) stateContent = <MockSoundCheck disabled={!mock || busy} onReady={() => { setSoundChecked(true); if (!tutorials.length) void register(); }}/>;
  else if (tutorial && !run) stateContent = null;
  else if (!run) stateContent = <><p data-child-instruction>Getting your questions ready.</p>{!busy && <button className="literacy-mock-next" type="button" data-child-primary onClick={register}>Try again</button>}</>;
  else if (mock?.state === 'prepared') stateContent = <><h2>You’re ready.</h2><p data-child-instruction>Wait for your teacher to start.</p><p data-child-progress>Sound and buttons checked</p></>;
  else if (mock?.state === 'paused') stateContent = <><h2>Time for a break.</h2><p data-child-instruction>Wait for your teacher to carry on.</p><p data-child-progress>{itemIndex} questions finished</p></>;
  else if (contentReviewBlocked) stateContent = contentReviewState;
  else if (capacityUnavailable) stateContent = <><h2>Ask your teacher.</h2><p role="alert" data-child-instruction>A new question at the right difficulty is not available. Your saved answers are safe.</p><p data-child-progress>{itemIndex} questions finished</p></>;
  else if (mediaUnavailable) stateContent = <><h2>Ask your teacher.</h2><p role="alert" data-child-instruction>The pictures or sounds for these questions are not available. Your saved answers are safe.</p><p data-child-progress>{itemIndex} questions finished</p></>;
  else if (adaptationNeeded) stateContent = <p role="status">Getting the next question…</p>;
  else if (questionBlocked) stateContent = storageNotice;
  else if (skipUnavailableMedia) stateContent = <>
    <p role="status" data-child-instruction>A picture or recording did not load. This question will not count.</p>
    <button type="button" className="literacy-mock-next" data-child-primary onClick={replaceUnavailableQuestion} disabled={busy || Boolean(error) || run.helpRequests?.some(row=>row.questionId===item.id && row.status==='pending')}>Go to another question</button>
    <button type="button" onClick={retryCurrentMedia}>Try to load it again</button>
    <p data-child-progress>{itemIndex} questions finished</p>
  </>;
  else if (missingCurrentPath) stateContent = <><h2>Ask your teacher.</h2><p role="status" data-child-instruction>The pictures or sounds are not ready. Your saved answers are safe.</p><button type="button" className="literacy-mock-next" data-child-primary onClick={retryCurrentMedia}>Try again</button></>;
  else if (!currentMediaReady && questionPreparation.current.key === mediaTarget?.id && questionPreparation.current.failures >= 3) stateContent = <><p role="status" data-child-instruction>The pictures or sounds are not ready yet. Your work is safe. Keep this iPad open and ask your teacher.</p><button type="button" className="literacy-mock-next" data-child-primary onClick={retryCurrentMedia}>Try again</button></>;
  else if (!currentMediaReady) stateContent = <><p role="status" data-child-instruction>Getting the next picture and sound…</p><p data-child-progress>Your answers are safe on this iPad.</p></>;
  else if (!item) stateContent = <p role="alert">This question needs an update. Ask your teacher to reload.</p>;
  return <main className="literacy-mock" data-child-surface="literacy-mock" aria-busy={loading || busy}>
    <div className="literacy-mock-canvas">
      <LiteracyMockHeader/>
      {error && !contentReviewBlocked && <div className="literacy-mock-error" role="alert">{error}{!pending && <button type="button" onClick={retryRejected}>Try again</button>}</div>}
      {stateContent ? <div className="literacy-mock-state">{stateContent}
        {reminder && !currentMediaReady && !stopped && <button type="button" onClick={closeReminder}>Back to my question</button>}
      </div> : tutorial ? <LiteracyMockQuestion key={`${tutorial.id}:${tutorialAttempt}`} item={tutorial} seed={`warmup:${sessionId}:${studentId}`}
        index={reminder ? 0 : tutorialIndex} total={reminder ? null : tutorials.length} studentName={studentName} studentId={studentId}
        resolveMedia={offlineMedia?.resolve} includeLayoutInstruction={includeLayoutInstruction} disabled={busy} demonstration
        demonstrationMessage={tutorialMessage} onRetryExample={retryTutorial} onCloseExample={reminder ? closeReminder : undefined} onSubmit={finishTutorial}/>
        : <LiteracyMockQuestion key={item.id} item={item} seed={run.plan.seed} index={itemIndex} total={run.plan.itemIds.length} studentName={studentName} studentId={studentId} resolveMedia={offlineMedia?.resolve} includeLayoutInstruction={includeLayoutInstruction} disabled={stopped || busy || Boolean(error)} exposure={run.presentations?.find(value => value.questionId === item.id) || getLiteracyExposure(item, buildLiteracyExposureIndex({ exposures: [...serverExposures, ...readLiteracyExposures(studentId)] }))} onPresented={() => { recordEvent(item, 'presented'); recordLiteracyExposures(studentId, [item]); }} onHelpRequest={mock?.capabilities?.supportResolution ? event => recordEvent(item, event) : undefined} helpRequest={run.helpRequests?.find(value => value.questionId === item.id)} helpPending={busy} blockPendingHelp={Boolean(mock?.capabilities?.offlineDelivery)} legacyHelpEnabled={!LITERACY_MOCK_EVIDENCE_VERSIONS.includes(contentVersion)} onMechanicReminder={example ? () => { setTutorialMessage(''); setReminderFor(item.id); } : undefined} onSubmit={submit}/>}
    </div>
  </main>;
}

function LiteracyMockTab(props) {
  const { studentId, focusSession } = props;
  const sessionId = focusSession?.id;
  const [status, setStatus] = useState(() => globalThis.navigator?.locks?.request ? 'opening' : 'unavailable');
  useEffect(() => {
    const locks = globalThis.navigator?.locks;
    if (!locks?.request) return;
    const controller = new AbortController();
    let active = true, release;
    // Show standby on contention, but keep the exclusive request queued. A
    // slow reload or closed writer releases the lock without user intervention.
    const timer = setTimeout(() => {
      if (active) setStatus('standby');
    }, 500);
    void locks.request(mockOutboxKey(studentId, sessionId), { signal: controller.signal }, () => {
      clearTimeout(timer);
      if (!active || controller.signal.aborted) return;
      setStatus('writer');
      return new Promise(resolve => { release = resolve; });
    }).catch(() => {
      clearTimeout(timer);
      if (active && !controller.signal.aborted) setStatus('unavailable');
    });
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
      release?.();
    };
  }, [studentId, sessionId]);

  if (status === 'writer') return <OwnedLiteracyMockPage {...props}/>;
  return <main className="literacy-mock" data-child-surface="literacy-mock">
    <div className="literacy-mock-canvas">
      <header className="literacy-mock-header"><h1 data-child-title>Adaptive Literacy Test</h1></header>
      <div className="literacy-mock-state">
        {status === 'opening' ? <p role="status">Opening your test…</p> : status === 'standby' ? <>
          <h2>Your test is open in another tab.</h2>
          <p data-child-instruction>Close the other test tab. This tab will continue from your saved answers.</p>
        </> : <><h2>Ask your teacher.</h2><p role="alert" data-child-instruction>This browser cannot safely open the test. Keep this tab open and ask your teacher for help.</p></>}
      </div>
    </div>
  </main>;
}

export function LiteracyMockPage(props) {
  return <LiteracyMockTab key={`${props.studentId}:${props.token}:${props.focusSession?.id}`} {...props}/>;
}
