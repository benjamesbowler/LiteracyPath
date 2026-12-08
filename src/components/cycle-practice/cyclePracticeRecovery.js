import { learningResponseRecoveryIssue } from "../../utils/learningResponseState.js";
import { CYCLE_ACTIVITY_REVISION } from "../../policy/cyclePracticePolicy.js";

/** Old frozen saves remain retryable; unfinished old decks never mix with the replacement. */
export function restoreCyclePracticeSession(saved, fresh, activityRevision = CYCLE_ACTIVITY_REVISION) {
  if (saved?.responseEpisode && learningResponseRecoveryIssue(saved.responseEpisode)) return { ...saved, responseRecoveryIssue: "unsupported_version" };
  if (!saved) return { ...fresh, activityRevision };
  if (saved.activityRevision === activityRevision) return saved;
  if (saved.pendingAttempt || saved.result) return { ...saved, activityRevision };
  return {
    ...fresh,
    activityRevision,
    // Learner-created evidence is retained for recovery in the same scoped
    // storage record and removed by the same learner cleanup lifecycle.
    previousContentSession: saved,
  };
}
