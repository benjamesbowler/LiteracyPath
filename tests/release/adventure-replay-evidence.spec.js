import { expect, test } from "@playwright/test";
import { getLedaWordAudioPath } from "../../src/data/ledaProductionAudio.js";

test.use({ hasTouch: true });
test.describe.configure({ timeout: 60_000 });

const practice = { practiceOnly: true, independent: false };
const games = [
  { id: "letter-garden", mode: "garden", title: "Letter Garden", points: 16 },
  { id: "word-rescue", mode: "rescue", title: "Word Rescue", points: 20 }
];

function saved(page, mode) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)), `literacy-guide-adventure-world:fullscreen-overlay-preview:${mode}:easy`);
}

async function open(page, game, sound) {
  await page.goto(`/preview/game-overlay.html?game=${game.id}&difficulty=easy&sound=${Number(sound)}&music=0`);
  await expect(page.locator("[data-aw-mode]")).toHaveAttribute("data-aw-mode", game.mode);
}

async function controls(page, mode, index = 0) {
  await expect(page.locator("[data-aw-mode]")).toHaveAttribute("data-aw-index", String(index));
  const round = (await saved(page, mode)).roundSet[mode][index];
  const button = name => page.getByRole("button", { name, exact: true });
  return {
    src: getLedaWordAudioPath(round.word),
    hear: page.locator('button[aria-label="Hear target word"]'),
    wrong: mode === "garden" ? button(`Plant ${round.sourceWord[round.changeIndex]}`)
      : page.locator(`.pr-answer-plank:not([data-value="${round.word}"])`).first(),
    correct: mode === "garden" ? button(`Plant ${round.word[round.changeIndex]}`) : button(`Read ${round.word} plank`)
  };
}

// Observe natural media endings independently of the engine's evidence.
// Only the failure and interruption cases substitute a play() outcome.
async function observeTarget(page, src) {
  await page.evaluate(path => {
    const play = HTMLMediaElement.prototype.play;
    const observed = new WeakSet();
    const probe = window.replayProbe = { ended: 0, plays: 0 };
    const target = new URL(path, location.href).href;
    HTMLMediaElement.prototype.play = function () {
      if (this.src !== target) return play.call(this);
      probe.plays++;
      if (probe.failure) return Promise.reject(new Error("Playback rejected"));
      if (probe.stall) return new Promise(() => {});
      if (!observed.has(this)) {
        observed.add(this);
        this.addEventListener("ended", () => { if (this.src === target) probe.ended++; });
      }
      return play.call(this);
    };
  }, src);
}

// WebKit may block the opening prompt. In that case Word Rescue offers
// printed matching and correctly skips automatic coaching. Establish that
// the target played before simulating a failure of the subsequent replay.
async function hearTarget(page, { src, hear }) {
  await observeTarget(page, src);
  await hear.tap();
  await expect.poll(() => page.evaluate(() => window.replayProbe.ended)).toBe(1);
}

async function verifyRetry(page, game, audioDelivery, index = 0) {
  const result = await saved(page, game.mode);
  expect(result.score).toBe((index + 1) * game.points);
  expect(result.evidence.firstResponses).toHaveLength(index + 1);
  expect(result.evidence.firstResponses[index]).toMatchObject({ ...practice, round: index, correct: false });
  expect(result.evidence.assistedRetries).toHaveLength(index + 1);
  const retry = result.evidence.assistedRetries[index];
  expect(retry).toMatchObject({ ...practice, round: index, attempts: 1, audioDelivery });
  expect(retry.supportUsed.includes("target_replay")).toBe(audioDelivery === "delivered");
  if (game.mode === "garden") expect(retry.supportUsed).toContain("unchanged_source_letters");
  return result.evidence.firstResponses[index];
}

for (const game of games) {
  test(`${game.title} muted retries keep visual support without claiming speech`, async ({ page }) => {
    await open(page, game, false);
    const { hear, wrong, correct } = await controls(page, game.mode);
    await expect(hear).toBeDisabled();
    await wrong.tap();
    await correct.tap();
    const first = await verifyRetry(page, game, "unavailable");
    expect(first.audioDelivery).toBe("unavailable");
    expect(first.supportUsed).toContain(game.mode === "garden" ? "picture_cue" : "printed_target");
  });

  test(`${game.title} only credits an actual replay after the first mistake`, async ({ page }) => {
    await open(page, game, true);
    const round = await controls(page, game.mode);
    await hearTarget(page, round);
    await round.wrong.tap();
    await round.correct.tap();
    const first = await verifyRetry(page, game, "not_requested");
    expect(first.audioDelivery).toBe("delivered");

    const next = await controls(page, game.mode, 1);
    await observeTarget(page, next.src);
    await next.wrong.tap();
    await expect.poll(async () => (await saved(page, game.mode)).retryAudio?.delivery).toBe("delivered");
    expect(await page.evaluate(() => window.replayProbe.ended)).toBe(1);
    await page.reload();
    await page.getByRole("alertdialog").getByRole("button", { name: "Continue", exact: true }).tap();
    await next.correct.tap();
    await verifyRetry(page, game, "delivered", 1);
  });

  test(`${game.title} excludes failed, interrupted and cancelled coaching`, async ({ page }) => {
    await open(page, game, true);
    const first = await controls(page, game.mode);
    await hearTarget(page, first);
    await page.evaluate(() => { window.replayProbe.failure = true; });
    await first.wrong.tap();
    await expect.poll(async () => (await saved(page, game.mode)).retryAudio?.delivery).toBe("failed");
    await first.correct.tap();
    expect((await verifyRetry(page, game, "failed")).audioDelivery).toBe("delivered");

    const second = await controls(page, game.mode, 1);
    await hearTarget(page, second);
    await page.evaluate(() => { window.replayProbe.stall = true; });
    await second.wrong.tap();
    await expect.poll(async () => (await saved(page, game.mode)).retryAudio?.delivery).toBe("requested");
    await page.getByRole("button", { name: "Turn spoken audio and game sounds off" }).tap();
    await second.correct.tap();
    expect((await verifyRetry(page, game, "interrupted", 1)).audioDelivery).toBe("delivered");

    const third = await controls(page, game.mode, 2);
    await page.getByRole("button", { name: "Turn spoken audio and game sounds on" }).tap();
    await third.wrong.tap();
    await page.getByRole("button", { name: `Pause ${game.title}` }).tap();
    await page.getByRole("button", { name: "Resume game" }).tap();
    await hearTarget(page, third);
    expect(await page.evaluate(() => window.replayProbe.plays)).toBe(1);
    await third.correct.tap();
    await verifyRetry(page, game, "delivered", 2);
  });
}
