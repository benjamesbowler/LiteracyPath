import { expect, test } from "@playwright/test";
import { getRuntimeGuidedReadingBooks } from "../../src/utils/guidedReading/runtimeBooks.js";
import { tokenizeReadingText } from "../../src/utils/guidedReading/textMetrics.js";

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
