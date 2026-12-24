import assert from "node:assert/strict";
import test from "node:test";
import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { cycleSoundMatches, firstSoundResponseRound, isValidFirstSoundChoice } from "../../src/data/cycleSoundWords.js";
import { buildCyclePracticePlan, cyclePictureCoverage } from "../../src/components/cycle-practice/cyclePracticeContent.js";
import { freezeCycleCheckSample } from "../../src/components/cycle-practice/cycleCheckSampling.js";
import { cycleQuestionRecord } from "../../src/policy/cyclePracticePolicy.js";

// Review the *spoken* pictures independently of the production sound banks.
// Include every eligible ending picture, even if never taught as an initial.
const initial = {
  a: "apple ant alligator astronaut ax",
  b: "ball bat bag book bear bell banana basket butterfly bicycle box bank bang",
  d: "dog duck desk doll dinosaur dolphin drum dress",
  e: "egg elephant elbow envelope eggplant exit",
  f: "fan fish fox frog flower feather foot flag fall fizz",
  g: "goat gum gift gate gorilla goose girl guitar grapes glove gong grass glass",
  h: "hat hen house horse hand hippo helicopter hall hill",
  i: "igloo insect ink itch",
  j: "jam jet jug jacket jellyfish",
  k: "cat cap cup can cow cake car carrot caterpillar kite kangaroo key king kitten koala kettle cliff queen quilt",
  l: "log leaf lamp lion lemon ladder long",
  m: "moon mouse map mat milk monkey mushroom magnet mountain moss",
  n: "net nest nose nail necklace notebook newspaper nurse",
  o: "ox octopus octagon",
  p: "pig pan pot pen pencil penguin pear peach pumpkin puff",
  qu: "queen quilt",
  r: "rabbit rug rain ring rat rocket rainbow rang rung",
  s: "sun sock seal sand soup snake spoon spider strawberry sandwich six sink song spring string",
  t: "top tent turtle tiger tooth tree truck tub tomato",
  u: "umbrella underwear",
  v: "van vest vase vine volcano vegetable",
  w: "web wig watch window watermelon worm waffle whale wheel whistle wax wall wing",
  y: "yo-yo yawn yogurt",
  z: "zebra zipper zoo zip",
  sh: "ship sheep shark shell shoe shirt shrimp",
  ch: "chip chair cheese chin chicken cherry chick chest",
  th: "thumb three",
};
const sounds = Object.fromEntries(Object.entries(initial).map(([sound, words]) => [sound, new Set(words.split(" "))]));
sounds.c = sounds.k;
sounds.wh = sounds.w;

test("every first-sound picture has the reviewed pronunciation, including possible distractors", () => {
  const pictures = new Set(Object.values(cyclePictureCoverage()).flat());
  assert.deepEqual(pictures, new Set(Object.values(initial).flatMap(words => words.split(" "))));
  for (const [sound, matches] of Object.entries(sounds)) {
    for (const word of pictures) {
      assert.equal(cycleSoundMatches(word, sound, "first"), matches.has(word), word + " /" + sound + "/");
    }
  }
});

for (const [number, seed, target, alternative, wrong] of [
  [2, "test-0:preview", "sock", "spring", "underwear"],
  [14, "test-3:preview", "grapes", "gong", "tent"]
]) {
  test("Cycle " + number + " repairs new questions and fairly scores the saved version", () => {
    const cycle = elSkillsBlockCycles.find(row => row.cycleNumber === number);
    const practice = buildCyclePracticePlan(cycle, seed + ":practice").rounds;
    const records = practice.slice(0, 40).map(round => cycleQuestionRecord(round,
      { correct: true, selected: round.answer }, { mode: "practice", audioDelivery: "delivered" }));
    const checkSample = freezeCycleCheckSample(records, seed + ":assessment");
    const build = options => buildCyclePracticePlan(cycle, checkSample.seed, 0, true, { checkSample, ...options }).rounds;
    const current = build({});
    const saved = build({ checkRevision: 2 });
    assert.deepEqual(current.map(r => r.id), saved.map(r => r.id));
    const round = saved[5];
    assert.equal(round.answer, target);
    assert.deepEqual(round.choices.map(c => c.value), [target, alternative, wrong]);
    assert.equal(current[5].choices.length, 3);
    assert.equal(isValidFirstSoundChoice(current[5], alternative), false);
    for (const question of [...practice, ...current].filter(r => r.construct === "initial_sound_picture_identification")) {
      const valid = question.choices.filter(c => sounds[question.targetGrapheme].has(c.value));
      assert.deepEqual(valid.map(c => c.value), [question.answer], question.id);
    }
    assert.ok(isValidFirstSoundChoice(round, target));
    assert.ok(!isValidFirstSoundChoice(round, wrong));
    assert.ok(!isValidFirstSoundChoice({ ...round, construct: "oral_vocabulary" }, alternative));
    const outcome = { correct: isValidFirstSoundChoice(round, alternative), selected: alternative };
    const accepted = firstSoundResponseRound(round, outcome);
    assert.equal(accepted.audio, round.choices[1].audio);
    const record = cycleQuestionRecord(accepted, outcome, { mode: "assessment", audioDelivery: "delivered" });
    assert.equal(record.responseStatus, "correct");
    assert.equal(record.selectedAnswer, alternative);
    assert.equal(record.correctAnswer, alternative);
    assert.equal(record.questionId, round.id);
    assert.equal(round.answer, target);
  });
}
