import { expect, test } from "@playwright/test";
import { WORKSHOP_OBJECTS } from "../../src/utils/workshopObjects.js";
import { cvcWorkshopRoundCount } from "../../src/utils/buildingGrowingRounds.js";
import { LEARNING_PACE } from "../../src/utils/learningPace.js";
import { getLedaWordAudioPath } from "../../src/data/ledaProductionAudio.js";
import { phonemeAudioCandidates } from "../../src/data/phonemeAudioBank.js";

async function openWorkshop(page, muted) {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(`/preview/game-overlay.html?game=cvc-word-builder&difficulty=easy&sound=${muted ? 0 : 1}&music=0`);
  const player = page.getByRole("dialog", { name: "CVC Word Builder", exact: true });
  const stage = player.locator('[data-building-game="workshop"]');
  await expect(stage.locator(".pb-picture-card img")).toBeVisible({ timeout: 90_000 });
  const word = await stage.getAttribute("data-target");
  const { units } = WORKSHOP_OBJECTS[word];
  await expect(stage.locator(".pb-slot")).toHaveCount(units.length);
  const wrong = stage.locator(`.pb-tile[data-grapheme]:not([data-grapheme="${units[0].grapheme}"])`).first();
  await expect(wrong).toBeEnabled();
  const attempted = await wrong.getAttribute("data-grapheme");
  await page.evaluate(() => {
    window.__g04PlayCalls = [];
    const original = window.Howl.prototype.play;
    window.Howl.prototype.play = function (...args) {
      window.__g04PlayCalls.push(new URL(this._src, location.href).pathname);
      return original.apply(this, args);
    };
  });
  return { player, stage, word, units, wrong, attempted };
}

for (const startsMuted of [false, true]) {
  test(`CVC wrong retry restores input silently when ${startsMuted ? "started muted" : "muted during feedback"}`, async ({ page }) => {
    test.setTimeout(120_000);
    const { player, stage, units, wrong, attempted } = await openWorkshop(page, startsMuted);
    await wrong.click();
    if (!startsMuted) {
      await player.getByRole("button", { name: "Turn spoken audio and game sounds off", exact: true }).click();
      await page.evaluate(() => { window.__g04PlayCalls = []; });
    }
    await expect(player.getByRole("button", { name: "Turn spoken audio and game sounds on", exact: true })).toBeVisible();
    await expect(stage.getByRole("button", { name: "Hear target word" })).toBeDisabled();
    await expect(stage.locator(".pb-feedback")).toContainText(`${attempted} does not match`);
    await expect(stage.locator(".pb-slot.is-filled")).toHaveCount(0);
    await expect(stage.locator(".pb-picture-card [data-phonics-hint]")).toHaveCount(0);
    // Leave the original feedback chain time to try a delayed word cue.
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => window.__g04PlayCalls)).toEqual([]);

    // Freeze only the result transition. A muted child can make a fresh
    // choice at every sound and gets to see what the finished object does.
    await page.clock.install({ time: new Date("2026-12-13T01:00:00Z") });
    await page.clock.pauseAt(new Date("2026-12-13T01:00:05Z"));
    for (const [index, { grapheme }] of units.entries()) {
      await stage.getByRole("button", { name: `Place ${grapheme}`, exact: true }).click();
      await expect(stage.locator(".pb-slot.is-filled")).toHaveCount(index + 1);
    }
    await expect(stage.locator(".lg-object-scene")).toHaveAttribute("data-state", "used");
    await expect(stage.locator(".lg-object-actor image")).toBeVisible();
    await page.clock.runFor(LEARNING_PACE.word + 1000);
    await expect(stage.locator(".pb-progress")).toHaveText(`1/${cvcWorkshopRoundCount("easy")}`);
    await expect(stage.locator(".pb-slot.is-filled")).toHaveCount(0);
    await expect(stage.getByRole("button", { name: "Undo last sound" })).toBeDisabled();
    expect(await page.evaluate(() => window.__g04PlayCalls)).toEqual([]);
  });
}

test("CVC compare keeps the selected attempted sound separate from the target sound", async ({ page }) => {
  const { stage, word, units, wrong, attempted } = await openWorkshop(page, false);
  const selected = phonemeAudioCandidates(attempted);
  const needed = phonemeAudioCandidates(units[0].phoneme);
  const result = getLedaWordAudioPath(word);
  const sequence = () => page.evaluate(({ selected, needed, result }) => window.__g04PlayCalls.flatMap(path => {
    if (selected.includes(path)) return ["attempt"];
    if (needed.includes(path)) return ["target sound"];
    if (path === result) return ["whole word"];
    return [];
  }), { selected, needed, result });

  await wrong.click();
  await expect.poll(sequence).toEqual(["attempt", "whole word"]);
  await page.evaluate(() => { window.__g04PlayCalls = []; });
  await wrong.click();
  await expect.poll(sequence).toEqual(["attempt", "target sound", "whole word"]);
  await expect(stage.locator(".pb-feedback")).toContainText(`${attempted} does not match`);
  await expect(stage.locator(".pb-slot.is-filled")).toHaveCount(0);
  await expect(stage.locator(".pb-picture-card [data-phonics-hint]")).toBeVisible();
});
