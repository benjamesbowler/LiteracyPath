import { readPlayerCheckpoint } from "./arcadeLearningContext.js";
import { completedArcadeChapters } from "../../../utils/arcadeJourneys.js";
import { picnicCrossing } from "../../../utils/burrowBuildersRules.js";
import { buildLine } from "../../../utils/sentenceExpressLevels.js";
import { buildSentenceExpressRounds } from "./games/sentenceExpressLearning.js";
import { validateSentenceExpressPracticeSession } from "./games/sentenceExpressPracticeSession.js";

import { nextWordMatchBoard, wordMatchBoardWords, WORD_MATCH_WORDS, WORD_MATCH_PAIRS } from "../../../utils/wordMatchProgression.js";
import { hfwOptions } from "../../../utils/recognitionPractice.js";
import { gameRandom } from "../../../utils/gameReplay.js";

// Revisit a known card away from its original position and its matching copy.
// Draw both foils from the completed sequence. This is optional recall only.
export function revisitCard(progress, seed, turn) {
  const end = nextWordMatchBoard(progress);
  if (!end) return null;
  const seen = WORD_MATCH_WORDS.slice(0,end * WORD_MATCH_PAIRS).map(item=>item.word);
  const board = wordMatchBoardWords(end - 1 - Math.floor(turn / WORD_MATCH_PAIRS) % Math.min(end,3));
  const word = board[(seed + turn) % WORD_MATCH_PAIRS].word;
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
  const rounds = buildSentenceExpressRounds(buildLine(difficulty,sessionSeed),difficulty,sessionSeed,chapter);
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
