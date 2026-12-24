import { skillBlueprints } from "../../content/blueprints/skillBlueprints.js";
import { appendTransferCompletion, saveTransferMissionStep } from "../../policy/transferMissionPolicy.js";

function scoreItem(item, result) {
  if (result?.itemId !== item.id || !item.choices.includes(result.response)) {
    throw new Error("Transfer responses must match the reviewed items in order.");
  }
  const { response, firstResponse = response, wordCueRequested = false } = result;
  const firstResponseCorrect = firstResponse === item.answer;
  const corrected = !firstResponseCorrect && response === item.answer;
  const attempts = corrected ? 2 : 1;
  const state = corrected ? "correct_after_support" : firstResponseCorrect ? "correct" : "incorrect";
  if (!item.choices.includes(firstResponse)
    || (response !== firstResponse && !corrected)
    || (result.state && result.state !== state)
    || (result.attempts != null && result.attempts !== attempts)) {
    throw new Error("Transfer support must match the original choice.");
  }
  return Object.freeze({
    itemId: item.id, state, response, firstResponse, firstResponseCorrect, attempts,
    wordCueRequested: Boolean(item.listen && wordCueRequested)
  });
}

export function createTransferEvidencePayload({ mission, itemResults, mechanicRehearsalCompleted }) {
  const blueprint = skillBlueprints[mission?.targetKey];
  const formats = new Set(Object.values(blueprint?.formatsByLevel || {}).flat());
  if (!mission?.context || !mission.targetKey || !mission.contentVersion) {
    throw new Error("Transfer evidence requires context, target, and content version.");
  }
  if (!formats.has(mission.responseFormat)) throw new Error("Mission format is not permitted by the skill blueprint.");
  if (!mechanicRehearsalCompleted) throw new Error("The non-scored mechanic rehearsal is required.");
  if (!Array.isArray(itemResults) || itemResults.length !== mission.items.length) {
    throw new Error("Every mission item needs an evidence state.");
  }
  const results = mission.items.map((item, index) => scoreItem(item, itemResults[index]));
  return Object.freeze({
    schemaVersion: 2,
    missionId: mission.id,
    context: mission.context,
    targetKey: mission.targetKey,
    responseFormat: mission.responseFormat,
    evidenceUnit: mission.evidenceUnit,
    supportState: results.some(result => result.state === "correct_after_support") ? "corrective_feedback" : "none",
    mechanicRehearsalCompleted: true,
    itemResults: Object.freeze(results),
    contentVersion: mission.contentVersion,
    purpose: "transfer_separate_from_mastery",
    masteryEligible: false
  });
}

// Keep the first response in the same versioned progress record as the cursor.
// A modelled correction finishes this item and cannot become a fresh response.
export function answerTransferItem(progress, mission, response, at = new Date().toISOString()) {
  const active = progress.active;
  if (!active?.rehearsed || active.missionId !== mission.id || active.contentVersion !== mission.contentVersion
    || progress.completed.includes(mission.id)) throw new Error("Start the current mission and rehearse first.");
  const { itemResults, pending } = active;
  const item = mission.items[itemResults.length];
  if (!item?.choices.includes(response) || (pending && pending.itemId !== item.id)) {
    throw new Error("Choose a response for the current item.");
  }
  if (response !== item.answer) {
    if (pending?.firstResponse) return { progress };
    return {
      progress: saveTransferMissionStep(progress, mission, {
        rehearsed: true, itemResults,
        pending: { ...pending, itemId: item.id, firstResponse: response, firstResponseCorrect: false, attempts: 1 }
      }, at)
    };
  }
  const results = [...itemResults, scoreItem(item, {
    itemId: item.id, response, firstResponse: pending?.firstResponse, wordCueRequested: pending?.wordCueRequested
  })];
  if (results.length < mission.items.length) {
    return {
      progress: saveTransferMissionStep(progress, mission, { rehearsed: true, itemResults: results }, at)
    };
  }
  const evidence = createTransferEvidencePayload({
    mission, itemResults: results, mechanicRehearsalCompleted: active.rehearsed
  });
  return { progress: appendTransferCompletion(progress, evidence, at), evidence };
}
