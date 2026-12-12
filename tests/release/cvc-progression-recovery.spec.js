import { cvcWordFamilies, getCvcWordGraphemes, getGraphemeAudioPath } from "../../src/data/cvcWordFamilies.js";
import { getChildWordAsset } from "../../src/data/childAssets.js";
import { expect, test } from "@playwright/test";

test("CVC failed recordings preserve completion and supported evidence through every step", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=1");
  await page.getByRole("button", { name: "at word family, Play", exact: true }).click();
  for (let index = 0; index < 3; index += 1) {
    await page.getByRole("button", { name: "Sound out the word", exact: true }).click();
    await expect(page.locator(".cvc-hear-step")).toHaveAttribute("data-audio-delivery", "unavailable");
    await page.getByRole("button", { name: index === 2 ? "Continue" : "Next Word", exact: true }).click();
  }
  await expect(page.locator(".cvc-build-step")).toBeVisible();
  const task = page.locator("[data-sibling-learning-task]");
  await expect(task).toHaveAttribute("data-audio-delivery", "unavailable");
  await page.getByRole("button", { name: "Choose d", exact: true }).click();
  await expect(task).toHaveAttribute("data-learning-phase","teaching");
  await expect(task.getByLabel("Built parts")).toHaveText("□ □ □");
  for (const word of ["cat", "bat", "hat"]) {
    await expect(task).toHaveAttribute("data-practice-question", `cvc-build:at:${word}`);
    for (const letter of word) await page.getByRole("button", { name: `Choose ${letter}`, exact: true }).click();
  }
  await expect(page.locator(".cvc-magic-step")).toBeVisible();
  for (const [base, target] of [["cat", "bat"], ["bat", "hat"]]) {
    await expect(task).toHaveAttribute("data-practice-question",`magic:at:${base}:${target}`);
    await task.getByRole("button", { name: `Choose ${target[0]}`, exact: true }).click();
  }
  await expect(page.getByText("Nest Built!", { exact: true })).toBeVisible();
  const completion = await page.evaluate(() => JSON.parse(localStorage.getItem("lp_cvc_progress_child-surface-preview"))?.at?.completions?.at(-1));
  expect(completion.steps.map(step => step.step)).toEqual(["hear", "build", "magic"]);
  expect(completion.steps.every(step => step.independent === false)).toBe(true);
  expect(completion.steps[0].audioDelivery).toBe("unavailable");
  expect(completion.steps[1].firstResponse.selected).toEqual(["d"]);
  expect(completion.steps[1].supportUsed).toContain("correction");
});

test("CVC recording retry recovers, mute stays supported, and navigation cancels sound-out", async ({ page }) => {
  test.setTimeout(90000);
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=1");
  await page.getByRole("button", { name: "at word family, Play", exact: true }).click();
  const soundOut = page.getByRole("button", { name: "Sound out the word", exact: true });
  await soundOut.click();
  await expect(page.locator(".cvc-hear-step")).toHaveAttribute("data-audio-delivery", "unavailable");
  await expect(page.getByRole("status").filter({hasText:"Sound stopped"})).toBeVisible();
  const header = await page.locator(".phonics-flow-header").boundingBox();
  const heading = await page.getByRole("heading", { name: "Listen to the Word", exact: true }).boundingBox();
  expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(await soundOut.evaluate(button => {
    const rect = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  })).toBe(true);
  await page.unroute("**/*.mp3");
  await soundOut.click();
  await expect(page.locator(".cvc-hear-step")).toHaveAttribute("data-audio-delivery", "delivered", {timeout:20000});
  await expect(page.getByRole("button", { name: "Next Word", exact: true })).toBeEnabled();
  await page.evaluate(() => window.Howler.mute(true));
  await soundOut.click();
  await expect(page.locator(".cvc-hear-step")).toHaveAttribute("data-audio-delivery", "unavailable");
  await expect(page.getByRole("status").filter({hasText:"Sound stopped"})).toBeVisible();
  await page.evaluate(() => window.Howler.mute(false));
  await soundOut.click();
  await page.getByRole("button", { name: "Back to words", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Words", exact: true })).toBeVisible();
  // Exceed the 90ms sequence gap and 350ms mount cue: neither may restart.
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => window.Howler._howls.some(howl => howl.playing()))).toBe(false);
  await expect(page.locator(".cvc-hear-step")).toHaveCount(0);
  await expect(page.getByText("Nest Built!", { exact: true })).toHaveCount(0);
});

