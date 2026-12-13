import { mkdir, writeFile, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { elSkillsBlockCycles } from "../../src/data/elSkillsBlockCycles.js";
import { buildCyclePlan, cycleStorageKey } from "../../src/components/cycle-practice/cyclePracticeState.js";
import { withRepairedImageVersion } from "../../src/utils/repairedImageVersion.js";
import { getCyclePracticeWordAudio, resolveCyclePracticeAudio } from "../../src/components/cycle-practice/cyclePracticeAudio.js";
import { cyclePracticeCorrection } from "../../src/components/cycle-practice/cyclePracticeCorrections.js";
import { freezeCycleCheckSample, checkPracticeComparison } from "../../src/components/cycle-practice/cycleCheckSampling.js";
import { cyclePracticeReadiness } from "../../src/components/cycle-practice/cyclePracticeContent.js";
import { defaultCycleCheckRevision, CYCLE_ACTIVITY_REVISION, CYCLE_PRACTICE_VERSION, cycleQuestionRecord } from "../../src/policy/cyclePracticePolicy.js";

const scope = "child-surface-preview";
const cycle = elSkillsBlockCycles.find(row => row.id === "cycle-1");
const seed = `${scope}:preview`;
const key = cycleStorageKey(scope, "preview", cycle.id);
const plan = buildCyclePlan(cycle, seed).rounds;
const check = buildCyclePlan(cycle, `${seed}:assessment`, 0, true).rounds;
const fixtures = new Set();
const completedCoverage = [];
for (const round of plan) {
  completedCoverage.push(cycleQuestionRecord(round, { correct: true, selected: round.answer, evidence: { activityRevision: CYCLE_ACTIVITY_REVISION } }, { mode: "practice", audioDelivery: "delivered" }));
  if (cyclePracticeReadiness(cycle, completedCoverage, 1800).ready) break;
}

test.beforeEach(async ({ page }) => {
  page.on("pageerror", error => { throw error; });
  await page.setViewportSize({ width: 1024, height: 768 });
});
test.afterEach(async () => {
  for (const file of fixtures) await rm(file, { force: true });
  fixtures.clear();
});

async function audioDouble(page, unavailable = false) {
  await page.addInitScript(fail => {
    window.__cycleAudio = { unavailable: fail, played: [] };
    window.Audio = class CycleRecordedAudioDouble extends EventTarget {
      constructor() { super(); this.src = ""; this.currentTime = 0; this.readyState = 4; this.volume = 1; this.preload = ""; this.timer = null; this.paused = true; }
      load() { this.dispatchEvent(new Event("canplay")); }
      play() {
        if (window.__cycleAudio.unavailable) return Promise.reject(new DOMException("Audio unavailable in this test", "NotAllowedError"));
        this.paused = false;
        window.__cycleAudio.played.push({ src: this.src, mechanic: document.querySelector(".cycle-playground")?.dataset.mechanicStage });
        this.dispatchEvent(new Event("play"));
        this.timer = setTimeout(() => { this.timer = null; this.paused = true; this.dispatchEvent(new Event("ended")); }, window.__cycleAudio.duration || 8);
        return Promise.resolve();
      }
      pause() { if (this.timer !== null) clearTimeout(this.timer); this.timer = null; this.paused = true; }
    };
  }, unavailable);
}

function initialState(patch = {}) {
  return { version: CYCLE_PRACTICE_VERSION, activityRevision: CYCLE_ACTIVITY_REVISION, mode: "practice", practiceIndex: 0, pass: 0, assessmentIndex: 0,
    assessmentRecords: [], practiceRecords: [], attempts: 0, pendingAttempt: null, result: null,
    paused: false, earnedCount: 0, attemptId: "overhaul-browser-attempt", startedAt: "2026-09-09T01:00:00.000Z",
    clock: { activePracticeSeconds: 0, sessionElapsedSeconds: 0, checkSeconds: 0 }, ...patch };
}

async function startAt(page, patch = {}, options = {}) {
  const current = options.cycle || cycle;
  await audioDouble(page, options.unavailable);
  await page.addInitScript(({ storageKey, state }) => { if (!localStorage.getItem(storageKey)) localStorage.setItem(storageKey, JSON.stringify(state)); }, { storageKey: cycleStorageKey(scope, "preview", current.id), state: initialState(patch) });
  await page.goto(`/preview/child-surfaces.html?surface=cycle-practice&cycle=${current.id}&motion=reduced`, { waitUntil: "domcontentloaded" });
  if (!options.expectMediaFailure) await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
  if (!options.unavailable && options.waitReady !== false) await ready(page);
}

const saved = page => page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)), key);

async function ready(page) {
  await expect(page.locator(".cycle-listen-button")).toHaveAttribute("data-audio-state", "ready");
  await expect(page.locator(".cycle-activity-space")).not.toHaveAttribute("inert");
}

async function largeLearningType(page) {
  for (const label of await page.locator(".cycle-answer--word, .cycle-letter-block, .cycle-change-letter").all()) {
    expect(await label.evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize)), await label.getAttribute("aria-label")).toBeGreaterThanOrEqual(30);
  }
  for (const label of await page.locator(".cycle-answer--letter").all()) {
    expect(await label.evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize)), await label.getAttribute("aria-label")).toBeGreaterThanOrEqual(40);
  }
}

