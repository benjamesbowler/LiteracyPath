import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { getChildWordAsset } from "../../src/data/childAssets.js";
import { cvcWordFamilies, cvcVisitPlan, familyForCvcVisit, cvcBuildDistractors, getCvcWordGraphemes, getGraphemeAudioPath } from "../../src/data/cvcWordFamilies.js";

// Regression guard for the Word Builder vowel bug: the vowel must resolve to a
// real pure-phoneme recording path, never a "short a" label or synthetic buzz.
test("approved vowels resolve to the reviewed short-vowel bank", () => {
  for (const v of ["a", "i", "o", "u"]) {
    assert.equal(
      getGraphemeAudioPath(v, v),
      `/audio/phonemes/short_${v}.mp3`
    );
  }
});

test("consonants resolve to the reviewed phoneme bank", () => {
  assert.equal(getGraphemeAudioPath("c", ""), "/audio/phonemes/c.mp3");
  assert.equal(getGraphemeAudioPath("t", ""), "/audio/phonemes/t.mp3");
});

test("the human-ear approved additions resolve through the reviewed bank", () => {
  const expected = {
    e: "short-e",
    b: "b",
    j: "j-soft-g",
    ch: "ch",
    sh: "sh",
    th: "th-unvoiced",
    nk: "nk",
    zz: "zz-temporary-fallback"
  };
  for (const [sound, fileName] of Object.entries(expected)) {
    assert.equal(
      getGraphemeAudioPath(sound, sound === "e" ? "e" : ""),
      `/audio/phonemes/reviewed/${fileName}.mp3`
    );
  }
});

test("never returns a synthetic 'generated:' source", () => {
  for (const l of ["a", "b", "c", "m", "z"]) {
    assert.ok(!getGraphemeAudioPath(l, "").startsWith("generated:"));
  }
});

test("ten families introduce all five short vowels and reserve three new words for later visits", () => {
  const finished = Object.fromEntries(cvcWordFamilies.map(family => [family.id, "completed"]));
  assert.equal(cvcWordFamilies.length, 10);
  assert.deepEqual(new Set(cvcWordFamilies.map(family => family.vowel)), new Set("aeiou"));
  const known = new Set(cvcWordFamilies.flatMap(row => row.buildWords));
  assert.equal(known.size, 29);
  const extra = [];
  for (const family of cvcWordFamilies) {
    const first = familyForCvcVisit(family, cvcVisitPlan(family));
    assert.deepEqual(first.buildWords, family.buildWords);
    assert.equal(familyForCvcVisit(family, undefined), family);
    const replay = familyForCvcVisit(family, JSON.parse(JSON.stringify(cvcVisitPlan(family, finished))));
    for (const word of replay.buildWords) {
      if (!known.has(word)) extra.push(word);
      const model = getChildWordAsset(word, { allowBlockedAssessmentImage: true });
      assert.equal(model.word, word);
      assert.ok(existsSync("public" + model.image), word);
      assert.ok(existsSync("public" + model.audio), word);
      const units = getCvcWordGraphemes(word);
      assert.equal(units.join(""), word);
      assert.equal(units.slice(1).join(""), family.rime);
      assert.ok(replay.magicSwaps.includes(word));
      for (const letter of [...units, ...cvcBuildDistractors(replay, word)]) {
        assert.ok(existsSync("public" + getGraphemeAudioPath(letter)), letter);
      }
    }
  }
  assert.deepEqual(extra, ["run", "vet", "den"]);
});

test("pin and pen only contrast after both families and stay stable across an interrupted visit", () => {
  for (const [id, word, other] of [["in", "pin", "e"], ["en", "pen", "i"]]) {
    const family = cvcWordFamilies.find(row => row.id === id);
    const partial = { [id]: "completed" };
    const pinned = cvcVisitPlan(family, partial);
    const both = { ...partial, in: "completed", en: "completed" };
    const replay = familyForCvcVisit(family, cvcVisitPlan(family, both));
    assert.ok(cvcBuildDistractors(replay, word).includes(other));
    assert.ok(!cvcBuildDistractors(familyForCvcVisit(family, pinned), word).includes(other));
    for (const otherWord of replay.buildWords.filter(value => value !== word)) {
      assert.ok(!cvcBuildDistractors(replay, otherWord).includes(other));
    }
  }
});
