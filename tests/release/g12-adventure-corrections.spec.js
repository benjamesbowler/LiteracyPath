import { expect, test } from "@playwright/test";

const DIFFICULTIES = ["easy", "medium", "hard"];
const profile = "fullscreen-overlay-preview";
test.use({ hasTouch: true });

async function openGame(page, game, difficulty, sound = false) {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto(`/preview/game-overlay.html?game=${game}&difficulty=${difficulty}&sound=${Number(sound)}&music=0`);
  await expect(page.locator("[data-aw-mode]")).toBeVisible();
}

async function saved(page, mode, difficulty = "easy") {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)), `literacy-guide-adventure-world:${profile}:${mode}:${difficulty}`);
}

async function receipt(page, id) {
  return page.evaluate(([key, id]) => JSON.parse(localStorage.getItem(key)).games[id], [`literacy-guide-learn-games:${profile}`, id]);
}

async function matchWord(page) {
  const header = page.locator(".pr-objective strong");
  await expect(header).toHaveText(/^Match “.+”$/);
  return (await header.innerText()).split("“")[1].split("”")[0];
}

async function parcelChoice(page) {
  const parcel = page.locator(".psw-factory-parcel"), bins = page.locator(".psw-factory-chute");
  const word = await parcel.getAttribute("data-word");
  const labels = await bins.evaluateAll(nodes => nodes.map(node => node.dataset.bin));
  expect(labels).toHaveLength(2);
  const target = labels.filter(label => word.startsWith(label)).sort((a, b) => b.length - a.length)[0];
  expect(target).toBeTruthy();
  return { word, parcel, target, correct: bins.nth(labels.indexOf(target)), wrong: bins.nth(1 - labels.indexOf(target)) };
}

// Six crossings, each with six planks. Use the visible supported cue, never
// the saved answer key, and check every placement as well as each rescue.
for (const difficulty of DIFFICULTIES) test(`Word Rescue keeps wrong retries in place and completes an anchored river route at ${difficulty}`, async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openGame(page, "word-rescue", difficulty);
  const scene = page.locator(".pr-rescue");
  for (const name of [".pr-left-bank", ".pr-right-bank", ".pr-word-bridge", ".pr-rescue-friend"]) await expect(scene.locator(name)).toBeVisible();
  const total = (await saved(page, "rescue", difficulty)).roundSet.rescue.length;
  expect(total).toBe(36);
  const first = await matchWord(page);
  await scene.locator(`.pr-answer-plank:not([data-value="${first}"])`).first().tap();
  await expect(scene).toHaveAttribute("data-built", "0");
  expect(await matchWord(page)).toBe(first);
  await expect(scene.locator(".pr-feedback")).toContainText(`Match “${first}”`);
  for (let index = 0; index < total; index++) {
    await expect(scene).toHaveAttribute("data-aw-index", String(index));
    const word = await matchWord(page);
    await page.getByRole("button", { name: `Read ${word} plank`, exact: true }).tap();
    await expect(scene).toHaveAttribute("data-built", String(index + 1));
    const bridge = scene.locator(".pr-bridge-plank.is-built");
    await expect(bridge).toHaveCount(index % 6 + 1);
    await expect(bridge.last()).toHaveText(word);
    const position = await scene.evaluate(node => {
      const hero = node.querySelector(".pr-rescue-hero").getBoundingClientRect();
      const planks = [...node.querySelectorAll(".pr-bridge-plank.is-built")];
      const plank = planks.at(-1).getBoundingClientRect();
      return { x: hero.x + hero.width / 2, left: plank.x, right: plank.right, safe: !!node.querySelector(".pr-rescue-friend.is-safe") };
    });
    expect(position.x).toBeGreaterThanOrEqual(position.left - 2);
    expect(position.x).toBeLessThanOrEqual(position.right + 2);
    expect(position.safe).toBe(index % 6 === 5);
  }
  await expect(page.getByRole("heading", { name: "Word Rescue complete!", exact: true })).toBeVisible();
  const result = await receipt(page, "word-rescue");
  expect(result.plays).toBe(1);
  expect(result.practiceRecord.completions[0].steps).toHaveLength(total);
});