async function choose(page, round, correct = true, beforeFinalChoice) {
  if (!round.objects?.length || round.mechanicId !== "soundSort") await beforeFinalChoice?.();
  if (round.mechanicId === "letterTrace") {
    if (!correct) { await page.locator(".cycle-trace__pad").click({ position: { x: 30, y: 30 } }); return; }
    for (let remaining = 16; remaining > 0; remaining -= 1) {
      const help = page.getByRole("button", { name: "Help me trace one part" });
      if (await help.isDisabled() || !(await help.count())) break;
      await help.click();
    }
    return;
  }
  if (round.mechanicId === "soundSort" && round.objects?.length) {
    const objects = correct ? round.objects : round.objects.slice(0, 1);
    for (const [index, object] of objects.entries()) {
      if (index > 0) await ready(page);
      if (index === objects.length - 1) await beforeFinalChoice?.();
      const choice = round.choices.find(item => (String(item.value) === String(object.answer)) === correct);
      await page.locator(`[data-cycle-bin="${choice.value}"]`).click();
    }
    return;
  }
  if (round.mechanicId === "wordBuild" && round.variant !== "wordParts") {
    const answer = Array.isArray(round.answer) ? round.answer : round.letters || round.graphemes || [...round.answer];
    if (round.variant === 'wordComplete') {
      const choice = round.choices.find(item => (String(item.value) === String(answer[round.missingIndex])) === correct);
      await page.getByRole('button', { name: `Add ${choice.label || choice.value}`, exact: true }).click();
      return;
    }
    if (round.variant === "wordChange") {
      await page.getByRole("button", { name: `Change letter ${round.changeIndex + 1}: ${round.beforeLetters[round.changeIndex]}`, exact: true }).click();
      const choice = round.choices.find(item => (String(item.value) === String(answer[round.changeIndex])) === correct);
      await page.getByRole("button", { name: `Add ${choice.label || choice.value}`, exact: true }).click();
      return;
    }
    if (!correct) {
      const wrong = round.choices.find(choice => String(choice.value) !== String(answer[0]));
      await page.getByRole("button", { name: `Add ${wrong.label || wrong.value}`, exact: true }).click();
    } else for (const part of answer) await page.getByRole("button", { name: `Add ${part}`, exact: true }).click();
    return;
  }
  const choice = round.choices.find(item => (String(item.value) === String(round.answer)) === correct);
  if (round.mechanicId === "soundSort") await page.getByRole("button", { name: `Put ${round.targetWord} in ${choice.label || choice.value}`, exact: true }).click();
  else await page.getByRole("button", { name: choice.label || String(choice.value), exact: true }).click();
}

async function finishGuidance(page, round, index) {
  const card = page.locator('[data-learning-phase="teaching"]');
  await expect(card).toBeVisible();
  const first = await saved(page);
  expect(first.practiceIndex).toBe(index);
  expect(first.responseEpisode.firstResponse.observedCorrect).toBe(false);
  expect(first.practiceRecords[0].activityCompleted).toBe(false);
  const remaining = card.locator('[data-guided-model][aria-pressed="false"]');
  const count = await remaining.count();
  expect(count).toBeGreaterThan(0);
  for (let step = 0; step < count; step++) await remaining.first().click();
  if (first.responseEpisode.transfer) {
    const { responseEpisode } = await saved(page);
    expect(responseEpisode.role).toBe("transfer");
    expect(responseEpisode.firstResponse).toEqual(first.responseEpisode.firstResponse);
    expect(responseEpisode.question.id).not.toBe(first.practiceRecords[0].questionId);
    await ready(page);
    await choose(page, responseEpisode.question);
    await expect.poll(async () => (await saved(page)).practiceRecords.find(row => row.presentationRole === "transfer")?.activityCompleted).toBe(false);
  }
  if (round.objects?.length > 1) {
    await ready(page);
    await choose(page, { ...round, objects: round.objects.slice(1) });
  }
  await expect.poll(async () => (await saved(page)).practiceIndex).toBe(index + 1);
  const records = (await saved(page)).practiceRecords;
  expect(records[0]).toEqual(first.practiceRecords[0]);
  expect(records.filter(row => row.activityCompleted)).toHaveLength(1);
}

test("the saved first answer keeps its choices and the guided model replays the recorded correction", async ({ page }) => {
  const index = plan.findIndex(round => round.mechanicId === "pictureSound");
  const round = plan[index];
  const wrong = round.choices.find(choice => String(choice.value) !== String(round.answer));
  const correction = cyclePracticeCorrection(round, { selected: wrong.value });
  await startAt(page, { practiceIndex: index });
  const choices = await page.locator(".cycle-answer").allTextContents();
  await choose(page, round, false);
  await expect(page.locator(".cycle-feedback")).toContainText(correction.text);
  await expect(page.locator(".cycle-activity-space")).toHaveAttribute("inert");
  expect(await page.locator(".cycle-answer").allTextContents()).toEqual(choices);
  const teaching = page.locator('[data-learning-phase="teaching"]');
  await expect(teaching).toContainText(correction.text);
  const response = (await saved(page)).responseEpisode;
  expect(response.firstQuestion.choices).toEqual(round.choices);
  expect(response.firstResponse.selected).toBe(wrong.value);
  expect(response.transfer.question.targetWord).not.toBe(round.targetWord);
  await teaching.getByRole("button", { name: "Hear it again", exact: true }).click();
  await expect.poll(() => page.evaluate(sources => sources.every(source => window.__cycleAudio.played.filter(event => event.src === source).length >= 2), correction.sequence)).toBe(true);
  await finishGuidance(page, round, index);
  await expect(teaching).toHaveCount(0);
});

for (const [cycleNumber, word, checkSeed] of [[9, "me", "check-contract"], [16, "call", "lesson1"], [27, "hill", "check-contract"]]) {
  test(`resumed Cycle Check plays repaired ${word} and records the published question`, async ({ page }) => {
    const current = elSkillsBlockCycles.find(item => item.cycleNumber === cycleNumber);
    const checkSample = freezeCycleCheckSample([], checkSeed);
    const checkRevision = defaultCycleCheckRevision(cycleNumber);
    const rounds = buildCyclePlan(current, checkSeed, 0, true, { checkSample, checkRevision }).rounds;
    const index = rounds.findIndex(item => item.targetWord === word && resolveCyclePracticeAudio(item).sequence.includes(item.audio));
    expect(index).toBeGreaterThanOrEqual(0);
    const round = rounds[index];
    const repaired = getCyclePracticeWordAudio(word);
    expect(repaired).not.toEqual(round.audio);
    await startAt(page, { mode: "assessment", assessmentIndex: index, checkRevision, checkSample,
      frozenPracticeSeconds: 1800, clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } }, { cycle: current });
    await page.reload();
    await page.getByRole("button", { name: "Keep playing", exact: true }).click();
    await ready(page);
    const expected = resolveCyclePracticeAudio(round).sequence.map(path => path === round.audio ? repaired : path);
    await expect.poll(() => page.evaluate(() => window.__cycleAudio.played.map(entry => entry.src))).toEqual(expected);
    await choose(page, round);
    const storageKey = cycleStorageKey(scope, "preview", current.id);
    const currentState = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), storageKey);
    await expect.poll(async () => (await currentState()).assessmentIndex).toBe(index + 1);
    const state = await currentState();
    expect(state.checkSample).toEqual(checkSample);
    expect(state.assessmentRecords).toHaveLength(1);
    expect(state.assessmentRecords[0].questionId).toContain(round.id);
    expect(state.assessmentRecords[0]).toMatchObject({ targetWord: word, responseStatus: "correct" });
  });
}

