import { createArcadeRenderGate } from '../shared/arcadeFramePolicy.js';
import { getArcadeCuePicture } from '../../../../data/arcadeCuePictures.js';
import { isInteractiveKeyTarget } from '../../../../utils/interactiveEventTarget.js';
import { replayShuffle } from '../../../../utils/gameReplay.js';
import { speakWord } from '../../../../utils/learnGamesAudio.js';
import { playPopSound, playSoftBuzz, playTapSound, playWhoosh } from '../../../../utils/audio/gameSfx.js';
import { createRhymePopCueQueue } from '../../../../utils/audio/rhymePopCueQueue.js';
import { createLearningDwell, LEARNING_PACE } from '../../../../utils/learningPace.js';
import { rhymePopV2Ladder } from '../../../../utils/rhymePopV2Levels.js';
import { rhymePopStars } from '../../../../utils/rhymePopLevels.js';
import { stepRhymeProjectile, rhymeLauncherGeometry, stepRhymeBalloon } from '../../../../utils/rhymePopMotion.js';
import { loadRhymePopSession, saveRhymePopSession, newRhymePopEvidence, rhymePopResponse, completeRhymePopFamily,
  RHYME_POP_CONTENT_VERSION, RHYME_POP_CONSTRUCT } from '../../../../utils/rhymePopSession.js';
import { createRhymePopWorld, rhymePopStageLayout } from './rhymePopWorld.js';

const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const duplicate = value => structuredClone(value);
const intercepted = 'A balloon crossed your shot. Aim and try again.';

