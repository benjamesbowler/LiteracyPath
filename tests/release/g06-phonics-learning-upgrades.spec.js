import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus || page.isClosed()) return;
  const audio = await page.evaluate(() => window.__g06Audio ? {
    ...window.__g06Audio,
    live: window.Howler._howls.map(howl => ({ src: howl._src, playing: howl.playing(),
      sounds: howl._sounds.map(sound => ({ id: sound._id, paused: sound._paused, ended: sound._ended })) }))
  } : null).catch(() => null);
  if (audio) await testInfo.attach("recorded-playback-owners", { body: JSON.stringify(audio, null, 2), contentType: "application/json" });
});

async function openBuildWithStalledFinalRecording(page) {
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=2");
  await page.getByRole("button", { name: "at word family, Play", exact: true }).click();
  await expect(page.locator(".cvc-build-step")).toBeVisible();
  await page.evaluate(async () => {
    const { getLetterSoundCue } = await import("/src/components/learn/phonics/cvc/cvcHelpers.js");
    const target = getLetterSoundCue("t", { vowel: "a" }).src;
    window.__g06Audio = { target, events: [] };
    const prototype = window.Howl.prototype;
    const emit = prototype._emit;
    prototype._emit = function (event, id, ...args) {
      const owned = this._src === target;
      if (event === "play") {
        window.__g06Audio.events.push({ event, id, src: this._src, playing: this.playing(id), at: performance.now() });
        // Keep the real decoded recording playing, but withhold its terminal
        // signal to reproduce a playback owner that starts and never settles.
        if (owned) this.loop(true, id);
      }
      if (owned && event === "end") return this;
      if (owned && event === "stop") window.__g06Audio.events.push({ event, id, src: this._src, at: performance.now() });
      return emit.call(this, event, id, ...args);
    };
  });
  for (const letter of ["c", "a", "t"]) {
    await page.getByRole("button", { name: `Choose ${letter}`, exact: true }).first().click();
  }
  await expect.poll(() => page.evaluate(() => window.__g06Audio.events.some(event => event.event === "play" && event.src === window.__g06Audio.target && event.playing))).toBe(true);
}

test("Build cancels a real final recording that starts but never ends and saves supported delivery", async ({ page }) => {
  test.setTimeout(60000);
  await openBuildWithStalledFinalRecording(page);
  const cat = page.locator('[data-practice-question="cvc-build:at:cat"]');
  await expect(cat).toHaveAttribute("data-learning-phase", "receipt");
  await expect(cat.getByLabel("Built parts")).toHaveText("c a t");
  await expect(cat.getByRole("button",{name:"Choose t",exact:true})).toBeDisabled();
  await expect(page.locator('[data-practice-question="cvc-build:at:bat"]')).toBeVisible({timeout:20000});
  expect(await page.evaluate(() => window.__g06Audio.events.some(event => event.event === "stop"))).toBe(true);
  expect(await page.evaluate(() => window.Howler._howls.some(howl => howl._src === window.__g06Audio.target && howl.playing()))).toBe(false);
  await page.evaluate(() => window.Howler.mute(true));
  for (const word of ["bat", "hat"]) {
    const task = page.locator(`[data-practice-question="cvc-build:at:${word}"]`);
    for (const letter of word) await task.getByRole("button", { name: `Choose ${letter}`, exact: true }).click();
  }
  for (const [base,target] of [["cat","bat"],["bat","hat"]]) {
    await page.locator(`[data-practice-question="magic:at:${base}:${target}"]`).getByRole("button", { name: `Choose ${target[0]}`, exact: true }).click();
  }
  await expect(page.getByText("Nest Built!", { exact: true })).toBeVisible();
  const build = await page.evaluate(() => JSON.parse(localStorage.getItem("lp_cvc_progress_child-surface-preview"))?.at?.completions?.at(-1)?.steps.find(step => step.step === "build"));
  expect(build.learningEpisodes[0].feedbackDelivery).toBe("unavailable");
  expect(build.audioDelivery).toBe("unavailable");
  expect(build.supportUsed).toContain("media_unavailable");
  expect(build.independent).toBe(false);
});

