import { expect, test } from "@playwright/test";

async function visibleEnabledButtonGeometry(reader) {
  return reader.locator("button:not(:disabled)").evaluateAll(buttons => buttons.flatMap(button => {
    const rect = button.getBoundingClientRect();
    const style = getComputedStyle(button);
    if (
      rect.width <= 0
      || rect.height <= 0
      || style.display === "none"
      || style.visibility === "hidden"
      || rect.bottom <= 0
      || rect.top >= window.innerHeight
      || rect.right <= 0
      || rect.left >= window.innerWidth
    ) return [];

    return [{
      bottom: rect.bottom,
      height: rect.height,
      label: button.getAttribute("aria-label") || button.textContent?.trim() || "button",
      left: rect.left,
      right: rect.right,
      top: rect.top,
      width: rect.width
    }];
  }));
}

function expectChildTargetsToFitViewport(controls, viewport) {
  expect(controls.length).toBeGreaterThan(0);
  for (const control of controls) {
    expect(control.width, `${control.label} target width`).toBeGreaterThanOrEqual(56);
    expect(control.height, `${control.label} target height`).toBeGreaterThanOrEqual(56);
    expect(control.left, `${control.label} left edge`).toBeGreaterThanOrEqual(0);
    expect(control.top, `${control.label} top edge`).toBeGreaterThanOrEqual(0);
    expect(control.right, `${control.label} right edge`).toBeLessThanOrEqual(viewport.width + 0.5);
    expect(control.bottom, `${control.label} bottom edge`).toBeLessThanOrEqual(viewport.height + 0.5);
  }
}


