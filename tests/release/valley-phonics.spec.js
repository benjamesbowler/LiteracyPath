import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });
const read = page => page.evaluate(() => window.__arcadePreviewSnapshot());
async function open(page, id) {
  await page.addInitScript(game => localStorage.setItem("lp-arcade-onboarded-v1:" + game, "1"), id);
  await page.goto("/preview/game-overlay.html?game=" + id + "&difficulty=easy&sound=0&music=0");
  await page.waitForFunction(() => window.__arcadePreviewSnapshot?.());
}

test("Word Rescue only records deliberate plank drops, marks differences and preserves the route", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "word-rescue");
  const scene = page.locator(".pr-rescue");
  const target = (await page.locator(".pr-objective strong").innerText()).split("“")[1].split("”")[0];
  const chosen = page.getByRole("button", { name: "Read " + target + " plank" });
  const wrong = scene.locator('.pr-answer-plank:not([data-value="' + target + '"])').first();
  const before = await read(page);
  const box = await chosen.boundingBox();
  await page.mouse.move(box.x + 22, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + 24, box.y - 47, { steps: 5 });
  await page.mouse.up();
  expect((await read(page)).evidence).toEqual(before.evidence);
  expect((await read(page)).wrongs).toBe(before.wrongs);
  await page.locator(".pr-next-place").tap();
  const destination = await page.locator(".pr-next-place").textContent();
  await wrong.tap();
  await expect(wrong.locator("mark").first()).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Continue", exact: true }).tap();
  await expect(page.locator(".pr-next-place")).toHaveText(destination);
  await chosen.dragTo(page.locator(".pr-word-bridge"));
  await expect(scene).toHaveAttribute("data-built", "1");
  const saved = await read(page);
  expect(saved.evidence.firstResponses).toHaveLength(1);
  expect(saved.evidence.assistedRetries).toHaveLength(1);
});

test("SoundKeys stores the instrument, trades duet roles, and never reports a Pal as a pupil", async ({ page }) => {
  test.setTimeout(60000);
  await open(page, "soundkeys");
  await page.getByRole("button", { name: "Band", exact: true }).click();
  await page.getByRole("button", { name: /Reeds/ }).click();
  await page.getByRole("button", { name: "Duet with a Pal", exact: true }).click();
  await expect(page.locator('.soundkeys-token-row [data-model="true"]')).toHaveCount(1);
  const first = await read(page);
  expect(first.tokens).toEqual(first.target.tokens.slice(0, 1));
  expect(first.evidence.firstResponses).toHaveLength(0);
  expect(first.evidence.models).toHaveLength(1);
  await page.reload();
  await page.getByRole("button", { name: "Continue", exact: true }).tap();
  await page.waitForFunction(() => window.__arcadePreviewSnapshot?.()?.tokens.length === 1);
  expect((await read(page)).voice).toBe("reeds");
  for (const token of first.target.tokens.slice(1)) await page.getByRole("button", { name: "Play " + token, exact: true }).tap();
  await page.waitForFunction(() => window.__arcadePreviewSnapshot().round === 1);
  const next = await read(page);
  expect(next.evidence.completions[0]).toMatchObject({ supported: true, practiceOnly: true });
  expect(next.evidence.firstResponses).toHaveLength(2);
  expect(next.tokens).toEqual([]);
  const key = page.getByRole("button", { name: "Play " + next.target.tokens[0], exact: true });
  const number = await key.locator("small").innerText();
  await page.locator(".lg-game-player-main").focus();
  await page.keyboard.press(number);
  await expect.poll(async () => (await read(page)).tokens).toEqual(next.target.tokens.slice(0, 2));
  const swapped = await read(page);
  expect(swapped.evidence.models.at(-1)).toMatchObject({ round: 1, unit: 1, token: next.target.tokens[1] });
  expect(swapped.evidence.firstResponses).toHaveLength(3);
  await page.getByRole("button", { name: "Pause SoundKeys", exact: true }).click();
  expect((await read(page)).pressed).toEqual([]);
});

test("Blend holds the ending still in a wrong join and a repaired join", async ({ page }) => {
  await open(page, "blend-and-build");
  const sign = page.locator(".pb-rime");
  const ending = await sign.textContent();
  const target = await page.locator(".pb-stage").getAttribute("data-target");
  const expected = target.slice(0, -ending.length);
  const before = await sign.boundingBox();
  await page.locator('[data-onset]:not([data-onset="' + expected + '"])').first().tap();
  await expect(page.locator(".pb-family-display img")).toBeVisible();
  expect((await sign.boundingBox()).x).toBeCloseTo(before.x, 0);
  await page.getByRole("button", { name: "Join " + expected + " to " + ending, exact: true }).tap();
  await expect(page.locator(".pb-blended-word")).toHaveText(target);
  expect((await sign.boundingBox()).x).toBeCloseTo(before.x, 0);
  expect((await sign.boundingBox()).y).toBeCloseTo(before.y, 0);
});

test("Factory routes to the selected mouth and unrolls only after a decision", async ({ page }) => {
  await open(page, "sound-sort-factory");
  const initial = await read(page);
  const item = initial.roundSet.sort.items[0];
  await expect(page.locator(".psw-letters")).toHaveCount(0);
  await expect(page.locator(".psw-pipes path[d]")).toHaveCount(2);
  await page.getByRole("button", { name: "Sort into " + item.bin + " chute" }).tap();
  await expect(page.locator(".psw-letters mark")).toHaveText(item.bin);
  await expect(page.locator(".psw-pipes path.is-routed")).toHaveCount(1);
});
