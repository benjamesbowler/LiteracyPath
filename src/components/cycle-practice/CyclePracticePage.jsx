import { checkComparisonCounts, checkPracticeComparison, freezeCycleCheckSample } from "./cycleCheckSampling.js";
import { createLearningDwell, LEARNING_PACE } from "../../utils/learningPace.js";
import { logStudentActivity } from "../../utils/progressSync.js";
import { markUsageItemReady, usageResponseTime, clearUsageItem } from "../../utils/usageObservation.js";
import ActivityButton from "../ActivityButton.jsx";
import { useEffect, useMemo, useRef, useState } from "react";

import { elSkillsBlockCycles } from "../../data/elSkillsBlockCycles.js";
import { longVowelCycle } from "../../data/longVowelCycles.js";
import { saveStudentFocusCyclePracticeAttempt } from "../../data/studentFocusSessionCore.js";
import { playableCycleCheckRound, resolveCyclePracticeAudio, getCyclePracticeFeedbackAudio, getCyclePracticeWordAudio } from "./cyclePracticeAudio.js";
import { CycleActivityRenderer, CycleIcon } from "./CycleActivityRenderer.jsx";
import { cyclePracticeCorrection } from "./cyclePracticeCorrections.js";
import { SpeakerIcon } from "../elQuest/AdventureRoundFrame.jsx";
import { playCueAudio, playCueSequence, preloadCueAudio, stopCueAudio, retainCueAudioSources } from "../../utils/audio/cuePlayer.js";
import { triggerTactileFeedback } from "../../utils/tactileFeedback.js";
import { preloadQuestionImages } from "../../utils/preloadQuestionMedia.js";
import { companionPortraitPath } from '../../data/companionArtwork.js';

import "../../styles/cycle-practice.css";

import { firstSoundResponseRound } from "../../data/cycleSoundWords.js";
import { cycleActivityRevision, cycleCheckRevision, CYCLE_PRACTICE_MINIMUM_SECONDS, CYCLE_PRACTICE_VERSION, CYCLE_PRACTICE_POLICY_VERSION, cycleQuestionRecord, summarizeCycleRecords, requiresCycleAudio } from "../../policy/cyclePracticePolicy.js";
import { LearningTeachingCard } from "../learning/LearningTeachingCard.jsx";
import { createLearningResponseEpisode, commitLearningResponse, advanceLearningResponseReceipt, recordLearningGuidedAction, recordLearningGuidedStep, startLearningWithModel, selectFreshLearningTransfer, learningStimulusSignature, learningGuidedModelIsPlaced, learningResponseCompletionEvent } from "../../utils/learningResponseState.js";
import { learningExpectedAnswer, objectLearningQuestion, usesLearningResponseEpisode } from "../../utils/learningResponseAdapters.js";
import { cyclePracticeReadiness } from "./cyclePracticeContent.js";
import { nextCyclePracticeTurn, preservesSpellingPracticePass, restoreCyclePracticeSession } from "./cyclePracticeRecovery.js";
import { buildCyclePlan, createCycleClock, cycleStorageKey, readCycleState, writeCycleState } from "./cyclePracticeState.js";

