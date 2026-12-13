import { readAssessmentDraft, writeAssessmentDraft } from './assessmentDraftStorage.js';

const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const key = studentId => `lp-mock-controls:v1:${studentId}`;

/** Device-local control practice, never literacy evidence or sound readiness. */
export function readLiteracyMockReadiness(studentId, { storage, now = Date.now() } = {}) {
  if (!studentId) return {};
  try {
    const value = JSON.parse(readAssessmentDraft(key(studentId), studentId, storage) || '{}');
    return Object.fromEntries(Object.entries(value).filter(([, time]) => Number.isFinite(time)
      && time <= now && now - time < MAX_AGE_MS));
  } catch { return {}; }
}

export function recordLiteracyMockReadiness(studentId, format, { storage, now = Date.now() } = {}) {
  if (!studentId || !['multi_select', 'match', 'order', 'select_text', 'build_word', 'alphabet_spelling'].includes(format)) return false;
  return writeAssessmentDraft(key(studentId), JSON.stringify({
    ...readLiteracyMockReadiness(studentId, { storage, now }), [format]: now,
  }), studentId, storage);
}

export const mockControlType = item => item.alphabetSpelling ? 'alphabet_spelling' : item.format;

// The same unscored cat recording and example can teach either spelling
// control. Never mutate the published tutorial or use the assessed word.
export function mockControlExample(example, target) {
  if (example?.format !== 'build_word' || !target?.alphabetSpelling) return example;
  return { ...example, alphabetSpelling: true, choices: [] };
}

export function selectLiteracyMockTutorials(bank, tutorialIds, mock, readiness = {}) {
  const fresh = mock?.plan_kind === 'fresh_check';
  const ids = fresh ? new Set(mock.candidate_item_ids) : null;
  const tasks = bank.filter(item => !item.tutorialOnly && (!ids || ids.has(item.id)));
  const formats = new Set(tasks.map(mockControlType));
  // V14 mixed both controls. Keep its opening tile example and match
  // optional reminders to the exact question on screen.
  const spelling = !formats.has('build_word') && tasks.find(item => item.alphabetSpelling);
  const all = Object.values(tutorialIds).map(id => bank.find(item => item.id === id)).filter(Boolean)
    .map(example => mockControlExample(example, spelling));
  return fresh ? all.filter(item => formats.has(mockControlType(item)) && !Number.isFinite(readiness[mockControlType(item)])) : all;
}
