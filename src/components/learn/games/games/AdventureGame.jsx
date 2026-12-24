import { useLearningResult } from "../../../../hooks/useLearningResult.js";
import { LEARNING_PACE } from "../../../../utils/learningPace.js";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cancelSpeech, hasRecordedSpeech, speakWord } from "../../../../utils/learnGamesAudio";
import { playCelebrationFanfare, playCorrectChime, playPopSound, playSoftBuzz } from "../../../../utils/audio/gameSfx";
import { ConfettiCelebration } from "../shared/ConfettiCelebration.jsx";
import { CAST } from "../../../../features/soundSeekers/v3/content/cast.js";
import { RescueWorldStage, FactoryWorldStage, GardenWorldStage } from "./AdventureWorldStages.jsx";
import { adventureSessionKey, loadAdventureSession, saveAdventureSession } from "./adventureWorldModel.js";
import { loadLearnGamesProgress } from "../../../../utils/learnGamesProgress.js";
import { ProgressStars } from "../shared/ProgressStars.jsx";
import { stopCueAudio } from "../../../../utils/audio/cuePlayer.js";
import { gameRandom } from "../../../../utils/gameReplay.js";
import {
  buildAdventureRoundSet,
  adventureStars
} from "../../../../utils/adventureRounds.js";

// The three adventure games share one engine: rounds in, planks/bins/plants
// out. Every mistake coaches (replay + retry), every win is a visible thing
// the child MADE (a bridge, a sorted factory line, a transformed plant).

// Static card (no animated intro) so prefers-reduced-motion is respected;
// light panel matches the lg-game-complete card these games already use.

function Complete({ title, stars, score, onRestart, onNextLevel, onExit, children }) {
  return (
    <div className="lg-game-complete">
      <ConfettiCelebration show={stars > 0} />
      <img className="kid-cheer" src={CAST.woolly.sprite} alt="" onError={e => { e.currentTarget.style.display = "none"; }} />
      <h2>{title} complete!</h2>
      <ProgressStars stars={stars} size="lg" />
      <p>{score} points</p>
      {stars > 0 && <p className="kid-coins-earned">+{stars * 7} coins for your Hollow!</p>}
      {children}
      <div className="lg-completion-actions">
        {onNextLevel && <button type="button" className="lg-game-primary" onClick={onNextLevel}>Next level</button>}
        <button type="button" className="lg-game-primary" onClick={onRestart}>Replay level</button>
        {onExit && <button type="button" className="lg-game-primary" onClick={onExit}>Back to Arcade</button>}
      </div>
    </div>
  );
}

