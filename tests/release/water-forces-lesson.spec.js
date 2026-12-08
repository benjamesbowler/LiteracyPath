import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { WATER_FORCES_LESSON } from "../../src/data/waterForcesLesson.js";

const teachPreview = "/preview/teacher-a11y.html?surface=resources&context=1";

test("Teach runs the Water and Forces lesson without creating learner records", async ({ page }) => {
  const dataWrites = [];
  const pageErrors = [];
  page.on("request", request => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method())
      && /\/(?:rest|auth)\/v1\//.test(new URL(request.url()).pathname)) {
      dataWrites.push(request.url());
    }
  });
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(teachPreview);
  const openLesson = page.getByRole("button", { name: "Open Water and Forces", exact: true });
  await expect(openLesson).toBeVisible();
  await openLesson.focus();
  await openLesson.press("Enter");
  await expect(page.getByRole("heading", { name: "Water and Forces", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Start lesson", exact: true }).click();

  const reading = title => page.getByRole("heading", { name: title, exact: true });
  const next = page.getByRole("button", { name: "Next", exact: true });
  const previous = page.getByRole("button", { name: "Previous", exact: true });
  const corkGuess = page.getByRole("group", { name: "Cork prediction", exact: true });
  const spoonGuess = page.getByRole("group", { name: "Metal spoon prediction", exact: true });
  const corkResult = page.getByRole("group", { name: "Cork result", exact: true });
  const spoonResult = page.getByRole("group", { name: "Metal spoon result", exact: true });

  await expect(reading("Make a prediction")).toBeFocused();
  await expect(reading("A Cork and a Spoon")).toHaveCount(0);
  await expect(corkResult).toHaveCount(0);
  await expect(next).toBeDisabled();
  await corkGuess.getByRole("radio", { name: "Sink", exact: true }).check();
  await expect(next).toBeDisabled();
  await spoonGuess.getByRole("radio", { name: "Float", exact: true }).check();
  await next.click();

  await expect(reading("A Cork and a Spoon")).toBeFocused();
  await expect(corkResult.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(spoonResult.getByRole("radio", { checked: true })).toHaveCount(0);
  await corkResult.getByRole("radio", { name: "Float", exact: true }).check();
  await spoonResult.getByRole("radio", { name: "Hard to tell", exact: true }).check();
  await previous.click();
  await expect(corkGuess.getByRole("radio", { name: "Sink", exact: true })).toBeChecked();
  await expect(spoonGuess.getByRole("radio", { name: "Float", exact: true })).toBeChecked();

  await next.click();
  await expect(corkResult.getByRole("radio", { name: "Float", exact: true })).toBeChecked();
  await expect(spoonResult.getByRole("radio", { name: "Hard to tell", exact: true })).toBeChecked();
  await next.click();
  await expect(reading(WATER_FORCES_LESSON.readings[1].title)).toBeFocused();
  await next.click();
  await expect(reading(WATER_FORCES_LESSON.readings[2].title)).toBeFocused();
  await next.click();
  await expect(reading("Draw and label")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await expect(page.getByText(WATER_FORCES_LESSON.response.draw, { exact: true })).toBeVisible();
  await page.getByText("Extend the lesson", { exact: true }).click();
  for (const book of WATER_FORCES_LESSON.followOnBooks) {
    await expect(page.getByText(book.title, { exact: true })).toBeVisible();
  }

  await page.getByRole("button", { name: "Back to Teach", exact: true }).click();
  await expect(openLesson).toBeFocused();
  expect(dataWrites).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("Water and Forces opens the matching pupil sheet and teacher pack PDFs", async ({ page, request }) => {
  await page.goto(teachPreview);
  await page.getByRole("button", { name: "Open Water and Forces", exact: true }).click();
  const seen = new Set();
  for (const [label, pageCount] of [["Print pupil sheet", 1], ["Print teacher pack", 4]]) {
    const link = page.getByRole("link", { name: label, exact: true });
    await expect(link).toBeVisible();
    const href = await link.getAttribute("href");
    expect(href).toMatch(/\.pdf(?:$|[?#])/);
    expect(seen.has(href)).toBe(false);
    seen.add(href);
    const response = await request.get(new URL(href, page.url()).href);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    const body = await response.body();
    expect(body.subarray(0, 5).toString()).toBe("%PDF-");
    const pdf = await PDFDocument.load(body);
    expect(pdf.getPageCount()).toBe(pageCount);
    for (const sheet of pdf.getPages()) {
      const { width, height } = sheet.getSize();
      expect(width).toBeCloseTo(595.28, 1);
      expect(height).toBeCloseTo(841.89, 1);
    }
  }
});
