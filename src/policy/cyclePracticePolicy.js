import { isIndependentOutcome } from "./outcomeIndependence.js";
import { longVowelCycle } from "../data/longVowelCycles.js";
import { cycleSpellingExtension, hasRevisedCycleSpellingExtension } from "../data/cycleSpellingExtensions.js";

export const CYCLE_ACTIVITY_REVISION = "cycle-play-familiar-words-2026-10-28";
export const CYCLE_CHECK_REVISION = 2;
export const CYCLE_16_ALL_CHECK_REVISION = 3;
export const CYCLE_SPELLING_SCOPE_CHECK_REVISION = 4;

function usesRevisedSpellingScope(cycleNumber) {
  return Boolean(longVowelCycle(cycleNumber) || hasRevisedCycleSpellingExtension(cycleNumber));
}

export function defaultCycleCheckRevision(cycleNumber) {
  return usesRevisedSpellingScope(cycleNumber) ? CYCLE_SPELLING_SCOPE_CHECK_REVISION : CYCLE_CHECK_REVISION;
}

export function cycleCheckRevision(state, cycleNumber) {
  // Checks already in progress before revisions were recorded keep their original questions.
  return state.mode === "assessment" ? state.checkRevision ?? 1 : defaultCycleCheckRevision(cycleNumber);
}

export const CYCLE_SPELLING_TRANSFER_REVISION = "cycle-play-spelling-transfer-2026-12";
export const PREVIOUS_CYCLE_16_ACTIVITY_REVISION = "cycle-play-long-a-examples-2026-12-08";
export const CYCLE_16_ALL_ACTIVITY_REVISION = "cycle-play-long-a-and-all-2026-12";
export const CYCLE_SPELLING_SCOPE_ACTIVITY_REVISION = "cycle-play-selected-spellings-2026-12";
export function cycleActivityRevision(cycleNumber) {
  if (usesRevisedSpellingScope(cycleNumber)) return CYCLE_SPELLING_SCOPE_ACTIVITY_REVISION;
  return cycleSpellingExtension(cycleNumber) ? CYCLE_SPELLING_TRANSFER_REVISION : CYCLE_ACTIVITY_REVISION;
}
export const CYCLE_PRACTICE_VERSION = "cycle-practice-v2";
export const CYCLE_PRACTICE_POLICY_VERSION = "cycle-practice-policy-v2";
export const CYCLE_PRACTICE_MINIMUM_SECONDS = 1800;
// Product activity policy: credit only foreground intervals bracketed by real
// learner input; a gap over one minute is idle and earns no active time.
export const CYCLE_ACTIVITY_GAP_MS = 60_000;
const AUDIO_REQUIRED = new Set(["soundChoice", "sightWordChoice", "sceneHunt", "missingLetter", "rhymePair", "compoundPicture", "pictureSearch"]);
// Stored question records keep their original evidence meaning after a game
// is retired. These IDs classify old records only; they do not enable play.
const HISTORICAL_AUDIO_REQUIRED = new Set(["soundGate", "soundBoxes", "wordMachine", "wordChain", "phraseFlow", "rhymeOdd"]);
export function requiresCycleAudio(round) {
  return round?.audioRequired === true || AUDIO_REQUIRED.has(round?.mechanicId)
    || HISTORICAL_AUDIO_REQUIRED.has(round?.mechanicId);
}

export function cycleQuestionRecord(round, outcome, { mode, attempts = 0, audioDelivery = "pending", recordedAt = new Date().toISOString() } = {}) {
  const audioRequired = requiresCycleAudio(round);
  const evidence = { ...(outcome.evidence || {}), supportLevel: Math.max(attempts, Number(outcome.evidence?.supportLevel) || 0) };
  const delivery = audioRequired ? audioDelivery : "not_required";
  const responseStatus = audioRequired && delivery !== "delivered" ? "media_failed"
    : !isIndependentOutcome({ evidence }) ? "supported" : outcome.correct ? "correct" : "incorrect";
  return {
    questionId: round.id, semanticKey: round.semanticKey || round.id, coverageTags: round.coverageTags || [],
    activityCompleted: Boolean(outcome.correct && !outcome.partial), construct: round.construct || round.mechanicId,
    evidenceConstruct: outcome.construct || round.construct || round.mechanicId,
    mechanicId: round.mechanicId, stationId: round.stationId || "",
    responseFormat: round.responseFormat || round.variant || round.mechanicId || "",
    targetKind: round.targetKind || "",
    contrast: round.contrast || null,
    targetWord: round.targetWord || round.word || "",
    targetSound: round.targetGrapheme || round.targetSound || "",
    correctAnswer: round.answer ?? round.correctAnswer ?? null,
    selectedAnswer: outcome.selected ?? round.selectedAnswer ?? null,
    itemKey: String(round.itemKey || round.targetWord || round.targetGrapheme || round.toWord || round.word || round.answer || ""),
    selected: outcome.selected ?? null, evidence, audioRequired, audioDelivery: delivery,
    responseStatus, isCorrect: ["correct", "incorrect"].includes(responseStatus) ? Boolean(outcome.correct) : null,
    mode, recordedAt
  };
}
export function summarizeCycleRecords(records) {
  const scoredQuestions = records.filter(r => ["correct", "incorrect"].includes(r.responseStatus)).length;
  const correctCount = records.filter(r => r.responseStatus === "correct").length;
  return { totalQuestions: records.length, scoredQuestions, correctCount,
    supportedCount: records.filter(r => r.responseStatus === "supported").length,
    mediaFailedCount: records.filter(r => r.responseStatus === "media_failed").length,
    scorePercent: scoredQuestions ? Math.round(correctCount / scoredQuestions * 100) : null,
    status: scoredQuestions === records.length ? "completed" : "incomplete" };
}
