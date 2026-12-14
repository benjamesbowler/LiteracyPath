import { playRound } from './campaignScore.js';
import { PersonalView } from './PersonalView.jsx';
import { courseFor,tripReward,tripProgress } from './campaignTrips.js';
import { OUTFITS } from './campaignOutfits.js';

import './personal-view.css';
import { CampaignStageContext } from './campaignStageContext.js';
import { Compass, ArrowFatUp, Butterfly, MapTrifold, MusicNotes, Path, Pause, SpeakerHigh, SneakerMove } from '@phosphor-icons/react';
import { campaignActionSound, campaignPlayfieldLandscape } from './campaignPlayfield.js';
import { withRepairedImageVersion } from '../../../utils/repairedImageVersion.js';
import LearningPracticeTask from '../../../components/learn/phonics/LearningPracticeTask.jsx';
import { saveCampaignLearningTask, completeCampaignLearningTask, campaignLearningSources } from './campaignLearningResponse.js';
import { createLearningDwell, LEARNING_PACE } from '../../../utils/learningPace.js';
import { soundSeekersRoundedCssVariables } from '../visual/visualTokens.js';
import { CHILD_COPY } from '../../../copy/childCopy.js';
import { useCallback, useEffect, useRef, useMemo, useState } from 'react';
import { createCampaignStorage } from '../v3/campaignStorage.js';
import { campaignReturn, shouldLeadWithWoodland } from '../soundSeekersEntry.js';
import { queueProgressSave } from '../../../utils/progressSync.js';
import { CAMPAIGN_STAGES, CAMPAIGN_MISSIONS, CAMPAIGN_WORLDS, getCampaignStage, getCampaignMission } from '../v3/content/campaign.js';
import { CAST } from '../v3/content/cast.js';
import { CAMPAIGN_STAGE_NARRATION, CAMPAIGN_MISSION_NARRATION, CAMPAIGN_FAMILY_NARRATION } from '../v3/content/campaignNarration.js';
import { isCampaignMissionUnlocked, isCampaignStageUnlocked, updateCampaignCheckpoint } from '../v3/engine/campaignProgress.js';
import CampaignLearningScene from './CampaignLearningScene.jsx';
import { publicBeat, MECHANICS } from '../v3/engine/challenges.js';
import { campaignInstructionPlan } from '../v3/engine/campaignInstructions.js';
import { campaignTextSupport } from '../v3/engine/campaignChallenges.js';
import { soundPictureCue } from '../v3/engine/campaignSoundPictures.js';
import { createCampaignPlayClock, advanceCampaignPlayClock, campaignPlayTimeSnapshot } from '../v3/engine/campaignPlayTime.js';
import { AUDIO, createAudio } from '../../../../demos/sound-seekers/src/audio.js';
import { woodlandAssetUrl } from '../../../../demos/sound-seekers/src/assetUrls.js';
import { campaignHelpMissionId, campaignMissionMarkerPositions, campaignUnobscuredDiscoveries } from './campaignNavigation.js';
import { campaignRepairObject } from './campaignRestorations.js';
import { campaignQuestionImage } from './campaignQuestionArt.js';
import { createCampaignWorld } from './campaignWorld.js';
import CampaignActivity, { CampaignPropArt, CampaignPracticeChoice } from './CampaignActivity.jsx';
import { campaignSceneDescriptor, campaignDisplayChoices } from './campaignPresentation.js';
import { collectCampaignPortraits, collectCampaignQuestionArt } from './campaignQuestionArtOffline.js';
import { registerCampaignAudio, collectCampaignOfflineAudio } from './campaignAudioCatalog.js';
import { campaignFeedbackSources } from './campaignFeedback.js';
import { warmQuestOfflineAssets } from '../../../utils/offlineShell.js';
import { ROUND_CAMPAIGN, currentCampaignCheckpoint, currentCampaignBeat, campaignResumeStage, enterCampaignStage, recordRoundedDiscovery, recordRoundedInventory, startRoundedMission, judgeRoundedAction, advanceRoundedMission, roundedPosition, restoreRoundedPosition } from './campaignController.js';
import './rounded-campaign.css';

const MOVE_DIRECTIONS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
const browserStorage = () => window.localStorage;
const MOVE_BUTTONS = [[-1, 0, 'Left'], [1, 0, 'Right'], [0, -1, 'Up'], [0, 1, 'Down']];

function NavigationArt({ src }) {
  return <img key={src} src={withRepairedImageVersion(src)} alt="" onError={event => { event.currentTarget.style.visibility = 'hidden'; }} onLoad={event => { event.currentTarget.style.visibility = ''; }} />;
}

