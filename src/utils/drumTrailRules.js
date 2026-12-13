import { DRUM_TRAIL_WORDS, DRUM_TRAIL_CONTENT_VERSION } from '../data/drumTrailContent.js';
import { replayShuffle } from './gameReplay.js';

export const DRUM_TRAIL_ROUNDS = 16;
export const DRUM_TRAIL_PRESENTATION_VERSION = 3;
export const DRUM_TRAIL_ROUTE_POSITIONS = Object.freeze([
  { x: 23, y: 49 }, { x: 52, y: 53 }, { x: 82, y: 49 },
]);

// Difficulty changes the oral contrast, never the deadline, hit area or tempo.
export function buildDrumTrailRounds(difficulty = 'easy', sessionSeed = 0, count = DRUM_TRAIL_ROUNDS, journeyIndex = 0) {
  const band = difficulty === 'hard' ? [2, 3, 4] : difficulty === 'medium' ? [1, 2, 3] : [1, 2];
  const seed = `drum:${difficulty}:${sessionSeed}:${journeyIndex}`;
  const pool = replayShuffle(DRUM_TRAIL_WORDS.filter(item => band.includes(item.syllables) && item.image), `${seed}:words`);
  const buckets = new Map(band.map(n => [n, pool.filter(item => item.syllables === n)]));
  // Spread all contrasts through the outing without a predictable answer cycle.
  const deck = [], desired = Math.min(Math.max(1, Number.isFinite(count) ? Math.floor(count) : DRUM_TRAIL_ROUNDS), pool.length);
  while (deck.length < desired) {
    for (const n of replayShuffle(band, `${seed}:band:${deck.length}`)) {
      const item = buckets.get(n).shift();
      if (item && deck.length < desired) deck.push(item);
    }
  }
  return deck.map((item, index) => ({ ...item,
    roundId: `${DRUM_TRAIL_CONTENT_VERSION}:${difficulty}:${sessionSeed}:${journeyIndex}:${index}:${item.id}`,
    routes: replayShuffle(band, `${seed}:routes:${index}`).map((drums, routeIndex) => ({
      id: `route-${routeIndex}`, drums,
      ...DRUM_TRAIL_ROUTE_POSITIONS[band.length === 2 ? routeIndex * 2 : routeIndex],
    })) }));
}

// Substitutions keep the route positions and difficulty of the original
// crossing. Store only catalog IDs so a reload cannot introduce new content.
export function drumTrailAlternatives(rounds, index, replacements = {}) {
  const current = rounds[index];
  const used = new Set([...rounds.map(item => item.id), ...Object.values(replacements)]);
  return DRUM_TRAIL_WORDS.filter(item => item.image && item.audio && !used.has(item.id) &&
    current.routes.some(route => route.drums === item.syllables))
    .sort((a,b) => Number(b.syllables === current.syllables) - Number(a.syllables === current.syllables));
}

export function drumTrailRound(rounds, index, replacements = {}) {
  const original = rounds[index];
  if (!Object.hasOwn(replacements,index)) return original;
  const item = DRUM_TRAIL_WORDS.find(row => row.id === replacements[index]);
  if (!item?.audio || !item.image || !original?.routes.some(route => route.drums === item.syllables)) return null;
  return { ...item, roundId: original.roundId.replace(original.id,item.id), routes:original.routes };
}

export function newDrumTrailEvidence() { return { firstResponses: [], assistedRetries: [], completions: [] }; }

