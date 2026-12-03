import { getLedaInstructionAudioPath, getLedaWordAudioPath } from './ledaProductionAudio.js';
import { mockReadingV16, upperReadingV16 } from './literacyMockReadingV16.js';
import { mockVocabularyV16, mockVocabularyV16AudioPath } from './literacyMockVocabularyV16.js';
import { LITERACY_MOCK_PACED_VERSION } from '../policy/literacyMockVersions.js';

const source = 'src/data/literacyMockV16.js';
const mainIdeaPrompt = 'Choose the two details that support the main idea.';
const normalize = text => text.toLowerCase().replace(/\s+/g, ' ').trim();

// V15 reused details from the right passage but introduced two facts from
// elsewhere. Restore the reviewed whole-passage choice and its partial foils.
// The restored listening stimuli and all four options have exact recordings.
function restoreMainIdea(previous) {
  const item = { ...previous };
  delete item.selectCount;
  delete item.selectAllThatApply;
  const key = item.choices.find(choice => choice.id === item.answer).label;
  return {
    ...item,
    explanation: `“${key}” covers both parts of the passage.`,
    sourceProvenance: { ...item.sourceProvenance, v16Review: { file: source, operation: 'identify-whole-idea' } },
  };
}

function revisePrinted(item, row) {
  const { passage, options, explanation, reasons, operation, features, prompt = mainIdeaPrompt } = row;
  const twoDetails = operation === 'select-relevant-details';
  const choices = options.map(([label], index) => ({ id: `c${index}`, label }));
  const correct = options.flatMap(([, key], index) => key ? [choices[index].id] : []);
  const audio = getLedaInstructionAudioPath(prompt);
  if (!audio || correct.length !== (twoDetails ? 2 : 1)) {
    throw new Error(`Invalid reviewed reading item: ${item.id}`);
  }
  const distractors = choices.filter(choice => !correct.includes(choice.id));
  const stimulusKey = normalize(passage);
  return {
    ...item, passage, prompt, choices, answer: twoDetails ? correct : correct[0], explanation, stimulusKey,
    canonicalPassageId: stimulusKey,
    format: twoDetails ? 'multi_select' : 'choice',
    answerMode: twoDetails ? 'set' : 'exact',
    ...(twoDetails && { selectCount: 2, selectAllThatApply: false }),
    sourceProvenance: { ...item.sourceProvenance, v16Review: { file: source, operation } },
    requiredAudioCues: [{ role: 'instruction', text: prompt, path: audio, required: true }],
    requiredAudioPaths: [audio],
    distractorRationales: Object.fromEntries(distractors.map((choice, index) => [choice.id, reasons[index]])),
    taskDemand: {
      reviewed: true, operation, features, choiceCount: choices.length,
      passageWordCount: passage.split(/\s+/).length,
      proof: {
        key: choices.filter(choice => correct.includes(choice.id)).map(choice => choice.label),
        foils: distractors.map(choice => choice.label),
      },
    },
    difficultyEvidence: row.requires,
    adaptiveDemand: { operation, requires: row.requires },
  };
}

const printedRows = new Map(mockReadingV16.map(row => [row.id, row]));
const vocabularyRows = new Map(mockVocabularyV16.flatMap(row => row.ids.map(id => [id, row])));