test("Word Rescue resumes known progress, then Start over clears the route", async ({ page }) => {
  await openGame(page, "word-rescue", "easy");
  await page.setViewportSize({ width: 320, height: 568 });
  const scene = page.locator(".pr-rescue");
  const word = await matchWord(page);
  await page.getByRole("button", { name: `Read ${word} plank` }).tap();
  await expect(scene).toHaveAttribute("data-aw-index", "1");
  const first = await saved(page,"rescue");
  expect(first.evidence.firstResponses[0]).toMatchObject({ target: word, response: word, correct: true, independent: false, practiceOnly: true, supportUsed: ["printed_target"], audioDelivery: "unavailable" });
  const second = await matchWord(page);
  await page.reload();
  await page.getByRole("alertdialog").getByRole("button", { name: "Continue", exact: true }).tap();
  await expect(scene).toHaveAttribute("data-built", "1");
  await expect(scene.locator(".pr-bridge-plank.is-built")).toHaveText(word);
  expect(await matchWord(page)).toBe(second);
  expect((await saved(page,"rescue")).evidence).toEqual(first.evidence);
  await page.reload();
  await page.getByRole("alertdialog").getByRole("button", { name: "Start over", exact: true }).tap();
  await expect(scene).toHaveAttribute("data-built", "0");
  await expect(scene.locator(".pr-bridge-plank.is-built")).toHaveCount(0);
});

test("Sound Sort keeps its route paused and settles at the bin under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openGame(page, "sound-sort-factory", "easy");
  const { correct, parcel } = await parcelChoice(page);
  await correct.tap();
  await expect(page.locator(".psw-factory")).toHaveAttribute("data-belt-phase", "correct");
  const item = await parcel.boundingBox(), bin = await correct.boundingBox();
  expect(Math.abs(item.x + item.width / 2 - bin.x - bin.width / 2)).toBeLessThan(28);
  expect(Math.abs(item.y + item.height / 2 - bin.y - bin.height / 2)).toBeLessThan(65);
});

test("Sound Sort pauses an in-flight route until the child resumes", async ({ page }) => {
  await openGame(page, "sound-sort-factory", "easy");
  const scene = page.locator(".psw-factory");
  const { correct, word, parcel } = await parcelChoice(page);
  await correct.tap();
  await expect(scene).toHaveAttribute("data-belt-phase", "correct");
  await page.getByRole("button", { name: "Pause Sound Sort Factory", exact: true }).tap();
  await expect(page.getByRole("dialog", { name: "Sound Sort Factory paused" })).toBeVisible();
  const held = await parcel.boundingBox();
  await page.waitForTimeout(1900);
  expect(await parcel.boundingBox()).toEqual(held);
  await expect(scene).toHaveAttribute("data-belt-phase", "correct");
  await page.getByRole("button", { name: "Resume game", exact: true }).tap();
  await expect(scene).toHaveAttribute("data-belt-phase", "idle");
  await expect(scene).toHaveAttribute("data-aw-index", "1");
  await expect(parcel).not.toHaveAttribute("data-word", word);
  expect((await saved(page, "sort")).evidence.firstResponses).toHaveLength(1);
});

for (const difficulty of DIFFICULTIES) test(`Sound Sort uses fixed native bin endpoints and a rejected route before retry at ${difficulty}`, async ({ page }) => {
  test.setTimeout(180_000);
  await openGame(page, "sound-sort-factory", difficulty);
  const scene = page.locator(".psw-factory");
  const total = (await saved(page, "sort", difficulty)).roundSet.sort.items.length;
  expect(total).toBe({ easy: 16, medium: 24, hard: 32 }[difficulty]);
  for (let index = 0; index < total; index++) {
    await expect(scene).toHaveAttribute("data-aw-index", String(index));
    const { correct, wrong, target, parcel, word } = await parcelChoice(page);
    if (!index) {
      const anchor = await page.locator(".psw-parcel-anchor").boundingBox();
      await wrong.tap();
      await expect(scene).toHaveAttribute("data-belt-phase", "wrong-out");
      await expect(scene).toHaveAttribute("data-belt-phase", "idle");
      await expect(scene.locator(".psw-feedback")).toContainText(`${word} starts with ${target}`);
      await expect(scene.locator(".psw-feedback")).not.toContainText("Listen");
      await expect(parcel).toHaveAttribute("data-word", word);
      expect(await page.locator(".psw-parcel-anchor").boundingBox()).toEqual(anchor);
    }
    await correct.tap();
    await expect(scene).toHaveAttribute("data-belt-phase", "correct");
    if (index < total - 1) {
      await expect(scene).toHaveAttribute("data-belt-phase", "idle");
      await expect(parcel).not.toHaveAttribute("data-word", word);
    }
  }
  await expect(page.getByRole("heading", { name: "Sound Sort Factory complete!", exact: true })).toBeVisible();
  const result = await receipt(page, "sound-sort-factory");
  expect(result.plays).toBe(1);
  expect(result.practiceRecord.completions[0].steps).toHaveLength(total);
});

