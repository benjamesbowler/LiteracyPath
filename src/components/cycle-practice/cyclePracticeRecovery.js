import { recognizedCheckSample } from "./cycleCheckSampling.js";
import { learningResponseRecoveryIssue } from "../../utils/learningResponseState.js";
import { defaultCycleCheckRevision, CYCLE_16_ALL_ACTIVITY_REVISION, CYCLE_ACTIVITY_REVISION, CYCLE_SPELLING_SCOPE_ACTIVITY_REVISION, CYCLE_SPELLING_TRANSFER_REVISION, PREVIOUS_CYCLE_16_ACTIVITY_REVISION } from "../../policy/cyclePracticePolicy.js";

const PREVIOUS_SPELLING_REVISIONS = new Set(["cycle-play-long-vowel-spellings-2026-12", "cycle-play-spelling-extensions-2026-12"]);

export function preservesSpellingPracticePass(savedRevision, currentRevision) {
  return currentRevision === CYCLE_SPELLING_TRANSFER_REVISION && PREVIOUS_SPELLING_REVISIONS.has(savedRevision);
}

export function nextCyclePracticeTurn(state, roundCount, currentRevision) {
  if (state.practiceIndex + 1 < roundCount) return { practiceIndex: state.practiceIndex + 1 };
  return { practiceIndex: 0, pass: state.pass + 1, activityRevision: currentRevision };
}

function unsupportedCheckSample(saved, cycleNumber) {
  if (!saved || saved.pendingAttempt || saved.result || saved.checkSample === undefined) return false;
  const sample = saved.checkSample;
  return !recognizedCheckSample(sample) || typeof sample.seed !== "string" || !sample.seed.trim()
    || !Number.isInteger(saved.checkRevision) || saved.checkRevision < 1
    || saved.checkRevision > defaultCycleCheckRevision(cycleNumber)
    || ["keys", "words", "mappings"].some(key => !Array.isArray(sample[key])
      || sample[key].some(value => typeof value !== "string" || !value));
}

/** Old frozen saves remain retryable; unfinished old decks never mix with the replacement. */
export function restoreCyclePracticeSession(saved, fresh, activityRevision = CYCLE_ACTIVITY_REVISION, cycleNumber) {
  if (unsupportedCheckSample(saved, cycleNumber) || (saved?.responseEpisode && learningResponseRecoveryIssue(saved.responseEpisode))) return { ...saved, responseRecoveryIssue: "unsupported_version" };
  if (!saved) return { ...fresh, activityRevision };
  if (saved.activityRevision === activityRevision) return saved;
  if (saved.pendingAttempt || saved.result) return { ...saved, activityRevision };
  const revisedSpellingDeck = activityRevision === CYCLE_SPELLING_SCOPE_ACTIVITY_REVISION;
  const compatibleUnversionedCheck = Number(cycleNumber) === 16
    ? [CYCLE_16_ALL_ACTIVITY_REVISION, PREVIOUS_CYCLE_16_ACTIVITY_REVISION].includes(saved.activityRevision)
    : saved.activityRevision === CYCLE_SPELLING_TRANSFER_REVISION || PREVIOUS_SPELLING_REVISIONS.has(saved.activityRevision);
  const savedCheckCanResume = saved.checkRevision != null || compatibleUnversionedCheck;
  if (revisedSpellingDeck && (saved.mode !== "assessment" || savedCheckCanResume)) {
    // A pinned Check retains its exact questions. Practice starts the revised
    // sequence with earlier work and time intact.
    if (saved.mode === "assessment") return { ...saved, activityRevision };
    return { ...fresh, activityRevision, previousContentSession: saved,
      attemptId: saved.attemptId, startedAt: saved.startedAt || fresh.startedAt, clock: saved.clock,
      pass: (saved.pass ?? 0) + 1,
      practiceRecords: saved.practiceRecords ?? fresh.practiceRecords, learningResponses: saved.learningResponses,
      earnedCount: saved.earnedCount ?? fresh.earnedCount, paused: saved.paused ?? fresh.paused };
  }
  if (preservesSpellingPracticePass(saved.activityRevision, activityRevision)) {
    // The earlier practice plan stays in use through its current pass. A
    // spelling check can keep its index because its plan did not change.
    return saved.mode === "assessment" ? { ...saved, activityRevision } : saved;
  }
  return {
    ...fresh,
    activityRevision,
    // Learner-created evidence is retained for recovery in the same scoped
    // storage record and removed by the same learner cleanup lifecycle.
    previousContentSession: saved,
  };
}