// Freeze delivery/support at the RESPONSE, never retrospectively at clip end.
// Rhythm, actor motion and elapsed time are deliberately absent from scoring.
export function commitDrumTrailAnswer(evidence, round, drums, context = {}) {
  const correct = drums === round.syllables;
  const first = !evidence.firstResponses.some(row => row.roundId === round.roundId);
  const response = { roundId: round.roundId, itemId: round.id, word: round.word,
    construct: context.wordVisible ? 'multimodal-whole-word-syllable-count' : round.construct,
    presentationVersion: context.wordVisible ? 2 : DRUM_TRAIL_PRESENTATION_VERSION,
    wordVisible: Boolean(context.wordVisible), pictureDelivery: context.pictureDelivery || 'not_recorded',
    expected: round.syllables, selected: drums, correct,
    stimulusDelivered: context.delivery === 'delivered', deliveryAtResponse: context.delivery || 'pending',
    supportReasons: [...new Set(context.supportReasons || [])], modelUsed: Boolean(context.modelUsed),
    independentOralPractice: !context.wordVisible && context.delivery === 'delivered' && !(context.supportReasons?.length) && !context.modelUsed && first,
    practiceOnly: true };
  const result = { ...evidence,
    firstResponses: first ? [...evidence.firstResponses, response] : evidence.firstResponses,
    assistedRetries: first ? evidence.assistedRetries : [...evidence.assistedRetries, { ...response, independentOralPractice: false }].slice(-DRUM_TRAIL_ROUNDS * 6),
    retryCount: (evidence.retryCount || 0) + (first ? 0 : 1),
    completions: correct && !evidence.completions.includes(round.roundId) ? [...evidence.completions, round.roundId] : evidence.completions };
  return { evidence: result, response, first, correct, awarded: correct && !evidence.completions.includes(round.roundId) ? 10 : 0 };
}

export function drumTrailFeedback(round, selected, { correct, modelUsed, supported } = {}) {
  if (correct) return `${round.word}: ${round.syllables} ${round.syllables === 1 ? 'part' : 'parts'}. Bouncy can cross!`;
  if (supported) return modelUsed ? `Clap ${round.syllables} parts. Try that drum path.`
    : `You chose ${selected}. Say it together. Clap each part.`;
  if (modelUsed) return `Hear ${round.syllables} parts. Try that drum path.`;
  return `You chose ${selected} ${selected === 1 ? 'drum' : 'drums'}. Hear the whole word again; count its parts.`;
}


// Return to the missed count after one different cue. Preserve the seeded
// path order and use only another reviewed picture/voice from this band.
export function drumTrailReview(rounds,index,state) {
  if(index<2) return null;
  const previous=drumTrailRound(rounds,index-2,state.replacements);
  const missed=state.evidence.firstResponses.find(row=>row.roundId===previous.roundId&&!row.correct);
  const current=drumTrailRound(rounds,index,state.replacements);
  if(!missed || current.syllables===missed.expected) return null;
  const replacement=drumTrailAlternatives(rounds,index,state.replacements)
    .find(row=>row.syllables===missed.expected && !state.unavailable?.includes(row.id));
  if(replacement) return {...state.replacements,[index]:replacement.id};
  // Some hard outings use every four-beat picture. Move a later one up
  // and send today's unused picture to its slot. No duplicate or new audio.
  for(let i=index+1;i<rounds.length;i++){
    const future=drumTrailRound(rounds,i,state.replacements);
    if(future.syllables===missed.expected && !state.unavailable?.includes(future.id))
      return {...state.replacements,[index]:future.id,[i]:current.id};
  }
  return null;
}

// Each stone is also a fixed footfall position. Only the flight between
// contact points follows a parabola. The last little hop reaches the bank.
export function drumStones(route) {
  return Array.from({length:route.drums},(_,index)=>{
    const t=(index+1)/(route.drums+1);
    const bend=route.x<30 ? -5 : route.x<60 ? 0 : 7;
    return {x:10+(route.x-10)*t+bend*t*(1-t),y:85-(85-route.y-5)*t+9*Math.sin(t*Math.PI)*Math.min(1,route.x/80)};
  });
}
export function drumTrailActor(route, progress = 0, correct = true, reducedMotion = false) {
  const t=Math.max(0,Math.min(1,progress)), home={x:10,y:85};
  const steps=[home,...drumStones(route),correct ? {x:route.x,y:route.y-8}:home];
  const u=t*(steps.length-1), i=Math.min(steps.length-2,Math.floor(u));
  const phase=Math.min(1,Math.max(0,(u-i-.32)/.68));
  const from=steps[i],to=steps[i+1];
  const hop=4*phase*(1-phase);
  const pose=reducedMotion ? (t===1?steps.at(-1):home) : {
    x:from.x+(to.x-from.x)*phase, y:from.y+(to.y-from.y)*phase-6*hop
  };
  return {...pose,frame:reducedMotion?0:phase>0&&phase<1?Math.floor(phase*4):i%2?2:0,
    facing:!reducedMotion&&to.x<from.x?-1:1,landed:t===1,
    stone:i>0&&u-i<.64?i-1:null};
}
