#!/usr/bin/env node

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { normalizeSpokenCloze as spokenCloze } from "../src/utils/assessmentSpokenText.js";

import { getLedaProductionAudioPath } from "../src/data/ledaProductionAudio.js";
import { PROGRESS_BANK } from "../src/content/assessments/v3/progressBank.generated.js";
import { PROGRESS_CHECK_INSTRUCTIONS } from "../src/data/progressCheckInstructions.js";
import { progressAudioCues, progressCheckAudioPath } from "../src/utils/progressCheckAudio.js";
import { loadLiteracyPracticeExtensions } from "../src/data/literacyPracticeExtensions.js";
import { loadLiteracyMockRuntimeBank } from "../src/data/literacyMockRuntimeBank.js";
import { LITERACY_MOCK_ADAPTIVE_VERSION, LITERACY_MOCK_PACED_VERSION, LITERACY_MOCK_AREA_PACED_VERSION, LITERACY_MOCK_FOLLOWUP_VERSION } from "../src/policy/literacyMockVersions.js";
import { loadLiteracyMockBank } from "../src/data/literacyMockBank.js";
import { loadLiteracyReferenceBank } from "../src/data/literacyReferenceBank.js";
import { loadLiteracyInteractionBank } from "../src/data/literacyInteractionBank.js";
import { literacyPracticeRequiredAudioCues } from "./lib/literacyPracticeContracts.mjs";
import {
  importV3Bank,
  listV3PublishedSkillIds
} from "../src/data/v3/v3Registry.js";

const root = path.resolve(import.meta.dirname, "..");
const peakFloorDb = -40;
const concurrency = 2;
const batchSize = 32;

