import { expect, test } from "@playwright/test";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { tokenizeReadingText } from "../../src/utils/guidedReading/textMetrics.js";
import { STUDENT_BOOK_TITLE_AUDIO } from "../../src/data/generated/studentBookTitleAudio.generated.js";
import { normalizeLedaAudioText } from "../../src/data/normalizeLedaAudioText.js";

test.skip(({ browserName, hasTouch }) => browserName !== "webkit" || !hasTouch,
  "Run npm run check:ipad-workflows for WebKit touch emulation.");

test("teacher word search finds every exact contraction with either apostrophe", async ({ page }) => {
  const books = getRuntimeGuidedReadingBooks();
  const expected = term => books.flatMap(book => {
    const count = book.pages.flatMap(p => tokenizeReadingText(p.text || p.pageText))
      .filter(word => word.toLowerCase().replace(/’/g, "'") === term).length;
    return count ? [`${book.title} × ${count}`] : [];
  }).sort();
  const contractions = expected("let's");
  const plain = expected("lets");
  expect(contractions.length).toBeGreaterThan(0);
  expect(plain).not.toEqual(contractions);

  await page.goto("/preview/guided-reading-preview.html?mode=class&library");
  const search = page.getByRole("searchbox", { name: "Search books for a word", exact: true });
  const results = () => page.locator(".guided-word-search-results .guided-book-card").evaluateAll(cards =>
    cards.map(card => {
      const title = card.querySelector(".guided-book-title").textContent;
      const count = card.querySelector(".guided-word-search-count").textContent.match(/× (\d+)$/)?.[1];
      return `${title} × ${count}`;
    }).sort());

  await search.tap();
  await search.pressSequentially("let's");
  await expect.poll(results).toEqual(contractions);
  await search.fill("");
  await page.keyboard.insertText("let’s");
  await expect(search).toHaveValue("let’s");
  await expect.poll(results).toEqual(contractions);
  await search.fill("LET’S, let's");
  await expect.poll(results).toEqual(contractions);
  await search.fill("can’t");
  await expect.poll(results).toEqual(expected("can't"));
  await search.fill("lets");
  await expect.poll(results).toEqual(plain);
});

test("child title search accepts either apostrophe and keeps the printed title", async ({ page }) => {
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  for (const [query, title] of [
    ["bouncy won’t", "Bouncy Won't Stop"],
    ["sam's sock", "Sam’s Sock Puppet"]
  ]) {
    await page.getByRole("button", { name: "Find a book", exact: true }).tap();
    await page.getByRole("button", { name: "Find by title", exact: true }).tap();
    await page.getByRole("searchbox", { name: "Book title", exact: true }).fill(query);
    const show = page.getByRole("button", { name: "See 1 book", exact: true });
    await expect(show).toBeVisible();
    await show.tap();
    await expect(page.locator(".kg-book-card .kg-book-title")).toHaveText(title);
  }
});

