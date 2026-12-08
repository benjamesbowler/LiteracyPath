import { learningResponseRecoveryIssue } from "../../utils/learningResponseState.js";
import { CYCLE_ACTIVITY_REVISION, CYCLE_SPELLING_TRANSFER_REVISION } from "../../policy/cyclePracticePolicy.js";

const PREVIOUS_SPELLING_REVISIONS = new Set(["cycle-play-long-vowel-spellings-2026-12", "cycle-play-spelling-extensions-2026-12"]);

export function preservesSpellingPracticePass(savedRevision, currentRevision) {
  return currentRevision === CYCLE_SPELLING_TRANSFER_REVISION && PREVIOUS_SPELLING_REVISIONS.has(savedRevision);
}

export function nextCyclePracticeTurn(state, roundCount, currentRevision) {
  if (state.practiceIndex + 1 < roundCount) return { practiceIndex: state.practiceIndex + 1 };
  return { practiceIndex: 0, pass: state.pass + 1, activityRevision: currentRevision };
}

/** Old frozen saves remain retryable; unfinished old decks never mix with the replacement. */
export function restoreCyclePracticeSession(saved, fresh, activityRevision = CYCLE_ACTIVITY_REVISION) {
  if (saved?.responseEpisode && learningResponseRecoveryIssue(saved.responseEpisode)) return { ...saved, responseRecoveryIssue: "unsupported_version" };
  if (!saved) return { ...fresh, activityRevision };
  if (saved.activityRevision === activityRevision) return saved;
  if (saved.pendingAttempt || saved.result) return { ...saved, activityRevision };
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
