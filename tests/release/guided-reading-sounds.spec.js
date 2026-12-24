import { expect, test } from "@playwright/test";
import { STUDENT_DEVICE_PROFILES, STUDENT_MINIMUM_TARGET_PX } from "../../src/policy/studentDeviceMatrix.js";

const effectPath = "/audio/reading-effects/";
const button = (reader, name) => reader.getByRole("button", { name, exact: true });
const spread = (reader, n) => reader.locator('.guided-page-layout[data-page-number="' + n + '"]');

async function openBook(page, bookId, mode = "student") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(prefix => {
    const play = HTMLMediaElement.prototype.play;
    window.examples = [];
    window.overlaps = [];
    HTMLMediaElement.prototype.play = function (...args) {
      if (window.examples.some(clip => !clip.paused)) window.overlaps.push(this.src);
      if (new URL(this.src, location.href).pathname.startsWith(prefix)) window.examples.push(this);
      return play.apply(this, args);
    };
  }, effectPath);
  await page.goto("/preview/guided-reading-preview.html?book=" + bookId + "&mode=" + mode);
  const reader = page.getByRole("region", { name: /full-screen reader/ });
  await expect(spread(reader, 1)).toBeVisible({ timeout: 30000 });
  return reader;
}

async function next(reader, n) {
  await button(reader, "Next page").click();
  await expect(spread(reader, n)).toBeVisible();
}

async function playToEnd(page, reader, label, file, restoredLabel = label) {
  const count = await page.evaluate(() => window.examples.length);
  const control = button(reader, label);
  await expect(control).toBeInViewport({ ratio: 1 });
  const box = await control.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(STUDENT_MINIMUM_TARGET_PX);
  const picture = await reader.locator(".guided-page-image").boundingBox();
  expect(picture.height).toBeGreaterThan(0);
  expect(picture.y + picture.height).toBeLessThanOrEqual(box.y + 1);
  await control.tap();
  await expect.poll(() => page.evaluate(index => {
    const clip = window.examples[index];
    return clip?.ended && clip.duration > 0 ? new URL(clip.currentSrc).pathname : null;
  }, count)).toBe(effectPath + file);
  await expect(button(reader, restoredLabel)).toBeEnabled();
}

test("One Little Drip fetches only the selected example, even when the next page has a different sound", async ({ page }) => {
  const requests = new Set();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith(effectPath)) requests.add(path.slice(effectPath.length));
  });
  const reader = await openBook(page, "world-discovery-b-20");
  const label = "Hear the sound";
  await expect(button(reader, label)).toBeEnabled();
  expect([...requests]).toEqual([]);
  await playToEnd(page, reader, label, "guided-reading/drip.mp3");
  await next(reader, 2);
  await next(reader, 3);
  await expect(button(reader, label)).toBeEnabled();
  expect([...requests]).toEqual(["guided-reading/drip.mp3"]);
  await playToEnd(page, reader, label, "guided-reading/drip-three.mp3");
  expect([...requests]).toEqual(["guided-reading/drip.mp3", "guided-reading/drip-three.mp3"]);
  await next(reader, 4);
  await expect(reader.locator(".guided-picture-sound")).toHaveCount(0);
});

test("Stop the Drum contrasts the same tap, keeps quiet pages silent and gives narration priority", async ({ page }, info) => {
  const requests = [];
  page.on("request", request => { if (request.url().includes(effectPath)) requests.push(request.url()); });
  const reader = await openBook(page, "world-discovery-a-25");
  const tap = button(reader, "Tap the drum");
  await expect(tap).toBeVisible();
  expect(requests).toEqual([]);
  await page.screenshot({ path: info.outputPath("tap.png"), animations: "disabled" });
  await playToEnd(page, reader, "Tap the drum", "open-drum.mp3");
  await tap.click();
  await button(reader, "Hear this page").click();
  await expect(tap).toBeDisabled();
  await expect.poll(() => page.evaluate(() => window.examples.at(-1).paused)).toBe(true);
  await expect(tap).toBeEnabled();
  await tap.click();
  await next(reader, 2);
  await expect.poll(() => page.evaluate(() => window.examples.at(-1).paused)).toBe(true);
  await expect(reader.locator(".guided-picture-sound")).toHaveCount(0);
  await next(reader, 3);
  await tap.click();
  await button(reader, "Stop sound").click();
  await expect(tap).toBeEnabled();
  await tap.tap();
  await expect.poll(() => page.evaluate(() => window.examples.at(-1).currentTime)).toBeGreaterThan(0);
  await page.evaluate(() => window.examples.at(-1).pause());
  await expect(tap).toBeEnabled();
  await next(reader, 4);
  await playToEnd(page, reader, "Hear it stop", "damped-drum.mp3");
  for (const n of [5, 6]) {
    await next(reader, n);
    await expect(reader.locator(".guided-picture-sound")).toHaveCount(0);
  }
  await next(reader, 7);
  await expect(tap).toBeEnabled();
  await next(reader, 8);
  await playToEnd(page, reader, "Tap the drum", "open-drum.mp3");
  expect(await page.evaluate(() => window.overlaps)).toEqual([]);
});

test("The Doorbell waits for the indoor scene, recovers from a failed load and stops on exit", async ({ page }, info) => {
  const reader = await openBook(page, "world-discovery-a-26", "class");
  const ring = button(reader, "Ring the bell");
  for (let n = 1; n <= 4; n++) {
    await expect(reader.locator(".guided-picture-sound")).toHaveCount(0);
    await next(reader, n + 1);
  }
  await expect(ring).toBeEnabled();
  await page.screenshot({ path: info.outputPath("bell.png"), animations: "disabled" });
  await page.route("**/reading-effects/doorbell.mp3", route => route.abort(), { times: 1 });
  await ring.click();
  await playToEnd(page, reader, "Try sound again", "doorbell.mp3", "Ring the bell");
  await ring.click();
  await page.evaluate(() => window.dispatchEvent(new Event("lp-stop-child-audio")));
  await expect(ring).toBeEnabled();
  expect(await page.evaluate(() => window.examples.at(-1).paused)).toBe(true);
  for (const n of [6, 7, 8]) await next(reader, n);
  await ring.click();
  await button(reader, "Back to reading library").click();
  await expect(reader).toHaveCount(0);
  expect(await page.evaluate(() => window.examples.every(clip => clip.paused))).toBe(true);
});

test("Word help keeps the illustration and the sound button visible on a small phone", async ({ page }, info) => {
  const { width, height } = STUDENT_DEVICE_PROFILES.find(profile =>
    profile.family === "small-phone" && info.project.name.endsWith(profile.orientation));
  await page.setViewportSize({ width, height });
  const reader = await openBook(page, "world-discovery-a-25");
  const control = button(reader, "Tap the drum");
  await control.tap();
  await reader.locator(".guided-word").last().tap();
  await expect(reader.locator(".guided-decoding-support")).toBeInViewport({ ratio: 1 });
  await expect(control).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => window.examples.at(-1).paused)).toBe(true);
  const image = await reader.locator(".guided-page-image").boundingBox();
  expect(image.height).toBeGreaterThanOrEqual(72);
  expect(image.y + image.height).toBeLessThanOrEqual((await control.boundingBox()).y + 1);
  await page.screenshot({ path: info.outputPath("phone-word-help.png"), animations: "disabled" });
});
