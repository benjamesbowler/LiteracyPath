import { LETTER_PRACTICE_VERSION, LETTER_PRACTICE_ROUND_COUNT, LETTER_PRACTICE_STEPS_PER_ROUND } from "../policy/letterPractice.js";
import { practiceProgressStatus } from "./practiceCompletionRecords.js";
import { localProgressStorageKey } from "./progressKeys.js";
import { learningResponseRecoveryIssue } from "./learningResponseState.js";

function responseIssue(checkpoint) {
  if (!checkpoint) return "";
  if (checkpoint.learningVersion !== undefined && checkpoint.learningVersion !== 1) return "unsupported_version";
  return [checkpoint.task?.episode, ...(checkpoint.episodes || []), ...(checkpoint.answers || []).map(row => row.episode)].filter(Boolean).map(learningResponseRecoveryIssue).find(Boolean) || "";
}

export function getLetterPracticeProgress(record) {
  const completions = record?.completions || [];
  const rounds = new Set();
  // Older finished lessons retain one round of credit, however often replayed.
  if (practiceProgressStatus(record) === "completed" && (
    typeof record === "string" || record.legacyEvidenceUnknown || !completions.length
    || completions.some(event => event.contentVersion !== LETTER_PRACTICE_VERSION)
  )) rounds.add(1);
  for (const event of completions) {
    if (event.contentVersion !== LETTER_PRACTICE_VERSION || record?.completionConflictIds?.includes(event.id)) continue;
    const round = event.steps?.[0]?.practiceRound;
    if (!Number.isInteger(round) || round < 1 || round > LETTER_PRACTICE_ROUND_COUNT) continue;
    if (event.steps.length === LETTER_PRACTICE_STEPS_PER_ROUND
      && event.steps.every(step => step.practiceRound === round)
      && new Set(event.steps.map(step => step.practiceStep)).size === LETTER_PRACTICE_STEPS_PER_ROUND
      && event.steps.every(step => [1, 2, 3].includes(step.practiceStep))) rounds.add(round);
  }
  const completedRounds = [...rounds].sort((a, b) => a - b);
  const complete = completedRounds.length === LETTER_PRACTICE_ROUND_COUNT;
  return {
    completedRounds, completedCount: completedRounds.length, complete,
    nextRound: Array.from({ length: LETTER_PRACTICE_ROUND_COUNT }, (_, index) => index + 1).find(round => !rounds.has(round)) || 1,
    status: complete ? "completed" : rounds.size || practiceProgressStatus(record) === "inprogress" ? "inprogress" : "default"
  };
}

export function letterPracticeSessionKey(scopeKey) {
  return `${localProgressStorageKey("phonics_letters", scopeKey)}:practice-session-v1`;
}
function unsupportedLetterSession(value) {
  return value && (value.version !== LETTER_PRACTICE_VERSION
    || ![undefined, 1, 2].includes(value.reviewSchedule) || responseIssue(value.checkpoint));
}

export function loadLetterPracticeSession(scopeKey, letter) {
  try {
    const value = JSON.parse(localStorage.getItem(letterPracticeSessionKey(scopeKey)) || "{}")[letter];
    if (unsupportedLetterSession(value)) return { recoveryIssue: "unsupported_version" };
    return value?.version === LETTER_PRACTICE_VERSION && Number.isInteger(value.round)
      && value.round >= 1 && value.round <= LETTER_PRACTICE_ROUND_COUNT
      && ([1, 2, 3].includes(value.step) || value.step === "celebration" && value.completion?.id) && Array.isArray(value.evidence)
      && typeof value.seed === "string" ? value : null;
  } catch { return null; }
}
export function saveLetterPracticeSession(scopeKey, letter, session) {
  try {
    const key = letterPracticeSessionKey(scopeKey);
    const all = JSON.parse(localStorage.getItem(key) || "{}");
    if (unsupportedLetterSession(all[letter])) return false;
    if (session) all[letter] = { ...session, version: LETTER_PRACTICE_VERSION };
    else delete all[letter];
    if (Object.keys(all).length) localStorage.setItem(key, JSON.stringify(all));
    else localStorage.removeItem(key);
    return true;
  } catch { return false; }
}

export function cvcPracticeSessionKey(scopeKey) {
  return `${localProgressStorageKey("cvc", scopeKey)}:practice-session-v1`;
}
function unsupportedCvcSession(value) {
  return value && (value.v !== 1 || responseIssue(value.checkpoint)
    || (value.visit !== undefined && (value.visit?.version !== 1
      || typeof value.visit.contrast !== "boolean" || typeof value.visit.includeReturnWord !== "boolean")));
}

export function loadCvcPracticeSession(scopeKey, familyId) {
  try {
    const value = JSON.parse(localStorage.getItem(cvcPracticeSessionKey(scopeKey)) || "{}")[familyId];
    if (unsupportedCvcSession(value)) return { recoveryIssue: "unsupported_version" };
    return value?.v === 1 && value.familyId === familyId && ([1, 2, 3].includes(value.step) || value.step === "celebration" && value.completion?.id) && Array.isArray(value.evidence) ? value : null;
  } catch { return null; }
}
export function saveCvcPracticeSession(scopeKey, familyId, value) {
  try {
    const key = cvcPracticeSessionKey(scopeKey), all = JSON.parse(localStorage.getItem(key) || "{}");
    if (unsupportedCvcSession(all[familyId])) return false;
    if (value) all[familyId] = { ...value, v: 1, familyId };
    else delete all[familyId];
    if (Object.keys(all).length) localStorage.setItem(key, JSON.stringify(all)); else localStorage.removeItem(key);
    return true;
  } catch { return false; }
}
