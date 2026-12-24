import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { resolveReviewedGuidedReadingAudioRepair } from "../../tools/guidedReadingAudioRepairLib.mjs";
import { GUIDED_READING_AUDIO_REPAIRS } from "../../tools/guidedReadingAudioRepairRegistry.mjs";
import { getGuidedReadingPageAudioPath, getGuidedReadingWordProductionAudioPath } from "../../src/utils/guidedReading/readAloudPolicy.js";
import { wordSrc } from "../../src/utils/questAudio.js";

const voice = "en-US-Chirp3-HD-Leda";
const record = { role: "isolated_word", lookupText: "stood", spokenText: "Stood." };
const sha256 = value => createHash("sha256").update(value).digest("hex");

test("the reviewed published repair resolves to its exact content-addressed bytes and survives generation", () => {
  const repair = GUIDED_READING_AUDIO_REPAIRS["isolated_word:stood"];
  const resolved = resolveReviewedGuidedReadingAudioRepair(record, voice, process.cwd());
  assert.equal(resolved, repair.audioPath);
  assert.equal(getGuidedReadingWordProductionAudioPath("stood"), resolved);
  assert.equal(sha256(readFileSync(path.join("public", resolved))), repair.audioSha256);
  const map = "src/data/generated/guidedReadingLedaGaps.generated.js";
  const before = readFileSync(map, "utf8");
  const inventory = JSON.parse(execFileSync(process.execPath, ["tools/generateGuidedReadingLedaGaps.mjs", "--dry-run", "--book-prefix", "bright-ideas-14"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }));
  assert.equal(inventory.preflightPassed, true);
  assert.equal(inventory.wordGenerationInventory.find(row => row.normalizedLookupText === "stood").publicPath, resolved);
  assert.equal(readFileSync(map, "utf8"), before);
});

test("the splash-word pronunciation repair resolves to its exact Leda bytes", () => {
  const repair = GUIDED_READING_AUDIO_REPAIRS["isolated_word:plip"];
  const resolved = resolveReviewedGuidedReadingAudioRepair({ role: "isolated_word", lookupText: "Plip", spokenText: "Plip." }, voice, process.cwd());
  assert.equal(resolved, repair.audioPath);
  assert.equal(getGuidedReadingWordProductionAudioPath("Plip"), resolved);
  assert.equal(sha256(readFileSync(path.join("public", resolved))), repair.audioSha256);
  assert.equal(repair.pronunciation, "plɪp");
});

test("superseded World Discovery word takes cannot return through default lookup or regeneration", () => {
  const words = ["bows", "glacier", "lends", "mated", "nor", "patterned", "scratches", "speeding"];
  const contexts = JSON.parse(readFileSync("src/content/guidedReadingContextualWordAudio.json", "utf8")).entries;
  const retirements = JSON.parse(readFileSync("tools/manifests/guided-reading-book-retirements.json", "utf8")).isolatedWordSupersessions;
  const review = JSON.parse(readFileSync("source-art/world-discovery/cohorts/11-20/narration-review.json", "utf8"));
  const mapPath = "src/data/generated/guidedReadingLedaGaps.generated.js";
  const before = readFileSync(mapPath, "utf8");
  const inventory = JSON.parse(execFileSync(process.execPath, [
    "tools/generateGuidedReadingLedaGaps.mjs", "--dry-run", "--book-prefix", "world-discovery-", "--preserve-existing"
  ], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }));
  assert.equal(inventory.preflightPassed, true);
  for (const word of words) {
    const retirement = retirements.entries.find(row => row.word === word && row.mode === "default");
    assert.ok(retirement, `${word}: the original reviewed retirement must remain recorded`);
    const { newAudioPath: audioPath, newSha256: audioSha256 } = retirement;
    const liveContexts = contexts.filter(row => row.word === word);
    if (!liveContexts.length) {
      // Removing a word from repaired prose withdraws its page selector, not
      // the approved default MP3, its history or its durable generator alias.
      const withdrawn = retirements.contextWithdrawals.filter(row => row.oldAudioPath === retirement.oldAudioPath && row.word === word);
      assert.deepEqual(withdrawn.map(row => row.context), retirement.contexts);
    }
    for (const context of liveContexts) {
      assert.equal(context.audioPath, audioPath);
      assert.equal(context.audioSha256, audioSha256);
    }
    const repair = GUIDED_READING_AUDIO_REPAIRS[`isolated_word:${word}`];
    assert.ok(repair, `${word}: the reviewed take needs a durable generator repair`);
    assert.equal(repair.audioPath, audioPath);
    assert.equal(repair.audioSha256, audioSha256);
    assert.equal(resolveReviewedGuidedReadingAudioRepair({ role: "isolated_word", lookupText: word }, voice, process.cwd()), audioPath);
    assert.equal(getGuidedReadingWordProductionAudioPath(word), audioPath);
    assert.equal(wordSrc(word), audioPath);
    const generated = inventory.wordGenerationInventory.find(row => row.normalizedLookupText === word);
    if (generated) assert.equal(generated.publicPath, audioPath);
    else assert.ok(inventory.preservedMappingInventory.some(row => row.role === "isolated_word"
      && row.lookupText === word && row.publicPath === audioPath), `${word}: unused approved mapping must survive regeneration`);
    assert.equal(sha256(readFileSync(path.join("public", audioPath))), audioSha256);
    assert.equal(repair.reviewEvidence, review.results.find(row => row.audioPath === audioPath).reviewNote);
  }
  assert.equal(GUIDED_READING_AUDIO_REPAIRS["isolated_word:bows"].pronunciations[0].pronunciation, "baʊz");
  assert.match(GUIDED_READING_AUDIO_REPAIRS["isolated_word:lends"].reviewEvidence, /contrast is NOT validated/);
  assert.equal(readFileSync(mapPath, "utf8"), before, "dry-run regeneration cannot modify mappings");
});