for (const [cycleNumber, targetWord, checkSeed] of [[2, "sat", "lesson0"], [24, "buzz", "lesson5"]]) {
  test(`a fresh Cycle Check keeps ${targetWord} through reload, delivery and scoring`, async ({ page }) => {
    const current = elSkillsBlockCycles.find(item => item.cycleNumber === cycleNumber);
    const practiceRecords = buildCyclePlan(current, "lesson0").rounds.slice(0, 36).map(round =>
      cycleQuestionRecord(round, { correct: true, selected: round.answer, evidence: { activityRevision: CYCLE_ACTIVITY_REVISION } },
        { mode: "practice", audioDelivery: "delivered" }));
    const checkSample = freezeCycleCheckSample(practiceRecords, checkSeed);
    const checkRevision = defaultCycleCheckRevision(cycleNumber);
    const rounds = buildCyclePlan(current, checkSeed, 0, true, { checkSample, checkRevision }).rounds;
    const index = rounds.findIndex(item => item.image?.endsWith("/" + targetWord + "-v3.webp"));
    expect(index).toBeGreaterThanOrEqual(0);
    const round = rounds[index];
    const storageKey = cycleStorageKey(scope, "preview", current.id);
    const currentState = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), storageKey);
    await startAt(page, { mode: "assessment", assessmentIndex: index, checkRevision, checkSample, practiceRecords,
      frozenPracticeSeconds: 1800, clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } }, { cycle: current });
    await page.reload();
    await page.getByRole("button", { name: "Keep playing", exact: true }).click();
    await ready(page);
    expect((await currentState()).checkSample).toEqual(checkSample);
    const picture = page.locator(`.cycle-activity-space img[src*="/${targetWord}-v3.webp"]`).first();
    await expect(picture).toBeVisible();
    await expect.poll(() => picture.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
    const cues = resolveCyclePracticeAudio(round).sequence;
    await expect.poll(() => page.evaluate(() => window.__cycleAudio.played.map(entry => entry.src))).toEqual(cues);
    await choose(page, round);
    await expect.poll(async () => (await currentState()).assessmentIndex).toBe(index + 1);
    const answers = (await currentState()).assessmentRecords;
    expect(answers).toHaveLength(1);
    expect(answers[0]).toMatchObject({ targetWord, responseStatus: "correct" });
    expect(answers[0].questionId).toContain(round.id);
  });
}

test("an independent wrong response keeps neutral feedback and moves on without a correction hint", async ({ page }) => {
  const index = check.findIndex(round => round.mechanicId === "pictureSound");
  await startAt(page, { mode: "assessment", assessmentIndex: index, practiceRecords: completedCoverage, frozenPracticeSeconds: 1800,
    clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } });
  await page.evaluate(() => { window.__cycleAudio.duration = 500; });
  await choose(page, check[index], false);
  await expect(page.locator(".cycle-feedback")).toContainText("Not quite");
  await expect(page.getByRole("button", { name: "Hear the hint again", exact: true })).toHaveCount(0);
  await expect.poll(async () => (await saved(page)).assessmentIndex).toBe(index + 1);
  expect((await saved(page)).assessmentRecords[0].responseStatus).toBe("incorrect");
});

for (const word of ["monkey", "moon", "mountain", "drum"]) {
  test(`${word} resolves its inspected isolated picture in the actual practice choices`, async ({ page }, info) => {
    const current = word === "mountain" ? elSkillsBlockCycles.find(row => row.id === "cycle-2") : cycle;
    const rounds = buildCyclePlan(current, seed).rounds;
    const index = rounds.findIndex(round => round.choices?.some(choice => choice.value === word && choice.image));
    expect(index).toBeGreaterThanOrEqual(0);
    await startAt(page, { practiceIndex: index }, { cycle: current });
    const picture = page.locator(`.cycle-answer img[alt="${word}"]`);
    await expect(picture).toHaveAttribute("src", withRepairedImageVersion(`/images/child-mode/initial-sounds/reviewed/${word}.webp`));
    await expect.poll(() => picture.evaluate(image => image.complete && image.naturalWidth === 768)).toBe(true);
    await page.screenshot({ path: info.outputPath(`${word}-practice-choice.png`) });
  });
}

