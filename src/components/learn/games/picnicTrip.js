import { readPlayerCheckpoint } from "./arcadeLearningContext.js";
import { completedArcadeChapters } from "../../../utils/arcadeJourneys.js";
import { picnicCrossing } from "../../../utils/burrowBuildersRules.js";
import { buildLine } from "../../../utils/sentenceExpressLevels.js";
import { buildSentenceExpressRounds } from "./games/sentenceExpressLearning.js";
import { validateSentenceExpressPracticeSession } from "./games/sentenceExpressPracticeSession.js";

import { nextWordMatchBoard, wordMatchBoardWords, WORD_MATCH_WORDS, WORD_MATCH_PAIRS } from "../../../utils/wordMatchProgression.js";
import { hfwOptions } from "../../../utils/recognitionPractice.js";
import { gameRandom } from "../../../utils/gameReplay.js";

// Adapt only optional practice. Motor receipts are never treated as
// linguistic responses. No step text is displayed unless it matches an
// already eligible pair or a card from a fully completed board.
function recentDecisions(progress, ids) {
  return ids.flatMap(id=>{
    const runs=progress.games?.[id]?.practiceRecord?.completions;
    return Array.isArray(runs)?runs.filter(run=>Array.isArray(run?.steps)).map(run=>({...run,id})):[];
  }).sort((a,b)=>(Date.parse(b.completedAt)||0)-(Date.parse(a.completedAt)||0))
    .slice(0,8).flatMap(run=>run.steps.slice().reverse().filter(row=>typeof row?.correct==='boolean').map(row=>({id:run.id,row})));
}

export function returnPair(progress,pairs){
  if(!pairs.length)return null;
  const reviewed=new Set();
  for(const {id,row} of recentDecisions(progress,['letter-leap','cvc-word-builder','blend-and-build','word-rescue'])){
    const word=String(row.word||row.target||'').toLowerCase();
    const start=id==='letter-leap' && row.slot===0 ? String(row.expected||'').toLowerCase() : '';
    const target=pairs.flat().find(w=>w===word || w[0]===start);
    if(!target||reviewed.has(target))continue;
    reviewed.add(target);
    if(!row.correct)return {target,words:pairs.find(pair=>pair.includes(target))};
  }
  return null;
}

function trickyCard(progress,seen){
  const tried=new Set();
  for(const {row} of recentDecisions(progress,['sight-word-memory','pop-the-word'])){
    if(!seen.includes(row.target)||tried.has(row.target))continue;
    tried.add(row.target);
    if(!row.correct)return row.target;
  }
  return null;
}

// Revisit a known card away from its original position and its matching copy.
// Draw both foils from the completed sequence. This is optional recall only.
export function revisitCard(progress, seed, turn) {
  const end = nextWordMatchBoard(progress);
  if (!end) return null;
  const seen = WORD_MATCH_WORDS.slice(0,end * WORD_MATCH_PAIRS).map(item=>item.word);
  const board = wordMatchBoardWords(end - 1 - Math.floor(turn / WORD_MATCH_PAIRS) % Math.min(end,3));
  const word = (turn===0 && trickyCard(progress,seen)) || board[(seed + turn) % WORD_MATCH_PAIRS].word;
  return {word, options:hfwOptions(word,seen,gameRandom([seed,turn,word].join(":")),2)};
}

export const PICNIC_STOPS = [
  ["letter-garden", "Grow a flower", "Change a letter. Grow one flower for our picnic."],
  ["burrow-builders", "Build a bridge", "Pick Bridge. Tap the stream just below the little bridge."],
  ["sentence-express", "Send the train", "Build a sentence. Send one train and watch it arrive."],
  ["lantern-lagoon", "Find a friend", "Help one friend by matching a message to a picture."]
];

function hasDeparture(record, difficulty, checkpoint) {
  const state = record?.practiceSession?.[difficulty];
  if (!state || !checkpoint || !state.evidence?.departures?.length) return false;
  const {sessionSeed,chapter = 0} = checkpoint;
  const rounds = buildSentenceExpressRounds(buildLine(difficulty,sessionSeed,state.stationChapter===chapter?chapter:null),difficulty,sessionSeed,chapter);
  return Boolean(validateSentenceExpressPracticeSession(state,difficulty,sessionSeed,chapter,rounds));
}

// Read-only story projection. No new progress keys, rewards, identifiers,
// inferred phonics placement or changes to the child's existing saves.
export function resolvePicnic(progress, worlds = {}, accepted = {}) {
  const { difficulty, games } = progress;
  const islands = Object.values(worlds || {});
  const island = islands.find(picnicCrossing) || islands.find(w => w.islandId === games["burrow-builders"]?.practiceSession?.[difficulty]?.islandId) || islands[0];
  const stops = PICNIC_STOPS.map(([id,label,goal]) => {
    const record = games[id];
    const checkpoint = readPlayerCheckpoint(games,id,difficulty);
    const played = completedArcadeChapters(record, difficulty).length > 0 || checkpoint?.level > 0;
    const done = id === "burrow-builders" ? picnicCrossing(island)
      : id === "letter-garden" ? played || accepted.flower || record?.plays > 0
      : id === "sentence-express" ? played || hasDeparture(record,difficulty,checkpoint) : played || accepted.friend;
    return {id,label,goal,done:Boolean(done)};
  });
  return {stops,island,next:stops.find(stop => !stop.done),count:stops.filter(stop => stop.done).length};
}

export function picnicPlaces(turn) {
  const props = ["map","hat","basket","ball"];
  const prop = props[turn % props.length];
  const relation = turn % 4 >= 2 ? "beside" : "on";
  const landmark = turn % 4 === 1 || turn % 4 === 2 ? "log" : "mat";
  const target = relation + " the " + landmark;
  const choices = [target,(relation === "on" ? "beside" : "on") + " the " + landmark, relation + " the " + (landmark === "log" ? "mat" : "log")];
  return {prop, target, choices};
}