function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const launcher = dialog.ownerDocument.activeElement;
    dialog.showModal();
    dialog.querySelector('.rc-primary')?.focus();
    return () => {
      dialog.close();
      if (launcher?.isConnected) launcher.focus({ preventScroll: true });
    };
  }, []);
  const trapTab = event => {
    if (event.key !== 'Tab') return;
    const nodes = [...ref.current.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(node => node.getClientRects().length);
    const first = nodes[0], last = nodes.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  return <dialog ref={ref} className="rc-dialog" role="dialog" aria-modal="true" aria-label={title} onKeyDown={trapTab} onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="rc-dialog-title"><h2>{title}</h2><button onClick={onClose} aria-label={`Close ${title}`}>×</button></div>{children}
  </dialog>;
}

export default function RoundedCampaign({ progressScopeKey, isSoundEnabled, ephemeral, localOnly = false, getStorage = browserStorage, accessibilitySettings = {}, onExit, onOpenWoodland, woodlandEntry }) {
  const [{ adapter, loaded }] = useState(() => {
    const storage = createCampaignStorage({ getStorage, queueSave: queueProgressSave, eventTarget: ephemeral ? null : window, localOnly: localOnly || ephemeral });
    return { adapter: storage, loaded: storage.loadCampaignProgress(progressScopeKey) };
  });
  const [progress, setProgress] = useState(loaded.progress);
  const progressRef = useRef(progress);
  const [saveState, setSaveState] = useState(loaded);
  const [cloudStatus, setCloudStatus] = useState('device');
  const [visit,setVisit]=useState(null);
  const focusExplore=useRef(false);
  const [journey,setJourney]=useState(null);
  const [mode, setMode] = useState('title');
  const [modal, setModal] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [repairReceipt, setRepairReceipt] = useState(null);
  const [recoveryPlayback, setRecoveryPlayback] = useState(null);
  const [practiceMediaFailures, setPracticeMediaFailures] = useState([]), [practiceMediaRevision, setPracticeMediaRevision] = useState(0);
  const onPracticeMediaState = useCallback((id, ready) => setPracticeMediaFailures(previous => {
    if (ready) return previous.includes(id) ? previous.filter(value => value !== id) : previous;
    return previous.includes(id) ? previous : [...previous, id];
  }), []);
  const [displayHold, setDisplayHold] = useState(null);
  const [teachingTarget, setTeachingTarget] = useState('');
  const displayHoldRef = useRef(null), resultDwell = useRef(null), feedbackVoice = useRef(Promise.resolve()), reflectionDwell = useRef(null), teachingCursor = useRef('');
  const [supportText, setSupportText] = useState('');
  const [settings, setSettings] = useState(() => ({ outfit: progress?.campaign?.presentationSettings?.outfit || 'classic',
    furniture: Array.isArray(progress?.campaign?.presentationSettings?.furniture) ? progress.campaign.presentationSettings.furniture : ['rug','hearth'],
    friends: progress?.campaign?.presentationSettings?.friends || {},
    music: progress?.campaign?.presentationSettings?.music === true,
    muted: !isSoundEnabled || progress?.campaign?.presentationSettings?.muted === true,
    reduced: accessibilitySettings.reducedMotion === true || progress?.campaign?.presentationSettings?.reduced === true,
    low: accessibilitySettings.simplifiedScene === true || progress?.campaign?.presentationSettings?.low === true }));
  const [sceneReady, setSceneReady] = useState(false);
  const mountStage = useCallback((...args) => world.current?.mountStage(...args), []);
  const [sceneError, setSceneError] = useState('');
  const [sceneRevision, setSceneRevision] = useState(0);
  const walkRequest = useRef(null);
  const [snapshot, setSnapshot] = useState({ markers: [] });
  const [speaking, setSpeaking] = useState(false);
  const [audioError, setAudioError] = useState('');
  const host = useRef(null), world = useRef(null), sceneStateRef = useRef(null), audio = useRef(null), audioCatalog = useRef({}), cueGeneration = useRef(0), replayGeneration = useRef(0), positionAt = useRef(0), playClock = useRef(null), nearMission = useRef(null);
  const motorPointers = useRef(new Map()), motorKeys = useRef(new Set());
  const moveMotor = useCallback((tapStep = false) => {
    const vectors = [...motorPointers.current.values(), ...[...motorKeys.current].map(name => MOVE_DIRECTIONS[name]).filter(Boolean)];
    const vector = vectors.reduce((sum, direction) => [sum[0] + direction[0], sum[1] + direction[1]], [0, 0]);
    world.current?.move(...vector, { tapStep });
    world.current?.run(motorKeys.current.has('Shift'));
  }, []);
  const releaseMotorPointer = event => {
    if (!motorPointers.current.delete(event.pointerId)) return;
    moveMotor();
    if (event.type === 'pointercancel' && !motorPointers.current.size && !motorKeys.current.size) {
      world.current?.stopTravel();
    }
  };
  const jump = useCallback(() => world.current?.jump(), []);
  const guideTrail = () => {
    if (!modal && mode === 'explore') {
      world.current?.walkToTrail();
      return;
    }
    if (mode === 'activity') return;
    walkRequest.current = { kind: 'trail' };
    setMode('explore');
    setModal(null);
  };
  const seeRepair = () => world.current?.walkToRepair(repairReceipt?.missionId);
  const stageId = progress ? campaignResumeStage(progress) : CAMPAIGN_STAGES[0].id;
  const stage = getCampaignStage(stageId) || CAMPAIGN_STAGES[0];
  const checkpoint = currentCampaignCheckpoint(progress), beat = currentCampaignBeat(progress), mission = getCampaignMission(checkpoint?.missionId);
  const paused = modal !== null;
  const available = progress ? CAMPAIGN_MISSIONS.filter(item => item.stageId === stage.id && !progress.campaign.completedMissions[item.id] && isCampaignMissionUnlocked(progress, item.id, ROUND_CAMPAIGN)) : [];
  const focusedMission = available.find(item => item.kind === 'main') || available[0];
  const nearbyMission = available.find(item => item.id === campaignHelpMissionId(snapshot));
  const stageRepaired = stage.missionIds.every(id => progress?.campaign?.completedMissions[id]);
  const objectiveResident = CAST[nearbyMission?.residentId || focusedMission?.residentId || stage.residentId];
  const availableIds = available.map(item => item.id).join(',');
  const completedIds = Object.keys(progress?.campaign?.completedMissions || {}).join(',');
  const discoveredIds = Object.values(progress?.campaign?.gameDiscoveries || {}).filter(item => item.stageId === stage.id).map(item => item.id).join(',');
  const carryingId = progress?.campaign?.gameInventory?.[stage.id]?.carryingId || null;
  const nextStage = CAMPAIGN_STAGES[CAMPAIGN_STAGES.indexOf(stage) + 1];
  const totalMain = Object.keys(progress?.campaign?.completedMissions || {}).filter(id => getCampaignMission(id)?.kind === 'main').length;
  const blocked = !progress || ['unreadable', 'unsupported', 'conflict', 'reset'].includes(saveState.status);
  const discoveries=progress?.campaign?.gameDiscoveries;
  const rewards=totalMain+useMemo(()=>{
    const results=Object.values(discoveries||{});
    const coins=results.filter(r=>r.kind==='outing' && r.id==='hideaway').length;
    return coins+CAMPAIGN_STAGES.filter(s=>tripReward(s,results.filter(r=>r.stageId===s.id).map(r=>r.id))).length;
  },[discoveries]);
  const course=courseFor(stage);
  const outdoor=tripProgress(course,discoveredIds.split(','));
  const friend=settings.friends[stage.id];
  const localPals=[...new Set([...stage.missionIds,...stage.optionalMissionIds].map(id=>getCampaignMission(id).residentId))].filter(id=>id!=='bouncy');
  const campaignEntry = mode === 'title' ? campaignReturn({ blocked, stageName: stage.name, progress, activeMission: beat ? mission : null }) : null;
  const woodlandFirst = mode === 'title' && shouldLeadWithWoodland(campaignEntry, woodlandEntry);
  const primaryEntry = woodlandFirst ? woodlandEntry : campaignEntry;
  const secondaryEntry = woodlandFirst ? campaignEntry : woodlandEntry;
  useEffect(() => {
    const pack = { stageId: stage.id, missionId: checkpoint?.missionId, challenges: checkpoint?.challenges || [] };
    void warmQuestOfflineAssets([
      ...collectCampaignPortraits(stage.id),
      ...collectCampaignOfflineAudio(pack),
      ...collectCampaignQuestionArt(pack)
    ], { chapterId: checkpoint?.missionId || stage.id });
  }, [stage.id, checkpoint?.missionId, checkpoint?.attemptId, checkpoint?.challenges]);

  const save = useCallback((candidate, options) => {
    const result = adapter.saveCampaignProgress(progressScopeKey, candidate, options);
    const retained = result.progress || candidate;
    progressRef.current = retained; setProgress(retained); setSaveState(result);
    return result.ok;
  }, [adapter, progressScopeKey]);
  useEffect(() => {
    const storage = adapter;
    const unsubscribe = storage.subscribeCampaignProgress(progressScopeKey, result => {
      setSaveState(result);
      if (result.ok && result.progress) {
        const incoming=result.progress;
        if(progressRef.current && campaignResumeStage(incoming)!==campaignResumeStage(progressRef.current)){
          setVisit(null);setJourney(null);setModal(null);
        }
        progressRef.current=incoming;
        setProgress(incoming);
        const prefs=incoming.campaign?.presentationSettings;
        if(prefs)setSettings(prev=>{
          const {outfit,furniture,friends}=prefs;
          if(outfit===prev.outfit && furniture===prev.furniture && friends===prev.friends)return prev;
          return {...prev,outfit:outfit||prev.outfit,
            furniture:Array.isArray(furniture)?furniture:prev.furniture,
            friends:friends && typeof friends==='object'?friends:prev.friends};
        });
      }
    });
    const sync = event => { if (event.detail?.studentId === progressScopeKey && event.detail.area === 'phonics_quest' && event.detail.key === 'sound_seekers_v3') setCloudStatus(['saved', 'recovered'].includes(event.detail.status) ? 'saved' : 'device'); };
    window.addEventListener('lp-progress-sync-state', sync);
    return () => { unsubscribe(); window.removeEventListener('lp-progress-sync-state', sync); void storage.disposeCampaignStorage(progressScopeKey); };
  }, [adapter, progressScopeKey]);
  useEffect(() => {
    const owner = createAudio({ catalog: audioCatalog.current, maxDecodedClips: 64, onSpeakingChange: setSpeaking,
      onError: () => setAudioError('The recording did not play. Tap the speaker to replay, or Read the clue.') });
    audio.current = owner;
    return () => { owner.dispose(); audio.current = null; resultDwell.current?.cancel(); reflectionDwell.current?.resolveCancelled?.(); reflectionDwell.current?.cancel(); };
  }, []);
  useEffect(() => { audio.current?.setMuted(settings.muted); }, [settings.muted]);
  const score=useRef(null);
  useEffect(()=>{
    if (!settings.music || settings.muted || !sceneReady || mode!=='explore' || paused || speaking || !audio.current)return;
    return playRound(audio.current,stage.worldId,visit?.kind,score);
  },[mode,paused,speaking,sceneReady,stage.worldId,visit?.kind,settings.music,settings.muted]);
  useEffect(() => {
    let active = true, created, ready = false;
    const controller = new AbortController();
    queueMicrotask(() => { if (active) { setSceneReady(false); setSceneError(''); setSnapshot({ markers: [] }); } });
    createCampaignWorld(host.current, {
      ready: () => { ready = true; },
      failure: () => { if (active) { setSceneError('The landscape could not open. You can still help every Pal from Places.'); setSceneReady(false); } },
      snapshot: value => { if (active) {
        nearMission.current = campaignHelpMissionId(value);
        const rect = host.current.getBoundingClientRect();
        const blocked = [...host.current.parentElement.querySelectorAll('.rc-header,.rc-objective,.rc-explore-footer > p,.rc-movement button,.rc-explore-footer > button')].map(element => { const box = element.getBoundingClientRect(); return { left: box.left - rect.left, right: box.right - rect.left, top: box.top - rect.top, bottom: box.bottom - rect.top }; });
        const markers = campaignMissionMarkerPositions(value.markers || [], rect, blocked);
        setSnapshot({ ...value, markers, visibleDiscoveries: campaignUnobscuredDiscoveries(value.discoveryTargets || [], markers, rect, blocked) });
      } },
      interaction: event => { if (active) { const next = recordRoundedInventory(progressRef.current, event, Date.now()); if (next !== progressRef.current) save(next); } },
      discovery: event => { if (active) save(recordRoundedDiscovery(progressRef.current, event, Date.now())); },
      trip: value => { if(active)setJourney(value); },
      portal: ()=>{ if(active)setModal('adventures'); },
      song: pitches => { if (active) audio.current?.sfx('song', pitches); },
      spring: () => { if (active) audio.current?.sfx('spring'); },
      trailStep: complete => { if (active) audio.current?.sfx(complete ? 'complete' : 'seed'); },
    }, { stageId: stage.id, reduced: settings.reduced, low: settings.low, paintedEntrance: true, signal: controller.signal, assetUrl: path => woodlandAssetUrl(`/assets/${path}`) }).then(value => {
      created = value;
      if (!active) { value.dispose(); return; }
      world.current = value;
      if (sceneStateRef.current) value.setState(sceneStateRef.current);
      const position = restoreRoundedPosition(currentCampaignCheckpoint(progressRef.current)?.position, stage.id);
      if (position) value.restore(position);
      setSceneReady(ready);
    }).catch(() => { if (active) setSceneError('The landscape could not open. Choose a mission from Places to keep going.'); });
    return () => { active = false; controller.abort(); created?.dispose(); world.current = null; nearMission.current = null; };
  // Settings changes update the existing scene without resetting its position.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.id, sceneRevision]);
  useEffect(() => {
    const state = { phase: mode, paused, focusOnResume: false, reduced: settings.reduced, low: settings.low,
      completedMissionIds: completedIds ? completedIds.split(',') : [], availableMissionIds: availableIds ? availableIds.split(',') : [], discoveredIds: discoveredIds ? discoveredIds.split(',') : [], carryingId, focusMissionId: focusedMission?.id };
    sceneStateRef.current = state; world.current?.setState(state);
  }, [mode, paused, settings.reduced, settings.low, completedIds, availableIds, discoveredIds, carryingId, focusedMission?.id, sceneReady]);

  useEffect(() => {
    if (!walkRequest.current || !sceneReady || paused || mode !== 'explore') return;
    const target = walkRequest.current; walkRequest.current = null;
    if (target.kind === 'trail') world.current?.walkToTrail();
    else world.current?.walkToDiscovery(target);
  }, [sceneReady, paused, mode]);

  useEffect(()=>{
    if (!sceneReady || mode!=='explore')return;
    const root=host.current?.parentElement;
    if(!visit){
      if(focusExplore.current)root?.querySelector('.rc-expedition-door')?.focus({preventScroll:true});
      focusExplore.current=false;
      return;
    }
    if(visit.stageId!==stage.id)return;
    const dispose=world.current?.visit(visit.kind,visit.make,visit.options);
    root?.querySelector('.rc-expedition-controls .rc-primary, .rc-home-tabs button')?.focus({preventScroll:true});
    return ()=>{dispose?.();};
  },[sceneReady,visit,mode,stage.id]);
  useEffect(()=>{
    if(sceneReady)world.current?.personal({...settings,friend,outfit:OUTFITS.find(o=>o.cost<=rewards&&o.id===settings.outfit)?.id||'classic'});
  },[settings,friend,sceneReady,visit,rewards]);
  const cancelCue = useCallback(() => { cueGeneration.current++; replayGeneration.current++; audio.current?.stop(); reflectionDwell.current?.resolveCancelled?.(); reflectionDwell.current?.cancel(); }, []);
  const dispatch = useCallback(action => {
    if (blocked || displayHoldRef.current || currentCampaignCheckpoint(progressRef.current)?.beatState.learningRecovery) return;
    const before = progressRef.current;
    const beforeCp = currentCampaignCheckpoint(before), beforeBeat = currentCampaignBeat(before);
    const result = judgeRoundedAction(before, action, Date.now());
    if (result.progress === before) return;
    if (!['HEARD_PROMPT', 'HEARD_CARD', 'FINISH', 'PICTURE_CUE_SHOWN', 'PLAYFIELD'].includes(action.type)) cancelCue();
    save(result.progress);
    const visible = { type: result.outcome.type, line: result.outcome.line, revealId: result.outcome.revealId, itemId: result.outcome.itemId, tileId: result.outcome.tileId, binId: result.outcome.binId };
    if (action.type === 'PLAYFIELD') { void audio.current?.sfx('tap'); return; }
    setFeedback({ ...visible, action });
    if (action.type === 'REQUEST_TEXT_SUPPORT') setSupportText(campaignTextSupport(currentCampaignBeat(before), currentCampaignCheckpoint(before).beatState));
    const sources = campaignFeedbackSources(currentCampaignBeat(before), currentCampaignCheckpoint(result.progress).beatState, action, result.outcome, woodlandAssetUrl(AUDIO.wrong).split('?')[0]);
    if (sources.length) {
      registerCampaignAudio(audioCatalog.current, sources);
      const generation = cueGeneration.current;
      feedbackVoice.current = (async () => {
        await audio.current?.unlock();
        if (generation === cueGeneration.current) return audio.current?.sequence(sources);
        return false;
      })();
    } else {
      feedbackVoice.current = Promise.resolve(false);
      if (result.outcome.type === 'incorrect') void audio.current?.sfx('wrong');
      else if (['progress', 'correct', 'complete'].includes(result.outcome.type)) {
        const effect = campaignActionSound(beforeBeat.familyId); registerCampaignAudio(audioCatalog.current, effect); void audio.current?.effect(effect);
      }
    }
    const receiptVoice = feedbackVoice.current; setRecoveryPlayback(() => receiptVoice);
    const nextCp = currentCampaignCheckpoint(result.progress);
    if (nextCp.beatState.done || nextCp.beatState.itemIndex !== beforeCp.beatState.itemIndex) {
      const hold = { id: `${beforeCp.attemptId}:${beforeBeat.id}:${beforeCp.beatState.itemIndex || 0}`, beat: beforeBeat, state: { ...nextCp.beatState, itemIndex: beforeCp.beatState.itemIndex, done: true }, sources };
      displayHoldRef.current = hold; setDisplayHold(hold);
    }
  }, [blocked, save, cancelCue]);
  const playSources = useCallback(async (sources, metadata, planGeneration) => {
    const privateBeat = currentCampaignBeat(progressRef.current);
    if (!privateBeat || mode !== 'activity' || paused) return false;
    if (displayHoldRef.current) {
      const voice = audio.current?.sequence(sources); feedbackVoice.current = voice; resultDwell.current?.waitFor(voice); return voice;
    }
    if (planGeneration === undefined) replayGeneration.current++;
    else if (planGeneration !== replayGeneration.current) return false;
    const identity = `${currentCampaignCheckpoint(progressRef.current).attemptId}:${privateBeat.id}`;
    const step = metadata?.kind === 'teach' ? campaignInstructionPlan(privateBeat).find(item => item.targetId === metadata.targetId && JSON.stringify(item.sources) === JSON.stringify(sources)) : null;
    registerCampaignAudio(audioCatalog.current, sources);
    const generation = ++cueGeneration.current;
    await audio.current?.unlock();
    if (generation !== cueGeneration.current) return false;
    const heard = await audio.current?.sequence(sources);
    const current = currentCampaignCheckpoint(progressRef.current);
    if (!heard || generation !== cueGeneration.current || `${current?.attemptId}:${currentCampaignBeat(progressRef.current)?.id}` !== identity) return false;
    if (step) {
      dispatch({ type: 'HEARD_CARD', targetId: step.targetId });
      const now = currentCampaignCheckpoint(progressRef.current);
      if (planGeneration === undefined && privateBeat.view.cards.every(card => now.beatState.cardsHeard.includes(card.targetId))) dispatch({ type: 'FINISH' });
    }
    return true;
  }, [dispatch, mode, paused]);
  const replay = useCallback(async () => {
    const privateBeat = displayHoldRef.current?.beat || currentCampaignBeat(progressRef.current), cp = currentCampaignCheckpoint(progressRef.current);
    if (!privateBeat || mode !== 'activity' || paused) return;
    setAudioError('');
    const planGeneration = ++replayGeneration.current;
    if (displayHoldRef.current) {
      const hold = displayHoldRef.current;
      const sources = hold.sources.length ? hold.sources : campaignInstructionPlan(hold.beat, hold.state).flatMap(step => step.sources);
      const voice = audio.current?.sequence(sources); feedbackVoice.current = voice; resultDwell.current?.waitFor(voice); return;
    }
    const wholePlan = campaignInstructionPlan(privateBeat, cp.beatState);
    const cursor = wholePlan.findIndex(step => step.targetId && step.targetId === teachingCursor.current);
    const plan = cursor >= 0 ? wholePlan.slice(cursor) : wholePlan;
    const identity = `${cp.attemptId}:${privateBeat.id}:${cp.beatState.itemIndex || 0}`;
    for (const step of plan) {
      if (step.kind === 'teach') { teachingCursor.current = step.targetId; setTeachingTarget(step.targetId); }
      const heard = await playSources(step.sources, step, planGeneration);
      if (!heard || planGeneration !== replayGeneration.current || `${currentCampaignCheckpoint(progressRef.current)?.attemptId}:${currentCampaignBeat(progressRef.current)?.id}:${currentCampaignCheckpoint(progressRef.current)?.beatState.itemIndex || 0}` !== identity) return;
      if (step.kind === 'teach') {
        const reflected = await new Promise(resolve => {
          reflectionDwell.current?.cancel();
          reflectionDwell.current = createLearningDwell({ minimumMs: LEARNING_PACE.reflection, settleMs: 0, onAdvance: () => resolve(true) });
          reflectionDwell.current.resolveCancelled = () => resolve(false);
        });
        if (!reflected || planGeneration !== replayGeneration.current) return;
      }
    }
    if (privateBeat.mechanic === MECHANICS.SIGNPOST) { teachingCursor.current = ''; dispatch({ type: 'FINISH' }); }
    if (privateBeat.mechanic !== MECHANICS.SIGNPOST && plan.length) dispatch({ type: 'HEARD_PROMPT' });
  }, [dispatch, mode, paused, playSources]);
  useEffect(() => {
    let active = true;
    if (!displayHoldRef.current || paused) cancelCue();
    queueMicrotask(() => {
      if (!active) return;
      setAudioError('');
      const supportedBeat = displayHoldRef.current?.beat || beat;
      const supportedState = displayHoldRef.current?.state || checkpoint?.beatState;
      const writtenIntroduction = supportedState?.supportUsed.some(kind => ['text-support', 'visual-introduction'].includes(kind));
      setSupportText(supportedBeat && writtenIntroduction ? campaignTextSupport(supportedBeat, supportedState) : '');
      if (mode === 'activity' && !paused && beat && !checkpoint.beatState.done && !checkpoint.beatState.learningRecovery && !displayHoldRef.current) void replay();
    });
    return () => { active = false; if (!displayHoldRef.current || paused) cancelCue(); };
  // Content/cursor and owner state define playback, never position saves.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat?.id, checkpoint?.beatState.itemIndex, displayHold?.id, mode, paused, settings.muted]);
  useEffect(() => { let active = true; queueMicrotask(() => { if (active) setFeedback(null); }); return () => { active = false; }; }, [beat?.id]);
  useEffect(() => {
    if (mode !== 'activity' || !saveState.ok || !displayHold) return undefined;
    const owner = createLearningDwell({ minimumMs: displayHold.beat.mechanic === MECHANICS.SIGNPOST ? LEARNING_PACE.concept : displayHold.beat.mechanic === 'sentence_build' ? LEARNING_PACE.sentence : LEARNING_PACE.word,
      onAdvance: () => {
        const current = currentCampaignCheckpoint(progressRef.current);
        if (current?.beatState.done) {
          const before = progressRef.current;
          const next = advanceRoundedMission(progressRef.current, Date.now());
          if (!save(next)) return;
          if (!currentCampaignBeat(next)) {
            const finished = getCampaignMission(current.missionId);
            if (finished?.kind === 'main' && !before.campaign.completedMissions[finished.id] && next.campaign.completedMissions[finished.id]) {
              const place = getCampaignStage(finished.stageId);
              const repairCount = place.missionIds.filter(id => next.campaign.completedMissions[id]).length;
              setRepairReceipt({ title: finished.title, stageId: place.id, missionId: finished.id, repairCount });
            }
            setMode('explore');
          }
        }
        displayHoldRef.current = null; setDisplayHold(null); teachingCursor.current = ''; setTeachingTarget(''); setFeedback(null);
      } });
    resultDwell.current = owner; owner.waitFor(feedbackVoice.current);
    if (paused || document.hidden) owner.pause();
    return () => { owner.cancel(); if (resultDwell.current === owner) resultDwell.current = null; };
  // Pause changes the same owned timeline; it never remounts a shorter result.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayHold?.id, mode, saveState.ok, save]);
  useEffect(() => {
    if (paused || document.hidden) {
      resultDwell.current?.pause();
      reflectionDwell.current?.pause();
    } else {
      reflectionDwell.current?.resolveCancelled?.(); reflectionDwell.current?.cancel();
      if (displayHoldRef.current) { void replay(); resultDwell.current?.resume(); }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) { resultDwell.current?.pause(); reflectionDwell.current?.pause(); cancelCue(); }
      else { if (displayHoldRef.current) { void replay(); resultDwell.current?.resume(); } else if (mode === 'activity' && !paused && !currentCampaignCheckpoint(progressRef.current)?.beatState.learningRecovery) void replay(); }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, [cancelCue, mode, paused, replay]);
  // A completed checkpoint restored from storage receives a fresh readable
  // result, rather than advancing on mount or manufacturing a second answer.
  useEffect(() => {
    if (mode !== 'activity' || !beat || !checkpoint?.beatState.done || displayHoldRef.current) return;
    const hold = { id: `${checkpoint.attemptId}:${beat.id}:restored`, beat, state: checkpoint.beatState, sources: [] };
    displayHoldRef.current = hold;
    queueMicrotask(() => setDisplayHold(hold));
  }, [beat, checkpoint, mode]);

  const begin = useCallback((id, replayCompleted = false) => {
    if (blocked) return;
    resultDwell.current?.cancel(); reflectionDwell.current?.resolveCancelled?.(); reflectionDwell.current?.cancel(); displayHoldRef.current = null; setDisplayHold(null); teachingCursor.current = ''; setTeachingTarget('');
    cancelCue(); void audio.current?.unlock();
    try {
      const currentPosition = world.current?.position();
      const next = startRoundedMission(progressRef.current, id, { attemptId: crypto.randomUUID(), now: Date.now(), replay: replayCompleted,
        position: currentPosition ? roundedPosition({ ...currentPosition, stageId: getCampaignMission(id).stageId }) : undefined });
      if (next === progressRef.current) return;
      if (!save(next)) return;
      setRepairReceipt(null);
      playClock.current = createCampaignPlayClock(currentCampaignCheckpoint(next).playTime, Date.now());
      setModal(null); setMode('activity');
    } catch { setAudioError('This activity could not open. Your saved place is safe. Try another available activity.'); }
  }, [blocked, cancelCue, save]);
  const start = () => { void audio.current?.unlock(); setMode(currentCampaignBeat(progressRef.current) ? 'activity' : 'explore'); };
  const hearProblem = async () => {
    cancelCue();
    const generation = cueGeneration.current;
    const currentMission = nearbyMission || focusedMission;
    const cue = (nearbyMission || stageRepaired) && currentMission
      ? CAMPAIGN_MISSION_NARRATION[currentMission.id] || CAMPAIGN_FAMILY_NARRATION[currentMission.familyId]
      : CAMPAIGN_STAGE_NARRATION[stage.id];
    if (!cue) return;
    registerCampaignAudio(audioCatalog.current, cue);
    await audio.current?.unlock();
    if (generation === cueGeneration.current) await audio.current?.play(cue.audio);
  };
  const updateSettings = patch => { if (patch.music || patch.muted===false) void audio.current?.unlock(); const next = { ...settings, ...patch }; setSettings(next); if (progressRef.current) save({ ...progressRef.current, updatedAt: Date.now(), campaign: { ...progressRef.current.campaign, presentationSettings: next } }); };
  const startVisit=(kind,make,items,celebration=false)=>{
    setJourney(null);
    setModal(null);
    setVisit({stageId:stage.id,kind,make,items,options:{...settings,celebration,ids:discoveredIds.split(','),rewards,low:settings.low,
      completed:stage.missionIds.map(id=>!!progress.campaign.completedMissions[id])}});
  };
  const leaveVisit=()=>{focusExplore.current=true;setVisit(null);setJourney(null);setModal(null);};
  const exit = async () => {
    if (!blocked && !saveState.ok && !save(progressRef.current)) return;
    cancelCue();
    const current = currentCampaignCheckpoint(progressRef.current);
    if (!blocked && current && !current.completed) {
      const position = world.current?.position();
      const patch = { attemptId: current.attemptId };
      if (position) patch.position = roundedPosition({ ...position, stageId: stage.id });
      if (playClock.current) patch.playTime = campaignPlayTimeSnapshot(playClock.current);
      if (!save(updateCampaignCheckpoint(progressRef.current, current.missionId, patch, Date.now()))) return;
    }
    await adapter.flushCampaignProgress(progressScopeKey); onExit();
  };
  useEffect(() => {
    const timer = setInterval(() => {
      const current = currentCampaignCheckpoint(progressRef.current);
      if (!current || current.completed || mode !== 'activity') return;
      playClock.current ||= createCampaignPlayClock(current.playTime, Date.now());
      playClock.current = advanceCampaignPlayClock(playClock.current, { nowMs: Date.now(), paused, hidden: document.hidden, loading: false, helpOpen: modal === 'help' });
      if (Date.now() - positionAt.current < 10000) return;
      positionAt.current = Date.now();
      save(updateCampaignCheckpoint(progressRef.current, current.missionId, { attemptId: current.attemptId, playTime: campaignPlayTimeSnapshot(playClock.current) }, Date.now()), { positionOnly: true });
    }, 500);
    return () => clearInterval(timer);
  }, [modal, mode, paused, save]);
  useEffect(() => {
    if (mode !== 'explore' || paused || !checkpoint || checkpoint.completed || Date.now() - positionAt.current < 5000 || !Number.isFinite(snapshot.x)) return;
    positionAt.current = Date.now();
    save(updateCampaignCheckpoint(progressRef.current, checkpoint.missionId, { attemptId: checkpoint.attemptId, position: roundedPosition(snapshot) }, Date.now()), { positionOnly: true });
  }, [snapshot, checkpoint, mode, paused, save]);
  useEffect(() => {
    const key = event => {
      if (event.key === 'Escape' && !modal) { event.preventDefault(); setModal('pause'); return; }
      if (mode !== 'explore' || paused || event.target.closest('input,textarea,select,dialog,[contenteditable="true"]')) return;
      const name = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (MOVE_DIRECTIONS[name] || name === 'Shift') { event.preventDefault(); motorKeys.current.add(name); moveMotor(); }
      if (name === ' ' && !event.target.closest('button,a[href],[role="button"]')) {
        event.preventDefault();
        if (!event.repeat) jump();
      }
      if (visit) {
        if (name==='e' && !event.repeat) {event.preventDefault();world.current?.playAction();}
        return;
      }
      if (name === 'n' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        world.current?.seekNote();
      }
      if (name === 'e' && !event.repeat) { event.preventDefault(); if (nearMission.current) begin(nearMission.current); else world.current?.interact(); }
    };
    const release = event => { motorKeys.current.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key); moveMotor(); };
    const stop = () => { motorKeys.current.clear(); motorPointers.current.clear(); world.current?.move(0, 0); world.current?.run(false); };
    const stopTravel = () => { stop(); world.current?.stopTravel(); world.current?.cancelJump(); };
    window.addEventListener('keydown', key); window.addEventListener('keyup', release); window.addEventListener('blur', stopTravel);
    document.addEventListener('visibilitychange', stopTravel);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('keyup', release); window.removeEventListener('blur', stopTravel); document.removeEventListener('visibilitychange', stopTravel); stop(); };
  }, [begin, modal, mode, paused, moveMotor, jump, visit]);

  const statusLine = !saveState.ok ? saveState.error?.message : ephemeral ? 'Just for this visit' : cloudStatus === 'saved' ? 'Saved for you' : 'Saved on this device';
  const observedInput = event => { if (displayHoldRef.current || event.target.closest('button:disabled,[data-learning-phase=receipt]')) return; if (playClock.current) playClock.current = advanceCampaignPlayClock(playClock.current, { nowMs: Date.now(), activity: true, paused, hidden: document.hidden }); };
  const missionChoices = (items, replay = false) => <div className="rc-mission-list">{items.map(item => <button key={item.id} disabled={blocked} onClick={() => begin(item.id, replay)}><img src={withRepairedImageVersion(CAST[item.residentId]?.sprite)} alt="" /><span>{item.title}<small>{replay ? 'Play again' : progress?.campaign?.checkpoints?.[item.id] ? 'Carry on' : item.kind === 'optional' ? 'Extra adventure' : `Help ${CAST[item.residentId]?.name || 'this Pal'}`}</small></span></button>)}</div>;
  const visitPlace = item => { if (save(enterCampaignStage(progressRef.current, item.id, Date.now()))) { setRepairReceipt(null); setMode('explore'); setModal(null); } };
  const travel = sceneReady && !paused ? snapshot.navigation : null;
  const selectedWorldInteraction = travel?.kind === 'discovery' && snapshot.worldInteraction?.id === travel.id;
  const travelMission = travel?.kind === 'mission' ? getCampaignMission(travel.id) : null;
  const travelResident = travelMission && CAST[travelMission.residentId];
  const travelLabel = travel?.kind === 'song' ? travel.label : travelResident ? (travel.arrived ? `${travelResident.name} is here. Choose Help.` : `Walking to ${travelResident.name}`) : travel?.kind === 'discovery' ? (travel.arrived ? ({ pickup: 'You found it. Pick it up.', place: 'You are here. Put it here.', operate: 'You found it. Choose Use it.' })[travel.action] : travel.label) : travel?.kind === 'trail' ? `Walking to ${travel.label}` : travel?.kind === 'repair' ? (travel.arrived ? 'Here’s what you fixed.' : 'Walking to your repair') : travel?.arrived ? 'You are here.' : 'Following the path';
  const objectImage = kind => campaignQuestionImage({ kind });
  const replayMissions = CAMPAIGN_MISSIONS.filter(item => item.stageId === stage.id && progress?.campaign?.completedMissions[item.id]);
  const worldName = CAMPAIGN_WORLDS.find(item => item.id === stage.worldId)?.name;
  const repairCount = stage.missionIds.filter(id => progress?.campaign?.completedMissions[id]).length;
  const recentRepair = repairReceipt?.stageId === stage.id ? repairReceipt : null;
  const repairedKind = campaignRepairObject(recentRepair?.missionId);
  const nextPlaceOpen = nextStage && isCampaignStageUnlocked(progress, nextStage.id, ROUND_CAMPAIGN);
  const canWalkToPal = focusedMission && !nearbyMission;
  const helpNearbyPal = nearbyMission && !selectedWorldInteraction;
  const hasContextAction = helpNearbyPal || snapshot.worldInteraction;
  const objectiveLine = stageRepaired ? (stage.number===1?'Choose Explore to splash with Muddy.':course.finale && stage.number<30?'Choose Explore to visit the festival.':totalMain === 150 ? 'All three worlds are ready.' : 'Try an extra adventure, or explore the next place.')
    : (nearbyMission || focusedMission)?.title || stage.problem;
  const song = sceneReady && snapshot.song;
  const fullSong = song && song.count === song.total;
  const duetAvailable = travel?.arrived && travelResident && travelMission.residentId !== 'bouncy';
  const duetLine = song?.pairs === 4 ? 'Duet complete!' : song?.pairs ? 'Duet · '+song.pairs+' of 4' : 'Jump together!';
  const trailLine = snapshot.trail && (snapshot.trail.complete ? 'Trail complete' : `Trail markers ${snapshot.trail.index} of ${snapshot.trail.total}`);
  const fieldMessage = (!saveState.ok && statusLine) || sceneError || (!sceneReady ? 'Opening the landscape…' : snapshot.worldInteraction?.prompt
    || (snapshot.carrying ? `Carrying ${snapshot.carrying.title}. Bring it to the entrance.` : null));
  const movementButtons=(<div className="rc-movement" role="group" aria-label="Move Bouncy">{MOVE_BUTTONS.map(([x,z,label]) => <button key={label} data-direction={label.toLowerCase()} aria-label={`Move ${label.toLowerCase()}`} onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); motorPointers.current.set(event.pointerId, [x, z]); moveMotor(true); }} onPointerUp={releaseMotorPointer} onPointerCancel={releaseMotorPointer} onLostPointerCapture={releaseMotorPointer} onClick={event => { if (event.detail === 0) world.current?.move(x, z, { tapStep: true, tapOnly: true }); }}><ArrowFatUp weight="fill" aria-hidden="true" /></button>)}</div>);
  return <main style={soundSeekersRoundedCssVariables()} className="rc-game" data-sound-seekers-game="rounded-campaign" data-presentation="rounded-3d" data-scene-ready={sceneReady ? "true" : "false"} data-child-surface="sound-seekers" data-stage-id={stage.id} data-mode={mode} aria-label="Sound Seekers" tabIndex={-1} onPointerDownCapture={observedInput} onKeyDownCapture={observedInput}>
    <div className="rc-landscape" ref={host} aria-hidden={mode !== 'explore'} />
    <header className="rc-header">
      {mode === 'activity' && <><span className="rc-brand">{stage.name}{checkpoint && <small aria-label="Mission steps">{checkpoint.beatIndex + 1} of {checkpoint.challenges.length}</small>}</span><span>{mission?.title}</span></>}
      {mode === 'explore' && !visit && song && <button className="rc-song" aria-label={fullSong ? 'Play the tune again' : 'Find a music note'} aria-keyshortcuts="N" onClick={() => world.current?.seekNote()}>
        {fullSong ? <Butterfly weight="fill" aria-hidden="true" /> : <MusicNotes weight="fill" aria-hidden="true" />}
        <span><strong>{fullSong ? 'Play tune' : 'Find a note'}</strong><span role="status" aria-label="Music notes">{song.count} / {song.total}</span></span>
      </button>}
      {mode==='explore' && !visit && sceneReady && <button className="rc-expedition-door" aria-label="Explore" onClick={()=>setModal('adventures')}><Compass weight="duotone" aria-hidden="true" /><span>Explore</span></button>}
      {visit ? <button onClick={leaveVisit}>Back</button> : <button onClick={() => setModal('places')}>{mode !== 'title' && <MapTrifold weight="duotone" aria-hidden="true" />}Places</button>}
      <button onClick={() => setModal('pause')}>{mode !== 'title' && <Pause weight="fill" aria-hidden="true" />}Pause</button>
    </header>
    {mode === 'activity' && checkpoint && <div className="rc-mission-rail" aria-hidden="true">
      {checkpoint.challenges.map((step,index) => <i key={step.id} data-state={index < checkpoint.beatIndex || (index === checkpoint.beatIndex && checkpoint.beatState.done) ? 'done' : index === checkpoint.beatIndex ? 'current' : 'next'} />)}
    </div>}
    {mode === 'title' && <section className="rc-title">
      <img className="rc-title-landscape" src={withRepairedImageVersion(campaignPlayfieldLandscape({ stageId: stage.id }))} alt="" />
      <img className="rc-title-hero" src={withRepairedImageVersion(CAST.bouncy.sprite)} alt="Bouncy" />
      <div className="rc-title-page">
        <p className="rc-location">{woodlandFirst ? 'Woodland Homecoming' : <>{worldName} <span aria-hidden="true">·</span> {stage.name}</>}</p>
        <h1 data-child-title="">Sound Seekers</h1>
        <p className="rc-title-instruction" data-child-instruction="">{primaryEntry.detail || (woodlandFirst ? 'Visit your Woodland Pals again.' : CHILD_COPY.soundSeekers.startInstruction)}</p>
        <button className="rc-primary" aria-label={primaryEntry.label} data-child-primary="" data-child-emphasis="primary" data-child-emphasis-cue="" disabled={primaryEntry.status === 'unavailable'} onClick={woodlandFirst ? onOpenWoodland : start}>{primaryEntry.label} <span aria-hidden="true">→</span></button>
        <div className="rc-title-choices" data-child-choices="" role="group" aria-label="Other places to go">
          {secondaryEntry && <button disabled={secondaryEntry.status === 'unavailable'} onClick={woodlandFirst ? start : onOpenWoodland}>
            {woodlandFirst && secondaryEntry.status === 'fresh' ? 'Three-world adventure' : secondaryEntry.label}
          </button>}
          <button onClick={exit}>Home</button>
        </div>
        <p className="rc-save" data-child-progress="" role="status">{blocked ? statusLine : woodlandFirst ? (ephemeral ? 'Guest adventure' : 'Saved on this device') : <>Place {stage.number} of {CAMPAIGN_STAGES.length} <span aria-hidden="true">· </span>{statusLine}</>}</p>
      </div>
    </section>}
    {mode === 'explore' && !visit && <>
      <section className="rc-objective">
        <div className="rc-objective-heading">
          <p className="rc-location">{worldName}</p>
          <h1 data-child-title="">{stage.name}</h1>
          <div className="rc-repair-progress" data-child-progress="">
            <span className="rc-repair-slots" aria-hidden="true">{stage.missionIds.map(id => <i key={id} data-filled={Boolean(progress?.campaign?.completedMissions[id])} />)}</span>
            <span>{repairCount} of {stage.missionIds.length} repairs</span>
          </div>
        </div>
        <div className="rc-objective-goal">
          <img src={withRepairedImageVersion(objectiveResident?.sprite)} alt={objectiveResident?.name || ''} />
          <p data-child-instruction="">{objectiveLine}{!travel && Boolean(song?.pairs) && <small className="rc-duet">{duetLine}</small>}</p>
          {(!stageRepaired || focusedMission) && <button className="rc-listen" aria-label="Hear the current Pal's problem" onClick={hearProblem}><SpeakerHigh weight="fill" aria-hidden="true" />Listen</button>}
        </div>
        {(canWalkToPal || nextPlaceOpen) && <div className="rc-objective-actions">
          {canWalkToPal && <button className={!hasContextAction && !nextPlaceOpen ? 'rc-primary' : undefined} data-child-primary={!hasContextAction && !nextPlaceOpen ? '' : undefined} onClick={() => sceneReady ? world.current?.walkToMission(focusedMission.id) : begin(focusedMission.id)}><SneakerMove weight="fill" aria-hidden="true" />{sceneReady ? 'Walk to' : 'Help'} {CAST[focusedMission.residentId]?.name || 'your Pal'}</button>}
          {nextPlaceOpen && <button className={!hasContextAction ? 'rc-primary' : undefined} data-child-primary={!hasContextAction ? '' : undefined} onClick={() => visitPlace(nextStage)}>Explore {nextStage.name}</button>}
        </div>}
        {recentRepair && <div className="rc-repair-receipt">
          <p role="status"><span aria-hidden="true">{repairedKind && <i className="rc-repaired-kind" style={{backgroundImage:`url("${withRepairedImageVersion(objectImage(repairedKind))}")`}} />}✓</span> {recentRepair.title} complete</p>
          {sceneReady && <button onClick={seeRepair}>See the repair</button>}
        </div>}
      </section>
      {sceneReady && snapshot.markers?.filter(marker => marker.visible && available.some(item => item.id === marker.missionId)).map(marker => {
        const item = getCampaignMission(marker.missionId);
        const resident = CAST[item.residentId];
        const mainGoal = item.id === focusedMission?.id;
        return <button key={marker.missionId} className="rc-world-marker" data-goal={mainGoal} data-displaced={marker.displaced} data-compact={marker.compact} style={{ left: marker.x, top: marker.y }} aria-label={`Walk to ${resident.name}: ${item.title}`} onClick={() => world.current?.walkToMission(marker.missionId)} />;
      })}
      {sceneReady && !paused && snapshot.visibleDiscoveries?.map(target => <button key={target.id} className="rc-world-marker rc-discovery-marker" data-discovery-id={target.id} style={{ left: target.x, top: target.y }} aria-label={`Walk to explore: ${target.label}`} onClick={() => world.current?.walkToDiscovery(target.id)} />)}
      <footer className="rc-explore-footer">
        {travel ? <p className="rc-route-status" data-arrived={travel.arrived ? 'true' : 'false'} role="status">
          <NavigationArt src={travelResident?.sprite || (travel.objectKind ? objectImage(travel.objectKind) : CAST.bouncy.sprite)} />
          <span>{travelLabel}{duetAvailable && (totalMain > 0 || Boolean(song?.pairs)) && <small className="rc-duet">{duetLine}</small>}</span>
          {!travel.arrived && <button aria-label="Stop walking" onClick={() => world.current?.stopTravel()}>×</button>}
        </p> : fieldMessage ? <p className="rc-field-message" role="status">{fieldMessage}</p> : null}
        {movementButtons}
        <button className="rc-jump" onClick={jump} aria-keyshortcuts="Space" aria-label="Jump" aria-description={duetAvailable ? "Jump together to play a duet." : undefined} disabled={!sceneReady}>
          {duetAvailable ? <MusicNotes weight="fill" aria-hidden="true" /> : <SneakerMove weight="fill" aria-hidden="true" />}Jump</button>
        {helpNearbyPal ? <button className="rc-primary" data-child-primary="" onClick={() => begin(nearbyMission.id)}>Help {objectiveResident.name}</button> : snapshot.worldInteraction && <button className="rc-primary" data-child-primary="" onClick={() => world.current?.interact()}>{({pickup:'Pick it up',place:'Put it here',operate:'Use it'})[snapshot.worldInteraction.action]}</button>}
        {trailLine && !fieldMessage && !travel && (snapshot.trail.complete
          ? <p className="rc-trail-progress" role="status">{trailLine}</p>
          : <button className="rc-trail-guide" onClick={guideTrail} aria-label="Find the next trail marker">
            <Path weight="bold" aria-hidden="true" /><span>{snapshot.trail.label}<small>{trailLine}</small></span>
          </button>)}
        <p className="rc-key-hint"><kbd>↑↓←→</kbd> Move <kbd>Space</kbd> Jump</p>
      </footer>
    </>}
    {mode === 'activity' && beat && <section className="rc-activity" aria-label={mission.title}><CampaignStageContext.Provider value={sceneReady ? mountStage : null}>{checkpoint.beatState.learningRecovery ? <LearningPracticeTask key={checkpoint.beatState.learningRecovery.id}
      id={checkpoint.beatState.learningRecovery.id} instrument="sound_seekers_campaign" question={checkpoint.beatState.learningRecovery.question}
      expected={checkpoint.beatState.learningRecovery.expected} transfer={checkpoint.beatState.learningRecovery.transfer} checkpoint={checkpoint.beatState.learningRecovery.task}
      onCheckpoint={task => save(saveCampaignLearningTask(progressRef.current, task, Date.now()))}
      onComplete={episode => { cancelCue(); if (!save(completeCampaignLearningTask(progressRef.current, episode, Date.now()))) return false; setFeedback(null); return true; }}
      onReplay={async question => { if (settings.muted || paused) return false; const sources = campaignLearningSources(question); registerCampaignAudio(audioCatalog.current, sources); await audio.current?.unlock(); return audio.current?.sequence(sources); }}
      onModelReplay={async question => { if (settings.muted || paused) return false; const sources = campaignLearningSources(question, true); registerCampaignAudio(audioCatalog.current, sources); await audio.current?.unlock(); return audio.current?.sequence(sources); }}
      initialPlayback={recoveryPlayback} explanation={question => question.explanation} paused={paused}
      renderPractice={props => <CampaignLearningScene {...props} onOptionAudio={playSources} residentId={mission.residentId} reducedMotion={settings.reduced}
        missionStep={{ index: checkpoint.beatIndex, total: checkpoint.challenges.length }} />}
      renderChoiceControl={({question, value, option, disabled, onChoose}) => {
        const choice = campaignDisplayChoices(question.authoredBeat, question.authoredState).find(item => item.id === value);
        const descriptor = choice && campaignSceneDescriptor(question.authoredBeat, choice);
        return descriptor ? <CampaignPracticeChoice descriptor={descriptor} label={option.label} onChoose={onChoose}
          disabled={disabled || practiceMediaFailures.some(id => id.startsWith(`${question.id}:`))} paused={paused}
          failureId={`${question.id}:${value}`} revision={practiceMediaRevision} onMediaState={onPracticeMediaState}
          onRetry={() => setPracticeMediaRevision(value => value + 1)} /> : null;
      }}
      renderWorkedExample={(question, expected) => {
        const beat = question.authoredBeat, choices = beat.view.choices || beat.view.options || beat.view.bins || [];
        const choice = choices.find(option => option.id === expected), descriptor = choice && campaignSceneDescriptor(beat, choice);
        return descriptor ? <div className="rounded-worked-scene"><CampaignPropArt descriptor={descriptor} delivered /><span>{descriptor.label}</span></div> : null;
      }} /> : <CampaignActivity beat={publicBeat(displayHold?.beat || beat)} state={displayHold?.state || checkpoint.beatState} missionStep={{ index: checkpoint.beatIndex, total: checkpoint.challenges.length }} teachingTarget={teachingTarget} residentId={mission.residentId} onAction={dispatch} onReplay={replay} onOptionAudio={playSources} onPictureShown={() => dispatch({ type: 'PICTURE_CUE_SHOWN' })} pictureCue={(displayHold?.state || checkpoint.beatState).modelShown ? soundPictureCue(displayHold?.beat || beat) : null} supportText={supportText} feedback={feedback} speaking={speaking} reducedMotion={settings.reduced} paused={paused} />}</CampaignStageContext.Provider><p className="rc-audio-error" role="status">{audioError}</p>{!saveState.ok && <div role="alert"><p>{statusLine}</p><button onClick={() => save(progressRef.current)}>Try saving again</button></div>}</section>}
    {(visit || modal==='adventures') && <PersonalView {...{Modal,stage,settings,updateSettings,friend,localPals,course,rewards,outdoor,restored:stageRepaired,visit,startVisit,leaveVisit,journey,movementButtons,blocked,saveState}}
      onClose={()=>setModal(null)} onAct={()=>world.current?.playAction()} onJump={jump} />}
    {sceneError && mode !== 'activity' && <button className="rc-retry-scene" onClick={() => setSceneRevision(value => value + 1)}>Try landscape again</button>}
    {modal === 'pause' && <Modal title="Paused" onClose={() => setModal(null)}><button className="rc-primary" onClick={() => setModal(null)}>Keep playing</button>{visit ? <button onClick={leaveVisit}>Back to {stage.name}</button> : <button onClick={() => setModal('places')}>Choose a place or play again</button>}<button aria-pressed={!settings.muted} onClick={() => updateSettings({ muted: !settings.muted })}>Voice and sounds: {settings.muted ? 'off' : 'on'}</button><button aria-pressed={settings.reduced} onClick={() => updateSettings({ reduced: !settings.reduced })}>Gentle movement: {settings.reduced ? 'on' : 'off'}</button><button aria-pressed={settings.low} onClick={() => updateSettings({ low: !settings.low })}>Simple landscape: {settings.low ? 'on' : 'off'}</button><button aria-pressed={settings.music} onClick={()=>updateSettings({music:!settings.music})}>Music: {settings.music?'on':'off'}</button><p>{statusLine}</p><button onClick={exit}>Leave for Home</button></Modal>}
    {modal === 'places' && <Modal title="Places" onClose={() => setModal(null)}>
      <section aria-label="Here now"><h3>Here now · {stage.name}</h3><p>Choose a Pal to help. Extra adventures are yours to choose.</p>{available.length ? missionChoices(available) : <p>Everyone here has been helped.</p>}</section>
      {sceneReady && !blocked && snapshot.discoveryTargets?.length > 0 && <details className="rc-journey rc-discovery-list"><summary>Explore objects</summary><p>Walk over, then choose Pick it up or Use it. These discoveries are optional.</p><div className="rc-mission-list">{snapshot.discoveryTargets.map(target => <button key={target.id} disabled={blocked} onClick={() => { setMode('explore'); setModal(null); walkRequest.current = target.id; }}><NavigationArt src={objectImage(target.objectKind)} /><span>{target.label}<small>Walk over</small></span></button>)}</div></details>}
      {mode !== 'activity' && sceneReady && trailLine && !blocked && <details className="rc-journey rc-trail-list">
        <summary>Trail markers</summary>
        <p>{snapshot.trail.label} · {trailLine}</p>
        {!snapshot.trail.complete && <button onClick={guideTrail}>Find the next trail marker</button>}
      </details>}
      {mode !== 'activity' && song && <details className="rc-journey">
        <summary>Music notes · {song.count} of {song.total}</summary>
        <p>Jump onto the three stones and find five notes along the paths. Tap a note to go to it, or press N for help. Find them all for a butterfly friend.</p>
        <p>Tap Bouncy or press Jump. Tap again on the way up to spin. Jump next to a Pal and listen for a reply. Four jumps play a duet!</p>
      </details>}
      {replayMissions.length > 0 && <details className="rc-journey"><summary>Play here again</summary>{missionChoices(replayMissions, true)}</details>}
      {nextStage && isCampaignStageUnlocked(progress, nextStage.id, ROUND_CAMPAIGN) && <button className="rc-primary" onClick={() => visitPlace(nextStage)}>Explore {nextStage.name}</button>}
      <details className="rc-journey"><summary>Your journey · {CAMPAIGN_STAGES.length} places</summary><p>Completed places stay open for another visit.</p>{CAMPAIGN_WORLDS.map(place => <section key={place.id}><h3>{place.name}</h3><ul className="rc-journey-list">{CAMPAIGN_STAGES.filter(item => item.worldId === place.id).map(item => { const unlocked = progress && isCampaignStageUnlocked(progress, item.id, ROUND_CAMPAIGN); const done = item.missionIds.filter(id => progress?.campaign?.completedMissions[id]).length; return <li key={item.id}>{unlocked ? <button disabled={blocked} onClick={() => visitPlace(item)}>{item.name}{item.id === stage.id ? ' · Here' : ''}<small>{done === item.missionIds.length ? 'Complete · Visit again' : `${done} of ${item.missionIds.length} main adventures done`}</small></button> : <span>{item.name}<small>Later in your journey</small></span>}</li>; })}</ul></section>)}</details>
    </Modal>}
  </main>;
}
