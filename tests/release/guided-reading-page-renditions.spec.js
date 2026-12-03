import { expect, test } from "@playwright/test";
import { GUIDED_READING_SMALL_STEPS_BOOKS } from "../../src/data/guidedReadingSmallStepsBooks.js";
import { guidedReadingPageAvif } from "../../src/utils/guidedReading/pageRenditions.js";

const book = GUIDED_READING_SMALL_STEPS_BOOKS.find(book => book.id === "small-steps-02");
const firstPage = book.pages[0];
const preview = "/preview/guided-reading-preview.html?book=" + book.id;

test("reader and adjacent-page warmup request only the selected AVIF art", async ({ page }) => {
  const requests = new Set();
  page.on("request", request => requests.add(new URL(request.url()).pathname));
  await page.goto(preview);
  const image = page.locator(".guided-page-image-card img");
  for (const readingPage of book.pages.slice(0, 2)) {
    if (readingPage !== firstPage) await page.getByRole("button", { name: "Next page", exact: true }).click();
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0 && new URL(img.currentSrc).pathname))
      .toBe(guidedReadingPageAvif(readingPage.image));
  }
  await expect.poll(() => requests.has(guidedReadingPageAvif(book.pages[2].image))).toBe(true);
  expect(book.pages.filter(p => requests.has(p.image))).toEqual([]);
});

test("damaged art falls back on screen and warms the original for the next page", async ({ page }) => {
  const failures = [];
  const loaded = new Set();
  page.on("response", response => {
    if (response.ok()) loaded.add(new URL(response.url()).pathname);
  });
  await page.route("**/guided-reading/page-renditions/*.avif", route => {
    failures.push(new URL(route.request().url()).pathname);
    return route.fulfill({ contentType: "image/avif", body: "invalid image data" });
  });
  await page.goto(preview);
  const image = page.locator(".guided-page-image-card img");
  for (const [i, readingPage] of book.pages.slice(0, 3).entries()) {
    if (i) await page.getByRole("button", { name: "Next page", exact: true }).click();
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0 && new URL(img.currentSrc).pathname))
      .toBe(readingPage.image);
    await expect(image).toHaveAttribute("alt", readingPage.imageAlt);
    await expect.poll(() => loaded.has(book.pages[i + 1].image)).toBe(true);
    expect(failures.filter(url => url === guidedReadingPageAvif(readingPage.image))).toHaveLength(1);
  }
});