test("leaving Build invalidates a started final recording before its timeout", async ({ page }) => {
  test.setTimeout(60000);
  await openBuildWithStalledFinalRecording(page);
  await page.getByRole("button", { name: "Back to words", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Words", exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.Howler._howls.some(howl => howl.playing())), { timeout: 1500 }).toBe(false);
  const plays = await page.evaluate(() => new Set(window.__g06Audio.events.filter(event => event.event === "play").map(event => `${event.src}:${event.id}`)).size);
  await page.waitForTimeout(4500);
  expect(await page.evaluate(() => new Set(window.__g06Audio.events.filter(event => event.event === "play").map(event => `${event.src}:${event.id}`)).size)).toBe(plays);
  expect(await page.evaluate(() => window.Howler._howls.some(howl => howl.playing()))).toBe(false);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("lp_cvc_progress_child-surface-preview"))?.at?.completions?.length || 0)).toBe(0);
});

test("picture replay supersedes the final tile without an automatic blend stealing its owner", async ({ page }) => {
  test.setTimeout(60000);
  await openBuildWithStalledFinalRecording(page);
  const plays = await page.evaluate(() => new Set(window.__g06Audio.events.filter(event => event.event === "play").map(event => `${event.src}:${event.id}`)).size);
  await page.getByRole("button", { name: "Listen again", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.Howler._howls.some(howl => howl._src === window.__g06Audio.target && howl.playing())), { timeout: 1500 }).toBe(false);
  await expect(page.locator('[data-practice-question="cvc-build:at:cat"]')).toHaveAttribute("data-feedback-delivery","interrupted");
  await expect.poll(() => page.evaluate(() => new Set(window.__g06Audio.events.filter(event => event.event === "play").map(event => `${event.src}:${event.id}`)).size)).toBe(plays + 1);
  await expect(page.locator('[data-practice-question="cvc-build:at:bat"]')).toBeVisible();
  await page.waitForTimeout(4500);
  const sources=await page.evaluate(()=>window.__g06Audio.events.filter(event=>event.event==="play").map(event=>event.src));
  expect(sources.slice(plays)).toEqual([expect.stringMatching(/cat/),expect.stringMatching(/bat/)]);
});

test("Word Magic keeps the authored picture and contrast through first and repeated misses", async ({ page }) => {
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=3");
  await page.getByRole("button", { name: "at word family, Play", exact: true }).click();
  const task=page.locator('[data-practice-question="magic:at:cat:bat"]');
  await expect(task.locator(".learning-guided-action")).toHaveCount(2);
  await expect(task.locator("img")).toHaveAttribute("src",/bat/);
  await expect(task).not.toContainText("bat");
  const wrong=task.getByRole("button",{name:"Choose h",exact:true});
  await wrong.click();
  await expect(task).toHaveAttribute("data-learning-phase","teaching");
  await expect(task.locator("[data-phonics-hint]")).toHaveCount(0);
  await wrong.click();
  await expect(task.locator("[data-phonics-hint]")).toHaveText("b");
  await task.getByRole("button",{name:"Choose b",exact:true}).click();
  const transfer=await page.evaluate(()=>JSON.parse(localStorage.getItem("lp_cvc_progress_child-surface-preview:practice-session-v1")).at.checkpoint.task.episode);
  expect(transfer.firstResponse).toMatchObject({selected:"hat",expected:"bat",observedCorrect:false});
  expect(transfer.responses).toHaveLength(1);
  expect(transfer.guidedActions).toHaveLength(1);
  expect(transfer.role).toBe("transfer");
  expect(transfer.expected).not.toBe("bat");
});

test("two-word Word Magic families get a genuine reverse grapheme choice", async ({ page }) => {
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=3");
  await page.getByRole("button", { name: "un word family, Play", exact: true }).click();
  for(const [base,target] of [["sun","bun"],["bun","sun"]]) {
    const task=page.locator(`[data-practice-question="magic:un:${base}:${target}"]`);
    await expect(task.getByRole("button", { name: "Choose s", exact: true })).toBeEnabled();
    await expect(task.getByRole("button", { name: "Choose b", exact: true })).toBeEnabled();
    await task.getByRole("button", { name: `Choose ${target[0]}`, exact: true }).click();
  }
  await expect(page.getByText("Nest Built!", { exact: true })).toBeVisible();
  const completion = await page.evaluate(() => JSON.parse(localStorage.getItem("lp_cvc_progress_child-surface-preview"))?.un?.completions?.at(-1));
  const magic = completion.steps.find(step => step.step === "magic");
  expect(magic.learningEpisodes.map(row=>row.firstResponse.selected)).toEqual(["bun","sun"]);
  expect(magic.supportUsed).toContain("target_grapheme_prompt");
});