for (const mechanic of ["pictureSound", "letterMatch", "rhymeMatch", "wordBuild", "soundSort", "letterTrace"]) {
  test(`${mechanic} has images and automatic audio, retries locally, then advances once without a submit control`, async ({ page }) => {
    const index = plan.findIndex(round => round.mechanicId === mechanic && (mechanic !== 'wordBuild'
      || round.choices.some(choice => String(choice.value) !== String(Array.isArray(round.answer) ? round.answer[0] : round.answer))));
    const round = plan[index];
    await startAt(page, { practiceIndex: index });
    await expect(page.locator(".cycle-playground")).toHaveAttribute("data-mechanic-stage", mechanic);
    await expect(page.getByRole("button", { name: /check (my|the)|check answer|submit|remember|sound gate|start cycle check/i })).toHaveCount(0);
    const images = page.locator(".cycle-activity-space img");
    expect(await images.count()).toBeGreaterThan(0);
    for (const img of await images.all()) await expect.poll(() => img.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
    const instruction = resolveCyclePracticeAudio(round).instructionAudio;
    expect(await page.evaluate(path => window.__cycleAudio.played.some(event => event.src === path), instruction)).toBe(true);
    await choose(page, round, false);
    if (mechanic !== "letterTrace") {
      await finishGuidance(page, round, index);
    } else {
      await expect(page.locator(".cycle-trace__status")).toContainText("Follow");
      expect((await saved(page)).practiceIndex).toBe(index);
      await choose(page, round);
    }
    await expect.poll(async () => (await saved(page)).practiceIndex).toBe(index + 1);
    await ready(page);
    const state = await saved(page);
    expect(state.earnedCount).toBe(1);
    const ownRecords = state.practiceRecords.filter(record => record.questionId === round.id || record.questionId.startsWith(`${round.id}:object:`));
    expect(ownRecords.length).toBe(mechanic === "letterTrace" ? 1 : 1 + (round.objects?.length || 1));
    if (mechanic !== "letterTrace") {
      const copying = round.variant === "highFrequency" || Boolean(round.modelWord);
      const first = state.practiceRecords[0];
      const unheard = first.audioRequired && first.audioDelivery !== "delivered";
      expect(first.responseStatus).toBe(unheard ? "media_failed" : copying ? "supported" : "incorrect");
      expect(state.practiceRecords[0].selected).not.toEqual(round.answer);
    }
    expect(ownRecords.some(record => record.responseStatus === "supported")).toBe(true);
  });
}

test("unavailable instructions leave answers usable and retain honest audio evidence", async ({ page }) => {
  await startAt(page, {}, { unavailable: true });
  await expect(page.locator(".cycle-listen-button")).toHaveAttribute("data-audio-state", "unavailable");
  await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
  for (const button of await page.locator(".cycle-answer").all()) await expect(button).toBeEnabled();
  await choose(page, plan[0]);
  await expect.poll(async () => (await saved(page)).practiceIndex).toBe(1);
  expect((await saved(page)).practiceRecords[0].audioDelivery).toBe("unavailable");
});

test("a missing tracing picture blocks practice and successfully reloads before the child can trace", async ({ page }) => {
  const practiceIndex = plan.findIndex(round => round.mechanicId === "letterTrace");
  const round = plan[practiceIndex];
  const imagePattern = `**${round.image}`;
  await page.route(imagePattern, route => route.abort());
  await startAt(page, { practiceIndex }, { waitReady: false, expectMediaFailure: true });
  await expect(page.getByRole("button", { name: "Reload pictures", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Help me trace one part" })).toBeDisabled();
  expect((await saved(page)).practiceRecords).toHaveLength(0);
  await page.unroute(imagePattern);
  await page.getByRole("button", { name: "Reload pictures", exact: true }).click();
  await ready(page);
  await expect.poll(() => page.locator(".cycle-trace__picture-card img").evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await choose(page, round);
  await expect.poll(async () => (await saved(page)).practiceIndex).toBe(practiceIndex + 1);
});

for (const fixture of [
  { name: "thirty minutes without coverage stays in practice", seconds: 1800, records: [], expectedMode: "practice" },
  { name: "completed coverage before thirty active minutes stays in practice", seconds: 1700, records: completedCoverage, expectedMode: "practice" },
  { name: "completed coverage and thirty active minutes move automatically into the check", seconds: 1800, records: completedCoverage, expectedMode: "assessment" },
]) {
  test(fixture.name, async ({ page }) => {
    expect(cyclePracticeReadiness(cycle, completedCoverage, 1800).ready).toBe(true);
    await startAt(page, { practiceRecords: fixture.records,
      clock: { activePracticeSeconds: fixture.seconds, sessionElapsedSeconds: fixture.seconds, checkSeconds: 0 } });
    await choose(page, plan[0]);
    await expect.poll(async () => (await saved(page)).earnedCount).toBe(1);
    await ready(page);
    await expect.poll(async () => (await saved(page)).mode).toBe(fixture.expectedMode);
    if (fixture.expectedMode === "assessment") {
      const started = await saved(page);
      expect(started.frozenPracticeSeconds).toBeGreaterThanOrEqual(1800);
      expect(started.checkSample).toMatchObject({ version: 3, seed: `${seed}:assessment` });
      expect(started.checkSample.keys).toEqual([...new Set(started.practiceRecords.map(item => item.semanticKey))]);
      const planned = buildCyclePlan(cycle, started.checkSample.seed, 0, true, started).rounds;
      await page.reload();
      await page.getByRole("button", { name: "Keep playing", exact: true }).click();
      await ready(page);
      const restored = await saved(page);
      expect(restored.checkRevision).toEqual(started.checkRevision);
      expect(restored.checkSample).toEqual(started.checkSample);
      await choose(page,planned[0]);
      await expect.poll(async () => (await saved(page)).assessmentIndex).toBe(1);
      expect((await saved(page)).assessmentRecords[0].questionId).toContain(planned[0].id);
    }
    else expect((await saved(page)).practiceIndex).toBe(1);
  });
}

test("the full check retains its first wrong answer and saves exactly one immutable preview result", async ({ page }) => {
  test.setTimeout(60000);
  await startAt(page, { mode: "assessment", practiceRecords: completedCoverage, frozenPracticeSeconds: 1800,
    clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } });
  for (const [index, round] of check.entries()) {
    await ready(page);
    await choose(page, round, index !== 0);
    if (index === 0 && round.objects?.length > 1) {
      await ready(page);
      await choose(page, { ...round, objects: round.objects.slice(1) });
    }
    if (index < check.length - 1) await expect.poll(async () => (await saved(page)).assessmentIndex).toBe(index + 1);
  }
  await expect(page.getByRole("heading", { name: "All done!" })).toBeVisible();
  const completed = await saved(page);
  const responseCount = check.reduce((total, round) => total + (round.objects?.length || 1), 0);
  expect(completed.result.totalQuestions).toBe(responseCount);
  expect(completed.result.questionRecords[0].responseStatus).toBe("incorrect");
  expect(completed.result.correctCount).toBe(responseCount - 1);
  expect(completed.result.savedToTeacher).toBe(false);
  expect(completed.pendingAttempt).toBeNull();
  await page.reload();
  await expect(page.getByRole("heading", { name: "All done!" })).toBeVisible();
  expect((await saved(page)).result).toEqual(completed.result);
});

test("refreshing a partly sorted check resumes the next object without scoring the first picture twice", async ({ page }) => {
  const assessmentIndex = check.findIndex(round => round.objects?.length > 1);
  const round = check[assessmentIndex];
  await startAt(page, { mode: "assessment", assessmentIndex, practiceRecords: completedCoverage, frozenPracticeSeconds: 1800,
    clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } });
  const first = round.objects[0];
  const wrong = round.choices.find(choice => String(choice.value) !== String(first.answer));
  await page.locator(`[data-cycle-bin="${wrong.value}"]`).click();
  await expect.poll(async () => (await saved(page)).assessmentRecords.length).toBe(1);
  await ready(page);
  await expect(page.getByRole("button", { name: `Pick up ${round.objects[1].word}`, exact: true })).toBeVisible();
  const firstResponse = (await saved(page)).assessmentRecords[0];
  expect(firstResponse.responseStatus).toBe("incorrect");
  await page.reload();
  await page.locator(".cycle-play-overlay").getByRole("button", { name: "Keep playing", exact: true }).click();
  await ready(page);
  await expect(page.getByRole("button", { name: `Pick up ${round.objects[1].word}`, exact: true })).toBeVisible();
  for (const object of round.objects.slice(1)) {
    await ready(page);
    await page.locator(`[data-cycle-bin="${object.answer}"]`).click();
  }
  await expect.poll(async () => (await saved(page)).assessmentIndex).toBe(assessmentIndex + 1);
  const responses = (await saved(page)).assessmentRecords;
  expect(responses).toHaveLength(round.objects.length);
  expect(new Set(responses.map(record => record.questionId)).size).toBe(round.objects.length);
  expect(responses[0]).toEqual(firstResponse);
});

for (const interruption of ["pause", "hide"]) {
  test(`${interruption} during the final check feedback resumes into one automatic saved result`, async ({ page }) => {
    await page.clock.install();
    const records = check.slice(0, -1).flatMap(round => (round.objects || [null]).map(object => cycleQuestionRecord(
      object ? { ...round, id: `${round.id}:object:${object.word}`, targetWord: object.word, itemKey: object.word } : round,
      { correct: true, selected: object?.answer || round.answer, evidence: { activityRevision: CYCLE_ACTIVITY_REVISION } }, { mode: "assessment", audioDelivery: "delivered" }
    )));
    await startAt(page, { mode: "assessment", assessmentIndex: check.length - 1, assessmentRecords: records,
      practiceRecords: completedCoverage, frozenPracticeSeconds: 1800,
      clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } });
    // The 450 ms assessment receipt advances independently of the voice.
    // Stop its clock so a busy browser cannot finish before the interruption.
    // In a multi-object sort the preceding items still need their audio timers.
    await choose(page, check.at(-1), true, async () => {
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5000));
    });
    await expect.poll(async () => Boolean((await saved(page)).pendingAttempt)).toBe(true);
    if (interruption === "pause") await page.getByRole("button", { name: "Pause practice", exact: true }).click();
    else await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect.poll(async () => (await saved(page)).paused).toBe(true);
    const pending = (await saved(page)).pendingAttempt;
    await page.clock.runFor(1000);
    expect((await saved(page)).result).toBeNull();
    expect((await saved(page)).pendingAttempt).toEqual(pending);
    await page.clock.resume();
    if (interruption === "hide") await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.locator(".cycle-play-overlay").getByRole("button", { name: "Keep playing", exact: true }).click();
    await expect(page.getByRole("heading", { name: "All done!" })).toBeVisible();
    const result = (await saved(page)).result;
    expect(result.attemptId).toBe(pending.attemptId);
    expect(result.questionRecords).toEqual(pending.questionRecords);
    expect((await saved(page)).pendingAttempt).toBeNull();
    await page.reload();
    await expect(page.getByRole("heading", { name: "All done!" })).toBeVisible();
    expect((await saved(page)).result).toEqual(result);
  });
}

