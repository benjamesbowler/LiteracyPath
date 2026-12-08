import assert from "node:assert/strict";
import test from "node:test";

import {
  buildCycleQuestBlueprint,
  buildStationRounds,
  isCycleQuestEligibleRound,
  stationsForCycle
} from "../../src/components/elQuest/elQuestEngine.js";
import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { longVowelCycle } from "../../src/data/longVowelCycles.js";
import { cycleSpellingExtension } from "../../src/data/cycleSpellingExtensions.js";
import { ADVENTURE_MAP_INSTRUCTIONS, resolveAdventureRoundAudio } from "../../src/components/elQuest/adventureRoundAudio.js";
import { correctionModelForOutcome } from "../../src/components/elQuest/adventureRunState.js";
import { taughtCycleGraphemes, taughtCycleHighFrequencyWords } from "../../src/utils/cyclePracticeVariation.js";

const cycles = elSkillsBlockCycles.filter(cycle => cycle.cycleNumber);
const soundedTargets = rounds => new Set(rounds.flatMap(round => (
  ["soundChoice", "sceneHunt", "pictureSearch"].includes(round.mechanicId) ? [round.targetGrapheme]
    : round.mechanicId === "missingLetter" ? [round.missingGrapheme] : []
)));

test("Cycle Quest covers core constructs, assigned code and required sight words without forcing optional wordplay", () => {
  for (const cycle of cycles) {
    const blueprint = buildCycleQuestBlueprint(cycle);
    const available = new Set(
      stationsForCycle(cycle)
        .filter(station => station.id !== "check")
        .flatMap(station => buildStationRounds(cycle, station.id))
        .filter(isCycleQuestEligibleRound)
        .map(round => round.construct)
    );
    assert.ok(blueprint.rounds.length > 0, `cycle ${cycle.cycleNumber}`);
    assert.ok(blueprint.rounds.length >= Math.max(10, available.size), `cycle ${cycle.cycleNumber}: retain each construct`);
    const coverageLength = blueprint.requiredGraphemes.length + blueprint.requiredHighFrequencyWords.length + (blueprint.requiredExtensionSpellings?.length || 0);
    assert.ok(blueprint.rounds.length <= Math.max(10, available.size + coverageLength), 'extra rounds must serve code and word coverage');
    const targets = soundedTargets(blueprint.rounds);
    for (const target of blueprint.requiredGraphemes) assert.ok(targets.has(target), `${cycle.id}: retain focus and review ${target}`);
    const words = new Set(blueprint.rounds.filter(round => round.mechanicId === "sightWordChoice").map(round => round.targetWord));
    for (const word of blueprint.requiredHighFrequencyWords) assert.ok(words.has(word), `${cycle.id}: retain sight word ${word}`);
    for (const word of cycle.highFrequencyWords) assert.ok(words.has(word), `${cycle.id}: retain assigned sight word ${word}`);
    assert.equal(new Set(blueprint.rounds.map(round => round.roundKey)).size, blueprint.rounds.length);
    assert.ok(blueprint.rounds.every(round => !["rhymePair", "rhymeOdd", "compoundPicture", "wordMemory"].includes(round.mechanicId)));
    assert.ok(
      blueprint.rounds.every(isCycleQuestEligibleRound),
      `cycle ${cycle.cycleNumber} included a support-only round`
    );
    assert.deepEqual(
      blueprint.manifest,
      blueprint.rounds.map(round => round.construct),
      `cycle ${cycle.cycleNumber}`
    );
    assert.deepEqual(
      [...new Set(blueprint.manifest)].sort(),
      [...available].sort(),
      `cycle ${cycle.cycleNumber} omitted a core learning action`
    );
  }
});

test("the public check builder returns the balanced blueprint rounds", () => {
  for (const cycle of cycles) {
    const seed = `public-check:${cycle.id}`;
    assert.deepEqual(buildStationRounds(cycle, "check", { seed }), buildCycleQuestBlueprint(cycle, 10, { seed }).rounds);
  }
});

