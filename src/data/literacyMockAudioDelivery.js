import { CHILD_WORD_AUDIO_OVERRIDES } from './childWordAudioOverrides.js';

// Published item paths also identify delivery receipts. Fetch the clearer take
// only for a known isolated word. Keep every question, score and cue ID intact.
const PUBLISHED_ASSESSMENT_WORD_PATHS = Object.freeze({
  call: '/audio/production/en-US/isolated_word/call-2f95d30428.mp3',
  fit: '/audio/production/en-US/isolated_word/fit-1257b065e3.mp3',
  head: '/audio/production/en-US/isolated_word/head-13ceeb862f.mp3',
  hill: '/audio/production/en-US/isolated_word/hill-16bddeb667.mp3',
  me: '/audio/production/en-US/isolated_word/me-54f7634f80.mp3',
  too: '/audio/production/en-US/isolated_word/too-70df696dd3.mp3',
});
const replacements = new Map(Object.entries(PUBLISHED_ASSESSMENT_WORD_PATHS)
  .map(([word, path]) => [path, CHILD_WORD_AUDIO_OVERRIDES[word]]));

const publishedPaths = new Map([...replacements].map(([published, current]) => [current, published]));

// A source can arrive from Skills with a recording path already filled in.
export function publishedAssessmentAudioPath(path) {
  return publishedPaths.get(path) ?? path;
}

export function resolveAssessmentAudioPath(path) {
  return replacements.get(path) ?? path;
}

export { resolveAssessmentAudioPath as resolveLiteracyMockAudioPath };