test("last-frame Rescue retry retains its first wrong answer, reward and saved result on close", async ({page}) => {
  test.setTimeout(240_000);
  await openGame(page,"word-rescue","easy");
  const scene = page.locator(".pr-rescue");
  const total = (await saved(page,"rescue")).roundSet.rescue.length;
  for (let index = 0; index < total; index++) {
    await expect(scene).toHaveAttribute("data-aw-index",String(index));
    const word = await matchWord(page);
    if (index === total - 1) {
      await page.locator(`.pr-answer-plank:not([data-value="${word}"])`).first().tap();
      await page.getByRole("button", { name: `Read ${word} plank` }).dblclick();
    } else await page.getByRole("button", { name: `Read ${word} plank` }).press("Enter");
  }
  const held = await saved(page, "rescue");
  expect(held.accepted).toBe(true);
  expect(held.planks).toBe(total);
  expect(held.score).toBe(total * 20);
  expect(held.evidence.firstResponses.at(-1).correct).toBe(false);
  await expect(page.getByRole("heading", { name: "Word Rescue complete!" })).toBeVisible();
  const result = await receipt(page,"word-rescue");
  expect(result.plays).toBe(1);
  expect(result.stars).toBe(2);
  expect(result.practiceRecord.completions[0].steps.at(-1).correct).toBe(false);
  expect(result.practiceRecord.completions[0].assistedRetries).toHaveLength(1);
  await expect(page.locator(".lg-game-player-header")).toHaveAttribute("inert", "");
  await page.getByRole("button",{name:"Back to Arcade", exact:true}).tap();
  await expect(page.getByRole("status")).toHaveText("Closed Word Rescue");
  expect((await receipt(page,"word-rescue")).plays).toBe(1);
});

test("shared Adventure completion still finishes Letter Garden and saves at its final change",async({page})=>{
  test.setTimeout(180_000);
  await openGame(page,"letter-garden","easy");
  const stage = page.locator(".pb-garden");
  const total = (await saved(page,"garden")).roundSet.garden.length;
  expect(total).toBe(26);
  for (let i=0; i<total; i++) {
    await expect(stage).toHaveAttribute("data-aw-index",String(i));
    const word = await stage.getAttribute("data-target"), index = Number(await stage.getAttribute("data-change-index"));
    await expect(page.locator("[data-seed=q]")).toHaveCount(0);
    await page.getByRole("button",{name:`Plant ${word[index]}`,exact:true}).tap();
    await expect(stage).toHaveAttribute("data-built",String(i+1));
  }
  expect((await saved(page,"garden")).accepted).toBe(true);
  await expect(page.getByRole("heading",{name:"Letter Garden complete!",exact:true})).toBeVisible();
  expect((await receipt(page,"letter-garden")).plays).toBe(1);
});

test("Rescue reveals a printed target when recorded audio fails", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () { return Promise.reject(new Error("offline audio")); };
    window.syntheticCalls = 0;
    window.speechSynthesis.speak = () => { window.syntheticCalls += 1; };
  });
  await page.route("**/*.mp3*", route => route.abort());
  await openGame(page, "word-rescue", "easy", true);
  const word = await matchWord(page);
  await page.getByRole("button", { name: `Read ${word} plank` }).tap();
  await expect(page.locator(".pr-rescue")).toHaveAttribute("data-built", "1");
  expect((await saved(page,"rescue")).evidence.firstResponses[0]).toMatchObject({ response: word, correct: true, independent: false, practiceOnly: true });
  expect(await page.evaluate(() => window.syntheticCalls)).toBe(0);
});

test("conveyor words and separate bins remain readable at all small-screen sizes", async ({ page }) => {
  await openGame(page, "sound-sort-factory", "medium");
  const { wrong, word } = await parcelChoice(page);
  await wrong.tap();
  await expect(page.locator(".psw-feedback")).toContainText(word);
  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 320 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.locator(".psw-factory").evaluate(scene => {
      const plain = element => { const r = element.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; };
      const item = scene.querySelector(".psw-feedback");
      const range = document.createRange(); range.selectNodeContents(item);
      return { scene: plain(scene), word: plain(range), item: plain(item), bins: [...scene.querySelectorAll(".psw-factory-chute")].map(button => ({ ...plain(button), reachable: button.contains(document.elementFromPoint(button.getBoundingClientRect().x + button.clientWidth / 2, button.getBoundingClientRect().y + button.clientHeight / 2)) })) };
    });
    expect(geometry.item.x).toBeGreaterThanOrEqual(geometry.scene.x);
    expect(geometry.word.x).toBeGreaterThanOrEqual(geometry.item.x);
    expect(geometry.word.right).toBeLessThanOrEqual(geometry.item.right);
    expect(geometry.word.bottom).toBeLessThanOrEqual(geometry.item.bottom);
    expect(geometry.bins[1].x - geometry.bins[0].right).toBeGreaterThanOrEqual(8);
    for (const bin of geometry.bins) {
      expect(bin.w).toBeGreaterThanOrEqual(56); expect(bin.h).toBeGreaterThanOrEqual(56);
      expect(bin.reachable).toBe(true); expect(bin.bottom).toBeLessThanOrEqual(viewport.height);
    }
  }
});
