import assert from "node:assert/strict";
import { test } from "node:test";
import { gardenRows, workshopVisits, revisitWord } from "../../src/components/learn/games/games/valleyPractice.js";
import { buildCvcWorkshopRounds } from "../../src/utils/buildingGrowingRounds.js";
import { gameRandom } from "../../src/utils/gameReplay.js";
import { rescueChoices } from "../../src/components/learn/games/games/recognitionContrasts.js";
import { getChildWordAsset } from "../../src/data/childAssets.js";
import { getLedaWordAudioPath } from "../../src/data/ledaProductionAudio.js";
import { AUDIO_QUEST_PATHS } from "../../src/data/generated/audioQuestPaths.generated.js";
import { SOUNDKEYS_CONTENT_VERSION, newSoundKeysEvidence, soundKeysModel, soundKeysResponse, completeSoundKeysWord, validateSoundKeysSession } from "../../src/utils/soundKeysSession.js";

test("a single Pal model is separate, supported and validated through completion", () => {
  const rounds = [{ id: "cat", tokens: ["c", "a", "t"] }];
  let evidence = soundKeysModel(newSoundKeysEvidence(), rounds[0], 0, 0);
  assert.equal(evidence.firstResponses.length, 0);
  assert.equal(soundKeysModel(evidence, rounds[0], 0, 1), evidence);
  for (const unit of [1, 2]) evidence = soundKeysResponse(evidence, rounds[0], {
    round: 0, unit, selected: rounds[0].tokens[unit], source: "pointer", supportReasons: ["duet-model"]
  }).evidence;
  evidence = completeSoundKeysWord(evidence, rounds[0], 0);
  assert.equal(evidence.completions[0].supported, true);
  assert.equal(evidence.firstResponses.length, 2);
  const saved = { version: SOUNDKEYS_CONTENT_VERSION, seed: 11, round: 0, originRound: 0, word: "cat", journeyIndex: 0,
    prefix: rounds[0].tokens, voice: "bells", bank: 0, freePlay: false, duet: true, score: 100, celebrating: true,
    supportReasons: ["duet-model"], elapsed: 5, evidence, mistakes: 0, roundMistakes: 0 };
  const context = { rounds, round: 0, seed: 11 };
  assert.deepEqual(validateSoundKeysSession(saved, context), saved);
  evidence.models[0].token = "s";
  assert.equal(validateSoundKeysSession(saved, context), null);
});

test("the mill offers two genuine one-letter contrasts for bug", () => {
  const rounds = [{ word: "bug", choices: ["big", "bug", "bun"] }, { word: "rug", choices: ["rug", "mug", "tug"] }];
  assert.deepEqual(rescueChoices(rounds[0], rounds, 0).sort(), ["big", "bug", "bun"]);
});

test("each optional garden step changes one letter and keeps its illustration and recording", () => {
  for (const row of Object.values(gardenRows).flat()) row.forEach((word, i) => {
    assert.ok(getChildWordAsset(word)?.image, word);
    assert.ok(AUDIO_QUEST_PATHS.has(getLedaWordAudioPath(word)), word);
    if (!i) return;
    assert.equal(word.length, row[i - 1].length);
    assert.equal([...word].filter((c, j) => c !== row[i - 1][j]).length, 1);
  });
});

test("returning parade words and workshop visits preserve the approved deck", () => {
  assert.deepEqual(revisitWord(["it", "is", "of", "or"], "or"), ["it", "or", "is", "of"]);
  for (const tier of ["easy", "medium", "hard"]) {
    const original = buildCvcWorkshopRounds(tier, 24, gameRandom(300));
    const visits = workshopVisits(original);
    assert.equal(visits[0], original[0]);
    assert.deepEqual(visits.map(item => item.id).sort(), original.map(item => item.id).sort());
  }
});