async function missPicture(page) {
  const first=page.locator('[data-practice-question="printed-match:A:apple"]');
  await expect(first.locator(".learning-guided-action img")).toHaveCount(3);
  const other=first.locator('.learning-guided-action:not([aria-label="Choose apple"])').first();
  const word=await other.innerText();
  await other.click();
  await expect(first.locator(".learning-teaching-explanation")).toContainText(`${word} starts with ${word[0].toUpperCase()}`);
  await expect(first.locator(".learning-teaching-explanation")).toContainText("apple starts with A");
  return first;
}

test("Match corrections preserve the chosen picture and make the next word available after guidance", async ({ page }) => {
  await page.goto("/preview/child-surfaces.html?surface=phonics&step=3");
  await page.getByRole("button", { name: /^Letter A(?:,|$)/ }).click();
  const first = await missPicture(page);
  await first.getByRole("button", { name: "← Back to question" }).click();
  await expect(first.locator('[aria-pressed=true]')).toBeDisabled();
  await first.getByRole("button",{ name:"Learn together →" }).click();
  await first.getByRole("button", { name: "Match apple", exact: true }).click();
  await expect(page.locator('[data-practice-question="printed-match:A:ant"]')).toBeVisible();
});

test("Listen follows the authored ending contract and keeps picture taps available", async ({ page }) => {
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/preview/child-surfaces.html?surface=phonics&step=2");
  await page.getByRole("button", { name: /^Letter X(?:,|$)/ }).click();

  await expect(page.getByText("Look at each picture. The ending sound is X.", { exact: true })).toBeVisible();
  const cards = page.locator(".phonics-listen-card");
  await expect(cards).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Hear the word fox", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Hear the word fox", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "could not play" })).toBeVisible();
});

for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
  for (const step of [2, 3]) {
    test(`introductory ${step === 2 ? "Listen" : "Match"} pictures and recovery fit ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.route("**/*.mp3", route => route.abort());
      await page.goto(`/preview/child-surfaces.html?surface=phonics&step=${step}`);
      await page.getByRole("button", { name: /^Letter A(?:,|$)/ }).click();
      if (step === 2) {
        await page.getByRole("button", { name: /Replay the/ }).click();
        await expect(page.getByRole("status").filter({ hasText: "could not play" })).toBeVisible();
      } else {
        await missPicture(page);
      }
      const flow = page.locator(".phonics-learning-flow");
      const bounds = await flow.boundingBox();
      for (const element of await flow.locator("button:visible, [role='status']:visible").all()) {
        const box = await element.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(bounds.x - 1);
        expect(box.y).toBeGreaterThanOrEqual(bounds.y - 1);
        expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1);
      }
      const cards = flow.locator(step === 2 ? ".phonics-listen-card" : "[data-guided-model]");
      await expect(cards).toHaveCount(step === 2 ? 4 : 1);
      for (const card of await cards.all()) {
        const image = card.locator("img");
        await expect(image).toBeVisible();
        const picture = await image.boundingBox();
        const label = await card.locator(step===2?".phonics-word-label":"span").boundingBox();
        expect(Math.min(picture.width, picture.height)).toBeGreaterThanOrEqual(44);
        expect(picture.y + picture.height).toBeLessThanOrEqual(label.y + 1);
      }
    });
  }
}

test("Build exposes a bounded supported continuation above the tab bar", async ({ page }) => {
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=1");
  await page.getByRole("button", { name: "at word family, Play", exact: true }).click();

  for (let index = 0; index < 3; index += 1) {
    await page.getByRole("button", { name: "Sound out the word", exact: true }).click();
    await expect(page.locator(".cvc-hear-step")).toHaveAttribute("data-audio-delivery", "unavailable");
    await page.getByRole("button", { name: index===2?"Continue":"Next Word", exact: true }).click();
  }
  await expect(page.locator(".cvc-build-step")).toBeVisible();

  for (const letter of ["c", "a", "t"]) {
    await page.getByRole("button", { name: `Choose ${letter}`, exact: true }).first().click();
  }

  const cat=page.locator('[data-practice-question="cvc-build:at:cat"]');
  await expect(cat).toHaveAttribute("data-learning-phase","receipt");
  const feedback = cat.getByRole("status");
  await expect(feedback).toContainText("still built");
  const feedbackBox=await feedback.boundingBox();
  const tabs = await page.locator(".kg-tabbar").boundingBox();
  expect(feedbackBox.y+feedbackBox.height).toBeLessThanOrEqual(tabs.y + 1);
  await expect(page.locator('[data-practice-question="cvc-build:at:bat"]').getByRole("button",{name:"Choose b",exact:true})).toBeEnabled();
});