test("the Woolly page preserves the pronunciation repair through its runtime resolver", () => {
  const text = "Woolly chases the loose wool.";
  const repair = GUIDED_READING_AUDIO_REPAIRS["guided_page:woolly chases the loose wool"];
  assert.equal(resolveReviewedGuidedReadingAudioRepair({ role: "guided_page", lookupText: text }, voice, process.cwd()), repair.audioPath);
  assert.equal(getGuidedReadingPageAudioPath({ text }), repair.audioPath);
  assert.equal(sha256(readFileSync(path.join("public", repair.audioPath))), repair.audioSha256);
});

test("repair aliases reject changed role, lookup, voice, spoken text, file bytes and missing files", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "guided-audio-repair-contract-"));
  const bytes = Buffer.from("fixture reviewed bytes");
  const hash = sha256(bytes);
  const audioPath = `/audio/production/en-US/isolated_word/stood-${hash.slice(0, 10)}.mp3`;
  const file = path.join(directory, "public", audioPath);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  const entry = { ...GUIDED_READING_AUDIO_REPAIRS["isolated_word:stood"], audioPath, audioSha256: hash };
  const registry = entry => ({ "isolated_word:stood": entry });
  try {
    assert.equal(resolveReviewedGuidedReadingAudioRepair(record, voice, directory, registry(entry)), audioPath);
    for (const [change, message] of [
      [{ role: "guided_page" }, /role or lookup key mismatch/u],
      [{ normalizedLookupText: "stand" }, /role or lookup key mismatch/u],
      [{ voiceName: "other-voice" }, /voice mismatch/u],
      [{ spokenText: "Good." }, /exact spoken text mismatch/u],
      [{ audioPath: "/audio/production/en-US/isolated_word/../stood.mp3" }, /invalid content-addressed audio path/u]
    ]) assert.throws(() => resolveReviewedGuidedReadingAudioRepair(record, voice, directory, registry({ ...entry, ...change })), message);
    assert.equal(resolveReviewedGuidedReadingAudioRepair({ ...record, lookupText: "other" }, voice, directory, registry(entry)), null);
    writeFileSync(file, "changed");
    assert.throws(() => resolveReviewedGuidedReadingAudioRepair(record, voice, directory, registry(entry)), /file hash mismatch/u);
    rmSync(file);
    assert.throws(() => resolveReviewedGuidedReadingAudioRepair(record, voice, directory, registry(entry)), /file is missing/u);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("page retakes preserve the printed words and use the reviewed pronunciation", () => {
  for (const [key, phrase, ipa] of [
    ["the big dino shadow takes a bow", "bow", "baʊ"],
    ["sneezy blows a leaf past every flag. one more bow", "bow", "boʊ"],
    ["a sun hat shades my face", "A", "eɪ"]
  ]) {
    const repair = GUIDED_READING_AUDIO_REPAIRS["guided_page:" + key];
    assert.equal(repair.phrase, phrase);
    assert.equal(repair.pronunciation, ipa);
    const pageRecord = { role: "guided_page", lookupText: repair.spokenText };
    assert.equal(resolveReviewedGuidedReadingAudioRepair(pageRecord, voice, process.cwd()), repair.audioPath);
    assert.equal(getGuidedReadingPageAudioPath({ text: repair.spokenText }), repair.audioPath);
  }
});
