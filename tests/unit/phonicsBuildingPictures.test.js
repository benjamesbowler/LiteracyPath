import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { getChildWordAsset } from "../../src/data/childAssets.js";
import { buildingPicture } from "../../src/components/learn/games/games/phonicsBuildingPictures.js";
import { BUILDING_FAMILIES, blendFamilyChoices, buildPhonicsGardenRounds } from "../../src/components/learn/games/games/phonicsBuildingRounds.js";

const read = file => readFileSync(new URL("../../" + file, import.meta.url));
const held = new Set(JSON.parse(read("tools/manifests/app-visual-held-sources.json")).assets.map(a => a.path));

test("building games use their own reviewed pictures and keep historical QA originals separate", () => {
  const { pictures } = JSON.parse(read("source-art/arcade/cue-images/letter-garden/manifest.json"));
  for (const cue of pictures) {
    const picture = buildingPicture(cue.word);
    assert.equal(picture.image, cue.delivery, cue.word);
    assert.notEqual(picture.image, getChildWordAsset(cue.word)?.image, cue.word);
    assert.equal(createHash("sha256").update(read("public" + cue.delivery)).digest("hex"), cue.deliverySha256);
    if (cue.source) assert.equal(createHash("sha256").update(read(cue.source)).digest("hex"), cue.sourceSha256);
  }
});

test("a miss in Letter Garden or Blend and Build cannot show a held source", () => {
  const words = new Set();
  for (const [tier, families] of Object.entries(BUILDING_FAMILIES)) {
    for (const [rime, ...familyWords] of families) {
      for (const word of blendFamilyChoices({ rime, familyWords })) words.add(word);
    }
    for (const draw of [0, 0.3, 0.7, 0.999]) {
      for (const { word, sourceWord, contrastWord } of buildPhonicsGardenRounds(tier, () => draw)) {
        for (const term of [word, sourceWord, contrastWord]) words.add(term);
      }
    }
  }
  for (const word of words) {
    const cue = buildingPicture(word);
    for (const image of [cue?.image, cue?.fallbackImage]) {
      if (image) assert.ok(!held.has(image.split(/[?#]/)[0]), word);
    }
  }
});
