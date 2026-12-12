import { expect, test } from "@playwright/test";
import { showStoryQuestCard, showStoryQuestReaderPane } from "./helpers/storyQuestShelf.js";

test("Shy's snail routes preserve materials, audible choices and the ending illustration", async ({ page }) => {
  test.setTimeout(180_000);
  const runtimeErrors = [];
  page.on("pageerror", error => runtimeErrors.push(error.message));
  await page.goto("/preview/child-surfaces.html?surface=story-quests");
  await page.getByRole("button", { name: "Dino", exact: true }).click();
  const card = await showStoryQuestCard(page, page.locator(".kg-quest-open").filter({ hasText: "Shy’s Snail Trail" }));
  await expect(card.locator("img")).toHaveAttribute("src", /covers\/shy-snail-trail\.webp/);
  await card.click();
  const reader = page.locator(".story-quest-reader");
  await expect(reader).toHaveAttribute("data-page-id", "p01_start");
  await expect(reader.getByRole("button", { name: "Hear the story", exact: true })).toBeEnabled();
  await showStoryQuestReaderPane(reader, "Choose");
  await reader.getByRole("button", { name: "Hear choice: Offer a leaf", exact: true }).click();
  await expect(reader).toHaveAttribute("data-page-id", "p01_start");
  await reader.getByRole("button", { name: "Offer a leaf", exact: true }).click();
  await expect(reader).toContainText("The leaf tips under the snail.");
  async function follow(label, nextPageId) {
    await showStoryQuestReaderPane(reader, "Choose");
    await reader.getByRole("button", { name: label, exact: true }).click();
    await expect(reader).toHaveAttribute("data-page-id", nextPageId);
  }
  for (const next of ["leaf_hide", "leaf_shadow", "p03_moss", "p04_moss_dots", "p04_moss_strip", "p05_moss"]) {
    await follow("Next", next);
  }
  await follow("Bend down low", "fern_low");
  await follow("Next", "p06_fern_ending");
  await expect(reader).toContainText("One feeler peeks past Shy’s foot.");
  await expect(reader.locator(".story-quest-position")).toHaveText("Scene 10");
  const endingImage = await reader.locator(".story-quest-image").getAttribute("src");
  await showStoryQuestReaderPane(reader, "Choose");
  await reader.getByRole("button", { name: "Finish", exact: true }).click();
  await expect(reader.locator(".story-quest-position")).toHaveText("The end");
  await showStoryQuestReaderPane(reader, "Picture");
  await expect(reader.locator(".story-quest-image")).toBeVisible();
  await expect(reader.locator(".story-quest-image")).toHaveAttribute("src", endingImage);
  await showStoryQuestReaderPane(reader, "Read");
  await expect(reader).toContainText("One feeler peeks past Shy’s foot.");
  await showStoryQuestReaderPane(reader, "Replay");
  await reader.getByRole("button", { name: "Read again", exact: true }).click();
  await expect(reader).toHaveAttribute("data-page-id", "p01_start");
  await showStoryQuestReaderPane(reader, "Choose");
  await reader.getByRole("button", { name: "Lay a twig", exact: true }).click();
  for (const next of ["p03_bark", "twig_edge", "twig_wedge", "twig_wait", "p04_bark_steps", "p05_bark"]) {
    await follow("Next", next);
  }
  await follow("Make a ramp", "log_door");
  await follow("Next", "log_roof");
  await follow("Next", "log_window_end");
  await expect(reader).toContainText("The snail rests at the log door.");
  await expect(reader.locator(".story-quest-position")).toHaveText("Scene 11");
  await showStoryQuestReaderPane(reader, "Picture");
  await expect(reader.locator(".story-quest-image")).toHaveAttribute("src", /snail\/log_window_end\.webp/);
  expect(runtimeErrors).toEqual([]);
});