test("all first-visit and return words have decodable audio for every unit and the whole word", async ({ page }) => {
  test.setTimeout(120000);
  const words = cvcWordFamilies.flatMap(row => [...row.buildWords, ...row.returnWord ? [row.returnWord] : []]);
  const sources = [...new Set(words.flatMap(word => [getChildWordAsset(word, {allowBlockedAssessmentImage:true}).audio,
    ...getCvcWordGraphemes(word).map(letter => getGraphemeAudioPath(letter))]))];
  expect(words).toHaveLength(32);
  await page.goto("/images/child-mode/short-e/net.webp");
  const art = words.map(word => getChildWordAsset(word, {allowBlockedAssessmentImage:true}).image);
  const images = await page.evaluate(async paths => Promise.all(paths.map(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image.naturalWidth > 0 && image.naturalHeight > 0;
  })), art);
  expect(images).toEqual(words.map(() => true));
  const decoded = await page.evaluate(async paths => {
    const context = new AudioContext();
    const failed = [];
    try {
      for (const path of paths) {
        try {
          const response = await fetch(path);
          const buffer = await context.decodeAudioData(await response.arrayBuffer());
          if (!response.ok || buffer.duration <= 0.05 || !buffer.getChannelData(0).some(sample => Math.abs(sample) > 0.01)) failed.push(path);
        } catch { failed.push(path); }
      }
    } finally { await context.close(); }
    return failed;
  }, sources);
  expect(decoded).toEqual([]);
});

for (const id of ["et", "en"]) test(`-${id} teaches, builds and changes every short-e word without erasing a correct prefix`, async ({ page }) => {
  test.setTimeout(180000);
  const family = cvcWordFamilies.find(row => row.id === id);
  await page.setViewportSize({width:1024,height:768});
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words");
  await page.getByRole("button", { name: id + " word family, Play", exact: true }).click();
  for (const word of family.buildWords) {
    const picture = page.getByRole("button", { name: "Hear " + word, exact:true }).locator("img");
    await expect.poll(() => picture.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
    await page.getByRole("button", { name: "Sound out the word", exact:true }).click();
    await expect(page.locator(".cvc-hear-step")).toHaveAttribute("data-audio-delivery","delivered",{timeout:20000});
    await page.getByRole("button", { name: word === family.buildWords.at(-1) ? "Continue" : "Next Word", exact:true }).click();
  }
  const task = page.locator("[data-sibling-learning-task]");
  const choose = letter => task.getByRole("button", { name: "Choose " + letter, exact:true }).click();
  for (const word of family.buildWords) {
    await expect(task).toHaveAttribute("data-practice-question", "cvc-build:" + id + ":" + word);
    await expect(task).toHaveAttribute("data-audio-delivery", "delivered");
    await choose(word[0]);
    await choose(word[1]);
    if (word === family.buildWords[0]) {
      await choose("b");
      await expect(task).toHaveAttribute("data-learning-phase", "teaching");
      await expect(task.getByLabel("Built parts")).toHaveText(word[0] + " e □");
    }
    await choose(word[2]);
  }
  for (const [index, target] of family.magicSwaps.slice(1).entries()) {
    await expect(task).toHaveAttribute("data-practice-question", ["magic", id, family.magicSwaps[index], target].join(":"));
    await expect(task).toHaveAttribute("data-audio-delivery", "delivered");
    await choose(target[0]);
  }
  await expect(page.getByText("Nest Built!", {exact:true})).toBeVisible();
  const completion = await page.evaluate(id => JSON.parse(localStorage.getItem("lp_cvc_progress_child-surface-preview"))[id].completions.at(-1), id);
  expect(completion.steps.map(row => row.step)).toEqual(["hear", "build", "magic"]);
  expect(completion.steps.every(row => row.independent === false)).toBe(true);
  expect(completion.steps[1].firstResponse.selected).toEqual([family.buildWords[0][0], "e", "b"]);
});