test("Books speaks its recommended title, restarts on repeat and stops on exit", async ({ page }) => {
  await page.addInitScript(() => {
    const originalPlay = HTMLMediaElement.prototype.play;
    window.shelfPlaybacks = [];
    HTMLMediaElement.prototype.play = function (...args) {
      window.shelfPlaybacks.push({ element: this, path: new URL(this.src || location.href).pathname });
      return originalPlay.apply(this, args);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Try for free", exact: true }).tap();
  await page.getByRole("button", { name: "Start playing", exact: true }).tap();
  const chooser = page.getByRole("dialog", { name: "Choose your Little Literacy Guide" });
  if (await chooser.isVisible()) await chooser.getByRole("button", { name: "Fluff Bob and Nan" }).tap();
  const nav = page.getByRole("navigation", { name: "Where to go" });
  await nav.getByRole("button", { name: "Books", exact: true }).tap();
  const panel = page.locator(".kg-continue");
  const hear = panel.getByRole("button", { name: "Hear this" });
  const title = await panel.locator("h2").innerText();
  const titlePath = STUDENT_BOOK_TITLE_AUDIO[normalizeLedaAudioText(title)];
  expect(titlePath).toBeTruthy();
  const startedTitles = () => page.evaluate(path => window.shelfPlaybacks.filter(
    item => item.path === path && item.element.currentSrc.endsWith(path)
      && item.element.currentTime > 0 && !item.element.paused
  ).length, titlePath);

  await hear.tap();
  await expect.poll(startedTitles, { intervals: [50, 100] }).toBe(1);
  await hear.tap();
  await expect.poll(() => page.evaluate(path =>
    window.shelfPlaybacks.find(item => item.path === path).element.paused, titlePath)).toBe(true);
  await expect.poll(startedTitles, { intervals: [50, 100] }).toBe(1);
  const titlePlays = () => page.evaluate(path => window.shelfPlaybacks.filter(item => item.path === path).length, titlePath);
  await expect.poll(titlePlays).toBe(2);
  await nav.getByRole("button", { name: "Home", exact: true }).tap();
  const stopped = () => page.evaluate(path => window.shelfPlaybacks
    .filter(item => item.path === path).every(item => item.element.paused), titlePath);
  await expect.poll(stopped).toBe(true);

  await nav.getByRole("button", { name: "Books", exact: true }).tap();
  await hear.tap();
  await expect.poll(startedTitles, { intervals: [50, 100] }).toBe(1);
  // The React button handler runs before this document listener. The reader
  // may still be downloading, but tapping it must silence the shelf at once.
  await page.evaluate(path => document.addEventListener("click", () => {
    window.shelfStoppedAtReaderTap = window.shelfPlaybacks.filter(item => item.path === path)
      .every(item => item.element.paused);
  }, { once: true }), titlePath);
  await panel.getByRole("button", { name: "Start reading", exact: true }).tap();
  expect(await page.evaluate(() => window.shelfStoppedAtReaderTap)).toBe(true);
  await expect(page.getByRole("region", { name: `${title} full-screen reader` })).toBeVisible();
});

test("guest Books reader controls support touch, keyboard and return to the shelf", async ({ page }, info) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.goto("/");
  await page.getByRole("button", { name: "Try for free", exact: true }).tap();
  await page.getByRole("button", { name: "Start playing", exact: true }).tap();
  const chooser = page.getByRole("dialog", { name: "Choose your Little Literacy Guide" });
  if (await chooser.isVisible()) await chooser.getByRole("button", { name: "Fluff Bob and Nan" }).tap();
  await page.getByRole("navigation", { name: "Where to go" }).getByRole("button", { name: "Books", exact: true }).tap();

  const card = page.locator(".kg-books .kg-book-card").first();
  await expect(card).toBeVisible({ timeout: 30_000 });
  const title = await card.locator(".kg-book-title").textContent();
  await card.tap();
  const reader = page.getByRole("region", { name: `${title} full-screen reader` });
  const progress = reader.getByRole("status", { name: "Reading progress" });
  await expect(progress).toHaveText(/Page 1 of \d+/, { timeout: 30_000 });
  await expect(page.locator("#root")).toHaveJSProperty("inert", true);

  const hearPage = reader.getByRole("button", { name: "Hear this page", exact: true });
  const next = reader.getByRole("button", { name: "Next page", exact: true });
  await expect(hearPage).toBeInViewport({ ratio: 1 });
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.tap();
  await expect(progress).toHaveText(/Page 2 of \d+/);

  const more = reader.getByLabel("More reader controls");
  await more.tap();
  const lineFocus = reader.getByRole("button", { name: "Line focus", exact: true });
  await lineFocus.tap();
  await expect(lineFocus).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await page.screenshot({ path: info.outputPath("guided-reading.png"), animations: "disabled" });

  const back = reader.getByRole("button", { name: "Back to Books", exact: true });
  await expect(back).toBeInViewport({ ratio: 1 });
  await back.tap();
  await expect(reader).toHaveCount(0);
  await expect(page.locator("#root")).toHaveJSProperty("inert", false);
  await expect(card).toBeFocused();
  expect(errors).toEqual([]);
});

test("teacher can open, progress and close class session dialogs on touch", async ({ page }, info) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  // The Teach preview uses the production entry controls and dialogs with
  // synthetic classroom data so this test can run without hosted writes.
  await page.goto("/preview/teacher-a11y.html?surface=resources&context=1");
  await page.getByRole("button", { name: "Read together", exact: true }).tap();
  const reading = page.getByRole("dialog", { name: "Start reading together", exact: true });
  await expect(reading).toBeVisible({ timeout: 30_000 });
  const continueReading = reading.getByRole("button", { name: "Continue", exact: true });
  await expect(continueReading).toBeDisabled();
  await reading.locator(".reading-session-book-grid > button").first().tap();
  await continueReading.tap();
  const startReading = reading.getByRole("button", { name: "Start reading", exact: true });
  await expect(startReading).toBeDisabled();
  await reading.getByRole("checkbox", { name: /Amina/ }).tap();
  await expect(startReading).toBeEnabled();
  await startReading.scrollIntoViewIfNeeded();
  await expect(startReading).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: info.outputPath("reading-session.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(reading).toHaveCount(0);

  await page.goto("/preview/teacher-a11y.html?surface=resources&context=1");
  await page.getByRole("button", { name: "Choose practice", exact: true }).tap();
  const practice = page.getByRole("dialog", { name: "Start student session", exact: true });
  await expect(practice).toBeVisible({ timeout: 30_000 });
  await expect(practice).toBeInViewport({ ratio: 1 });
  await expect(practice.getByRole("button", { name: /^Whole class/ })).toHaveAttribute("aria-pressed", "true");
  await expect(practice.getByRole("button", { name: /^Cycle Practice/ })).toHaveAttribute("aria-pressed", "true");
  const close = practice.getByRole("button", { name: "Close", exact: true });
  await expect(close).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: info.outputPath("practice-session.png"), animations: "disabled" });
  await close.tap();
  await expect(practice).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("homepage buttons start with their visible action and open the named sign-in", async ({ page }) => {
  for (const [action, destination, heading] of [
    ["Start playing", "Children: Little Literacy Guides", "Enter your class code"],
    ["Open Teacher Tools", "Teachers: Literacy Guide Teacher Tools", "Teacher sign-in"]
  ]) {
    await page.goto("/");
    const button = page.getByRole("button", { name: `${action} ${destination}`, exact: true });
    await expect(button.getByText(action, { exact: true })).toBeVisible();
    await button.tap();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});

test("the homepage selects and decodes smaller illustrations on a Retina iPad", async ({ page }) => {
  await page.goto("/");
  for (const selector of [
    ".entry-student-logo", ".lp-landing-tile-art", ".lp-landing-world .lp-landing-panorama", ".lp-landing-world-band img"
  ]) {
    const images = page.locator(selector);
    await expect(images.first()).toBeAttached();
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      const { currentSrc, src } = await image.evaluate(async element => {
        await element.decode();
        return { currentSrc: element.currentSrc, src: element.src };
      });
      expect(currentSrc).not.toEqual(src);
      expect(new URL(currentSrc).pathname).toMatch(/\.webp$/);
    }
  }
});

test("teacher page notes keep pages 2 and 6, their dates and unmarked accuracy after reopening", async ({ page }) => {
  const dates = ["2026-12-02T01:20:00.000Z", "2026-12-06T08:15:00.000Z"];
  await page.clock.setFixedTime(new Date(dates[0]));
  await page.goto("/preview/guided-reading-preview.html?mode=teacher&book=gr-a-26&saved-teacher");
  const progress = page.getByRole("status", { name: "Reading progress" });
  const layout = page.locator(".guided-page-layout");
  const note = layout.locator(".guided-note-drawer textarea");
  const openNote = () => layout.locator(".guided-note-drawer summary").tap();
  for (let number = 1; number <= 6; number++) {
    await expect(progress).toHaveText(`Page ${number} of 6`);
    // The progress counter changes before the previous page has faded out.
    await expect(layout).toHaveAttribute("data-page-number", String(number));
    if (number === 2) {
      await openNote();
      await note.fill("Reread for fluency");
    }
    if (number === 6) {
      await page.clock.setFixedTime(new Date(dates[1]));
      await openNote();
      await note.fill("Retold the ending");
    } else {
      await page.getByRole("button", { name: "Next page", exact: true }).tap();
    }
  }
  const saved = () => page.evaluate(() => window.__guidedReadingPreviewRecords?.["gr-a-26"]?.pages);
  await expect.poll(async () => Object.keys(await saved() || {})).toEqual(["1", "5"]);
  await page.clock.setFixedTime(new Date("2026-12-07T01:30:00.000Z"));
  await page.reload();
  await expect(progress).toHaveText("Page 6 of 6");
  await expect(layout).toHaveAttribute("data-page-number", "6");
  await openNote();
  await expect(note).toHaveValue("Retold the ending");
  const pages = await saved();
  expect(pages[1]).toMatchObject({ note: "Reread for fluency", noteUpdatedAt: dates[0] });
  expect(pages[5]).toMatchObject({ note: "Retold the ending", noteUpdatedAt: dates[1] });
  await expect(page.locator(".guided-mini-summary")).toContainText("Accuracy: Not marked");
  await page.getByRole("button", { name: "Finish book", exact: true }).tap();
  const summary = page.locator(".guided-reading-summary");
  await expect(summary.locator(".checkpoint-result-grid")).toContainText("Not marked");
  await expect(summary.locator(".checkpoint-detail-grid p").filter({ hasText: /^Page / })).toHaveText([
    "Page 2: Reread for fluency", "Page 6: Retold the ending"
  ]);

  await page.getByRole("button", { name: "Continue marking" }).tap();
  await page.getByRole("button", { name: "Marking mode" }).tap();
  await page.getByRole("button", { name: /^Mark .+, unmarked$/ }).first().tap();
  await page.getByRole("button", { name: "Needs support", exact: true }).tap();
  await expect(page.locator(".guided-mini-summary")).toContainText("Accuracy: 0%");
  expect((await saved())[5]).toMatchObject({
    noteUpdatedAt: dates[1],
    updatedAt: "2026-12-07T01:30:00.000Z"
  });
});

for (const [id, title, firstImageRevision, access] of [
  ["story-044", "Why Does the Leaf Tip?", "ec9f22bd6e04", "guest"],
  ["look-020", "A Print from a Wheel", "9eb01ec2516c", "guest"],
  ["look-231", "Why Do Apple Slices Turn Brown?", "ae9eb71d6def", "full library"]
]) {
  test("Reading Room " + access + " search, narration and word help for " + title, async ({ page }, info) => {
    const recordings = (await import("../../src/content/reading-room/audio.json", { with: { type: "json" } })).default[id];
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      window.roomAudio = [];
      HTMLMediaElement.prototype.play = function (...args) {
        this.addEventListener("playing", () => window.roomAudio.push(new URL(this.currentSrc).pathname), { once: true });
        return play.call(this, ...args);
      };
    });
    const button = (from, name) => from.getByRole("button", { name, exact: true });
    if (access === "guest") {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await button(page, "Try for free").tap();
      await button(page, "Start playing").tap();
      const chooser = page.getByRole("dialog", { name: "Choose your Little Literacy Guide" });
      if (await chooser.isVisible()) await chooser.getByRole("button", { name: "Fluff Bob and Nan" }).tap();
      await button(page.getByRole("navigation", { name: "Where to go" }), "Books").tap();
    } else {
      // The apple book is outside the free sample. Use the same full shelf as the title search test.
      await page.goto("/preview/child-surfaces.html?surface=reading-library");
    }
    await button(page, "Find a book").tap();
    const finder = page.getByRole("dialog", { name: "Find a book" });
    await button(finder, "Find by title").tap();
    await finder.getByRole("searchbox", { name: "Book title", exact: true }).fill(title);
    await button(finder, "See 1 book").tap();
    const card = page.locator('[data-book-id="' + id + '"]');
    await expect(card.locator(".kg-book-title")).toHaveText(title);
    await expect.poll(() => card.locator("img").first().evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await card.tap();
    const reader = page.getByRole("region", { name: title + " full-screen reader" });
    const progress = reader.getByRole("status", { name: "Reading progress" });
    await expect(progress).toHaveText(/Page 1 of 8/);
    await expect.poll(() => reader.locator(".guided-page-image").evaluate(image =>
      image.complete && image.naturalWidth > 0 && new URL(image.currentSrc).pathname
    )).toBe("/guided-reading/reading-room/" + id + "/page-1." + firstImageRevision + ".webp");
    const more = reader.getByLabel("More reader controls");
    await more.tap();
    await button(reader, "Follow along").tap();
    await more.tap();
    const started = path => expect.poll(() => page.evaluate(() => window.roomAudio)).toContain(path);
    await button(reader, "Hear this page").tap();
    await started(recordings[1].audio);
    await expect(reader.locator(".guided-sentence--narrating")).toBeVisible();
    await page.screenshot({ path: info.outputPath(id + ".png") });
    await reader.locator(".guided-word").first().tap();
    await started(recordings[1].words[0]);
    await more.tap();
    await button(reader, "Hear the whole book").tap();
    await expect(progress).toHaveText(/Page 2 of 8/, { timeout: 30_000 });
    await started(recordings[2].audio);
    await button(reader, "Back to Books").tap();
    await expect(card).toBeVisible();
    expect(errors).toEqual([]);
  });
}
