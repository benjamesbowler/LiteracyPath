import { expect, test } from "@playwright/test";

import { SOUNDKEY_WORDS } from "../../src/features/soundkeys/content.js";
import { phonicsPictureClue } from "../../src/utils/phonicsPicturePrompts.js";
import { soundKeyPictureClue } from "../../src/components/learn/games/games/soundKeysOctave.js";

for (const [difficulty, width, height] of [["easy", 320, 568], ["medium", 568, 320], ["hard", 1024, 768]]) {
  test(`SoundKeys ${difficulty} keeps a clue with muted sound and blocked art`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route("**/*", route => route.request().resourceType() === "image" ? route.abort() : route.continue());
    await page.goto(`/preview/game-overlay.html?game=soundkeys&difficulty=${difficulty}&sound=0&music=0`);
    await expect(page.locator(".sk-missing-picture")).toBeVisible();
    const id = await page.locator(".sk-stage").getAttribute("data-target");
    await expect(page.locator(".sk-picture-replay")).toHaveAttribute("aria-description", soundKeyPictureClue(id) || phonicsPictureClue(id));
    const prompt = page.locator(".sk-cue h2");
    await expect(prompt).toBeInViewport({ ratio: 0.99 });
    expect(await prompt.innerText()).toContain(soundKeyPictureClue(id) || phonicsPictureClue(id));
    expect(await prompt.innerText()).not.toMatch(new RegExp(`\\b${id}\\b`, "i"));
    await expect(page.locator(".soundkeys-keyboard button").first()).toBeEnabled();
    const retry = page.getByRole("button", { name: "Reload stage art", exact: true });
    const button = await retry.boundingBox();
    const feedback = await page.locator(".sk-feedback").boundingBox();
    expect(button.y >= feedback.y + feedback.height || button.x + button.width <= feedback.x ||
      button.y + button.height <= feedback.y || button.x >= feedback.x + feedback.width).toBe(true);
    const first = SOUNDKEY_WORDS.find(word => word.id === id).tokens[0];
    const wrong = page.locator(`.soundkeys-keyboard button:not([data-token="${first}"])`).first();
    await wrong.click();
    await expect(page.locator("[data-phonics-hint]")).toHaveCount(0);
    await wrong.click();
    const hint = page.locator("[data-phonics-hint]");
    await expect(hint).toBeVisible();
    expect(await hint.innerText()).not.toBe(id);
    const pos = await hint.boundingBox();
    const controls = await page.locator(".sk-actions").boundingBox();
    expect(pos.y + pos.height).toBeLessThan(controls.y);
    await expect(prompt).toContainText(soundKeyPictureClue(id) || phonicsPictureClue(id));
    await page.unroute("**/*");
    await retry.click();
    await expect.poll(() => page.locator(".sk-picture-replay img").evaluateAll(images => images.some(image => image.naturalWidth > 0))).toBe(true);
    await expect(page.locator(".sk-stage")).toHaveAttribute("data-target", id);
  });
}

test("SoundKeys freezes a completed phrase transition while paused", async ({ page }) => {
  await page.clock.install();
  await page.goto("/preview/game-overlay.html?game=soundkeys&sound=0&music=0");
  const stage=page.locator('.sk-stage');
  await expect(stage).toBeVisible({timeout:25000});
  const id=await stage.getAttribute('data-target');
  const tokens=await page.evaluate(async id=>(await import('/src/features/soundkeys/content.js')).SOUNDKEY_WORDS.find(word=>word.id===id).tokens,id);
  for(const token of tokens){
    for(let bank=0;bank<3;bank++){
      const key=page.locator(`.soundkeys-keyboard [data-token="${token}"]`);
      if(await key.count()){await key.click();break;}
      await page.getByRole('button',{name:'Next sound keys',exact:true}).click();
    }
  }
  await expect(stage).toHaveClass(/is-celebrating/);
  await page.keyboard.press('Escape');
  await page.clock.runFor(3000);
  await expect(stage).toHaveAttribute('data-round','0');
  await page.getByRole('button',{name:'Keep playing',exact:true}).click();
  await page.clock.runFor(900);
  await expect(stage).toHaveAttribute('data-round','1');
});