function inspectAudio(publicPath) {
  return new Promise(resolve => {
    const absolutePath = path.join(root, "public", publicPath.replace(/^\//, ""));
    if (!fs.existsSync(absolutePath)) {
      resolve({ publicPath, status: "missing", peakDb: Number.NEGATIVE_INFINITY });
      return;
    }
    const child = spawn("ffmpeg", [
      "-hide_banner", "-nostats", "-i", absolutePath,
      "-af", "volumedetect", "-f", "null", "-"
    ]);
    let stderr = "";
    child.stderr.on("data", chunk => { stderr += chunk; });
    child.on("error", error => resolve({
      publicPath,
      status: `ffmpeg-error:${error.message}`,
      peakDb: Number.NEGATIVE_INFINITY
    }));
    child.on("close", code => {
      const match = stderr.match(/max_volume:\s*(-?(?:\d+(?:\.\d+)?|inf)) dB/i);
      const peakDb = match && match[1].toLowerCase() !== "-inf"
        ? Number(match[1])
        : Number.NEGATIVE_INFINITY;
      const mean = stderr.match(/mean_volume:\s*(-?(?:\d+(?:\.\d+)?|inf)) dB/i);
      const meanDb = Number.parseFloat(mean?.[1] || "-Infinity");
      resolve({ publicPath, status: code === 0 ? "decoded" : `decode-exit-${code}`, peakDb, meanDb });
    });
  });
}

const progressOnly = process.argv.includes("--progress-check-only");
const literacyOnly = process.argv.includes("--literacy-practice-only");
const mockOnly = process.argv.includes("--literacy-mock-only");
const interactionOnly = process.argv.includes("--literacy-interaction-only");
if ([progressOnly, literacyOnly, mockOnly, interactionOnly].filter(Boolean).length > 1) throw new Error("Choose one targeted audibility surface, or omit all flags for the full gate.");
const banks = progressOnly || literacyOnly || mockOnly || interactionOnly ? [] : await Promise.all(listV3PublishedSkillIds().map(importV3Bank));
const texts = [...new Set(banks.flatMap(items => items.flatMap(item => [
  spokenCloze(item.spokenPrompt || item.prompt),
  item.sentence ? spokenCloze(item.sentence) : "",
  item.passage || "",
  ...(item.imageCards || []).map(card => card.word),
  ...(item.choices || []),
  !item.suppressStimulusAudio && item.targetWord && !/[/_]/.test(item.targetWord) ? item.targetWord : ""
])).map(text => String(text || "").trim()).filter(Boolean))];
const progressCues = literacyOnly || mockOnly || interactionOnly ? [] : [...PROGRESS_BANK.items.flatMap(progressAudioCues), ...Object.values(PROGRESS_CHECK_INSTRUCTIONS).map(text => ({ text, path: progressCheckAudioPath(text) }))];
const literacyCues = progressOnly || mockOnly || interactionOnly ? [] : literacyPracticeRequiredAudioCues(await loadLiteracyPracticeExtensions());
const mockCues = progressOnly || literacyOnly || interactionOnly ? [] : (await loadLiteracyMockBank({ includeUnavailable: true })).flatMap(item => item.requiredAudioCues);
const mixedCues = progressOnly || literacyOnly || interactionOnly ? [] :
  (await Promise.all([LITERACY_MOCK_ADAPTIVE_VERSION, LITERACY_MOCK_PACED_VERSION, LITERACY_MOCK_AREA_PACED_VERSION, LITERACY_MOCK_FOLLOWUP_VERSION]
    .map(contentVersion => loadLiteracyMockRuntimeBank({ contentVersion, mixed: true }))))
    .flatMap(bank => bank.flatMap(item => item.requiredAudioCues));
// A single transient can pass the peak gate even when an entire spoken direction is inaudible.
const spokenDirections = new Set(mixedCues.filter(cue => ['instruction', 'passage'].includes(cue.role)).map(cue => cue.path));
const referenceCues = progressOnly || mockOnly || interactionOnly ? [] : loadLiteracyReferenceBank().flatMap(item => [...item.audioRequirements,
  ...(item.passage ? [{ text: item.passage, path: item.passageAudioPath }] : [])]);
const interactionCues = progressOnly || mockOnly ? [] : (await loadLiteracyInteractionBank()).flatMap(item => [...item.audioRequirements,
  ...(item.passage ? [{text:item.passage,path:item.passageAudioPath}] : [])]);
const exactCues = [...progressCues, ...literacyCues, ...mockCues, ...mixedCues, ...referenceCues, ...interactionCues];
const uniqueTextCount = new Set([...texts, ...exactCues.map(cue => cue.text)]).size;
const unresolvedTexts = [...new Set([...texts.filter(text => !getLedaProductionAudioPath(text)), ...exactCues.filter(cue => !cue.path).map(cue => cue.text)])];
const publicPaths = [...new Set([...texts
  .map(text => getLedaProductionAudioPath(text))
  .filter(Boolean), ...exactCues.map(cue => cue.path).filter(Boolean)])].sort();

let cursor = 0;
let checked = 0;
const failures = [];

// Each input has a separate labelled filter. Keep the original per-file
// path for a missing input, an encoder error or incomplete diagnostics.
async function inspectBatch(paths) {
  const files = paths.map(name => path.join(root, 'public', name.replace(/^\//, '')));
  const individually = async () => {
    const results = [];
    for (const file of paths) results.push(await inspectAudio(file));
    return results;
  };
  if (paths.length < 2 || !files.every(file => fs.existsSync(file))) return individually();
  const measurements = await new Promise(resolve => {
    const child = spawn('ffmpeg', [
      '-hide_banner', '-nostats', '-nostdin', '-xerror',
      ...files.flatMap(file => ['-threads', '1', '-i', file]),
      '-filter_complex_threads', '1', '-filter_complex',
      files.map((_,i) => `[${i}:a:0]volumedetect@clip${i}[out${i}]`).join(';'),
      ...files.flatMap((_,i) => ['-map', `[out${i}]`]), '-f', 'null', '-',
    ]);
    let log = '';
    child.stderr.on('data', chunk => { log += chunk; });
    child.on('error', () => resolve(null));
    child.on('close', code => {
      if (code !== 0) return resolve(null);
      const readings = paths.map(publicPath => ({ publicPath, status:'decoded' }));
      for (const match of log.matchAll(/\[volumedetect@clip(\d+) @ [^\]]+\] (mean|max)_volume:\s*(-?\d+(?:\.\d+)?) dB/g)) {
        const [, index, kind, volume] = match;
        const field = kind === 'max' ? 'peakDb' : 'meanDb';
        if (!readings[index] || field in readings[index]) return resolve(null);
        readings[index][field] = Number(volume);
      }
      resolve(readings.every(r => Number.isFinite(r.peakDb) && Number.isFinite(r.meanDb)) ? readings : null);
    });
  });
  return measurements || individually();
}

async function worker() {
  while (cursor < publicPaths.length) {
    const index = cursor;
    cursor += batchSize;
    for (const result of await inspectBatch(publicPaths.slice(index, index + batchSize))) {
      checked += 1;
      if (result.status === "decoded" && spokenDirections.has(result.publicPath) && !(result.meanDb > -36)) {
        result.status = "inaudible-direction";
      }
      if (result.status !== "decoded" || !Number.isFinite(result.peakDb) || result.peakDb <= peakFloorDb) {
        failures.push(result);
      }
      if (checked % 500 === 0) {
        console.log(`Checked ${checked}/${publicPaths.length}; failures=${failures.length}`);
      }
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, worker));

if (unresolvedTexts.length || failures.length) {
  console.error([
    `Assessment Leda audio audibility failed: ${uniqueTextCount} unique texts,`,
    `${unresolvedTexts.length} unresolved texts, ${failures.length}/${publicPaths.length} mapped files missing, undecodable, or at/below ${peakFloorDb} dB peak.`
  ].join(" "));
  unresolvedTexts.slice(0, 30).forEach(text => console.error(`UNRESOLVED\t${text}`));
  failures.slice(0, 100).forEach(({ publicPath, status, peakDb }) => {
    console.error(`INAUDIBLE\t${peakDb}\t${status}\t${publicPath}`);
  });
  process.exit(1);
}

console.log(
  `Assessment Leda audio audibility passed: ${uniqueTextCount} unique texts resolve to ${publicPaths.length} decodable files above ${peakFloorDb} dB peak.`
);
