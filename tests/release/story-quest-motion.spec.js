import { test, expect } from "@playwright/test";
import { showStoryQuestCard } from "./helpers/storyQuestShelf.js";
import { storyQuests } from "../../src/data/storyQuests.js";

async function openGarden(page) {
  await page.goto("/preview/child-surfaces.html?surface=story-quests");
  await page.getByRole("button", { name: "Moonwood", exact: true }).click();
  const garden = page.locator(".kg-quest-open").filter({ hasText: "Walking Garden" });
  await (await showStoryQuestCard(page, garden)).click();
  const reader = page.locator(".story-quest-reader");
  for (let i = 0; i < 2; i++) await reader.getByRole("button", { name: "Next", exact: true }).click();
  await expect(reader).toHaveAttribute("data-page-id", "p03_pour_potion");
  return reader;
}

test("motion is on demand, silent and interruptible, and never advances the story", async ({page}) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const clips = [];
  page.on("request", req => { if (req.url().includes("/story-motion/")) clips.push(req.url()); });
  const reader = await openGarden(page);
  const picture = reader.getByRole("button", {name: "Picture", exact: true});
  if (await picture.isVisible()) await picture.click();
  const control = reader.locator(".quest-motion-launch");
  const video = reader.locator("video");
  await expect(control).toHaveAccessibleName("Play scene");
  expect(clips).toHaveLength(0);
  await control.focus();
  await page.keyboard.press("Enter");
  await expect(control).toHaveAccessibleName("Stop scene");
  await expect.poll(() => video.evaluateAll(els => els.some(v => v.muted && v.playsInline && v.currentTime > 0 && v.videoWidth === 1280))).toBe(true);
  await control.click();
  await expect(video).toHaveCount(0);
  await expect(control).toHaveAccessibleName("See it again");
  await control.click();
  await expect(video).toHaveCount(1);
  await expect(video).toHaveCount(0, {timeout: 10000});
  await expect(reader).toHaveAttribute("data-page-id", "p03_pour_potion");
  await control.click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(video).toHaveCount(0);
  await expect(control).toHaveCount(0);
  await reader.getByRole("button", { name: "Next", exact: true }).click();
  await expect(reader).toHaveAttribute("data-page-id", "p04_all_walk");
  await expect(control).toHaveCount(0);
  expect(clips.every(url => url.includes("/spill."))).toBe(true);
});

test("every episode and every animation has a decodable silent insert", async ({page}) => {
  test.setTimeout(120_000);
  const clips = new Set();
  for (const quest of storyQuests) {
    for (const part of new Set(quest.pages.map(p => p.episode || 1))) {
      const ids = quest.pages.filter(p => (p.episode || 1) === part).map(p => p.motion).filter(Boolean);
      expect(ids.length, quest.id).toBeGreaterThan(0);
      ids.forEach(id => clips.add(id));
    }
  }
  await page.goto("/preview/child-surfaces.html?surface=story-quests");
  for (const clip of clips) {
    const values = await page.evaluate(async name => {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      document.body.append(video);
      try {
        video.src = "/story-motion/" + name + ".mp4";
        await video.play();
        return [video.videoWidth, video.videoHeight, video.duration];
      } finally {
        video.pause();
        video.remove();
      }
    }, clip);
    expect(values.slice(0, 2), clip).toEqual([1280, 720]);
    expect(values[2]).toBeGreaterThan(1);
    expect(values[2]).toBeLessThanOrEqual(3.1);
  }
});

test("a reader can experiment, tap twice or use one press without choosing a path", async ({page}) => {
  test.setTimeout(120_000);
  await page.goto("/preview/child-surfaces.html?surface=story-quests");
  await page.getByRole("button", { name: "Moonwood", exact: true }).click();
  await (await showStoryQuestCard(page, page.locator(".kg-quest-open").filter({hasText: "Walking Garden"}))).click();
  const reader = page.locator(".story-quest-reader");
  const button = name => reader.getByRole("button", {name, exact: true});
  const pane = async name => { if (await button(name).isVisible()) await button(name).click(); };
  const answer = reader.locator(".story-quest-play-reveal");
  await button("Next").click();
  await pane("Explore");
  await button("Test a purple drop").click();
  await expect(answer.locator(".quest-feet-grow")).toHaveCount(1);
  await button("Test a water drop").click();
  await expect(answer.locator(".quest-feet-hide")).toHaveCount(1);
  await expect(reader).toHaveAttribute("data-page-id", "p02_recipe");
  for (const choice of ["Next", "Next", "Next", "Follow the little pot", "Next", "Tap the cauldron"]) {
    if (choice !== "Next") await pane("Choose");
    await button(choice).click();
  }
  await pane("Explore");
  await button("Tap the rim").click();
  await expect(answer).toContainText("Tap once more.");
  await expect(button("Hear what you found")).toBeEnabled();
  await button("Tap the rim").click();
  await expect(answer).toContainText("Three pots knock back.");
  await button("Play both taps").click();
  await expect(answer).toContainText("All three pots answer together.");
  await expect(reader).toHaveAttribute("data-page-id", "M0-8");
  await button("Next").click();
  await expect(reader).toHaveAttribute("data-page-id", "M0-9");
});