test("Cycles 16–20 practise their spellings in actual words and recognise vowels in picture words", () => {
  for (const cycle of cycles.filter(item => longVowelCycle(item.cycleNumber))) {
    const lesson = longVowelCycle(cycle.cycleNumber);
    const examples = new Map(lesson.spellings.map(({ spelling, words }) => [spelling, words]));
    const expected = new Set(examples.keys());
    const options = { seed: `long-vowels:${cycle.id}` };
    assert.deepEqual(stationsForCycle(cycle).slice(0, 3).map(station => station.id), ["sounds", "hunt", "quick"]);
    const newRounds = buildStationRounds(cycle, "sounds", options).filter(round => round.variant === "longVowelSpelling");
    assert.deepEqual(new Set(newRounds.map(round => round.targetGrapheme)), expected, cycle.id);
    const mixed = buildCycleQuestBlueprint(cycle, 10, options).rounds;
    assert.deepEqual(new Set(mixed.filter(round => round.variant === "longVowelSpelling").map(round => round.targetGrapheme)), expected, cycle.id);
    assert.ok(mixed.some(round => round.variant === "longVowelWord"), cycle.id);
    assert.ok(mixed.some(round => round.variant === "longVowelHunt"), cycle.id);
    for (const round of newRounds) {
      assert.ok(examples.get(round.answer).includes(round.targetWord));
      assert.deepEqual(round.acceptedAnswers, [round.answer]);
      assert.ok(round.choices.length >= 2);
      for (const choice of round.choices.filter(choice => choice !== round.answer)) {
        assert.ok(expected.has(choice));
        if (!choice.includes("_")) assert.ok(!round.targetWord.includes(choice), `${round.targetWord} has overlapping foil ${choice}`);
      }
      assert.deepEqual(resolveAdventureRoundAudio(round).targetAudio, [round.audio]);
    }
    const pictureTargets = new Set([...examples.values()].flat());
    const hunt = buildStationRounds(cycle, "hunt", options);
    assert.equal(hunt[0].variant, "longVowelHunt");
    assert.equal(hunt.filter(round => round.variant === "wordMeaning").length, 1);
    const endings = hunt.filter(round => round.variant === "finalSound");
    assert.deepEqual(endings.map(round => round.endingUnit).sort(), ["chunk", "phoneme"]);
    const onsets = hunt.filter(round => round.construct === "initial_phoneme_discrimination");
    assert.ok(onsets.some(round => round.targetGrapheme === "u" && round.answer === "umbrella"), cycle.id);
    const vowelRounds = hunt.filter(round => round.variant === "longVowelHunt");
    assert.ok(vowelRounds.length > 0);
    assert.equal(hunt.length, vowelRounds.length + onsets.length + endings.length + 1);
    for (const round of vowelRounds) {
      assert.ok(round.objects.every(item => item.matches === pictureTargets.has(item.word)));
      assert.equal(round.objects.filter(item => item.matches).length, 2);
      assert.equal(resolveAdventureRoundAudio(round).targetAudio.length, lesson.vowel === "U" ? 2 : 1);
    }
    for (const round of buildStationRounds(cycle, "quick", options).filter(round => round.variant === "longVowelWord")) {
      assert.ok(examples.get(round.targetGrapheme).includes(round.targetWord));
      assert.ok(round.choices.includes(round.targetWord));
      assert.equal(new Set(round.choices).size, 3);
      assert.deepEqual(resolveAdventureRoundAudio(round).targetAudio, [round.audio]);
    }
  }
});

test("every Cycle 1-4 mix revisits all taught sight words and phonics with interleaved actions", () => {
  for (const cycle of cycles.filter(item => item.cycleNumber <= 4)) {
    for (let pass = 0; pass < 16; pass += 1) {
      const blueprint = buildCycleQuestBlueprint(cycle, 10, { seed: `classroom:${cycle.id}:${pass}` });
      assert.deepEqual(new Set(blueprint.requiredGraphemes), new Set(taughtCycleGraphemes(cycle.cycleNumber)));
      assert.deepEqual(new Set(blueprint.requiredHighFrequencyWords), new Set(taughtCycleHighFrequencyWords(cycle.cycleNumber)));
      const heard = soundedTargets(blueprint.rounds);
      for (const target of taughtCycleGraphemes(cycle.cycleNumber)) assert.ok(heard.has(target), `${cycle.id}: ${target} needs spoken phonics practice, not only a visual case match`);
      assert.ok(blueprint.rounds.filter(round => ["soundChoice", "sceneHunt", "pictureSearch", "missingLetter"].includes(round.mechanicId)).every(round => round.audioRequired && round.audio));
      const words = blueprint.rounds.filter(round => round.mechanicId === "sightWordChoice");
      assert.ok(words.length / blueprint.rounds.length >= 0.3, `${cycle.id}: sight words remain a substantial part of the mix`);
      assert.ok(blueprint.rounds.every((round, index, list) => index < 2 || round.mechanicId !== list[index - 1].mechanicId || round.mechanicId !== list[index - 2].mechanicId), `${cycle.id}: avoid long runs of the same action`);
      if (cycle.cycleNumber >= 2) {
        const ends = blueprint.rounds.filter(round => round.mechanicId === "missingLetter").map(round => round.missingPosition);
        assert.ok(ends.includes("start") && ends.includes("end"));
      }
    }
  }
});

test("Cycle 16 Adventure teaches the -all word family alongside every Long A spelling", () => {
  const cycle = cycles.find(item => item.cycleNumber === 16);
  const words = cycleSpellingExtension(16).spellings[0].words;
  const expected = new Set(longVowelCycle(16).spellings.map(card => card.spelling));
  assert.match(stationsForCycle(cycle).find(station => station.id === "sounds").subtitle, /Long A spellings.*-all word family/);
  for (let pass = 0; pass < 4; pass += 1) {
    const options = { seed: `cycle-16-all:${pass}` };
    const soundRounds = buildStationRounds(cycle, "sounds", options);
    const quest = buildCycleQuestBlueprint(cycle, 10, options);
    assert.deepEqual(quest.requiredExtensionSpellings, ["all"]);
    for (const rounds of [soundRounds, quest.rounds]) {
      assert.deepEqual(new Set(rounds.filter(round => round.variant === "longVowelSpelling").map(round => round.answer)), expected);
      const endings = rounds.filter(round => round.variant === "cycleExtensionSpelling");
      assert.ok(endings.length);
      for (const round of endings) {
        assert.equal(round.answer,"all");
        assert.ok(words.includes(round.targetWord));
        assert.equal(round.targetKind, "word_ending_spelling");
        assert.equal(resolveAdventureRoundAudio(round).instructionText, ADVENTURE_MAP_INSTRUCTIONS.suffixSpelling);
        assert.deepEqual(resolveAdventureRoundAudio(round).targetAudio, [round.audio]);
        assert.equal(correctionModelForOutcome(round).instruction, `${round.targetWord} ends with -all.`);
      }
    }
  }
});

