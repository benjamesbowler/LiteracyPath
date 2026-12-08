import assert from "node:assert/strict";
import test from "node:test";

import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { longVowelCycle } from "../../src/data/longVowelCycles.js";
import { cycleOptionLabel, cyclePickerTitle, cyclePracticeDisplayTitle } from "../../src/utils/cycleTitles.js";

test("every selectable cycle has a content title", () => {
  const titles = elSkillsBlockCycles
    .filter(cycle => Number.isInteger(cycle.cycleNumber))
    .map(cyclePickerTitle);

  assert.equal(titles.length, 27);
  assert.deepEqual(titles, [
    "Cycle 1: Meet A and M",
    "Cycle 2: Meet T and S",
    "Cycle 3: Meet N and I",
    "Cycle 4: Meet F and D",
    "Cycle 5: Meet O and L",
    "Cycle 6: Meet R and H",
    "Cycle 7: Review letters A to H",
    "Cycle 8: B and W",
    "Cycle 9: Qu and U",
    "Cycle 10: C and G",
    "Cycle 11: P, Y, and X",
    "Cycle 12: E and V",
    "Cycle 13: K, J, and Z",
    "Cycle 14: Review letters B to Z",
    "Cycle 15: sh, ch, th",
    "Cycle 16: Long A sound and the -all word family",
    "Cycle 17: Long I sound",
    "Cycle 18: Long O sound",
    "Cycle 19: Long U sound",
    "Cycle 20: Long E sound",
    "Cycle 21: wh and the ar and or spellings",
    "Cycle 22: nk plus er, ir and ur",
    "Cycle 23: ng families and the -ing ending",
    "Cycle 24: fizzle letters, aw and air",
    "Cycle 25: Review and wrap-up",
    "Cycle 26: Pattern Power and the -tion ending",
    "Cycle 27: Word and sound review"
  ]);
});

test("Cycle Practice uses game wording while formal teaching titles remain unchanged", () => {
  for (const cycle of elSkillsBlockCycles.filter(item => Number.isInteger(item.cycleNumber))) {
    assert.equal(cyclePracticeDisplayTitle(cycle), cyclePickerTitle(cycle));
  }
  const finalCycle = elSkillsBlockCycles.find(cycle => cycle.cycleNumber === 27);
  assert.equal(cyclePickerTitle(finalCycle), "Cycle 27: Word and sound review");
  assert.equal(cyclePracticeDisplayTitle({ cycleNumber: "27" }, finalCycle.title), "Cycle 27: Word and sound review");
  assert.equal(cyclePracticeDisplayTitle({ cycleNumber: 4 }, "saved title"), "saved title");
});

test("long-vowel cycle titles and teaching cards describe sounds across multiple spellings", () => {
  const expected = [
    ["A", ["a_e", "ai", "ay", "a", "eigh", "ey", "ei", "ea", "aigh", "au"]],
    ["I", ["i_e", "igh", "y", "ie", "i", "uy", "ye", "eigh", "ai"]],
    ["O", ["o_e", "oa", "ow", "oe", "o", "ou", "ough", "ew", "eau"]],
    ["U", ["u_e", "u", "ue", "ew", "oo", "ui", "ou", "ough", "oe", "o", "o_e", "eu", "iew"]],
    ["E", ["e_e", "ee", "ea", "e", "y", "ey", "ie", "ei", "eo", "i"]]
  ];
  expected.forEach(([vowel, spellings], index) => {
    const number = 16 + index;
    const cycle = elSkillsBlockCycles.find(item => item.cycleNumber === number);
    const cards = cycle.sections.letterLearning.cards;
    assert.equal(cycleOptionLabel(cycle), `Cycle ${number} · Long ${vowel} sound${number === 16 ? " and the -all word family" : ""}`);
    assert.equal(cyclePracticeDisplayTitle({ cycleNumber: String(number) }, "historical title"), cycle.title);
    assert.deepEqual(longVowelCycle(number).spellings.map(card => card.spelling), spellings);
    assert.deepEqual(cards.map(card => card.spelling), number === 16 ? [...spellings, "all"] : spellings);
    assert.deepEqual(cycle.dailyFlow.slice(0, 2).map(item => item.lessonType), ["spelling-pattern", "spelling-pattern"]);
    for (const { spelling, examples } of cards) {
      const pattern = new RegExp(spelling.replace("_", "[^aeiou]"));
      assert.ok(examples.length && examples.every(word => pattern.test(word)), `${spelling}: ${examples.join(", ")}`);
    }
  });
});

test("Cycle 16 teaches the -all word family as a separate Tuesday target", () => {
  const cycle = elSkillsBlockCycles.find(item => item.cycleNumber === 16);
  const card = cycle.sections.letterLearning.cards.find(item => item.spelling === "all");
  assert.equal(card.grapheme, "-all");
  assert.equal(card.day, "Tuesday");
  assert.deepEqual(card.examples, ["ball", "fall", "wall", "call"]);
  assert.ok(cycle.dailyFlow.some(day => day.day === "Tuesday" && day.focus === "the -all word family"));
  assert.equal(elSkillsBlockCycles.filter(item => item.cycleNumber >= 16 && item.cycleNumber <= 20)
    .reduce((sum, item) => sum + longVowelCycle(item.cycleNumber).spellings.length, 0), 51);
});

test("later cycles teach the extension words alongside their core focus", () => {
  const expected = {
    21: ["ar", "or"], 22: ["er", "ir", "ur"], 23: ["ing"], 24: ["aw", "au", "air", "are"], 26: ["tion"]
  };
  for (const [number, spellings] of Object.entries(expected)) {
    const cycle = elSkillsBlockCycles.find(item => item.cycleNumber === Number(number));
    assert.deepEqual(cycle.sections.letterLearning.cards.slice(-spellings.length).map(card => card.spelling), spellings);
    assert.ok(cycle.sections.letterLearning.cards.length > spellings.length);
    assert.ok(cycle.dailyFlow.some(day => day.day === "Tuesday" && day.lessonType === "spelling-pattern"));
    assert.equal(cyclePracticeDisplayTitle({ cycleNumber: number }, null), cycle.title);
  }
});