for (const viewport of [{ width: 1024, height: 768 }, { width: 768, height: 1024 }]) {
  test(`all six activities fit ${viewport.width} by ${viewport.height} with 56px controls`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize(viewport);
    await audioDouble(page);
    await page.addInitScript(storageKey => {
      const fixture = sessionStorage.getItem("cycle-overhaul-layout-fixture");
      if (fixture) localStorage.setItem(storageKey, fixture);
    }, key);
    await page.goto("/preview/child-surfaces.html?surface=cycle-practice&cycle=cycle-1&motion=reduced");
    for (const mechanic of ["pictureSound", "letterMatch", "rhymeMatch", "wordBuild", "soundSort", "letterTrace"]) {
      const practiceIndex = plan.findIndex(round => round.mechanicId === mechanic);
      await page.evaluate(state => sessionStorage.setItem("cycle-overhaul-layout-fixture", JSON.stringify(state)), initialState({ practiceIndex }));
      await page.reload();
      await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
      await ready(page);
      await expect(page.locator(".cycle-playground")).toHaveAttribute("data-mechanic-stage", mechanic);
      await largeLearningType(page);
      if (viewport.width === 1024) await page.screenshot({ path: test.info().outputPath(`cycle-overhaul-${mechanic}-tablet.png`) });
      const layout = await page.locator(".cycle-practice-page").evaluate(element => ({
        pageFits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight,
        controls: [...element.querySelectorAll("button")].filter(button => button.getClientRects().length).map(button => {
          const r = button.getBoundingClientRect();
          const clip = button.closest(".cycle-playground")?.getBoundingClientRect();
          const transforms = [];
          for (let parent = button; parent; parent = parent.parentElement) {
            const style = getComputedStyle(parent);
            if (style.transform !== "none" || style.scale !== "none") transforms.push({ tag: parent.tagName, className: parent.className, transform: style.transform, scale: style.scale });
          }
          return { label: button.getAttribute("aria-label") || button.textContent, width: r.width, height: r.height,
            transforms,
            fits: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
              && (!clip || r.top >= clip.top && r.left >= clip.left && r.right <= clip.right && r.bottom <= clip.bottom) };
        })
      }));
      expect(layout.pageFits, mechanic).toBe(true);
      for (const control of layout.controls) {
        expect(control.width, `${mechanic}: ${JSON.stringify(control)}`).toBeGreaterThanOrEqual(56);
        expect(control.height, `${mechanic}: ${JSON.stringify(control)}`).toBeGreaterThanOrEqual(56);
        expect(control.fits, `${mechanic}: ${control.label}`).toBe(true);
      }
    }
  });
}

