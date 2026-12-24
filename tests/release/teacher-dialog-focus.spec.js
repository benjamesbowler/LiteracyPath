import { test, expect } from "@playwright/test";

const fixture = "/preview/teacher-session-simplicity.html";

test("Read together keeps Tab on the active book and out of the background", async ({ page }) => {
  await page.goto(`${fixture}?mode=reading`);
  const dialog = page.getByRole("dialog", { name: "Start reading together" });
  const close = dialog.getByRole("button", { name: "Close", exact: true });
  const books = dialog.getByRole("group", { name: "Book choices" }).locator("button");
  await expect(books.nth(1)).toBeVisible();
  await expect(close).toBeFocused();

  // With no selection, Continue is disabled and the grid is the final tab stop.
  await page.keyboard.press("Shift+Tab");
  await expect(books.first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(books.nth(1)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(books.nth(1)).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(books.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.getByRole("button", { name: "Continue" })).toBeEnabled();
});

test("End session wraps focus and Escape returns to the teacher's original control", async ({ page }) => {
  await page.goto(`${fixture}?mode=reading-live`);
  const controls = page.getByRole("region", { name: "Reading together controls" });
  const opener = controls.getByRole("button", { name: "End session", exact: true });
  await opener.press("Enter");

  const dialog = page.getByRole("dialog", { name: "End reading session" });
  const confirm = dialog.getByRole("button", { name: "End session", exact: true });
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Keep reading" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});
