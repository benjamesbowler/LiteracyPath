import { expect, test } from "@playwright/test";

import { GAME_LIST } from "../../src/data/learnGamesData.js";
import { localProgressStorageKey } from "../../src/utils/progressKeys.js";
import { baseQuestState } from "../../src/utils/questProgress.js";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Element.prototype, "requestFullscreen", {
      configurable: true,
      value: async () => {}
    });
  });
});

async function dismissActiveGameOnboarding(page) {
  await page.locator(".lg-game-loading").waitFor({ state: "hidden", timeout: 15_000 });
  const onboarding = page.getByRole("dialog", { name: /^How to play / }).last();
  await onboarding.waitFor({ state: "visible", timeout: 1_000 }).catch(() => {});
  if (!await onboarding.isVisible().catch(() => false)) return;
  const startButton = onboarding.getByRole("button").first();
  if (await startButton.isVisible().catch(() => false)) {
    await startButton.click();
  } else {
    await onboarding.click({ position: { x: 12, y: 12 } });
  }
  await expect(onboarding).toBeHidden();
}

async function holdRenderedSceneForChromeChecks(page) {
  // The real engine and any onboarding have already loaded. Hold only its
  // frame clock while checking header state, so software-GL trace captures do
  // not consume the shared 30s test budget. Native media and UI clicks remain
  // live; gameplay, countdown and pause tests exercise the running renderer.
  await expect.poll(() => page.evaluate(() => typeof window.__arcadePreviewSnapshot), {
    message: "the real engine must publish its API before holding its frame clock"
  }).toBe("function");
  const stoppedAt = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: stoppedAt });
  await page.clock.pauseAt(new Date("2026-01-02T00:00:00Z"));
}

test("A2.10 every Sound Seekers fullscreen surface exposes its active name", async ({ page }) => {
  const surfaces = [
    { query: "view=creator", name: "Change your book character", close: "Close Change your book character" },
    { query: "view=map", name: "Trail map" },
    { query: "view=post", name: "Trading Post" },
    { query: "view=world&stop=s1&display=2d&active=0", name: "Hollow Tree trail" },
    { query: "view=ceremony&stop=s1&display=2d&motion=reduce", name: "Hollow Tree reward" }
  ];

  for (const surface of surfaces) {
    await page.goto(`/preview/quest.html?sound=0&adapt=0&${surface.query}`);
    const dialog = page.locator(".q-root[role='dialog']");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog).toHaveAttribute("aria-label", surface.name);
    await expect(dialog).toHaveAttribute("data-surface-name", surface.name);
    if (surface.close) {
      await expect(dialog.getByRole("button", { name: surface.close, exact: true })).toBeVisible();
    }
  }
});

test("A2.10 fresh book-character creation names the close control from the visible surface", async ({ page }) => {
  await page.addInitScript(({ key, state }) => {
    localStorage.setItem(key, JSON.stringify(state));
  }, {
    key: localProgressStorageKey("phonics_quest", "preview"),
    state: baseQuestState()
  });
  await page.goto("/preview/quest.html?view=creator&resume=1&sound=0");
  const dialog = page.getByRole("dialog", { name: "Choose your book character", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close Choose your book character", exact: true })).toBeVisible();
});

for (const game of GAME_LIST) {
  test(`A2.10 ${game.title} overlay and quit prompt use the game title`, async ({ page }) => {
    await page.goto(`/preview/game-overlay.html?game=${encodeURIComponent(game.id)}`);
    const dialog = page.getByRole("dialog", { name: game.title, exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog).toHaveAttribute("data-surface-name", game.title);

    const close = dialog.getByRole("button", { name: `Close ${game.title}`, exact: true });
    await expect(close).toBeVisible();
    await dismissActiveGameOnboarding(page);
    if (game.id === "star-gallery") await holdRenderedSceneForChromeChecks(page);
    await close.click();
    await expect(page.getByRole("alertdialog", { name: `Quit ${game.title}`, exact: true })).toBeVisible();
  });
}

test("A2.10 resume prompt also derives its name from the active game", async ({ page }) => {
  const game = GAME_LIST.find(item => item.id === "rocket-run");
  await page.goto(`/preview/game-overlay.html?game=${encodeURIComponent(game.id)}&resume=1`);
  await expect(page.getByRole("dialog", { name: game.title, exact: true })).toBeVisible();
  const prompt = page.getByRole("alertdialog", { name: `Resume ${game.title}`, exact: true });
  await expect(prompt).toBeVisible();
  await prompt.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(prompt).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__arcadePreviewSnapshot?.()?.round)).toBe(1);
});

async function openAudioControls(page) {
  await page.getByRole("button", { name: "Open game controls", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Game controls", exact: true })).toBeVisible();
}

test("game music can be muted without disabling spoken audio", async ({ page }) => {
  const game = GAME_LIST.find(candidate => candidate.id === "sound-racer") || GAME_LIST[0];
  await page.goto(`/preview/game-overlay.html?game=${encodeURIComponent(game.id)}&sound=1`);
  await dismissActiveGameOnboarding(page);
  await openAudioControls(page);
  await page.getByRole("button", { name: "Turn music on", exact: true }).click();

  const spokenAudio = page.getByRole("button", { name: "Turn spoken audio and game sounds off", exact: true });
  const music = page.getByRole("button", { name: "Turn music off; spoken audio stays on", exact: true });
  await expect(spokenAudio).toHaveAttribute("aria-pressed", "true");
  await expect(music).toHaveAttribute("aria-pressed", "true");

  await music.click();
  await expect(page.getByRole("button", { name: "Turn music on", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(spokenAudio).toHaveAttribute("aria-pressed", "true");

  await spokenAudio.click();
  await expect(page.getByRole("button", { name: "Turn spoken audio and game sounds on", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "Turn music on", exact: true })).toHaveAttribute("aria-pressed", "false");
});

for (const gameId of ["sound-racer", "sound-beat"]) {
  test(`${gameId} starts with music off and permits opt-in without muting speech`, async ({ page }) => {
    await page.addInitScript(() => {
      window.__musicPlayCalls = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        if (this.src.includes("/music/")) window.__musicPlayCalls.push(this.src);
        return play.apply(this, args);
      };
    });
    await page.goto(`/preview/game-overlay.html?game=${gameId}&sound=1`);
    await dismissActiveGameOnboarding(page);
    await openAudioControls(page);
    const speech = page.getByRole("button", { name: "Turn spoken audio and game sounds off", exact: true });
    await expect(page.getByRole("button", { name: "Turn music on", exact: true })).toHaveAttribute("aria-pressed", "false");
    await expect(speech).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => window.__musicPlayCalls)).toEqual([]);
    await page.getByRole("button", { name: "Turn music on", exact: true }).click();
    await expect(page.getByRole("button", { name: "Turn music off; spoken audio stays on", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(speech).toHaveAttribute("aria-pressed", "true");
  });
}