for (const [cycleId, variant] of [["cycle-2", "highFrequency"], ["cycle-3", undefined]]) {
  test(`word train ${variant || "spelling"} commits on the final letter and exposes every model as support`, async ({ page }) => {
    const chosenCycle = elSkillsBlockCycles.find(row => row.id === cycleId);
    const chosenPlan = buildCyclePlan(chosenCycle, seed).rounds;
    const practiceIndex = chosenPlan.findIndex(round => round.mechanicId === "wordBuild" && round.variant === variant);
    const round = chosenPlan[practiceIndex];
    const storageKey = cycleStorageKey(scope, "preview", cycleId);
    await audioDouble(page);
    await page.addInitScript(({ storageKey, state }) => localStorage.setItem(storageKey, JSON.stringify(state)), { storageKey, state: initialState({ practiceIndex }) });
    await page.goto(`/preview/child-surfaces.html?surface=cycle-practice&cycle=${cycleId}&motion=reduced`);
    await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
    await ready(page);
    await largeLearningType(page);
    await page.screenshot({ path: test.info().outputPath(`cycle-overhaul-word-train-${variant || "spelling"}.png`) });
    const records = () => page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).practiceRecords, storageKey);
    for (const [index, letter] of round.answer.entries()) {
      await page.getByRole("button", { name: `Add ${letter}`, exact: true }).click();
      if (index < round.answer.length - 1) expect(await records()).toHaveLength(0);
    }
    await expect.poll(async () => (await records()).length).toBe(1);
    const record = (await records())[0];
    expect(record.selected).toEqual(round.answer);
    expect(record.responseStatus).toBe(variant === "highFrequency" ? "supported" : "correct");
    if (variant === "highFrequency") expect(record.evidence.supportUsed).toContain("visible_word_model");
  });
}

test("active cycles use direct questions and do not expose retired word-change or deletion controls", async ({ page }) => {
  for (const currentCycle of elSkillsBlockCycles.filter(row => row.cycleNumber)) for (const checkMode of [false, true]) {
    const rounds = buildCyclePlan(currentCycle, seed, 0, checkMode).rounds;
    expect(rounds.length).toBeGreaterThan(0);
    expect(rounds.some(round => ["wordChange", "wordParts"].includes(round.variant))).toBe(false);
  }
  const practiceIndex = plan.findIndex(round => round.mechanicId === "wordBuild");
  const round = plan[practiceIndex];
  await startAt(page, { practiceIndex });
  await expect(page.getByRole("button", { name: /^Change letter / })).toHaveCount(0);
  await expect(page.locator(".cycle-word-car")).toHaveCount(round.answer.length);
  await choose(page, round);
  await expect.poll(async () => (await saved(page)).practiceRecords.length).toBe(1);
  expect((await saved(page)).practiceRecords[0].selected).toEqual(round.answer);
});

test("high frequency word listening keeps picture context and scores the heard word without answer-preview audio", async ({ page }) => {
  const chosenCycle = elSkillsBlockCycles.find(row => buildCyclePlan(row, seed).rounds.some(round => round.variant === "wordListen"));
  const chosenPlan = buildCyclePlan(chosenCycle, seed).rounds;
  const practiceIndex = chosenPlan.findIndex(round => round.variant === "wordListen");
  const round = chosenPlan[practiceIndex];
  const storageKey = cycleStorageKey(scope, "preview", chosenCycle.id);
  await audioDouble(page);
  await page.addInitScript(({ storageKey, state }) => localStorage.setItem(storageKey, JSON.stringify(state)), { storageKey, state: initialState({ practiceIndex }) });
  await page.goto(`/preview/child-surfaces.html?surface=cycle-practice&cycle=${chosenCycle.id}&motion=reduced`);
  await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
  await ready(page);
  await largeLearningType(page);
  await expect(page.locator(".cycle-answer--word")).toHaveCount(round.choices.length);
  await page.screenshot({ path: test.info().outputPath("cycle-overhaul-word-listen.png") });
  await expect(page.locator(".cycle-play-choices").getByRole("button", { name: /^Hear / })).toHaveCount(0);
  await expect.poll(() => page.locator(".cycle-activity-space img").first().evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await choose(page, round);
  await expect.poll(async () => page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).practiceRecords.length, storageKey)).toBe(1);
  const record = await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).practiceRecords[0], storageKey);
  expect(record.construct).toBe("auditory_word_recognition");
  expect(record.responseStatus).toBe("correct");
});