function reviseContext(item, row) {
  const paired = item.id === row.ids[1];
  const prompt = paired ? 'Match each use of the word to its meaning.' : item.prompt;
  const part = paired ? 'pair' : 'entry';
  const passage = row[part];
  const choices = row.labels.map((label, index) => ({
    id: `c${index}`,
    label,
    audioPath: mockVocabularyV16AudioPath(row, `c${index}`),
  }));
  const answer = paired ? row.ordered : 'c0';
  const explanations = row.clues.map((clue, index) => `“${row.labels[index]}” fits. ${clue}`);
  const distractorRationales = {
    ...(!paired && { c1: `“${row.labels[1]}” is another meaning of ${item.targetWord}. ${row.clues[0]}` }),
    c2: row.alternatives[0],
    c3: row.alternatives[1],
  };
  const targetAudio = paired ? getLedaWordAudioPath(item.targetWord) : '';
  const requiredAudioCues = [
    { role: 'instruction', text: prompt, path: getLedaInstructionAudioPath(prompt), required: true },
    ...(targetAudio ? [{ role: 'target_word', text: item.targetWord, path: targetAudio, required: true }] : []),
    { role: 'passage', text: passage, path: mockVocabularyV16AudioPath(row, part), required: true },
    ...choices.map(choice => ({
      role: 'choice', choiceId: choice.id, text: choice.label, value: choice.label,
      path: choice.audioPath, required: true,
    })),
  ];
  if (requiredAudioCues.some(cue => !cue.path)) throw new Error(`Missing exact context recording: ${item.id}`);
  const stimulusKey = normalize(passage);
  const operation = paired ? 'match_competing_contextual_meanings' : 'meaning_at_named_occurrence';
  const requires = paired
    ? 'Use the clues in two occurrences to assign both meanings. Ignore meanings that fit neither occurrence.'
    : 'Infer the intended meaning from an action or result in the sentence.';
  return {
    ...item, passage, prompt, choices, answer, distractorRationales, stimulusKey,
    canonicalPassageId: stimulusKey,
    explanation: paired ? row.ordered.map(id => explanations[Number(id[1])]).join(' ') : explanations[0],
    format: paired ? 'match' : 'choice',
    answerMode: paired ? 'sequence' : 'exact',
    ...(paired && {
      matchTargets: [
        { id: 'use1', label: `First use of “${item.targetWord}”` },
        { id: 'use2', label: `Second use of “${item.targetWord}”` },
      ],
    }),
    constructClaim: operation,
    difficultyEvidence: requires,
    adaptiveDemand: { operation, requires },
    requiredAudioCues,
    requiredAudioPaths: requiredAudioCues.map(cue => cue.path),
    taskDemand: {
      operation, reviewed: true, choiceCount: choices.length,
      features: paired ? { targetOccurrences: 2, requiredAssignments: 2, spareMeanings: 2 }
        : { targetOccurrences: 1, trueSenseFoils: 1, queriedOccurrence: 1 },
      proof: paired ? { orderedSenses: row.ordered.map(id => choices.find(choice => choice.id === id).label) }
        : { queriedSense: row.labels[0], otherSense: row.labels[1], queriedOccurrence: 1 },
    },
    sourceProvenance: { ...item.sourceProvenance, v16Review: { file: source, operation, voice: 'Kokoro v1.0 af_heart (local)' } },
  };
}

export function buildLiteracyMockV16(previous, beforeV15) {
  const priorById = new Map(beforeV15.map(({ itemSnapshot }) => [itemSnapshot.id, itemSnapshot]));
  const reviewed = previous.map(({ itemSnapshot: original }) => {
    let item = original;
    if (original.adaptiveMixedEligible) {
      const rewrite = printedRows.get(original.id);
      const context = vocabularyRows.get(original.id);
      if (context) {
        item = reviseContext(original, context);
      } else if (rewrite) {
        item = revisePrinted(original, rewrite);
      } else if (original.sourceProvenance?.v15Review?.operation === 'select-two-supporting-details') {
        const before = priorById.get(original.id);
        if (before?.format !== 'choice' || before.choices.length !== 4) {
          throw new Error(`Missing reviewed whole-passage item: ${original.id}`);
        }
        item = restoreMainIdea(before);
      }
    }
    return item;
  });
  const readingTemplate = priorById.get('mock.v14.read.seed-travel');
  if (!readingTemplate) throw new Error('Missing independent reading template for V16.');
  for (const row of upperReadingV16) {
    const item = revisePrinted({
      ...readingTemplate, id: row.id, sourceItemId: row.id, canonicalItemId: row.id,
      adaptiveAreaBand: row.band,
      skillId: 'informational_features',
      constructClaim: row.operation,
      exposureFamilyId: `source-item:${row.id}`,
      sourceProvenance: { kind: 'original_literacy_guide', file: 'src/data/literacyMockReadingV16.js', sourceId: row.id },
    }, row);
    reviewed.push(item);
  }
  return reviewed.map(item => {
    const snapshot = { ...item, contentVersion: LITERACY_MOCK_PACED_VERSION };
    return { ...snapshot, itemSnapshot: snapshot };
  });
}