export function createRhymePopEngine(mount, options) {
  const { difficulty, sessionSeed: seed, journey, startLevel = 0, progressScopeKey: scope } = options;
  const ladder = rhymePopV2Ladder(difficulty, seed), stage = clamp(Number(startLevel) || 0, 0, ladder.length - 1), journeyIndex = journey?.index || 0;
  const restored = loadRhymePopSession(scope, difficulty, { seed, stage, journeyIndex, ladder });
  let epoch = performance.now() - (restored?.elapsed || 0)*1000, pausedAt = null, previousFrame, frameId, disposed = false;
  let width = 1, height = 1, dwell = null, world;
  const renderGate = createArcadeRenderGate();
  const canvas = document.createElement('canvas'); canvas.className = 'rp-authored-world'; canvas.setAttribute('aria-hidden', 'true'); mount.prepend(canvas);
  const state = { stage, originStage: restored?.originStage ?? stage, level: ladder[stage], evidence: restored?.evidence || newRhymePopEvidence(),
    score: restored?.score || 0, mistakes: restored?.mistakes || 0, hintMistakes: restored?.hintMistakes || 0,
    supportReasons: [...new Set([...(restored?.supportReasons || []), ...(restored ? ['resumed-practice'] : [])])],
    acceptedWords: restored?.acceptedWords || [], balloons: restored?.balloons || [], celebrating: restored?.celebrating || false,
    paused: false, complete: false, elapsed: restored?.elapsed || 0, aim: { x: 0, y: 0 }, keyboardBubbleId: null,
    actionAt: -Infinity, actionSource: 'pointer', intendedId: null, queuedShot: null, shots: [], bursts: [], errorAt: -Infinity,
    lastWrongId: null, celebrationAt: restored?.celebrating ? restored.elapsed : null, coach: '', saveError: false, combo: 0,
    nextId: restored?.nextId || 1, motorMisses: 0, motorInterceptions: 0 };
  const clock = () => ((pausedAt ?? performance.now()) - epoch)/1000;
  const sfx = play => { if (options.getSound()) try { play(); } catch { /* sound failure cannot block aim/fire */ } };
  function markSupported(reason) { state.supportReasons = [...new Set([...state.supportReasons, reason])]; }
  let repeatAfterPause = null, lastMiss = null;
  const cue = createRhymePopCueQueue({ play: async (request, { signal }) => {
    if (!options.getSound() || state.paused || request.stage !== state.stage) return null;
    const start = performance.now();
    await speakWord(request.word, { signal, onStart: () => {
      if (!disposed && !signal.aborted) { state.spoken=request.word;notify(); }
    }, onEnd: src => {
      if (disposed || signal.aborted || state.paused || request.stage !== state.stage) return;
      if (request.encore) return;
      state.evidence.audioReceipts.push({ stage: request.stage, round: request.stage, word: request.word,
        kind: request.receiptKind, src, at: clock() }); persist();
    } });
    if (!signal.aborted && !disposed) {
      state.spoken=null;notify();
      if (request.beat) await new Promise(resolve=>setTimeout(resolve,Math.max(65,660-performance.now()+start)));
    }
  } });
  function speakTarget(manual = false) {
    if (manual) markSupported('word-replay');
    if (!options.getSound()) { markSupported('sound-disabled'); return; }
    cue.request({ stage: state.stage, word: state.level.targetWord, kind: 'target', receiptKind: 'target' }, { manual, required: true });
  }
  function speakHit(word, wrong) {
    lastMiss=wrong?word:null;
    if (!options.getSound()) return;
    const candidate = { stage: state.stage, word, kind: 'unit', receiptKind: 'candidate' };
    const anchor = { stage: state.stage, word: state.level.targetWord, kind: 'blend', receiptKind: 'target', beat:true };
    cue.request([anchor,candidate],wrong?{replaceKey:'wrong-contrast'}:{required:true});
  }
  function playEncore(words) {
    if (!words?.length || !options.getSound()) return;
    markSupported('word-replay');
    cue.request(words.map(word=>({word,stage:state.stage,kind:'unit',beat:true,encore:true})),{manual:true,required:true});
  }
  function earnedChorus() {
    // Only the local reviewed spoken-rime family qualifies. Require completed
    // audio receipts for both sides and an accepted hit, never a near miss.
    const heard = word=>state.evidence.audioReceipts.some(r=>r.stage===state.stage && r.word===word && r.src);
    if (!heard(state.level.targetWord)) return [];
    const valid = state.acceptedWords.filter(w=>state.level.rhymingWords.includes(w)&&heard(w));
    return valid.slice(-3).flatMap(word=>[state.level.targetWord,word]);
  }
  function persist(notifyHud = true) {
    state.elapsed = clock();
    const result = saveRhymePopSession(scope, difficulty, { seed, journeyIndex, stage: state.stage, originStage: state.originStage, word: state.level.targetWord,
      elapsed: state.elapsed, score: state.score, mistakes: state.mistakes, hintMistakes: state.hintMistakes, supportReasons: state.supportReasons,
      acceptedWords: state.acceptedWords, celebrating: state.celebrating, evidence: state.evidence, nextId: state.nextId,
      balloons: state.balloons.map(({ id, word, kind, slot, phase, travel, direction, entering }) => ({ id, word, kind, slot, phase, travel, direction, entering })) });
    state.saveError = !result.localSaved; if (notifyHud) notify(); return result;
  }
  function notify() {
    options.onHud({ stage: state.stage, totalStages: ladder.length, act: state.level.act, score: state.score,
      spoken:state.spoken, singingAnchor:state.spoken===state.level.targetWord, steadyAir:state.steadyAir, family: state.acceptedWords.slice(), contrast: state.celebrating ? familyContrast() : null,
      picture: getArcadeCuePicture(state.level.targetWord), accepted: state.acceptedWords.length, totalRhymes: state.level.rhymingWords.length,
      hintMistakes: state.hintMistakes, celebrating: state.celebrating, target: state.celebrating || state.supportReasons.includes('named-picture') ? state.level.targetWord : '',
      wrongWord: state.lastWrongId && state.coach
        ? state.balloons.find(row => row.id === state.lastWrongId)?.word : null,
      coach: state.coach, intercepted: state.coach === intercepted, saveError: state.saveError, choices: state.balloons.map(({ id, word }) => ({ id, word })),
      focusedWord: state.balloons.find(row => row.id === state.keyboardBubbleId)?.word || '' });
  }
  function formChoices(poppedSlot) {
    const { visibleBalloons, correctVisible, rhymingWords, distractors } = state.level;
    const formationSeed = `${seed}:${state.stage}:${state.acceptedWords.length}`;
    const rhymes = rhymingWords.filter(word => !state.acceptedWords.includes(word)).slice(0, correctVisible);
    const priorWords = new Set(state.balloons.map(row => row.word));
    const shuffled = replayShuffle(distractors, formationSeed + ':distractors');
    const foils = [...shuffled.filter(word => !priorWords.has(word)), ...shuffled.filter(word => priorWords.has(word))];
    const slots = replayShuffle(Array.from({ length: visibleBalloons }, (_, slot) => slot), formationSeed + ':slots');
    // Reserve the lane just shot for a distractor, including when only one
    // rhyme remains. The other lanes get a fresh, seeded formation.
    if (poppedSlot != null) slots.push(...slots.splice(slots.indexOf(poppedSlot), 1));
    state.balloons = [
      ...rhymes.map(word => ({ word, kind: 'rhyme' })),
      ...foils.slice(0, visibleBalloons - rhymes.length).map(word => ({ word, kind: 'distractor' })),
    ].map((row, index) => ({ ...row, slot: slots[index] })).sort((a, b) => a.slot - b.slot).map(row => {
      const id = state.nextId++;
      return { ...row, id, phase: id * 1.8 + state.stage * .9, travel: 0, direction: id % 2 ? 1 : -1,
        entering: state.acceptedWords.length > 0 };
    });
    state.keyboardBubbleId = null;
    placeBalloons(0);
  }
  function placeBalloons(dt) {
    const layout = rhymePopStageLayout(width, height, state.level.visibleBalloons);
    for (const balloon of state.balloons) Object.assign(balloon, stepRhymeBalloon(balloon, layout, state.level, state.steadyAir ? state.windStop : state.elapsed, dt));
  }
  function familyContrast() {
    // Reuse two recorded members of the completed family. Do not introduce
    // an unreviewed spelling, substitute a foil, or create another response.
    const family = [state.level.targetWord, ...state.acceptedWords];
    return [['sun','ton'], ['chair','share']].find(pair => pair.every(word => family.includes(word)));
  }
  function finishFamily() {
    state.celebrating = true; state.celebrationAt = clock(); state.coach = 'Your rhyme family is complete!'; state.shots = []; state.queuedShot = null;
    const pair = familyContrast();
    if (pair) {
      state.coach = `${pair[0]} and ${pair[1]} rhyme. The endings look different!`;
      if (options.getSound()) cue.request(pair.map(word => ({
        stage: state.stage, word, kind: 'unit', receiptKind: 'candidate'
      })), { required: true });
    }
    state.evidence = completeRhymePopFamily(state.evidence, state.level, state.stage, state.supportReasons); persist();
    dwell?.cancel(); dwell = createLearningDwell({ minimumMs: LEARNING_PACE.word, onAdvance: () => {
      if (disposed) return;
      if (state.stage + 1 === ladder.length) {
        state.complete = true; options.onProgressUpdate?.(ladder.length, ladder.length);
        options.onComplete?.(rhymePopStars({ correct: state.evidence.acceptedResponses.length, total: (ladder.length-state.originStage)*6, mistakes: state.mistakes }),
          state.score, state.evidence.acceptedResponses.length, { contentVersion: RHYME_POP_CONTENT_VERSION, construct: RHYME_POP_CONSTRUCT,
            sessionSeed: seed, journeyIndex, originStage: state.originStage, practiceOnly: true, formalAssessment: false, masteryClaim: false, motorCreatesEvidence: false,
            firstResponses: duplicate(state.evidence.firstResponses), assistedRetries: duplicate(state.evidence.assistedRetries),
            acceptedResponses: duplicate(state.evidence.acceptedResponses), completions: duplicate(state.evidence.completions) });
      } else {
        state.stage++; lastMiss=null; state.level = ladder[state.stage]; state.acceptedWords = []; state.balloons = []; state.hintMistakes = 0;
        state.supportReasons = options.getSound() ? [] : ['sound-disabled']; state.celebrating = false; state.celebrationAt = null; state.coach = ''; state.combo = 0;
        cue.cancel(); formChoices(); speakTarget(); persist();
        options.onCheckpoint?.(state.stage, ladder.length); options.onProgressUpdate?.(state.stage, ladder.length); sfx(playWhoosh);
      }
    } }); dwell.waitFor(cue.whenRequiredIdle());
  }
  function resolveHit(shot, balloon) {
    const correct = balloon.kind === 'rhyme';
    if (shot.intendedId && shot.intendedId !== balloon.id) {
      state.motorInterceptions++; state.coach = intercepted; markSupported('motor-interception'); notify(); persist(); return;
    }
    const receipt = [...state.evidence.audioReceipts].reverse().find(row => row.stage === state.stage && row.word === state.level.targetWord && row.kind === 'target');
    const cueKind = getArcadeCuePicture(state.level.targetWord).kind;
    state.evidence = rhymePopResponse(state.evidence, state.level, { stage: state.stage, unit: state.acceptedWords.length, selected: balloon.word,
      choices: state.balloons, source: shot.source, at: clock(), supportReasons: state.supportReasons, receipt, cueKind,
      points: 140 + Math.min(6, state.combo + 1)*20 }).evidence;
    speakHit(balloon.word, !correct);
    if (correct) {
      state.lastWrongId = null; state.acceptedWords.push(balloon.word); state.combo++;
      state.score = state.evidence.acceptedResponses.reduce((sum, row) => sum + row.points, 0); options.onScoreUpdate?.(state.score);
      state.bursts.push({ x: balloon.x, y: balloon.y, at: clock() }); state.coach = `${balloon.word} rhymes!`; sfx(playPopSound);
      if (state.acceptedWords.length === state.level.rhymingWords.length) {
        state.balloons = state.balloons.filter(row => row.id !== balloon.id);
        finishFamily();
      } else {
        // In-flight shots were made against the previous words. Discard them
        // so changing the formation cannot create a new literacy response.
        state.shots = []; state.queuedShot = null;
        formChoices(balloon.slot); persist();
      }
    } else {
      // A wrong word stays in this physical encounter, including its ID and
      // all other choices. Teaching support cannot silently replace the task.
      state.mistakes++; state.hintMistakes++; state.combo = 0; state.errorAt = clock(); state.lastWrongId = balloon.id;
      markSupported('rhyme-retry');
      if (!options.getSound()) markSupported('named-picture');
      state.coach = state.supportReasons.includes('named-picture')
        ? `${balloon.word} and ${state.level.targetWord} end differently.`
        : `${balloon.word} has a different ending sound. Try again.`;
      sfx(playSoftBuzz); persist();
    }
    notify();
  }
  function fire(source = 'assistive') {
    if (state.paused || state.complete || state.celebrating || state.queuedShot || state.shots.length >= 2) return;
    const selected = state.balloons.find(row => row.id === state.keyboardBubbleId);
    const aim = selected ? { x: selected.x, y: selected.y } : { ...state.aim };
    const intended = selected || state.balloons.find(row => Math.hypot(row.x-aim.x, row.y-aim.y) <= row.r);
    state.aim = aim; state.actionAt = clock(); state.actionSource = source;
    state.releaseAim = aim;
    state.queuedShot = { at: state.actionAt+.085, aim, intendedId: intended?.id || null, source }; sfx(playTapSound);
  }
  function simulate(dt) {
    placeBalloons(dt);
    if (state.queuedShot && state.elapsed >= state.queuedShot.at) {
      const pending = state.queuedShot, geometry = rhymeLauncherGeometry(width, height, pending.aim), speed = clamp(width*.7, 560, 860);
      state.shots.push({ x: geometry.muzzle.x, y: geometry.muzzle.y, vx: geometry.direction.x*speed, vy: geometry.direction.y*speed,
        r: clamp(width*.019, 18, 28), trail: [], source: pending.source, intendedId: pending.intendedId, origin: { ...geometry.muzzle } }); state.queuedShot = null;
    }
    const formation = state.balloons;
    for (const shot of state.shots) {
      const from = { x: shot.x, y: shot.y };
      shot.trail.push(from); if (shot.trail.length > 8) shot.trail.shift();
      const path = stepRhymeProjectile(shot, dt, width, state.balloons), hit = path.impact;
      shot.x = path.x; shot.y = path.y; shot.vx = path.vx; shot.banks = (shot.banks || 0)+path.banks;
      if (hit) { shot.dead = true; resolveHit(shot, hit.balloon); }
      else if (shot.y < -80 || shot.y > height+80) { shot.dead = true; state.motorMisses++; }
      if (state.balloons !== formation) break;
    }
    state.shots = state.shots.filter(shot => !shot.dead); state.bursts = state.bursts.filter(burst => state.elapsed-burst.at < .5);
  }
  function select(direction) {
    if (state.paused || state.complete || state.celebrating || !state.balloons.length) return;
    const rows = [...state.balloons].sort((a, b) => a.slot-b.slot), old = rows.findIndex(row => row.id === state.keyboardBubbleId);
    const index = old < 0 ? direction < 0 ? rows.length-1 : 0 : (old + direction + rows.length) % rows.length;
    const selected = rows[index]; state.keyboardBubbleId = selected.id;
    state.aim = { x: selected.x, y: selected.y }; state.coach = ''; notify();
  }
  function pause() { if (state.paused) return; pausedAt = performance.now(); state.paused = true; state.queuedShot = null; state.spoken=null; cue.cancel(); dwell?.pause(); persist(); }
  function resume() { if (!state.paused) return; epoch += performance.now()-pausedAt; pausedAt = null; state.paused = false;
    markSupported('resumed-practice');
    if (repeatAfterPause) {playEncore(repeatAfterPause); repeatAfterPause=null;} else speakTarget();
    if (dwell?.active) { dwell.waitFor(cue.whenRequiredIdle()); dwell.resume(); } previousFrame = undefined;
    const host = mount.closest('.lg-game-player-main'); if (host && !host.contains(document.activeElement)) host.focus({ preventScroll: true }); persist(); }
  function pointer(event, shoot = false) {
    const rect = canvas.getBoundingClientRect(); state.aim = { x: event.clientX-rect.left, y: event.clientY-rect.top }; state.keyboardBubbleId = null;
    if (shoot) { event.preventDefault(); fire('pointer'); }
  }
  const move = event => { if (!state.paused) pointer(event); }, down = event => { if (!state.paused) pointer(event, true); };
  function onKeyDown(event) {
    if (event.repeat || state.paused || disposed) return;
    if (isInteractiveKeyTarget(event.target)) return;
    const active = document.activeElement, host = mount.closest('.lg-game-player-main');
    if (!(active === host || active === mount)) return;
    if (['ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D'].includes(event.key)) { event.preventDefault(); select(['ArrowLeft', 'a', 'A'].includes(event.key) ? -1 : 1); }
    else if ([' ', 'Enter', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      if (state.keyboardBubbleId != null) fire('keyboard');
    }
  }
  const hidden = () => { if (document.hidden) pause(); }, pageHide = () => pause();
  function resize() { renderGate.invalidate(); const bounds = mount.getBoundingClientRect(); width = bounds.width; height = bounds.height; world.resize(width, height);
    if (!state.aim.x) state.aim = { x: width*.5, y: height*.36 }; placeBalloons(0); notify(); }
  world = createRhymePopWorld(canvas, { difficulty, onDelivery: value => { renderGate.invalidate(); options.onDelivery?.(value); } });
  const observer = new ResizeObserver(resize); observer.observe(mount); resize();
  if (!state.celebrating && state.balloons.length < state.level.visibleBalloons) formChoices();
  notify();
  canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerdown', down); window.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', pageHide);
  function frame(at) {
    if (disposed) return; state.elapsed = clock();
    const dt = previousFrame == null ? 0 : Math.min(.05, Math.max(0, (at-previousFrame)/1000)); previousFrame = at;
    if (!state.paused && !state.complete && !state.celebrating) simulate(dt);
    if (renderGate.shouldRender(state.paused)) { world.draw(state, at); options.onChoicePositions?.(state.balloons); } frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame); options.onSessionStart?.(); options.onCheckpoint?.(stage, ladder.length);
  options.onProgressUpdate?.(stage, ladder.length); options.onScoreUpdate?.(state.score); speakTarget(); if (state.celebrating) finishFamily(); persist();
  return { pause, resume, select, fire,
    actionTools() {
      const chorus=earnedChorus();
      return [{title:'Festival breeze', options:[{label:'Steady air',selected:Boolean(state.steadyAir),choose:()=>{
        state.windStop=state.elapsed;state.steadyAir=!state.steadyAir;notify();
      }}]}, {title:'Listen again',options:[
        {label:'Last pair',disabled:!lastMiss || !options.getSound(),selected:repeatAfterPause?.[1]===lastMiss,choose:()=>{
          repeatAfterPause=[state.level.targetWord,lastMiss];
        }},
        {label:'My chorus',disabled:!chorus.length || !options.getSound(),selected:Boolean(repeatAfterPause && repeatAfterPause[1]!==lastMiss),
          choose:()=>{repeatAfterPause=chorus;}}
      ],note:repeatAfterPause?'Return to play to hear it.':'Hear both words to add a rhyme.'}];
    },
    aimWord(id, source = 'assistive', position = null) {
      const balloon = state.balloons.find(row => row.id === id); if (!balloon) return;
      state.keyboardBubbleId = position ? null : id; state.aim = position || { x: balloon.x, y: balloon.y }; fire(source);
    }, replay: () => { speakTarget(true); if (dwell?.active) dwell.waitFor(cue.whenRequiredIdle()); persist(); }, retrySave: persist,
    markSupported(reason) { markSupported(reason); persist(); },
    namePicture() {
      if (state.paused || state.celebrating) return;
      markSupported('named-picture'); persist(); notify();
    },
    soundChanged(enabled) { if (!enabled) { state.spoken=null; cue.cancel(); markSupported('sound-disabled'); persist(); } else speakTarget(); },
    debugSnapshot() { return duplicate({ stage: state.stage, sessionSeed: seed, journeyIndex, originStage: state.originStage,
      score: state.score, mistakes: state.mistakes, paused: state.paused, complete: state.complete,
      elapsedSeconds: clock(), currentTask: { targetWord: state.level.targetWord, totalRhymes: state.level.rhymingWords.length, correctFound: state.acceptedWords.length },
      acceptedWords: state.acceptedWords, hintMistakes: state.hintMistakes, bubbles: state.balloons, shots: state.shots,
      keyboardBubbleId: state.keyboardBubbleId, evidence: state.evidence, motorMisses: state.motorMisses, motorInterceptions: state.motorInterceptions,
      roundPendingAdvance: state.celebrating, performance: world.inspect() }); },
    destroy() { persist(false); disposed = true; cue.dispose(); dwell?.cancel(); cancelAnimationFrame(frameId); observer.disconnect(); world.dispose();
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerdown', down); window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', pageHide); canvas.remove(); }
  };
}