test("case matching and spoken beats retain distinct picture-led actions", async ({ page }) => {
  await audioDouble(page);
  await page.addInitScript(storageKey => {
    const fixture = sessionStorage.getItem("cycle-overhaul-variant-fixture");
    if (fixture) localStorage.setItem(storageKey, fixture);
  }, key);
  await page.goto("/preview/child-surfaces.html?surface=cycle-practice&cycle=cycle-1&motion=reduced");
  for (const variant of ["letterCase", "syllableSort"]) {
    const practiceIndex = plan.findIndex(round => round.variant === variant);
    const round = plan[practiceIndex];
    expect(round).toBeTruthy();
    await page.evaluate(state => sessionStorage.setItem("cycle-overhaul-variant-fixture", JSON.stringify(state)), initialState({ practiceIndex }));
    await page.reload();
    await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
    await ready(page);
    await largeLearningType(page);
    await page.screenshot({ path: test.info().outputPath(`cycle-overhaul-${variant}.png`) });
    await expect.poll(() => page.locator(".cycle-activity-space img").first().evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    if (variant === "letterCase") await expect(page.locator(".cycle-model-letter")).toHaveText(round.model);
    if (variant === "syllableSort") await expect(page.locator("[data-cycle-bin]")).toHaveCount(round.choices.length);
    await choose(page, round);
    await expect.poll(async () => (await saved(page)).practiceIndex).toBe(practiceIndex + 1);
    expect((await saved(page)).practiceRecords[0].construct).toBe(round.construct);
  }
});

test("a failed teacher save retries the identical final payload and refresh preserves the recovery copy", async ({ page }) => {
  test.setTimeout(120_000);
  const sessionId = "cycle-overhaul-test-session";
  const storageKey = cycleStorageKey(scope, sessionId, cycle.id);
  const checkSample = freezeCycleCheckSample(completedCoverage, `${scope}:${sessionId}:assessment`);
  const sessionPlan = buildCyclePlan(cycle, checkSample.seed, 0, true, { checkSample }).rounds;
  const records = sessionPlan.slice(0, -1).flatMap(round => (round.objects || [null]).map(object => cycleQuestionRecord(
    object ? { ...round, id: `${round.id}:object:${object.word}`, targetWord: object.word, itemKey: object.word } : round,
    { correct: true, selected: object?.answer || round.answer, evidence: { activityRevision: CYCLE_ACTIVITY_REVISION,
      practiceComparison: checkPracticeComparison(object ? {...round, targetWord:object.word} : round, checkSample) } }, { mode: "assessment", audioDelivery: "delivered" }
  )));
  const state = initialState({ mode: "assessment", checkSample, checkRevision:defaultCycleCheckRevision(cycle.cycleNumber), assessmentIndex: sessionPlan.length - 1, assessmentRecords: records, practiceRecords: completedCoverage, frozenPracticeSeconds: 1800,
    clock: { activePracticeSeconds: 1800, sessionElapsedSeconds: 1800, checkSeconds: 0 } });
  const file = `.artifacts/cycle-overhaul-session-${randomUUID()}.jsx`;
  await mkdir(".artifacts", { recursive: true });
  await writeFile(file, `
import React from 'react';
import { createRoot } from 'react-dom/client';
import '/src/index.css';
import { CyclePracticePage } from '/src/components/cycle-practice/CyclePracticePage.jsx';
import { StudentCycleResultDetails } from '/src/components/student-sessions/StudentCycleResultDetails.jsx';
window.__showTeacherResult = result => {
  const section = document.createElement("section");
  document.body.prepend(section);
  createRoot(section).render(React.createElement(StudentCycleResultDetails,{ result }));
};
document.body.style.cssText='margin:0;height:100vh';
document.getElementById('root').style.height='100vh';
window.__cycleSaveCalls=[];
const client={call:async(name,args)=>{window.__cycleSaveCalls.push(JSON.parse(JSON.stringify({name,args})));return window.__cycleSaveCalls.length===1?{data:null,error:new Error('offline')}:{data:{ok:true},error:null};}};
if(!localStorage.getItem(${JSON.stringify(storageKey)}))localStorage.setItem(${JSON.stringify(storageKey)},${JSON.stringify(JSON.stringify(state))});
createRoot(document.getElementById('root')).render(React.createElement(CyclePracticePage,{progressScopeKey:${JSON.stringify(scope)},focusSession:{id:${JSON.stringify(sessionId)},resolved_config:{cycle_id:'cycle-1'}},focusToken:'synthetic-preview-token',client,reducedMotion:true}));`);
  fixtures.add(file);
  await page.route("**/cycle-overhaul-session-check", async route => {
    const response = await page.request.get("/preview/child-surfaces.html");
    await route.fulfill({ contentType: "text/html", body: (await response.text()).replace("/src/child-surfaces-preview.jsx", `/${file}`) });
  });
  await audioDouble(page);
  await page.goto("/cycle-overhaul-session-check");
  await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
  await ready(page);
  await choose(page, sessionPlan.at(-1));
  await expect(page.getByRole("button", { name: "Retry save", exact: true })).toBeEnabled();
  const pending = await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).pendingAttempt, storageKey);
  expect(pending.questionRecords).toHaveLength(sessionPlan.reduce((total, round) => total + (round.objects?.length || 1), 0));
  const first = await page.evaluate(() => window.__cycleSaveCalls[0].args.p_attempt);
  expect(first).toEqual(pending);
  // Browser evidence must satisfy the new activity/audio boundary exercised
  // independently by tests/sql/cycle_practice_activity_audio.sql.
  const allowed = new Set(["pictureSound", "letterMatch", "rhymeMatch", "wordBuild", "soundSort", "letterTrace"]);
  expect(new Set(first.questionRecords.map(record => record.questionId)).size).toBe(first.questionRecords.length);
  for (const record of first.questionRecords) {
    expect(allowed.has(record.mechanicId)).toBe(true);
    expect(record.audioRequired).toBe(true);
    expect(record.audioDelivery).toBe("delivered");
    expect(record.evidence.activityRevision).toBe(CYCLE_ACTIVITY_REVISION);
  }
  await page.reload();
  await expect(page.getByRole("button", { name: "Retry save", exact: true })).toBeEnabled();
  expect(await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).pendingAttempt, storageKey)).toEqual(pending);
  await page.getByRole("button", { name: "Retry save", exact: true }).click();
  await expect(page.getByRole("button", { name: "Retry save", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Retry save", exact: true }).click();
  await expect(page.getByRole("heading", { name: "All done!" })).toBeVisible();
  const calls = await page.evaluate(() => window.__cycleSaveCalls);
  expect(calls).toHaveLength(2);
  expect(calls.every(call => call.name === "student_complete_focus_cycle_practice" && JSON.stringify(call.args.p_attempt) === JSON.stringify(pending))).toBe(true);
  const final = await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)), storageKey);
  expect(final.pendingAttempt).toBeNull();
  expect(final.result.savedToTeacher).toBe(true);
  expect(final.checkSample).toEqual(checkSample);
  await page.evaluate(result => window.__showTeacherResult(result), pending);
  await page.getByText("View practice and assessment results", { exact:true }).click();
  const panel = page.getByRole("region",{ name:"Examples from practice" });
  await expect(panel).toBeVisible();
  const repeated = pending.questionRecords.filter(row => row.evidence.practiceComparison === "repeated" && row.responseStatus === "correct");
  expect(repeated.length).toBeGreaterThan(0);
  await expect(panel).toContainText("Words or tasks from practice · " + repeated.length + " of " + repeated.length + " correct");
});

for (const mode of ['practice', 'assessment']) {
  test(`${mode} sorting feedback names the last sorted picture rather than the first`, async ({ page }) => {
    const rounds = mode === 'assessment' ? check : plan;
    const index = rounds.findIndex(round => round.objects?.length > 1 && round.objects.at(-1).audio !== round.audio);
    expect(index).toBeGreaterThanOrEqual(0);
    const round = rounds[index];
    await startAt(page, { mode, practiceIndex: index, assessmentIndex: index });
    for (const object of round.objects.slice(0, -1)) {
      await ready(page);
      await page.locator(`[data-cycle-bin="${object.answer}"]`).click();
    }
    await ready(page);
    await page.evaluate(() => { window.__cycleAudio.played = []; });
    const last = round.objects.at(-1);
    await page.locator(`[data-cycle-bin="${last.answer}"]`).click();
    await expect.poll(() => page.evaluate(() => window.__cycleAudio.played.length)).toBeGreaterThanOrEqual(2);
    const played = await page.evaluate(() => window.__cycleAudio.played);
    expect(played[1].src).toBe(last.audio);
  });
}

