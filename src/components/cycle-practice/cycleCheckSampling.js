export const CYCLE_CHECK_SAMPLE_VERSION = 2;

export function recognizedCheckSample(sample) {
  return sample?.version === 1 || sample?.version === CYCLE_CHECK_SAMPLE_VERSION;
}

// Pin the sampling input when the check starts. Unseen inventory and
// interrupted attempts are not completed practice. A resumed pre-change
// check has no sample and must keep its original order and targets.
export function freezeCycleCheckSample(records = [], seed) {
  const completed = records.filter(record => record.activityCompleted === true || record.evidence?.activityCompleted === true
    || (record.presentationRole === "transfer" && record.responseStatus !== "media_failed"));
  const distinct = values => [...new Set(values.filter(Boolean))];
  return {
    version: CYCLE_CHECK_SAMPLE_VERSION, seed,
    keys: distinct(completed.map(record => record.semanticKey || record.evidence?.semanticKey)),
    words: distinct(completed.map(record => record.targetWord)),
    mappings: distinct(completed.filter(record => record.targetWord && record.targetSound)
      .map(record => `${record.construct}:${record.targetSound}`))
  };
}

export function selectCycleCheckExamples(selected, inventory, sample) {
  if (!recognizedCheckSample(sample) || !sample.keys?.length) return selected;
  const words = new Set(sample.words);
  const seen = new Set(sample.keys);
  const reserved = new Set(selected.map(round => round.semanticKey));
  const usedWords = new Set(selected.map(round => round.targetWord));
  const cost = round => Number(seen.has(round.semanticKey)) * 2 + Number(words.has(round.targetWord));
  return selected.map(original => {
    // The check still asks every assigned word and taught mapping, using
    // only authored alternatives for this exact assessment construct.
    if (original.variant === "wordListen" || !cost(original)) return original;
    const alternatives = inventory.filter(candidate =>
      !reserved.has(candidate.semanticKey)
      && candidate.checkEligible
      && candidate.construct === original.construct
      && candidate.mechanicId === original.mechanicId
      && candidate.variant === original.variant
      && candidate.targetGrapheme === original.targetGrapheme
      && candidate.soundPosition === original.soundPosition
      && cost(candidate) < cost(original));
    const best = alternatives.sort((a, b) => cost(a) - cost(b)
      || Number(usedWords.has(a.targetWord)) - Number(usedWords.has(b.targetWord)))[0];
    if (!best) return original;
    reserved.add(best.semanticKey);
    usedWords.add(best.targetWord);
    return best;
  });
}

export function checkPracticeComparison(question, sample) {
  if (!recognizedCheckSample(sample) || !question.targetWord) return "";
  if (sample.keys.includes(question.semanticKey) || sample.words.includes(question.targetWord)) return "repeated";
  return question.targetGrapheme && sample.mappings.includes(`${question.construct}:${question.targetGrapheme}`) ? "another_word" : "";
}

// Only independently scored rows support either description. The existing
// client-reported practice manifest survives the teacher summary projection.
export function checkComparisonCounts(records) {
  const counts = {};
  for (const key of ["repeated", "another_word"]) {
    const scored = records.filter(row => row.evidence?.practiceComparison === key && ["incorrect", "correct"].includes(row.responseStatus));
    if (scored.length) counts[key] = { correct: scored.filter(row => row.responseStatus === "correct").length, scored: scored.length };
  }
  return counts;
}