test("later-cycle spelling decisions stay in their original stations and supplement core Cycle Quest targets", () => {
  for (const cycleNumber of [21, 22, 23, 24, 26]) {
    const cycle = cycles.find(item => item.cycleNumber === cycleNumber);
    const lesson = cycleSpellingExtension(cycleNumber);
    const examples = new Map(lesson.spellings.map(({ spelling, words }) => [spelling, words]));
    const expected = new Set(examples.keys());
    const stationId = cycleNumber === 26 ? "pattern" : "sounds";
    const stations = stationsForCycle(cycle);
    assert.deepEqual(stations.map(station => station.id), cycleNumber === 26
      ? ["pattern", "chain", "speed", "compound", "spell", "hunt", "search", "check"]
      : ["letters", "sounds", "hunt", "quick", "build", "play", "compound", "trace", "search", "check"]);
    assert.ok(stations.find(station => station.id === stationId).subtitle.includes(lesson.topic));
    for (let pass = 0; pass < 5; pass += 1) {
      const options = { seed: `extension:${cycleNumber}:${pass}` };
      const all = buildStationRounds(cycle, stationId, options);
      assert.equal(all[0].variant, "cycleExtensionSpelling");
      assert.ok(all.some(round => round.variant !== "cycleExtensionSpelling"));
      const contextual = all.filter(round => round.variant === "cycleExtensionSpelling");
      assert.deepEqual(new Set(contextual.map(round => round.answer)), expected, cycle.id);
      const blueprint = buildCycleQuestBlueprint(cycle, 10, options);
      assert.deepEqual(new Set(blueprint.requiredExtensionSpellings), expected);
      const mixed = blueprint.rounds.filter(round => round.variant === "cycleExtensionSpelling");
      assert.deepEqual(new Set(mixed.map(round => round.answer)), expected, cycle.id);
      const coreTargets = soundedTargets(blueprint.rounds.filter(round => round.variant !== "cycleExtensionSpelling"));
      assert.ok(blueprint.requiredGraphemes.every(target => coreTargets.has(target)), `${cycle.id} preserves core coverage`);
      for (const round of contextual) {
        assert.ok(examples.get(round.answer).includes(round.targetWord));
        assert.deepEqual(round.acceptedAnswers, [round.answer]);
        assert.ok(round.choices.length >= 2 && round.choices.includes(round.answer));
        assert.ok(round.choices.every(choice => choice === round.answer || !round.targetWord.includes(choice)));
        const resolved = resolveAdventureRoundAudio(round);
        assert.deepEqual(resolved.targetAudio, [round.audio]);
        const suffix = cycleNumber === 23 || cycleNumber === 26;
        assert.equal(resolved.instructionText, suffix ? ADVENTURE_MAP_INSTRUCTIONS.suffixSpelling : ADVENTURE_MAP_INSTRUCTIONS.vowelSpelling);
        assert.ok(resolved.instructionAudio);
        if (suffix) {
          assert.ok(round.targetWord.endsWith(round.answer));
          assert.match(correctionModelForOutcome(round).instruction, /ends with -/);
        }
      }
    }
  }
});

test("a recorded run seed reproduces the same rounds and arrangement", () => {
  for (const cycleNumber of [1, 15, 25, 27]) {
    const cycle = cycles.find(item => item.cycleNumber === cycleNumber);
    const seed = `replay:${cycle.id}:fixed-seed`;
    const first = buildStationRounds(cycle, "check", { seed });
    const replay = buildStationRounds(cycle, "check", { seed });
    assert.deepEqual(replay, first, `cycle ${cycleNumber}`);
  }
});

test("opening the map preserves play randomness and seeded arrangements", () => {
  const originalRandom = Math.random;
  try {
    Math.random = () => { throw new Error("Station listing must not consume play randomness"); };
    for (const cycleNumber of [1, 2, 15, 25, 27]) {
      const cycle = { ...cycles.find(item => item.cycleNumber === cycleNumber) };
      const first = buildStationRounds(cycle, "check", { seed: "menu-independent" });
      const stations = stationsForCycle(cycle);
      stations[0].mechanicIds.length = 0;
      assert.ok(stationsForCycle(cycle)[0].mechanicIds.length, "a caller cannot change cached map eligibility");
      assert.deepEqual(buildStationRounds(cycle, "check", { seed: "menu-independent" }), first);
    }
  } finally {
    Math.random = originalRandom;
  }
});