test("cycle 3 plays cumulative taught sounds with varied pictured examples", async ({ page }) => {
  test.setTimeout(180_000);
  const current = elSkillsBlockCycles.find(row => row.id === "cycle-3");
  const rounds = buildCyclePlan(current, seed).rounds;
  const storageKey = cycleStorageKey(scope, "preview", current.id);
  const selected = ["n", "i", "a", "m", "t", "s"].map(sound => rounds.findIndex(round => round.mechanicId === "pictureSound" && round.targetGrapheme === sound));
  const nExamples = rounds.flatMap((round, index) => round.mechanicId === "pictureSound" && round.targetGrapheme === "n" ? [index] : []).slice(0, 3);
  expect(new Set(nExamples.map(index => rounds[index].targetWord)).size).toBe(3);
  await audioDouble(page);
  for (const index of [...new Set([...selected, ...nExamples])]) {
    await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), { key: storageKey, value: initialState({ practiceIndex: index }) });
    await page.goto("/preview/child-surfaces.html?surface=cycle-practice&cycle=cycle-3&motion=reduced");
    await ready(page);
    await expect(page.locator('.cycle-practice-page')).toHaveAttribute('data-cycle-id', 'cycle-3');
    const round = rounds[index];
    for (const image of await page.locator('.cycle-activity-space img').all()) expect(await image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
    await choose(page, round);
    await expect.poll(() => page.evaluate(({ key, id }) => JSON.parse(localStorage.getItem(key)).practiceRecords.some(record => record.questionId === id && record.activityCompleted), { key: storageKey, id: round.id })).toBe(true);
  }
});


test("practice commits once but keeps its answered object until long feedback finishes", async ({ page }) => {
  const index = plan.findIndex(round => round.mechanicId === "pictureSound");
  await startAt(page, { practiceIndex: index });
  const cards = await page.locator(".cycle-answer").allTextContents();
  await page.evaluate(() => { window.__cycleAudio.duration = 3500; });
  await choose(page, plan[index]);
  await expect(page.locator(".cycle-feedback")).toContainText("That's right!");
  await expect.poll(async () => (await saved(page)).practiceRecords.length).toBe(1);
  await page.waitForTimeout(3800);
  expect(await page.locator(".cycle-answer").allTextContents()).toEqual(cards);
  await expect(page.locator(".cycle-activity-space")).toHaveAttribute("inert", "");
  await expect(page.locator(".cycle-feedback")).toHaveText("", { timeout: 9000 });
  expect((await saved(page)).practiceRecords).toHaveLength(1);
});

test("pause freezes the same practice result and replay resumes without another answer", async ({ page }) => {
  const index = plan.findIndex(round => round.mechanicId === "pictureSound");
  await startAt(page, { practiceIndex: index });
  const cards = await page.locator(".cycle-answer").allTextContents();
  await page.evaluate(() => { window.__cycleAudio.duration = 1200; });
  await choose(page, plan[index]);
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Pause practice", exact: true }).click();
  const played = await page.evaluate(() => window.__cycleAudio.played.length);
  await page.waitForTimeout(3000);
  expect(await page.locator(".cycle-answer").allTextContents()).toEqual(cards);
  await expect(page.locator(".cycle-feedback")).toContainText("That's right!");
  expect((await saved(page)).practiceRecords).toHaveLength(1);
  await page.getByRole("button", { name: "Keep playing", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__cycleAudio.played.length)).toBeGreaterThan(played);
  await expect(page.locator(".cycle-feedback")).toHaveText("", { timeout: 8000 });
  expect((await saved(page)).practiceRecords).toHaveLength(1);
});

test("a future check sample is preserved byte for byte through pagehide and reload", async ({ page }) => {
  const original = JSON.stringify(initialState({mode:"assessment", checkRevision:2, assessmentIndex:2,
    checkSample:{version:99, seed:"future:check", words:["cat"], keys:["word:cat"], mappings:[]}}));
  await page.addInitScript(({key,original}) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key,original);
  },{key,original});
  await page.goto("/preview/child-surfaces.html?surface=cycle-practice&cycle=cycle-1");
  for (const reload of [false,true]) {
    if (reload) await page.reload({waitUntil:"domcontentloaded"});
    await expect(page.getByRole("heading", {name:"Your saved practice needs an update"})).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    expect(await page.evaluate(key => localStorage.getItem(key),key)).toBe(original);
  }
});

test("whole-class copying and listening replay the sentence, word and full question independently", async ({ page }, info) => {
  await audioDouble(page);
  await page.addInitScript(() => Object.defineProperty(crypto, "randomUUID", {value: () => "cycle-clips"}));
  await page.goto("/preview/teacher-a11y.html?surface=resources");
  await page.getByRole("button", {name: "Open Cycles practice", exact: true}).click();
  await page.getByRole("combobox", {name: "Cycle", exact: true}).selectOption(cycle.id);
  const classPlan = buildCyclePlan(cycle, "class-practice:cycle-clips").rounds;
  const heard = () => page.evaluate(() => window.__cycleAudio.played.map(({src}) => new URL(src, location.href).pathname));
  for (const activity of ["letterMatch", "wordBuild"]) {
    const rounds = classPlan.filter(item => item.mechanicId === activity);
    const index = rounds.findIndex(item => item.contextText);
    expect(index).toBeGreaterThanOrEqual(0);
    const cue = resolveCyclePracticeAudio(rounds[index]);
    await page.getByRole("combobox", {name: "Activity", exact: true}).selectOption(activity);
    await page.getByRole("combobox", {name: "Questions", exact: true}).selectOption("all");
    await page.getByRole("button", {name: "Start class practice", exact: true}).click();
    for (let i = 0; i < index; i++) await page.getByRole("button", {name: "Next question"}).click();
    const stage = page.locator(".whole-class-cycle");
    await expect(stage.getByRole("button", {name: "Hear the sentence", exact: true})).toBeEnabled();
    await expect.poll(async () => (await heard()).slice(-cue.sequence.length)).toEqual(cue.sequence);
    await stage.screenshot({path: info.outputPath("teacher-" + activity + ".png")});
    for (const [label, clips] of [["Hear the sentence", [cue.contentAudio]], ["Hear the word", [rounds[index].audio]], ["Hear question", cue.sequence]]) {
      const previous = await heard();
      await stage.getByRole("button", {name: label, exact: true}).click();
      await expect.poll(heard).toEqual([...previous, ...clips]);
      await expect(page.locator(".whole-class-feedback")).toHaveCount(0);
    }
    await page.getByRole("button", {name: "Change practice", exact: true}).click();
  }
});
