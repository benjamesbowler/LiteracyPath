import { expect, test } from "@playwright/test";
import { STUDENT_BOOK_TITLE_AUDIO } from "../../src/data/generated/studentBookTitleAudio.generated.js";
import { normalizeLedaAudioText } from "../../src/data/normalizeLedaAudioText.js";

const library = "/preview/child-surfaces.html?surface=reading-library&placementCycle=6";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const panel = page => page.locator(".kg-continue-title");
const first = page => page.locator(".kg-book-card .kg-book-title").first();
const reader = page => page.getByRole("region", { name: /full-screen reader/ });

async function find(page, title, total = 1) {
  await button(page, "Find a book").click();
  await button(page, "Find by title").click();
  await page.getByRole("searchbox").fill(title);
  await button(page, total === 1 ? "See 1 book" : "See " + total + " books").click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.heardBooks = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...options) {
      this.addEventListener("playing", () => window.heardBooks.push(new URL(this.currentSrc).pathname), { once: true });
      return play.apply(this, options);
    };
  });
});

for (const [width, height] of [[375, 667], [667, 375], [1024, 768]]) {
  test("the main reading action and speaker follow the only matching title at " + width + "×" + height, async ({ page }) => {
    const title = "The Lunchbox Mix-Up";
    await page.setViewportSize({ width, height });
    await page.goto(library);
    await find(page, title);
    await expect(panel(page)).toHaveText(title);
    await expect(first(page)).toHaveText(title);
    await button(page, "Hear this").click();
    const titleAudio = STUDENT_BOOK_TITLE_AUDIO[normalizeLedaAudioText(title)];
    await expect.poll(() => page.evaluate(() => window.heardBooks), { timeout: 30000 }).toContain(titleAudio.split("?")[0]);
    await button(page, "Start reading").click();
    await expect(reader(page)).toHaveAccessibleName(title + " full-screen reader");
    await button(page, "Back to Books").click();
    const compact = !(await button(page, "Facts").isVisible());
    if (compact) {
      await button(page, "Find a book").click();
      await page.getByLabel("Stories or facts").selectOption("nonfiction");
      await button(page, "Back to shelf").click();
    } else {
      await button(page, "Facts").click();
    }
    await expect(panel(page)).toHaveCount(0);
    await expect(button(page, "Show all books")).toBeVisible();
    await button(page, "Show all facts").click();
    await expect(page.locator(".kg-book-filter-state")).toHaveText("Facts");
    await expect(button(page, "Clear title")).toHaveCount(0);
    await expect(first(page)).toBeVisible();
    await expect(panel(page)).not.toHaveText(title);
    if (compact) await button(page, "Find a book").click();
    await button(page, "All books").click();
    if (compact) await button(page, "Back to shelf").click();
    await expect(panel(page)).toHaveText(title);
  });
}

test("a shared phrase leaves the choice of book to the reader", async ({ page }) => {
  await page.goto(library);
  await find(page, "the beach", 3);
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator(".kg-book-card")).toHaveCount(3);
  for (const title of ["Bob and Nan go to the Beach", "Why Does the Wind Blow Toward the Beach?", "Where Did the Beach Go?"]) {
    await expect(page.locator(".kg-book-title", { hasText: title })).toBeVisible();
  }
  await page.locator(".kg-book-card", { hasText: "Bob and Nan go to the Beach" }).click();
  const word = reader(page).getByRole("button", { name: "Get reading help for beach", exact: true });
  await expect(word).toHaveText("beach.");
});

test("one exact title takes priority while a matching longer title remains selectable", async ({ page }) => {
  await page.goto(library);
  await find(page, "Day and Night", 2);
  await expect(panel(page)).toHaveText("Day and Night");
  await expect(page.locator(".kg-book-card")).toHaveCount(2);
  await page.locator(".kg-book-card", { hasText: "Our Town by Day and Night" }).click();
  const word = reader(page).getByRole("button", { name: "Get reading help for dot", exact: true });
  await expect(word).toHaveText("dot?");
});

for (const title of ["Pip and the Bravery Stone", "Beneath Our Street"]) {
  test("listening to " + title + " leaves a bookmark and keeps Cycle 6 practice visible", async ({ page }) => {
    await page.goto(library);
    await expect(first(page)).toHaveText("In and On");
    await find(page, title);
    await button(page, "Start reading").click();
    await button(page, "Next page").click();
    const progress = reader(page).getByRole("status", { name: "Reading progress" });
    await expect(progress).toHaveText(/Page 2 of/);
    await button(page, "Hear this page").click();
    await expect.poll(() => page.evaluate(() => window.heardBooks.some(name => name.includes("/guided_page/"))), { timeout: 30000 }).toBe(true);
    await button(page, "Back to Books").click();
    await button(page, "Clear title").click();
    await expect(panel(page)).toHaveText(title);
    await expect(page.locator(".kg-continue-page")).toHaveText(/Page 2 of/);
    await expect(first(page)).toHaveText("In and On");
    await button(page, "Keep reading").click();
    await expect(progress).toHaveText(/Page 2 of/);
  });
}

test("a guest title search has no extra page for the sample notice", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await button(page, "Try for free").click();
  await button(page, "Start playing").click();
  const chooser = page.getByRole("dialog", { name: "Choose your Little Literacy Guide" });
  if (await chooser.isVisible()) await chooser.getByRole("button", { name: "Fluff Bob and Nan" }).click();
  await button(page.getByRole("navigation", { name: "Where to go" }), "Books").click();
  const library = page.locator('[data-sample-library="true"]');
  const pager = page.getByRole("navigation", { name: "Books pages" });
  await expect(pager).toBeVisible();
  const pages = await library.getAttribute("data-book-pages");
  await find(page, "A Streak in the Sky");
  await expect(panel(page)).toHaveText("A Streak in the Sky");
  await expect(library).toHaveAttribute("data-book-pages", "1");
  await expect(pager).toHaveCount(0);
  await button(page, "Clear title").click();
  await expect(library).toHaveAttribute("data-book-pages", pages);
  await expect(pager).toBeVisible();
});