function createAttemptId() {
  return globalThis.crypto?.randomUUID?.() || `cycle-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function cycleFromId(cycleId) {
  return elSkillsBlockCycles.find(cycle => cycle.id === cycleId && Number.isInteger(cycle.cycleNumber)) || null;
}

function formatClock(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

function roundAudio(round) { return resolveCyclePracticeAudio(round); }
function roundAudioSources(round, includeObjectAudio = true) {
  const resolved = roundAudio(round);
  return [...new Set([...(resolved.sequence || []), ...(includeObjectAudio ? resolved.choiceAudio || [] : [])].filter(Boolean))];
}

function CyclePracticeSession({
  studentName = "Reader",
  progressScopeKey = "default",
  assignedCycleId = "cycle-1",
  focusSession = null,
  focusToken = "",
  client = null,
  reducedMotion = false,
  onContentAvailabilityChange = null,
  onExit = null,
  headerActions = null
}) {
  const cycleId = focusSession?.resolved_config?.cycle_id || assignedCycleId;
  const cycle = useMemo(() => cycleFromId(cycleId), [cycleId]);
  const lesson = longVowelCycle(cycle?.cycleNumber);
  const activityRevision = cycleActivityRevision(cycle?.cycleNumber);
  const sessionSeed = `${progressScopeKey}:${focusSession?.id || "preview"}`;
  const storageKey = cycleStorageKey(progressScopeKey, focusSession?.id, cycleId);
  const [state, setState] = useState(() => {
    const initial = restoreCyclePracticeSession(readCycleState(storageKey), {
    mode: "practice", practiceIndex: 0, pass: 0, assessmentIndex: 0, practiceSeed: `${sessionSeed}:${createAttemptId()}`,
    assessmentRecords: [], practiceRecords: [], attempts: 0, pendingAttempt: null,
    result: null, paused: false, earnedCount: 0, startedAt: new Date().toISOString()
    }, activityRevision, cycle?.cycleNumber);
    initial.attemptId ||= initial.pendingAttempt?.attemptId || createAttemptId();
    initial.storageUnavailable = initial.responseRecoveryIssue ? false : !writeCycleState(storageKey, initial);
    return initial;
  });
  const checkRevision = cycleCheckRevision(state, cycle?.cycleNumber);
  const seed = state.practiceSeed || sessionSeed;
  const stateRef = useRef(state);
  const [clock] = useState(() => { const value = createCycleClock(); value.restore(state.clock); return value; });
  const clockRef = useRef(clock);
  const [clockDisplay, setClockDisplay] = useState({ ...clock.values });
  const elapsedSeconds = clockDisplay.activePracticeSeconds;
  const [feedback, setFeedback] = useState("");
  const [feedbackTone, setFeedbackTone] = useState("ready");
  const [feedbackRound, setFeedbackRound] = useState(null);
  const [feedbackKey, setFeedbackKey] = useState("");
  const [feedbackActivityKey, setFeedbackActivityKey] = useState("");
  const [feedbackSequence, setFeedbackSequence] = useState([]);
  const [compact, setCompact] = useState(() => globalThis.matchMedia?.("(max-height: 560px)").matches || false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [mediaRevision, setMediaRevision] = useState(0);
  const [picturesReadyFor, setPicturesReadyFor] = useState("");
  const activitySpace = useRef(null);
  const [subtarget, setSubtarget] = useState(null);
  const [answerPending, setAnswerPending] = useState(false);
  const [audioStatus, setAudioStatus] = useState("ready");
  const [deliveredOwner, setDeliveredOwner] = useState("");
  const [message, setMessage] = useState(state.pendingAttempt ? "Your check is ready to save. Choose Retry save." : "");
  const [storageFailed, setStorageFailed] = useState(Boolean(state.storageUnavailable));
  const commitGuard = useRef(false);
  const saveGuard = useRef(false);
  const feedbackDwell = useRef(null);
  const feedbackContext = useRef(null);
  const audioEpoch = useRef(0);
  const audioWatchdog = useRef(null);
  const audioDelivery = useRef("pending");
  const audioDeliveryOwner = useRef("");
  const completePromptOwner = useRef("");
  const feedbackResume = useRef(null);
  const feedbackVoice = useRef(null);
  const audioWindowRelease = useRef(null);
  const { mode, practiceIndex, assessmentIndex, attempts, result, paused } = state;
  const includeSpellingTransfer = !preservesSpellingPracticePass(state.activityRevision, activityRevision);
  const practice = useMemo(() => buildCyclePlan(cycle, seed, state.pass, false, { includeSpellingTransfer }), [cycle, seed, state.pass, includeSpellingTransfer]);
  const checkSampleForPlan = state.responseRecoveryIssue || state.pendingAttempt || state.result ? undefined : state.checkSample;
  const check = useMemo(() => buildCyclePlan(cycle, checkSampleForPlan?.seed || `${sessionSeed}:assessment`, 0, true,
    { checkRevision, checkSample: checkSampleForPlan }), [cycle, sessionSeed, checkRevision, checkSampleForPlan]);
  const practicePlan = practice.rounds;
  const assessmentPlan = useMemo(() => check.rounds.map(playableCycleCheckRound), [check.rounds]);
  const locked = Boolean(focusSession?.id);
  const baseRound = state.responseRecoveryIssue ? undefined : mode === "assessment" ? assessmentPlan[assessmentIndex] : practicePlan[practiceIndex];
  const episode = !state.responseRecoveryIssue && mode === "practice" ? state.responseEpisode : null;
  const currentRound = episode?.role === "transfer" ? episode.question : baseRound;
  const totalRounds = mode === "assessment" ? assessmentPlan.length : practicePlan.length;
  const currentRoundNumber = (mode === "assessment" ? assessmentIndex : practiceIndex) + 1;
  const roundKey = `${mode}:${state.pass}:${currentRound?.id}:${attempts}`;
  const roundRunKey = `${mode}:${state.pass}:${currentRound?.id}`;
  const currentObject = currentRound?.objects?.length
    ? (subtarget?.roundRunKey === roundRunKey ? subtarget.object : currentRound.objects.find(object => !(mode === "assessment" ? state.assessmentRecords : state.practiceRecords).some(record => record.questionId === `${currentRound.id}:object:${object.word}` && record.presentationRole !== "transfer" && (mode === "assessment" || record.evidence?.objectCorrect) && (mode === "assessment" || record.evidence?.practicePass === state.pass))))
    : null;
  const teachingRound = currentObject
    ? { ...currentRound, ...currentObject, targetWord: currentObject.word }
    : currentRound;
  const teachingOwner = `${roundKey}:target:${teachingRound?.targetWord || ""}:audio:${teachingRound?.audio || ""}`;
  const teachingReady = audioStatus === "ready" && deliveredOwner === teachingOwner;
  const pictureKey = `${feedbackActivityKey || roundRunKey}:${currentObject?.word || ""}:${mediaRevision}`;
  const picturesReady = picturesReadyFor === pictureKey;
  useEffect(() => {
    const started = markUsageItemReady(progressScopeKey, teachingOwner, picturesReady && teachingReady && !paused && !mediaFailed && !answerPending);
    if (started && currentRound) logStudentActivity("cycle_practice", currentRound.id, "items_offered", { collectionVersion: 2,
      itemIds: [currentRound.id], cycleId, mode });
    return () => clearUsageItem(progressScopeKey, teachingOwner);
  }, [progressScopeKey, teachingOwner, picturesReady, teachingReady, paused, mediaFailed, answerPending, currentRound, cycleId, mode]);
  function observeCyclePress(event) {
    const bounds = activitySpace.current?.getBoundingClientRect();
    if (!bounds || !currentRound || event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return;
    if (!(commitGuard.current || answerPending || paused || mediaFailed || !picturesReady)) { activity(); return; }
    logStudentActivity("cycle_practice", currentRound.id, "press", {
      collectionVersion: 2, questionId: currentRound.id, cycleId, mode,
      ignoredPressCount: 1, repeatPressCount: answerPending || commitGuard.current ? 1 : 0,
      interactionState: mediaFailed ? "media_unavailable" : !picturesReady ? "pictures_loading" : paused ? "paused" : "feedback_pending"
    });
  }
  function checkPictures() {
    const pictures = [...(activitySpace.current?.querySelectorAll("img") || [])];
    if ((!pictures.length || pictures.every(image => image.complete && image.naturalWidth > 0))) setPicturesReadyFor(pictureKey);
  }
  useEffect(() => {
    const frame = requestAnimationFrame(checkPictures);
    return () => cancelAnimationFrame(frame);
    // The mounted picture set changes only with this exact activity/object/retry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pictureKey]);
  useEffect(() => {
    const media = window.matchMedia("(max-height: 560px)");
    const resize = () => setCompact(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    if (picturesReady || mediaFailed || paused) return;
    const timeout = setTimeout(() => setMediaFailed(true), 15000);
    return () => clearTimeout(timeout);
  }, [pictureKey, picturesReady, mediaFailed, paused]);

  function invalidateTeaching() {
    clearTimeout(audioWatchdog.current);
    audioEpoch.current += 1;
    audioDeliveryOwner.current = "";
    completePromptOwner.current = "";
    audioDelivery.current = "pending";
  }
  function cancelFeedbackVoice() {
    feedbackVoice.current?.finish();
  }

  function persist(next) {
    const snapshot = { ...next, clock: { ...clockRef.current.values } };
    const saved = writeCycleState(storageKey, snapshot);
    setStorageFailed(!saved);
    return { snapshot, saved };
  }
  function update(patch) {
    if (stateRef.current.responseRecoveryIssue) return false;
    if (["mode", "practiceIndex", "assessmentIndex", "pass", "attempts"].some(key =>
      Object.hasOwn(patch, key) && patch[key] !== stateRef.current[key])) invalidateTeaching();
    const { snapshot, saved } = persist({ ...stateRef.current, ...patch });
    stateRef.current = snapshot;
    setState(snapshot);
    return saved;
  }
  function activity() {
    clockRef.current.tick(performance.now(), stateRef.current.mode, document.visibilityState !== "hidden", stateRef.current.paused);
    clockRef.current.input(performance.now(), stateRef.current.mode, document.visibilityState !== "hidden", stateRef.current.paused);
    setClockDisplay({ ...clockRef.current.values });
  }
  useEffect(() => {
    if (stateRef.current.responseRecoveryIssue) return;
    const tick = () => {
      const current = stateRef.current;
      clockRef.current.tick(performance.now(), current.pendingAttempt || current.result ? "finished" : current.mode, document.visibilityState !== "hidden", current.paused);
      setClockDisplay({ ...clockRef.current.values });
    };
    const visibility = () => {
      tick(); clockRef.current.resetInput();
      if (document.visibilityState === "hidden") {
        feedbackDwell.current?.pause();
        if (stateRef.current.responseEpisode?.phase === "receipt") update({ responseFeedbackRemainingMs: feedbackDwell.current?.remainingMs ?? null });
        invalidateTeaching(); cancelFeedbackVoice(); stopCueAudio();
        // A final answer is frozen before its feedback finishes. Its save still
        // needs the retained continuation when the child returns to this tab.
        if (!stateRef.current.result && (!stateRef.current.pendingAttempt || feedbackResume.current)) update({ paused: true });
      }
    };
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", visibility);
    const save = () => writeCycleState(storageKey, { ...stateRef.current, ...(stateRef.current.responseEpisode?.phase === "receipt" && feedbackDwell.current?.active ? { responseFeedbackRemainingMs: feedbackDwell.current.remainingMs } : {}), clock: { ...clockRef.current.values } });
    window.addEventListener("pagehide", save);
    return () => {
      tick(); save(); clearInterval(timer); feedbackDwell.current?.cancel();
      document.removeEventListener("visibilitychange", visibility); window.removeEventListener("pagehide", save);
      clearTimeout(audioWatchdog.current); audioEpoch.current += 1; cancelFeedbackVoice(); stopCueAudio();
      audioWindowRelease.current?.(); audioWindowRelease.current = null;
    };
    // These long-lived listeners read mutable session values through stateRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);
  useEffect(() => {
    if (!storageFailed) return undefined;
    const warn = event => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [storageFailed]);
  useEffect(() => {
    onContentAvailabilityChange?.(Boolean(cycle && practicePlan.length && assessmentPlan.length && !practice.unavailable.length && !check.unavailable.length));
  }, [cycle, practicePlan.length, assessmentPlan.length, practice.unavailable.length, check.unavailable.length, onContentAvailabilityChange]);

  function playRoundAudio(part = "full") {
    if (!currentRound || paused || ["teaching", "finish_teaching"].includes(stateRef.current.responseEpisode?.phase) || document.visibilityState === "hidden") return;
    const epoch = ++audioEpoch.current;
    const owner = teachingOwner;
    audioDeliveryOwner.current = owner;
    cancelFeedbackVoice();
    stopCueAudio();
    const resolved = roundAudio(teachingRound);
    // A sentence or word replay is optional listening. It cannot complete
    // a missing, failed or interrupted required prompt, or erase a prompt
    // the child already heard in full on this exact turn.
    const whole = part === "full";
    if (whole) completePromptOwner.current = "";
    const heardPrompt = completePromptOwner.current === owner;
    const sequence = part === "sentence" ? [resolved.contentAudio]
      : part === "word" ? resolved.targetAudio : resolved.sequence;
    if (mode === "assessment" && assessmentIndex === 0 && whole) sequence.unshift(getCyclePracticeFeedbackAudio("readyForCheck"));
    if (mode === "practice" && attempts >= 2 && currentRound.mechanicId === "pictureSound" && currentRound.audio) sequence.push(currentRound.audio);
    let terminal = false;
    const fail = () => {
      if (epoch !== audioEpoch.current || owner !== audioDeliveryOwner.current || terminal) return;
      terminal = true;
      clearTimeout(audioWatchdog.current);
      audioDelivery.current = heardPrompt ? "delivered" : "unavailable";
      setAudioStatus("unavailable");
    };
    // A missing authored target cannot be substituted by a delivered instruction.
    if (!resolved.instructionAudio || (currentRound.contextText && (!resolved.contentAudio || !resolved.targetAudio.length)) || !sequence.length || (requiresCycleAudio(currentRound) && !resolved.targetAudio.length && !resolved.contentAudio && currentRound.variant !== "wordParts")) { fail(); return; }
    audioDelivery.current = heardPrompt ? "delivered" : "pending";
    setAudioStatus("playing");
    // A media element can stall without emitting error or ended. Recover the
    // replay route if any short authored clip stops making delivery progress.
    const watch = () => {
      clearTimeout(audioWatchdog.current);
      audioWatchdog.current = setTimeout(() => { fail(); if (epoch === audioEpoch.current) stopCueAudio(); }, 20000);
    };
    watch();
    playCueSequence(sequence, {
      gapMs: 40, playImmediately: true,
      onItemDelivery: event => { if (!terminal && epoch === audioEpoch.current && ["loading", "started", "completed"].includes(event.type)) watch(); },
      onDelivery: event => {
        if (epoch !== audioEpoch.current || owner !== audioDeliveryOwner.current || terminal) return;
        if (event.type === "completed") {
          terminal = true;
          clearTimeout(audioWatchdog.current);
          if (whole) completePromptOwner.current = owner;
          const delivered = completePromptOwner.current === owner;
          audioDelivery.current = delivered ? "delivered" : "unavailable";
          setDeliveredOwner(delivered ? owner : "");
          setAudioStatus(delivered ? "ready" : "incomplete");
        } else if (event.type === "interrupted") {
          terminal = true;
          clearTimeout(audioWatchdog.current);
          audioDelivery.current = heardPrompt ? "delivered" : "interrupted";
          setAudioStatus("unavailable");
        } else if (["failed", "unavailable"].includes(event.type)) fail();
      }, onUnavailable: fail
    });
  }
  useEffect(() => {
    // Retain the new window before releasing the old one, so shared current /
    // next recordings keep their decoded elements across answers and retries.
    const plan = mode === "assessment" ? assessmentPlan : practicePlan;
    const index = mode === "assessment" ? assessmentIndex : practiceIndex;
    const windowRounds = result || state.pendingAttempt ? [] : plan.slice(index, index + 3);
    const currentPictures = windowRounds.length
      ? preloadQuestionImages(windowRounds[0], { priority: "high" })
      : Promise.resolve([]);
    const sources = [...new Set(windowRounds.flatMap(r => roundAudioSources(r)))];
    const release = retainCueAudioSources(sources);
    audioWindowRelease.current?.();
    audioWindowRelease.current = release;
    const essentials = sources.length ? [...new Set(roundAudioSources(plan[index], false))] : [];
    let cancelled = false;
    Promise.allSettled([currentPictures, ...essentials.map(src => preloadCueAudio(src))]).then(() => {
      if (cancelled) return;
      windowRounds.slice(1).forEach(round => { void preloadQuestionImages(round, { priority: "low" }); });
      sources.filter(src => !essentials.includes(src)).forEach(src => { void preloadCueAudio(src); });
    });
    return () => { cancelled = true; };
    // Retention is released on replacement or session cleanup, not on feedback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, practicePlan, assessmentPlan, practiceIndex, assessmentIndex, Boolean(result), Boolean(state.pendingAttempt)]);
  useEffect(() => {
    if (!currentRound || result || state.pendingAttempt || paused || answerPending) return undefined;
    audioDelivery.current = "pending";
    audioDeliveryOwner.current = "";
    const epoch = audioEpoch.current;
    let cancelled = false;
    let startTimer;
    const start = () => {
      if (cancelled || epoch !== audioEpoch.current) return;
      startTimer = setTimeout(() => {
        if (!cancelled && epoch === audioEpoch.current) playRoundAudio();
      }, 0);
    };
    // The next playfield is already usable. Let feedback finish naturally;
    // a fresh answer or replay can interrupt it without queuing more voices.
    if (feedbackVoice.current) feedbackVoice.current.done.then(start);
    else start();
    return () => {
      cancelled = true; clearTimeout(startTimer); invalidateTeaching();
      if (!feedbackVoice.current) stopCueAudio();
    };
    // roundKey includes retries so every callback belongs to one mounted mechanic.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teachingOwner, paused, answerPending, Boolean(result), Boolean(state.pendingAttempt)]);

  useEffect(() => {
    if (!result) return undefined;
    const timer = setTimeout(() => playCueAudio(getCyclePracticeFeedbackAudio(result.savedToTeacher ? "saved" : "complete")), 0);
    return () => { clearTimeout(timer); stopCueAudio(); };
  }, [result]);

  function resetFeedback() {
    setFeedback(""); setFeedbackTone("ready"); setFeedbackRound(null); setFeedbackKey(""); setFeedbackActivityKey(""); setFeedbackSequence([]);
  }
  function startFeedbackVoice(sequence) {
    cancelFeedbackVoice();
    let resolve;
    const voice = { done: new Promise(complete => { resolve = complete; }), finished: false };
    voice.finish = () => {
      if (voice.finished) return;
      voice.finished = true;
      clearTimeout(voice.startTimer); clearTimeout(voice.watchdog);
      if (feedbackVoice.current === voice) feedbackVoice.current = null;
      resolve();
    };
    feedbackVoice.current = voice;
    // The next target waits for the voice's real terminal delivery. This bound
    // handles broken media events without truncating ordinary sentence readback.
    voice.startTimer = setTimeout(() => {
      if (voice.finished) return;
      if (!sequence.length) { voice.finish(); return; }
      voice.watchdog = setTimeout(() => {
        if (feedbackVoice.current !== voice) return;
        voice.finish(); stopCueAudio();
      }, 20000);
      playCueSequence(sequence, {
        gapMs: 40,
        onDelivery: event => { if (["completed", "failed", "unavailable", "interrupted"].includes(event.type)) voice.finish(); },
        onUnavailable: voice.finish,
      });
    }, 0);
    return voice.done;
  }
  function playFeedbackThen(key, round, done, correctionSequence = null) {
    const sequence = correctionSequence || [getCyclePracticeFeedbackAudio(key), key === "correct" ? round.audio : ""].filter(Boolean);
    feedbackDwell.current?.cancel();
    feedbackResume.current = done;
    feedbackContext.current = { sequence };
    const assessment = stateRef.current.mode === "assessment";
    const owner = createLearningDwell({
      // Formal checking retains its neutral, short receipt. Supported practice
      // keeps the answered object and readable correction on screen.
      minimumMs: assessment ? 450 : Number.isFinite(stateRef.current.responseFeedbackRemainingMs) ? stateRef.current.responseFeedbackRemainingMs : round.sentence || round.targetSentence || /sentence/i.test(round.mechanicId || round.type || "") ? LEARNING_PACE.sentence : LEARNING_PACE.word,
      settleMs: assessment ? 0 : LEARNING_PACE.settle,
      onAdvance: () => { feedbackResume.current = null; feedbackContext.current = null; done(); }
    });
    feedbackDwell.current = owner;
    const voice = startFeedbackVoice(sequence);
    if (!assessment) owner.waitFor(voice);
    if (stateRef.current.paused || document.hidden) owner.pause();
  }
  function handleOutcome(outcome = {}) {
    if (storageFailed || commitGuard.current || answerPending || !currentRound || result || paused
      || stateRef.current.pendingAttempt || (episode && episode.phase !== "answer") || mediaFailed || !picturesReady || document.visibilityState === "hidden") return false;
    if (currentObject && (outcome.object?.word !== currentObject.word || outcome.object?.audio !== currentObject.audio)) return false;
    commitGuard.current = true;
    activity();
    const current = stateRef.current;
    const responseRound = firstSoundResponseRound(objectLearningQuestion(currentRound, currentObject), outcome);
    const record = cycleQuestionRecord(responseRound, { ...outcome, evidence: {
      ...outcome.evidence,
      ...(mode === "assessment" && current.checkSample ? { practiceComparison: checkPracticeComparison(responseRound, current.checkSample) } : {}),
      ...((current.learningResponses || []).some(event => event.learningEpisode?.guidedActions?.some(action => learningStimulusSignature(action.question) === learningStimulusSignature(responseRound))
        || (event.learningEpisode?.guidedActions?.length && event.learningEpisode?.responses?.some(response => response.presentationRole === "transfer" && learningStimulusSignature(response.question) === learningStimulusSignature(responseRound))))
        ? { independent: false, supportUsed: [...(outcome.evidence?.supportUsed || []), "recent_transfer_teaching"] } : {}),
      practicePass: current.pass, activityRevision: current.activityRevision,
      activityCompleted: Boolean(outcome.correct && !outcome.partial && episode?.role !== "transfer")
    } }, { mode, attempts: episode?.role === "transfer" ? 1 : current.attempts, audioDelivery: audioDelivery.current });
    Object.assign(record, { collectionVersion: 2, responseTimeMs: usageResponseTime(progressScopeKey, teachingOwner),
      answerEventId: createAttemptId(), attemptCount: current.attempts + 1 });
    logStudentActivity("cycle_practice", record.questionId, "answer", { ...record,
      cycleId, evidenceType: record.responseStatus === "supported" ? "supported" : "independent",
      validity: record.responseStatus === "media_failed" ? "invalid" : "valid",
      mediaReady: record.responseStatus !== "media_failed", mediaFailure: record.responseStatus === "media_failed"
    });
    invalidateTeaching();
    cancelFeedbackVoice();
    stopCueAudio();
    setAnswerPending(true);
    setFeedbackRound(currentRound); setFeedbackKey(roundKey); setFeedbackActivityKey(roundRunKey);
    setFeedbackTone(outcome.correct ? "correct" : "incorrect");
    const correction = outcome.correct ? null : cyclePracticeCorrection(responseRound, outcome, mode);
    if (correction && mode === "practice" && record.audioDelivery === "unavailable") {
      correction.text = "Sound stopped. Your work is saved. Try the speaker again.";
    }
    setFeedback(outcome.correct ? "That's right!" : correction.text);
    setFeedbackSequence(mode === "practice" ? correction?.sequence || [] : []);
    const release = () => {
      if (!outcome.correct && mode === "practice") {
        // Keep the useful correction visible while the same choices reopen.
        setFeedbackRound(null); setFeedbackKey(""); setFeedbackActivityKey("");
      } else resetFeedback();
      setAnswerPending(false); commitGuard.current = false;
    };
    if (mode === "practice" && usesLearningResponseEpisode(responseRound)) {
      const fresh = episode || makeCycleEpisode(responseRound, outcome);
      const nextEpisode = commitLearningResponse(fresh, { selected: outcome.selected, correct: outcome.correct,
        responseStatus: "answered", valid: record.responseStatus !== "media_failed",
        supported: record.responseStatus === "supported", supportUsed: record.evidence?.supportUsed || [],
        responseTimeMs: record.responseTimeMs, media: { audioDelivery: record.audioDelivery } });
      record.presentationRole = fresh.role;
      // A transfer is another exposure inside the same curriculum slot.
      // Only the original activity can count towards the 36-task minimum.
      if (fresh.role === "transfer") record.activityCompleted = false;
      const savedResponse = update({ responseFeedbackRemainingMs: null, responseEpisode: nextEpisode, practiceRecords: [...current.practiceRecords, record],
        learningResponses: [...(current.learningResponses || []), learningResponseCompletionEvent(nextEpisode)] });
      if (!savedResponse) { resetFeedback(); setAnswerPending(false); return true; }
      playFeedbackThen(outcome.correct ? "correct" : "retry", responseRound, () => {
        const advanced = advanceLearningResponseReceipt(stateRef.current.responseEpisode);
        if (!update({ responseFeedbackRemainingMs: null, responseEpisode: advanced })) { resetFeedback(); setAnswerPending(false); return; } resetFeedback(); setAnswerPending(false); commitGuard.current = false;
        if (advanced.phase === "complete") completeCycleEpisode(advanced);
      }, correction?.sequence);
      return true;
    }
    if (outcome.partial) {
      if (mode === "assessment") update({ assessmentRecords: [...current.assessmentRecords, record] });
      else update({ practiceRecords: [...current.practiceRecords, record], attempts: outcome.correct ? current.attempts : current.attempts + 1 });
      playFeedbackThen(outcome.correct ? "correct" : mode === "assessment" ? "notQuite" : "retry", responseRound, release, correction?.sequence);
      return;
    }
    if (mode === "assessment") {
      const records = [...current.assessmentRecords, record];
      if (assessmentIndex + 1 >= assessmentPlan.length) {
        const attempt = freezeAttempt(records);
        update({ assessmentRecords: records, pendingAttempt: attempt });
        playFeedbackThen(outcome.correct ? "correct" : "notQuite", responseRound, () => { resetFeedback(); void saveAttempt(attempt); });
        return;
      }
      update({ assessmentRecords: records, assessmentIndex: assessmentIndex + 1 });
      playFeedbackThen(outcome.correct ? "correct" : "notQuite", responseRound, release);
      return;
    }
    const practiceRecords = [...current.practiceRecords, record];
    if (!outcome.correct) {
      update({ attempts: current.attempts + 1, practiceRecords });
      playFeedbackThen("retry", responseRound, release, correction.sequence);
      return;
    }
    update({ practiceRecords, attempts: 0, earnedCount: (current.earnedCount || 0) + 1,
      ...nextCyclePracticeTurn(current, practicePlan.length, activityRevision) });
    playFeedbackThen((current.earnedCount || 0) % 6 === 5 ? "complete" : "correct", responseRound, () => {
      release();
      if (cyclePracticeReadiness(cycle, stateRef.current.practiceRecords, clockRef.current.values.activePracticeSeconds).ready && !practice.unavailable.length && !check.unavailable.length) startAssessment();
    });
  }
  function makeCycleEpisode(question, outcome) {
    // The first correct answer goes straight to its receipt. Build a
    // transfer only after a miss, favouring a new example of the same sound.
    let transferQuestion = null;
    if (!outcome.correct) {
      const seen = new Set(stateRef.current.practiceRecords.map(record => record.questionId));
      const findExample = rounds => {
        const candidates = rounds.flatMap(candidate => candidate.objects?.length
          ? candidate.objects.map(object => objectLearningQuestion(candidate, object)) : [candidate])
          .filter(item => !seen.has(item.id) && item.variant === question.variant && item.missingIndex === question.missingIndex && (!question.targetWord || item.targetWord !== question.targetWord));
        const target = question.mechanicId === "soundSort" ? question.answer : question.targetGrapheme;
        const sameSound = candidates.filter(item => (question.mechanicId === "soundSort" ? item.answer : item.targetGrapheme) === target);
        return selectFreshLearningTransfer(question, sameSound) || selectFreshLearningTransfer(question, candidates);
      };
      transferQuestion = findExample(practicePlan.slice(practiceIndex + 2));
      if (!transferQuestion) transferQuestion = findExample(buildCyclePlan(cycle, `${seed}:transfer:${state.pass}:${practiceIndex}`, state.pass + 1, false, { includeSpellingTransfer }).rounds);
    }
    const created = createLearningResponseEpisode({ id: `${state.attemptId}:practice:${state.pass}:${practiceIndex}:${question.id}`, instrument: "cycle_practice",
      slotId: practiceIndex, question, expected: learningExpectedAnswer(question), transfer: transferQuestion ? { question: transferQuestion, expected: learningExpectedAnswer(transferQuestion) } : null });
    return { ...created, originalRound: baseRound, originalObject: currentObject, originalPartial: Boolean(outcome.partial) };
  }
  function completeCycleEpisode(completed) {
    const current = stateRef.current;
    let records = current.practiceRecords;
    if (completed.completion?.supported && completed.guidedActions.length) {
      const question = completed.firstQuestion;
      const supportedRecord = cycleQuestionRecord(question, { correct: true, partial: completed.originalPartial, selected: completed.firstExpected, evidence: {
        independent: false, supportUsed: ["worked_model_and_transfer"], practicePass: current.pass, activityRevision: current.activityRevision,
        objectCorrect: Boolean(completed.originalObject), activityCompleted: !completed.originalPartial
      } }, { mode: "practice", attempts: 1, audioDelivery: completed.firstResponse?.media?.audioDelivery || "not_played" });
      records = [...records, { ...supportedRecord, presentationRole: "guided", answerEventId: completed.completion.rewardId }];
    }
    const advance = !completed.originalPartial;
    const saved = update({ modelNext: completed.completion?.unresolved === true, responseEpisode: null, learningResponses: [...(current.learningResponses || []), learningResponseCompletionEvent(completed)],
      practiceRecords: records, attempts: 0, responseRevision: (current.responseRevision || 0) + 1,
      ...(advance ? { earnedCount: (current.earnedCount || 0) + Number(completed.completion?.completed === true), ...nextCyclePracticeTurn(current, practicePlan.length, activityRevision) } : {}) });
    setSubtarget(null); invalidateTeaching(); resetFeedback(); setAnswerPending(false); commitGuard.current = false;
    if (saved && advance) startAssessment();
  }
  useEffect(() => {
    if (state.responseEpisode || !state.attempts || mode !== "practice" || !currentRound || !usesLearningResponseEpisode(currentRound)) return;
    const question = objectLearningQuestion(currentRound, currentObject);
    const original = state.practiceRecords.find(record => record.questionId === question.id && record.evidence?.practicePass === state.pass);
    let migrated = makeCycleEpisode(question, { partial: Boolean(currentObject && currentRound.objects.indexOf(currentObject) < currentRound.objects.length - 1) });
    if (original?.responseStatus === "incorrect") migrated = advanceLearningResponseReceipt(commitLearningResponse(migrated, {
      selected: original.selected, correct: false, valid: true, responseTimeMs: original.responseTimeMs, media: { audioDelivery: original.audioDelivery }, occurredAt: original.recordedAt || state.startedAt
    }));
    else migrated = startLearningWithModel(migrated);
    update({ responseEpisode: { ...migrated, restoredLegacyRetry: true }, attempts: 0 });
    // Retain old evidence; stop reopening an old same-choice retry as soon as it resumes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.attempts, state.responseEpisode, mode, currentRound?.id, currentObject?.word]);
  useEffect(() => {
    if (!state.modelNext || state.responseEpisode || mode !== "practice" || !currentRound || !usesLearningResponseEpisode(currentRound)) return;
    const objectQuestion = objectLearningQuestion(currentRound, currentObject);
    const created = makeCycleEpisode(objectQuestion, { partial: Boolean(currentObject && currentRound.objects.indexOf(currentObject) < currentRound.objects.length - 1) });
    update({ modelNext: false, responseEpisode: startLearningWithModel(created) });
    // A visible model makes the next episode easier without changing certified targets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.modelNext, state.responseEpisode, mode, currentRound?.id, currentObject?.word]);
  function guideCycle(selected) {
    const next = recordLearningGuidedAction(stateRef.current.responseEpisode, selected);
    if (next === stateRef.current.responseEpisode) return;
    activity(); const savedModel = update({ responseEpisode: next, learningResponses: [...(stateRef.current.learningResponses || []), learningResponseCompletionEvent(next)] });
    if (!savedModel) return;
    invalidateTeaching(); setSubtarget(null); resetFeedback(); setAnswerPending(false); commitGuard.current = false;
    if (next.phase === "complete") completeCycleEpisode(next);
  }
  useEffect(() => {
    const saved = stateRef.current.responseEpisode;
    if (storageFailed || mode !== "practice" || saved?.phase !== "receipt" || answerPending || feedbackRound || paused) return;
    setAnswerPending(true); commitGuard.current = true;
    const response = saved.responses.at(-1);
    const correction = cyclePracticeCorrection(saved.question, { selected: response.selected }, "practice");
    setFeedback(response.observedCorrect ? "That's right!" : correction.text);
    playFeedbackThen(response.observedCorrect ? "correct" : "retry", saved.question, () => {
      const advanced = advanceLearningResponseReceipt(stateRef.current.responseEpisode);
      if (!update({ responseFeedbackRemainingMs: null, responseEpisode: advanced })) { resetFeedback(); setAnswerPending(false); return; } resetFeedback(); setAnswerPending(false); commitGuard.current = false;
      if (advanced.phase === "complete") completeCycleEpisode(advanced);
    }, response.observedCorrect ? undefined : correction.sequence);
    // A restored receipt receives the same foreground dwell; responses are never recommitted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, episode?.id, episode?.phase, paused, storageFailed]);
  function startAssessment() {
    if (!cyclePracticeReadiness(cycle, stateRef.current.practiceRecords, clockRef.current.values.activePracticeSeconds).ready || practice.unavailable.length || check.unavailable.length) return;
    clockRef.current.tick(performance.now(), "assessment", document.visibilityState !== "hidden", false);
    clockRef.current.resetInput();
    resetFeedback(); setMessage("");
    const checkSample = freezeCycleCheckSample(stateRef.current.practiceRecords, `${sessionSeed}:assessment`);
    update({ mode: "assessment", checkRevision, checkSample, modelNext: false, assessmentIndex: 0, assessmentRecords: [], attempts: 0, frozenPracticeSeconds: clockRef.current.values.activePracticeSeconds });
  }
  function freezeAttempt(records) {
    clockRef.current.tick(performance.now(), "finished", document.visibilityState !== "hidden", paused);
    const clock = clockRef.current.values;
    const practiceAreas = new Map();
    for (const record of stateRef.current.practiceRecords) practiceAreas.set(record.construct, (practiceAreas.get(record.construct) || 0) + 1);
    return {
      attemptId: stateRef.current.attemptId, assessmentType: "cycle_practice_check", cycleId: cycle.id, cycleNumber: cycle.cycleNumber,
      practiceSeconds: Math.floor(stateRef.current.frozenPracticeSeconds ?? clock.activePracticeSeconds),
      sessionElapsedSeconds: Math.floor(clock.sessionElapsedSeconds), checkSeconds: Math.floor(clock.checkSeconds),
      ...summarizeCycleRecords(records), questionRecords: records,
      learningResponsePolicyVersion: "learning-response-v1", learningResponses: stateRef.current.learningResponses || [],
      practiceManifest: [...practiceAreas].map(([construct, responses]) => ({
        construct, responses, ...(stateRef.current.checkSample ? {
          checkExamples: checkComparisonCounts(records.filter(row => row.construct === construct))
        } : {})
      })),
      checkManifest: records.map(({ questionId, construct, responseStatus }) => ({ questionId, construct, responseStatus })),
      assessmentVersion: CYCLE_PRACTICE_VERSION, contentVersion: CYCLE_PRACTICE_VERSION, policyVersion: CYCLE_PRACTICE_POLICY_VERSION,
      startedAt: stateRef.current.startedAt, completedAt: new Date().toISOString()
    };
  }
  async function saveAttempt(attempt = stateRef.current.pendingAttempt) {
    if (!attempt || saveGuard.current) return;
    saveGuard.current = true; setAnswerPending(true); setMessage("");
    try {
      let savedToTeacher = false;
      if (focusSession?.id) {
        if (!focusToken || !client) throw new Error("session_unavailable");
        const saved = await saveStudentFocusCyclePracticeAttempt({ client, token: focusToken, sessionId: focusSession.id, attempt });
        if (saved?.ok !== true) throw new Error(saved?.error || "save_failed");
        savedToTeacher = true;
      }
      update({ result: { ...attempt, savedToTeacher }, pendingAttempt: null });
    } catch {
      setMessage("Your answers are kept here. Retry save when your connection or sign-in is ready.");
    } finally { saveGuard.current = false; commitGuard.current = false; setAnswerPending(false); }
  }
  function togglePause() {
    clockRef.current.tick(performance.now(), stateRef.current.mode, document.visibilityState !== "hidden", stateRef.current.paused);
    clockRef.current.resetInput();
    const resuming = stateRef.current.paused;
    if (!resuming) {
      feedbackDwell.current?.pause();
        if (stateRef.current.responseEpisode?.phase === "receipt") update({ responseFeedbackRemainingMs: feedbackDwell.current?.remainingMs ?? null });
        invalidateTeaching(); cancelFeedbackVoice(); stopCueAudio();
      update({ paused: true });
      return;
    }
    update({ paused: false });
    if (feedbackContext.current) {
      const voice = startFeedbackVoice(feedbackContext.current.sequence);
      if (stateRef.current.mode !== "assessment") feedbackDwell.current?.waitFor(voice);
      feedbackDwell.current?.resume();
    } else { resetFeedback(); setAnswerPending(false); commitGuard.current = false; }
  }


  const planUnavailable = !cycle || !practicePlan.length || !assessmentPlan.length;
  const roundUnavailable = !currentRound && !result && !state.pendingAttempt;
  if (state.responseRecoveryIssue || planUnavailable || roundUnavailable) {
    const title = state.responseRecoveryIssue ? "Your saved practice needs an update"
      : planUnavailable ? "Cycle Practice needs an update" : "This saved activity is unavailable";
    return (
      <main className="cycle-practice-page woodland-activity cycle-practice-page--error">
        {headerActions}
        <div role="alert">
          <h1>{title}</h1>
          <p>{locked ? "Stay here. Your teacher needs to replace this activity."
            : "You can go back to learning and ask for help."}</p>
          {(state.responseRecoveryIssue || roundUnavailable) && <p>Your recorded answers are kept here.</p>}
        </div>
        {!locked && <ActivityButton className="cycle-play-button" onClick={onExit} type="button">
          <CycleIcon name="home" /> Back to learning
        </ActivityButton>}
      </main>
    );
  }

  if (result) {
    return (
      <main className="cycle-practice-page woodland-activity cycle-practice-page--complete">
        {headerActions}
        <section className="cycle-practice-complete-card" aria-labelledby="cycle-practice-complete-title">
          <img className="cycle-complete-guide" src={companionPortraitPath('pip')} alt="Pip celebrates your work" />
          <div className="cycle-complete-stars" aria-hidden="true">{[0, 1, 2].map(i => <CycleIcon name="star" key={i} />)}</div>
          <h1 id="cycle-practice-complete-title">All done!</h1>
          <p>{result.savedToTeacher ? "Your work is saved." : "Great practice!"}</p>
          {locked ? <p>Time for your teacher.</p> : <ActivityButton className="cycle-play-button" aria-label="Back to learning" onClick={onExit} type="button"><CycleIcon name="home" /></ActivityButton>}
          {storageFailed && <p role="alert">Keep this page open.</p>}
        </section>
      </main>
    );
  }

  if (state.pendingAttempt && !feedbackRound) return (
    <main className="cycle-practice-page woodland-activity cycle-practice-page--complete">
      {headerActions}<section className="cycle-practice-complete-card">
        <img className="cycle-complete-guide" src={companionPortraitPath('pip')} alt="Pip waits with your work" />
        <h1>{answerPending ? "Saving…" : "Let's save your work"}</h1>
        <p role="status">{answerPending ? "One moment." : "Your answers are kept here."}</p>
        <ActivityButton type="button" className="cycle-play-button" aria-label="Retry save" disabled={answerPending} onClick={() => saveAttempt()}><CycleIcon name="retry" /></ActivityButton>
        {storageFailed && <p role="alert">Keep this page open.</p>}
      </section>
    </main>
  );

  const shownRound = feedbackRound || currentRound;
  const priorResponses = (mode === "assessment" ? state.assessmentRecords : state.practiceRecords).filter(record =>
    record.presentationRole !== "transfer" && record.questionId?.startsWith(`${shownRound.id}:object:`)
    && (mode === "assessment" || record.evidence?.practicePass === state.pass));
  const currentAudio = roundAudio(shownRound);
  const earned = state.earnedCount || 0;
  const starsInSet = earned > 0 && earned % 6 === 0 && answerPending ? 6 : earned % 6;
  const teaching = ["teaching", "finish_teaching"].includes(episode?.phase);
  const frozen = answerPending || paused || storageFailed;
  const soundBlocked = audioStatus === "unavailable" || audioStatus === "incomplete";
  const listening = !frozen && !soundBlocked && !mediaFailed && !teachingReady;
  const hearChoice = (path, word) => {
    activity();
    const resumeTeaching = audioDelivery.current !== "delivered";
    if (resumeTeaching) invalidateTeaching();
    const epoch = audioEpoch.current;
    cancelFeedbackVoice();
    const owner = audioDeliveryOwner.current;
    const source = path || getCyclePracticeWordAudio(word);
    if (source) playCueAudio(source, { playImmediately: true, onEnded: () => {
      if (resumeTeaching && epoch === audioEpoch.current) playRoundAudio();
    }, onUnavailable: () => {
      if (epoch !== audioEpoch.current || owner !== audioDeliveryOwner.current) return;
      setAudioStatus("unavailable"); audioDelivery.current = "unavailable";
    } });
  };
  const traceRetry = () => {
    const path = getCyclePracticeFeedbackAudio("traceRetry");
    if (path) playCueAudio(path);
  };
  const selectSubtarget = object => {
    const authored = currentRound.objects?.find(item => item.word === object?.word && item.audio === object?.audio);
    if (!authored || (currentObject?.word === authored.word && currentObject?.audio === authored.audio)) return;
    if (answerPending) {
      // The next object may be selected while its predecessor's feedback is
      // still speaking. Clear teaching proof without cancelling that feedback.
      audioDeliveryOwner.current = "";
      audioDelivery.current = "pending";
    } else {
      invalidateTeaching();
      stopCueAudio();
    }
    setSubtarget({ roundRunKey, object: authored });
  };
  const instructionRow = <div className="cycle-instruction-row wa-instruction">
    <div><span className="cycle-activity-name">{shownRound.stationTitle}</span><p data-child-instruction="" data-child-emphasis-cue="">{currentAudio.instructionText}</p></div>
    <ActivityButton type="button" className="cycle-listen-button wa-audio" data-audio-action="replay" data-audio-state={audioStatus === "ready" && !teachingReady ? "pending" : audioStatus} aria-label="Hear what to do" disabled={frozen} onClick={() => { triggerTactileFeedback(16); playRoundAudio(); }}><SpeakerIcon /><span>{listening ? "Listening…" : "Listen"}</span></ActivityButton>
  </div>;

  return (
    <main className="cycle-practice-page woodland-activity" data-cycle-id={cycle.id} data-motion={reducedMotion ? "reduced" : "full"}
      onKeyDownCapture={event => { if (!frozen && !mediaFailed && !event.repeat) activity(); }} onPointerDownCapture={observeCyclePress}>
      <header className="cycle-practice-topbar">
        <div className="cycle-practice-topbar__identity">
          <span className="cycle-brand-mark" aria-hidden="true"><CycleIcon name="star" /></span>
          <div><h1 data-child-title="">Cycle Practice</h1><span>Cycle {cycle.cycleNumber}{lesson ? ` · ${cycle.title.replace(/^Cycle \d+: /, "")}` : ""} · {studentName}</span></div>
        </div>
        <div className="cycle-practice-topbar__round" data-child-progress="" aria-label={mode === "assessment" ? `Cycle Check, turn ${currentRoundNumber} of ${totalRounds}` : `${starsInSet} of 6 practice turns done in this trail`}>
          <div className="cycle-star-trail" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <CycleIcon key={i} name="star" className={i < starsInSet ? "is-earned" : ""} />)}</div>
          <strong>{mode === "assessment" ? <><span className="cycle-check-label">Cycle Check · </span>Turn {currentRoundNumber} of {totalRounds}</> : <>{starsInSet} of 6 turns done</>}</strong>
        </div>
        {compact && instructionRow}
        <div className="cycle-practice-topbar__actions">
          {headerActions}
          {!paused && <ActivityButton type="button" className="cycle-icon-button" aria-label="Pause practice" onClick={togglePause}><CycleIcon name="pause" /></ActivityButton>}
          {!locked && <ActivityButton type="button" className="cycle-icon-button" aria-label="Back to learning" onClick={onExit}><CycleIcon name="home" /></ActivityButton>}
        </div>
      </header>
      <section className={`cycle-playground cycle-playground--${shownRound.mechanicId}`} data-mechanic-stage={shownRound.mechanicId} data-child-choices="" aria-label={shownRound.stationTitle} data-feedback={feedbackTone}>
        <div className="cycle-scenery" aria-hidden="true"><i /><i /><i /><i /></div>
        {!compact && instructionRow}
        <div ref={activitySpace} className="cycle-activity-space wa-stage" data-child-primary="" data-child-emphasis="primary" onLoadCapture={checkPictures} inert={frozen || mediaFailed || (!teaching && !picturesReady) ? true : undefined}>
          {teaching ? <LearningTeachingCard key={`${episode.id}:${episode.phase}`} episode={episode}
            explanation={cyclePracticeCorrection(episode.question, { selected: episode.responses.at(-1)?.selected }, "practice").text}
            image={episode.question.image} word={episode.question.targetWord} disabled={paused || answerPending || storageFailed}
            onGuided={guideCycle} onGuidedStep={index => { const next = recordLearningGuidedStep(stateRef.current.responseEpisode, index); return update({ responseEpisode: next }); }} onReplay={() => playCueSequence(cyclePracticeCorrection(episode.question, { selected: episode.responses.at(-1)?.selected }, "practice").sequence, { gapMs: 90, playImmediately: true })} />
            : <CycleActivityRenderer key={`${state.responseRevision || 0}:` + ((shownRound.mechanicId === "soundSort" && shownRound.objects?.length) || (shownRound.mechanicId === "wordBuild" && shownRound.variant !== "wordParts") ? feedbackActivityKey || roundRunKey : feedbackKey || roundKey)} round={shownRound} disabled={frozen || mediaFailed || !picturesReady}
            mediaRevision={mediaRevision} audioUnavailable={soundBlocked}
            supportLevel={mode === "assessment" ? 0 : attempts} reducedMotion={reducedMotion}
            onCommit={handleOutcome} onHear={hearChoice} onReplayPart={part => { activity(); playRoundAudio(part); }} onStep={() => triggerTactileFeedback(10)}
            assessment={mode === "assessment"} feedbackPending={frozen} onSubtarget={selectSubtarget} priorResponses={priorResponses}
            onMediaFailure={() => setMediaFailed(true)} onInteraction={activity} onRetry={traceRetry} onSupport={activity} />}
        </div>
        <div className={`cycle-feedback${feedback ? " is-visible" : ""}`} role="status" aria-live="polite">
          {feedback && <><CycleIcon name={feedbackTone === "correct" ? "tick" : "retry"} /><span>{feedback}</span>{feedbackTone === "correct" && <CycleIcon name="star" />}</>}
          {feedbackSequence.length > 0 && <ActivityButton type="button" className="cycle-feedback-hear wa-audio" aria-label="Hear the hint again" disabled={frozen}
            onClick={() => {
              activity(); cancelFeedbackVoice(); invalidateTeaching();
              const epoch = audioEpoch.current;
              playCueSequence(feedbackSequence, { gapMs: 90, playImmediately: true, onDelivery: event => {
                if (epoch === audioEpoch.current && event.type === "completed") playRoundAudio();
              } });
            }}><SpeakerIcon /></ActivityButton>}
        </div>
        {!frozen && !mediaFailed && soundBlocked && <div className="cycle-readiness" role="status" aria-label="Activity readiness">
          <SpeakerIcon /><span>{audioStatus === "incomplete" ? "Tap Listen for the whole clue." : "Sound stopped. Tap Listen to try again."}</span>
        </div>}
        {!frozen && !mediaFailed && !soundBlocked && <div className={`cycle-readiness${listening ? " cycle-readiness--listening" : ""}`} role="status" aria-label="Activity readiness">
          {listening ? <><SpeakerIcon /><span>Play while you listen</span><span className="cycle-audio-pulse" aria-hidden="true"><i /><i /><i /></span></> : !picturesReady ? <><CycleIcon name="retry" /><span>Loading pictures</span></> : <><CycleIcon name="tick" /><span>{shownRound.mechanicId === "letterTrace" ? "Your turn — trace" : "Your turn — tap"}</span></>}
        </div>}
        {(paused || mediaFailed) && <div className="cycle-play-overlay">
          <div className="cycle-launch-card">
            <img src={companionPortraitPath('pip')} alt="Pip, your Little Literacy Guide" />
            <h2>{paused ? "Take a little break" : "Let's load the pictures"}</h2>
            {paused && <><p>Your turn is saved. Practice time stops while you rest.</p><details className="cycle-practice-time"><summary>Practice time</summary><p>{formatClock(elapsedSeconds)} of {formatClock(CYCLE_PRACTICE_MINIMUM_SECONDS)} active practice. The check opens after 30 active minutes and all assigned practice.</p></details></>}
            <ActivityButton type="button" className="cycle-play-button" aria-label={paused ? "Keep playing" : "Reload pictures"}
              onClick={paused ? togglePause : () => { setMediaFailed(false); setMediaRevision(value => value + 1); }}><CycleIcon name={paused ? "play" : "retry"} /><span>{paused ? "Keep playing" : "Reload pictures"}</span></ActivityButton>
          </div>
        </div>}
      </section>
      {storageFailed && <div className="cycle-system-message" role="alert"><p>Keep this page open. Your answer is held here until it can be saved.</p><ActivityButton type="button" onClick={() => { if (update({})) { if (learningGuidedModelIsPlaced(stateRef.current.responseEpisode)) guideCycle(stateRef.current.responseEpisode.expected); else if (stateRef.current.responseEpisode?.phase === "complete") completeCycleEpisode(stateRef.current.responseEpisode); } }}>Retry saving</ActivityButton></div>}
      {(practice.unavailable.length > 0 || check.unavailable.length > 0) && <p className="cycle-system-message" role="alert">Some cycle activities could not load. Ask your teacher for help.</p>}
      {message && <p className="cycle-system-message" role="status">{message}</p>}
    </main>
  );
}

export function CyclePracticePage(props) {
  const cycleId = props.focusSession?.resolved_config?.cycle_id || (props.assignedCycleId ?? "cycle-1");
  if (!cycleId && !props.focusSession) return <main className="cycle-practice-page woodland-activity cycle-practice-page--error" role="alert">
    <h1>Choose a class cycle</h1><p>Return to your class and choose its teaching cycle before starting practice.</p>
    <ActivityButton type="button" className="cycle-play-button" onClick={props.onExit}>Back to class</ActivityButton>
  </main>;
  return <CyclePracticeSession key={cycleStorageKey(props.progressScopeKey || "default", props.focusSession?.id, cycleId)} {...props} />;
}