export function AdventureGame({ Review, title, mode, stageComponents = {}, roundBuilders = {}, sessionSeed = 0, difficulty = "easy", startLevel = 0, onScoreUpdate, onProgressUpdate, onComplete, onResultReady, onSessionStart, onRequestNextLevel, onRequestReplay, onExit, onCheckpoint, onEngineReady, isSoundEnabled = true, progressScopeKey = "default" }) {
  const [version, setVersion] = useState(0);
  const sessionKey = adventureSessionKey(progressScopeKey, mode, difficulty);
  const [saved] = useState(() => {
    const gameId = { rescue: "word-rescue", sort: "sound-sort-factory", garden: "letter-garden" }[mode];
    const checkpoint = loadLearnGamesProgress(progressScopeKey).games[gameId]?.checkpoints?.[difficulty];
    return loadAdventureSession(sessionKey, Number(startLevel) || 0, Boolean(checkpoint));
  });
  const worldSnapshotRef = useRef(saved?.worldSnapshot || null);
  const saveStateRef = useRef(null);

  const gardenRoundBuilder = roundBuilders.garden;
  const sortRoundBuilder = roundBuilders.sort;
  const roundSet = useMemo(
    () => {
      if (version === 0 && saved) return saved.roundSet;
      const random = sessionSeed ? gameRandom(`${sessionSeed}:${version}`) : Math.random;
      return buildAdventureRoundSet(mode, difficulty, version, random, {
        garden: gardenRoundBuilder,
        sort: sortRoundBuilder
      });
    },
    [mode, difficulty, version, saved, sessionSeed, gardenRoundBuilder, sortRoundBuilder]
  );
  const { rescue, sort, garden } = roundSet;
  const total = mode === "rescue" ? rescue.length : mode === "sort" ? sort.items.length : garden.length;
  const initialStartLevel = Math.max(0, Math.min(Number(startLevel) || 0, Math.max(total - 1, 0)));

  const [index, setIndex] = useState(initialStartLevel);
  const [score, setScore] = useState(saved?.score || 0);
  const wrongsRef = useRef(saved?.wrongs || 0);
  const completionReportedRef = useRef(false);
  const [completed, setCompleted] = useState(false);
  const [stars, setStars] = useState(0);
  const [typed, setTyped] = useState([]);
  const [grown, setGrown] = useState(saved?.grown || []);
  const [planks, setPlanks] = useState(saved?.planks ?? initialStartLevel);
  const [wrongWord, setWrongWord] = useState("");
  const [wrongBin, setWrongBin] = useState("");
  const [wrongLetter, setWrongLetter] = useState("");
  const [sortMotion, setSortMotion] = useState(saved?.accepted && saved?.sortMotion ? saved.sortMotion : { phase: "idle", bin: "", token: 0 });
  const [enginePaused, setEnginePaused] = useState(false);
  const { begin: holdResult, waitFor: ownReplay } = useLearningResult(enginePaused);
  const [arrivalReady, setArrivalReady] = useState(false);
  const [resumeSteps, setResumeSteps] = useState(initialStartLevel);
  // Busy blocks all input between a correct tap and the scheduled advance, so
  // double-taps can't double-count or fire onComplete twice. timeoutsRef tracks
  // every pending timer as {id, fn, remaining, startedAt} entries so unmount
  // (quit) can cancel them before finish fires, and so the engine pause
  // contract can freeze and re-arm them (GamePlayer pauses on tab-hide and
  // while its quit dialog is open).
  const busyRef = useRef(Boolean(saved?.accepted));
  const timeoutsRef = useRef([]);
  const pausedRef = useRef(false);
  const scoreRef = useRef(saved?.score || 0);
  const activeIndexRef = useRef(index);
  const soundEnabledRef = useRef(isSoundEnabled);
  const speechTokenRef = useRef(0);
  const responseEvidenceRef = useRef(saved?.evidence || { firstResponses: [], assistedRetries: [] });
  const responseAttemptsRef = useRef(new Map(saved?.attempts || []));
  const [retryAudio, setRetryAudio] = useState(() => saved?.retryAudio?.delivery === "requested"
    ? { ...saved.retryAudio, delivery: "interrupted" } : saved?.retryAudio || null);
  const sortMotionRef = useRef(false);
  const resultReadyRef = useRef(false);
  const onResultReadyRef = useRef(onResultReady);
  const onSessionStartRef = useRef(onSessionStart);

  useLayoutEffect(() => {
    saveStateRef.current = { roundSet, index, score, grown, planks, sortMotion, accepted: busyRef.current, wrongs: wrongsRef.current, evidence: responseEvidenceRef.current, attempts: [...responseAttemptsRef.current], retryAudio: retryAudio?.index === index ? retryAudio : null, worldSnapshot: worldSnapshotRef.current };
    saveAdventureSession(sessionKey, completed ? null : saveStateRef.current);
  }, [roundSet, index, score, grown, planks, sortMotion, wrongWord, wrongBin, wrongLetter, retryAudio, completed, sessionKey]);
  function saveWorldSnapshot(snapshot) {
    worldSnapshotRef.current = snapshot;
    if (saveStateRef.current && !completionReportedRef.current) saveAdventureSession(sessionKey, { ...saveStateRef.current, wrongs: wrongsRef.current, evidence: responseEvidenceRef.current, attempts: [...responseAttemptsRef.current], worldSnapshot: snapshot });
  }

  useEffect(() => { activeIndexRef.current = index; }, [index]);
  useEffect(() => { soundEnabledRef.current = isSoundEnabled; }, [isSoundEnabled]);
  useEffect(() => { onResultReadyRef.current = onResultReady; }, [onResultReady]);
  useEffect(() => { onSessionStartRef.current = onSessionStart; }, [onSessionStart]);
  useEffect(() => { onSessionStartRef.current?.(); }, []);
  useEffect(() => { onCheckpoint?.(index, total); }, [index, total, version, onCheckpoint]);

  useEffect(() => { onScoreUpdate?.(score); }, [onScoreUpdate, score]);
  const solvedCount = mode === "rescue" ? planks : mode === "garden" ? grown.length
    : index + (sortMotion.phase === "correct" || arrivalReady ? 1 : 0);
  useEffect(() => { onProgressUpdate?.(Math.min(solvedCount, total), total || 1); }, [onProgressUpdate, solvedCount, total]);

  useEffect(() => {
    if (!isSoundEnabled) {
      speechTokenRef.current += 1;
      cancelSpeech();
      stopCueAudio();
    }
  }, [isSoundEnabled]);

  // A quit unmounts the game: pending timers must die with it, or a scheduled
  // finish would still fire onComplete and save results after the child left.
  useEffect(() => () => {
    speechTokenRef.current += 1;
    cancelSpeech();
    stopCueAudio();
    timeoutsRef.current.forEach(entry => window.clearTimeout(entry.id));
    timeoutsRef.current = [];
  }, []);

  function armTimeout(entry) {
    entry.startedAt = Date.now();
    entry.id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter(t => t !== entry);
      entry.fn();
    }, entry.remaining);
  }

  function later(fn, ms) {
    const entry = { id: 0, fn, remaining: ms, startedAt: 0 };
    timeoutsRef.current.push(entry);
    if (!pausedRef.current) armTimeout(entry);
  }

  function pauseEngine() {
    if (pausedRef.current) return;
    pausedRef.current = true;
    setEnginePaused(true);
    speechTokenRef.current += 1;
    cancelSpeech();
    stopCueAudio();
    const now = Date.now();
    timeoutsRef.current.forEach(entry => {
      window.clearTimeout(entry.id);
      entry.remaining = Math.max(0, entry.remaining - (now - entry.startedAt));
    });
  }

  function resumeEngine() {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    setEnginePaused(false);
    timeoutsRef.current.forEach(entry => armTimeout(entry));
  }

  // GamePlayer chrome pauses the engine on tab-hide and while its quit dialog
  // is open. Callbacks only touch refs, so register once.
  useEffect(() => {
    onEngineReady?.({ pause: pauseEngine, resume: resumeEngine, debugSnapshot: () => ({ ...saveStateRef.current, paused: pausedRef.current }) });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- engine callbacks only touch refs, register once
  }, []);

  function finish(correctCount) {
    if (completionReportedRef.current) return;
    completionReportedRef.current = true;
    setArrivalReady(false);
    const earned = adventureStars(correctCount, total, wrongsRef.current);
    setStars(earned);
    setCompleted(true);
    if (isSoundEnabled) playCelebrationFanfare();
    onComplete?.(earned, scoreRef.current, correctCount, responseEvidenceRef.current);
  }

  function notifyResultReady(correctCount) {
    if (resultReadyRef.current || index + 1 < total) return;
    resultReadyRef.current = true;
    onResultReadyRef.current?.(adventureStars(correctCount, total, wrongsRef.current), scoreRef.current, correctCount, responseEvidenceRef.current);
  }

  function advance(correctCount, delay = LEARNING_PACE.word) {
    const targetWord = mode === "rescue" ? rescue[index]?.word : mode === "sort" ? sort.items[index]?.word : garden[index]?.word;
    holdResult(() => {
      speechTokenRef.current += 1;
      const isFinal = index + 1 >= total;
      busyRef.current = false;
      if (isFinal && mode === "garden") finish(correctCount);
      else if (isFinal) setArrivalReady(true);
      else {
        sortMotionRef.current = false;
        setSortMotion({ phase: "idle", bin: "", token: 0 });
        const next = index + 1;
        setTyped([]); // letters never leak into the next round
        setIndex(next);
      }
    }, Math.max(LEARNING_PACE.word, delay), () => soundEnabledRef.current && targetWord ? speakWord(targetWord) : undefined);
  }

  // The accepted literacy response is saved before its visual result dwell.
  // A reload resumes that dwell once; it cannot require or score the answer again.
  useEffect(() => {
    if (saved?.accepted) advance(index + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- captured initial acceptance resumes once per mounted run
  }, []);

  function replayTarget(replay) {
    // A manual replay supersedes any queued coaching for this mistake.
    speechTokenRef.current += 1;
    const voice = replay();
    if (!voice || busyRef.current || !responseAttemptsRef.current.has(index)) return;
    const request = { index, delivery: "requested" };
    // Keep any completed help for the round. Only the current request can
    // settle, even if a second tap interrupted an earlier recording.
    setRetryAudio(current => current?.index === index && current.delivery === "delivered" ? current : request);
    voice.then(status => {
      if (busyRef.current || activeIndexRef.current !== index) return;
      setRetryAudio(current => current === request ? { index, delivery: status === "completed" ? "delivered" : status } : current);
    });
  }

  function miss(setter, value, replayWord, replay) {
    wrongsRef.current += 1;
    setter(value);
    if (isSoundEnabled) {
      playSoftBuzz();
      // Coach: hear the target again before retrying.
      const replayIndex = activeIndexRef.current;
      const replayToken = ++speechTokenRef.current;
      if (replayWord) later(() => {
        if (replayToken !== speechTokenRef.current || replayIndex !== activeIndexRef.current || !soundEnabledRef.current || pausedRef.current || busyRef.current) return;
        if (replay) replayTarget(replay);
        else speakWord(replayWord);
      }, 650);
    }
    later(() => setter(""), 500);
  }

  function restart() {
    speechTokenRef.current += 1;
    busyRef.current = false;
    setVersion(v => v + 1);
    worldSnapshotRef.current = null;
    saveAdventureSession(sessionKey, null);
    setIndex(0); scoreRef.current = 0; setScore(0); wrongsRef.current = 0; completionReportedRef.current = false; setCompleted(false); setStars(0);
    setTyped([]); setGrown([]); setPlanks(0); setSortMotion({ phase: "idle", bin: "", token: 0 });
    setArrivalReady(false); setResumeSteps(0);
    sortMotionRef.current = false;
    resultReadyRef.current = false;
    responseEvidenceRef.current = { firstResponses: [], assistedRetries: [] };
    responseAttemptsRef.current = new Map();
    setRetryAudio(null);
    onSessionStartRef.current?.();
  }

  function recordFirstResponse(response) {
    if (!response || responseEvidenceRef.current.firstResponses.some(item => item.round === response.round)) return;
    responseEvidenceRef.current.firstResponses.push(Object.freeze({ ...response, ...(response.supportUsed ? { supportUsed: Object.freeze([...response.supportUsed]) } : {}) }));
  }

  function recordAssistedRetry(retry) {
    if (!retry) return;
    responseEvidenceRef.current.assistedRetries.push(Object.freeze({ audioDelivery: "not_measured", ...retry, practiceOnly: true, independent: false, supportUsed: Object.freeze([...(retry.supportUsed || [])]) }));
  }

  function recordWordRetry(game, target, canHear, visualSupport) {
    const attempts = responseAttemptsRef.current.get(index) || 0;
    if (!attempts) return;
    const audioDelivery = retryAudio?.index === index ? retryAudio.delivery : canHear ? "not_requested" : "unavailable";
    const supportUsed = audioDelivery === "delivered" ? ["target_replay", ...visualSupport] : ["retry_same_item", ...visualSupport];
    recordAssistedRetry({ game, round: index, target, attempts, supportUsed, audioDelivery });
  }

  if (completed) return <Complete title={title} stars={stars} score={score} onRestart={onRequestReplay || restart} onNextLevel={onRequestNextLevel} onExit={onExit}>
    {Review && <Review state={roundSet} choiceKey={`${sessionKey}:scenery`} sound={isSoundEnabled} difficulty={difficulty} />}
  </Complete>;

  if (mode === "rescue") {
    const state = {
      index, planks, resumeSteps, currentSolvedSteps: Math.max(0, planks - resumeSteps), paused: enginePaused, arrivalReady, wrongWord, ownReplay, replayTarget,
      choose: (word, canReplay, delivery, replay) => {
        if (busyRef.current || pausedRef.current) return;
        const round = rescue[index];
        if (!round) return;
        if (!responseEvidenceRef.current.firstResponses.some(item => item.round === index)) {
          recordFirstResponse({ game: "word-rescue", round: index, target: round.word, response: word, correct: word === round.word, practiceOnly: true, independent: false, supportUsed: [delivery === "delivered" ? "spoken_target" : canReplay ? "word_cue_pending" : "printed_target"], audioDelivery: delivery || (canReplay ? "requested" : "not_available"), soundEnabled: isSoundEnabled });
        }
        if (word !== round.word) {
          responseAttemptsRef.current.set(index, (responseAttemptsRef.current.get(index) || 0) + 1);
          miss(setWrongWord, word, canReplay ? round.word : null, replay);
          return;
        }
        busyRef.current = true;
        recordWordRetry("word-rescue", round.word, canReplay, canReplay ? [] : ["printed_target"]);
        if (isSoundEnabled) playPopSound();
        scoreRef.current += 20;
        setScore(scoreRef.current);
        setPlanks(p => p + 1);
        advance(planks + 1);
      }
    };
    const RescueStage = stageComponents.rescue || RescueWorldStage;
    return <RescueStage rounds={rescue} state={{ ...state, worldSnapshot: version === 0 ? saved?.worldSnapshot : null, onWorldSnapshot: saveWorldSnapshot, finish: () => { notifyResultReady(total); finish(total); } }} isSoundEnabled={isSoundEnabled} />;
  }

  if (mode === "sort") {
    const state = {
      index, wrongBin, motion: sortMotion, paused: enginePaused, arrivalReady, ownReplay,
      sortItem: (bin, delivery = "not_measured") => {
        if (busyRef.current || sortMotionRef.current || pausedRef.current) return;
        const item = sort.items[index];
        if (!item) return;
        if (!responseEvidenceRef.current.firstResponses.some(entry => entry.round === index)) {
          recordFirstResponse({ game: "sound-sort-factory", round: index, target: item.word, response: bin, correct: bin === item.bin, practiceOnly: true, independent: false, supportUsed: [delivery === "delivered" ? "picture_audio_prompt" : "picture_cue"], audioDelivery: delivery, soundEnabled: isSoundEnabled });
        }
        if (bin !== item.bin) {
          responseAttemptsRef.current.set(index, (responseAttemptsRef.current.get(index) || 0) + 1);
          sortMotionRef.current = true;
          const token = sortMotion.token + 1;
          setSortMotion({ phase: "wrong-out", bin, token });
          miss(setWrongBin, bin, item.word);
          later(() => setSortMotion({ phase: "wrong-return", bin, token }), 280);
          later(() => { sortMotionRef.current = false; setSortMotion({ phase: "idle", bin: "", token: 0 }); }, 620);
          return;
        }
        busyRef.current = true;
        const attempts = responseAttemptsRef.current.get(index) || 0;
        if (attempts) recordAssistedRetry({ game: "sound-sort-factory", round: index, target: item.word, attempts, supportUsed: ["retry_same_item", "worked_starting_letters"] });
        if (isSoundEnabled) playCorrectChime();
        scoreRef.current += 15;
        setScore(scoreRef.current);
        sortMotionRef.current = true;
        setSortMotion({ phase: "correct", bin, token: sortMotion.token + 1 });
        advance(index + 1, 1000);
      }
    };
    const FactoryStage = stageComponents.sort || FactoryWorldStage;
    return <FactoryStage key={`${version}:${index}`} sort={sort} state={{ ...state, worldSnapshot: version === 0 ? saved?.worldSnapshot : null, onWorldSnapshot: saveWorldSnapshot, finish: () => { notifyResultReady(total); finish(total); } }} isSoundEnabled={isSoundEnabled} />;
  }

  const state = {
    index, typed, grown, wrongLetter, paused: enginePaused, ownReplay, replayTarget, worldSnapshot: version === 0 ? saved?.worldSnapshot : null, onWorldSnapshot: saveWorldSnapshot,
    hearWord: () => {
      const round = garden[index];
      speechTokenRef.current += 1;
      cancelSpeech();
      stopCueAudio();
      if (round && soundEnabledRef.current && hasRecordedSpeech(round.word)) ownReplay(speakWord(round.word));
    },
    pickLetter: (letter, delivery = "not_measured", replay) => {
      if (busyRef.current || pausedRef.current) return;
      const round = garden[index];
      if (!round) return;
      const expected = round.word[round.changeIndex];
      if (!responseEvidenceRef.current.firstResponses.some(item => item.round === index)) {
        recordFirstResponse({ game: "letter-garden", round: index, target: round.word, response: letter, correct: letter === expected, practiceOnly: true, independent: false, supportUsed: ["unchanged_source_letters", delivery === "delivered" ? "picture_audio_prompt" : "picture_cue"], audioDelivery: delivery, soundEnabled: isSoundEnabled });
      }
      if (letter !== expected) {
        responseAttemptsRef.current.set(index, (responseAttemptsRef.current.get(index) || 0) + 1);
        miss(setWrongLetter, letter, round.word, replay);
        return;
      }
      recordWordRetry("letter-garden", round.word, delivery !== "unavailable", ["unchanged_source_letters"]);
      const nextTyped = typed.length ? [...typed] : [...round.sourceWord];
      nextTyped[round.changeIndex] = letter;
      if (isSoundEnabled) playPopSound();
      scoreRef.current += 16;
      setScore(scoreRef.current);
      busyRef.current = true;
      if (isSoundEnabled) playCorrectChime();
      setGrown(g => [...g, round]);
      setTyped(nextTyped);
      advance(index + 1, 1250);
    }
  };
  const GardenStage = stageComponents.garden || GardenWorldStage;
  return <GardenStage difficulty={difficulty} rounds={garden} state={state} isSoundEnabled={isSoundEnabled} />;
}

export default AdventureGame;