test("A2.8 Guided Reading keeps the forward page action primary and groups audio and view controls", async ({ page }, testInfo) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees");

  const reader = page.getByRole("region", { name: /full-screen reader/ });
  const readAloud = reader.getByRole("group", { name: "Read aloud controls" });
  const readPage = readAloud.getByRole("button", { name: "Hear this page", exact: true });
  const progress = reader.getByRole("status", { name: "Reading progress" });
  const viewControls = reader.getByRole("group", { name: "Reader view controls" });

  await expect(readPage).toBeVisible();
  await expect(readPage).toHaveClass(/lp-button-secondary/);
  await expect(readPage).toHaveClass(/guided-read-page-audio/);
  await expect(readPage).not.toHaveClass(/lp-button-primary/);
  await expect(readPage).toHaveAttribute("data-control-priority", "secondary");
  const wholeBook = viewControls.getByRole("button", { name: "Hear the whole book", exact: true, includeHidden: true });
  await expect(wholeBook).not.toBeVisible();
  await viewControls.getByLabel("More reader controls").click();
  await expect(wholeBook).toHaveClass(/lp-button-secondary/);
  await expect(wholeBook).toBeVisible();
  await page.keyboard.press("Escape");

  const nextPage = reader.getByRole("button", { name: "Next page", exact: true });
  await expect(nextPage).toHaveClass(/lp-button-primary/);
  await expect(reader.locator(".lp-button-primary:visible")).toHaveCount(1);

  await expect(progress).toHaveText(/Page 1 of \d+/);
  await expect(progress).toHaveJSProperty("tagName", "P");
  await expect(reader).toHaveClass(/fullscreen/);
  await expect(reader).toHaveClass(/picture-book/);
  await expect(viewControls.getByRole("button", { name: "Back to Books", exact: true })).toHaveClass(/lp-button-secondary/);
  await expect(reader.getByRole("button", { name: "Full screen", exact: true })).toHaveCount(0);
  await expect(reader.locator(".guided-transport")).toHaveScreenshot(
    testInfo.project.name === "mobile" ? "guided-reading-auto-fullscreen-controls-mobile.png" : "guided-reading-auto-fullscreen-controls.png",
    { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01 }
  );
  await page.keyboard.press("ArrowRight");
  await expect(progress).toHaveText(/Page 2 of \d+/);
  await expect(reader.getByRole("group", { name: "Page navigation" })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("teacher discussion support is collapsed, book-specific, and navigates to its visual page", async ({ page }) => {
  await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees&mode=teacher");

  const reader = page.getByRole("region", { name: /Honeybees and Pollination full-screen reader/ });
  const discussion = reader.getByText("Discuss this book", { exact: true }).locator("..");
  await expect(discussion).not.toHaveAttribute("open", "");
  await expect(discussion.getByText("How can one honeybee visit help both its hive and a garden plant?"))
    .not.toBeVisible();

  await discussion.getByText("Discuss this book", { exact: true }).click();
  await expect(discussion).toContainText("How can one honeybee visit help both its hive and a garden plant?");
  await expect(discussion).toContainText("A yellow clump stands out on the bee’s back leg beside the purple flowers.");
  await discussion.getByRole("button", { name: "Look again at page 3" }).click();
  await expect(reader.getByRole("status", { name: "Reading progress" })).toHaveText(/Page 3 of 9/);
});

test("student Guided Reading does not mount or serialize private discussion text", async ({ page }) => {
  await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees");

  await expect(page.getByText("Discuss this book", { exact: true })).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(
    "How can one honeybee visit help both its hive and a garden plant?"
  );
  await expect(page.locator("body")).not.toContainText("A yellow clump stands out on the bee’s back leg beside the purple flowers.");
});

test("child Guided Reading exposes meaningful art, one primary, and 56px targets at supported sizes", async ({ page }) => {
  const cases = [
    { fullscreen: false, height: 953, width: 1467 },
    { fullscreen: false, height: 768, width: 1024 },
    { fullscreen: true, height: 320, width: 568 }
  ];

  for (const viewport of cases) {
    await page.evaluate(() => document.fullscreenElement ? document.exitFullscreen() : undefined);
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/preview/guided-reading-preview.html?book=first-facts-level-a-03-big-and-little");
    await page.evaluate(() => document.fonts.ready);

    const reader = page.getByRole("region", { name: "Big and Little full-screen reader" });
    await expect(reader).toHaveClass(/fullscreen/);

    const pageImage = reader.locator(".guided-page-image");
    await expect(pageImage).toHaveAttribute(
      "alt",
      "A tiny ladybug sits on a leaf near the dog's front paw."
    );
    await expect(reader.getByRole("button", { name: "Hear this page", exact: true }))
      .toHaveClass(/lp-button-secondary/);
    await expect(reader.locator(".lp-button-primary:visible")).toHaveCount(1);

    const controls = await visibleEnabledButtonGeometry(reader);
    expectChildTargetsToFitViewport(controls, viewport);

    const documentGeometry = await page.evaluate(() => ({
      clientHeight: document.documentElement.clientHeight,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth
    }));
    expect(documentGeometry.scrollWidth).toBe(documentGeometry.clientWidth);
    expect(documentGeometry.scrollHeight).toBe(documentGeometry.clientHeight);
  }
});

test("locked Guided Reading opens above child chrome and restores the header on exit", async ({ page }) => {
  for (const viewport of [{height:1024,width:768},{height:668,width:1024}]) {
    await page.setViewportSize(viewport);
    await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees&locked=1");
    const reader = page.getByRole("region", { name: /full-screen reader/ });
    await expect(reader).toHaveClass(/fullscreen/);
    expect(await reader.boundingBox()).toEqual({x:0,y:0,...viewport});
    await expect(page.locator("#root")).toHaveJSProperty("inert", true);
    for (const control of await reader.locator(".guided-transport button:visible").all()) {
      const box = await control.boundingBox();
      const isAbove = await control.evaluate(node => {const r=node.getBoundingClientRect();return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
      expect(isAbove).toBe(true);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
    await reader.getByRole("button", {name:"Back to Books",exact:true}).click();
    await expect(reader).toHaveCount(0);
    await expect(page.locator("#root")).toHaveJSProperty("inert", false);
    await expect(page.locator(".student-session-notice--header")).toContainText("One Guided Reading Book");
  }
});

test("normal child full-book audio ignores stale group-reading state", async ({ page }) => {
  await page.addInitScript(() => {
    window.__guidedReadingPlayCalls = [];
    HTMLMediaElement.prototype.play = function play() {
      window.__guidedReadingLastPlayedAudio = this;
      window.__guidedReadingPlayCalls.push(this.src || this.currentSrc || "");
      return Promise.resolve();
    };
  });
  await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees&stale-group=1");

  const reader = page.getByRole("region", { name: /full-screen reader/ });
  await reader.getByLabel("More reader controls").click();
  const readWholeBook = reader.getByRole("button", { name: "Hear the whole book", exact: true });
  await expect(readWholeBook).toBeVisible();
  await expect(readWholeBook).toBeEnabled();
  await expect(reader.locator(".guided-audio-notice")).toHaveCount(0);
  await readWholeBook.click();
  await expect(reader.getByRole("button", { name: "Stop book", exact: true })).toBeVisible();
  await expect(reader.locator(".guided-audio-notice")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__guidedReadingPlayCalls.length)).toBeGreaterThan(0);
});

test("Read whole book plays every page in order before it finishes", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const BrowserAudio = window.Audio;
    window.__guidedReadingSequenceAudio = [];
    window.__guidedReadingPlayCalls = [];
    window.Audio = function AuditedAudio(src) {
      const audio = new BrowserAudio(src);
      window.__guidedReadingSequenceAudio.push(audio);
      return audio;
    };
    window.Audio.prototype = BrowserAudio.prototype;
    HTMLMediaElement.prototype.play = function play() {
      window.__guidedReadingLastPlayedAudio = this;
      window.__guidedReadingPlayCalls.push(this.src || this.currentSrc || "");
      return Promise.resolve();
    };
  });
  await page.goto("/preview/guided-reading-preview.html?book=level-c-nonfiction-01-bees");

  const reader = page.getByRole("region", { name: /full-screen reader/ });
  const progress = reader.getByRole("status", { name: "Reading progress" });
  const progressText = await progress.textContent();
  const totalPages = Number(progressText?.match(/of (\d+)/)?.[1] || 0);
  expect(totalPages).toBeGreaterThan(1);

  await reader.getByLabel("More reader controls").click();
  await reader.getByRole("button", { name: "Hear the whole book", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__guidedReadingPlayCalls.length)).toBe(1);

  for (let pageNumber = 2; pageNumber <= totalPages; pageNumber += 1) {
    await page.evaluate(() => {
      window.__guidedReadingLastPlayedAudio?.onended?.();
    });
    await expect(progress).toHaveText(`Page ${pageNumber} of ${totalPages}`, { timeout: 10_000 });
    await expect.poll(
      () => page.evaluate(() => window.__guidedReadingPlayCalls.length),
      { timeout: 10_000 }
    ).toBe(pageNumber);
  }

  const playedSources = await page.evaluate(() => window.__guidedReadingPlayCalls);
  expect(new Set(playedSources).size).toBe(totalPages);
  await page.evaluate(() => {
    window.__guidedReadingLastPlayedAudio?.onended?.();
  });
  await reader.getByLabel("More reader controls").click();
  await expect(reader.getByRole("button", { name: "Hear the whole book", exact: true }))
    .toBeVisible({ timeout: 10_000 });
});
