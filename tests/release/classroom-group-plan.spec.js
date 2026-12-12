import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" });
test("plan, print, prepare, edit and independently recheck the right pupils", async ({ page }) => {
  test.setTimeout(75000);
  await page.goto("/tests/release/fixtures/group-plan.html");
  await page.getByRole("button", { name: "Plan this group for Digraphs" }).first().click();
  const planner = page.locator(".teacher-intervention-planner");
  await expect(planner).toContainText("Ali 3/10");
  await expect(planner.getByLabel("Independent Skills check")).toHaveValue("digraphs");
  await expect(planner.getByLabel("Five-minute teaching activity")).toHaveValue(/sh, ch and th/);
  const date = planner.getByLabel("Check after teaching");
  await date.fill(await planner.getByLabel("Teaching date").inputValue());
  await expect(planner.getByText("Save support plan")).toBeDisabled();
  await date.fill("2099-01-01");
  await planner.getByLabel("Elly").uncheck();
  await planner.getByRole("button", { name: "Find books and iPad practice" }).click();
  const assign = planner.getByRole("button", { name: /Prepare .* on iPads/ }).first();
  await expect(assign).toBeDisabled();
  await planner.getByLabel("I have checked the activity", { exact: false }).check();
  const popup = page.waitForEvent("popup");
  await planner.getByText("Print teaching cards").click();
  const sheet = await popup;
  await expect(sheet.locator("h1")).toHaveText("Digraphs");
  await expect(sheet.locator("article")).toHaveText(["ship", "chat", "moth"]);
  await expect(sheet.locator("body")).not.toContainText(/Ali|Elly|Finn/);
  await sheet.close();
  await assign.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("4 selected students");
  await expect(dialog.locator("#student-session-book")).not.toHaveValue("");
  await dialog.getByText("Close", { exact: true }).click();
  await planner.getByText("Save support plan").click();
  const card = page.locator(".teacher-intervention-card").first();
  await expect(card).toContainText("2099-01-01");
  await card.getByText("Edit or reschedule").click();
  await expect(date).toHaveValue("2099-01-01");
  await planner.getByLabel("Group name").fill("Digraph readers");
  await planner.getByText("Save plan changes").click();
  await expect(card).toContainText("Digraph readers");
  await card.getByText("Mark as taught").click();
  await expect(card).toContainText(/Ali · Before 3\/10 .*After 8\/10/);
  await card.getByText("Prepare independent check (3)").click();
  await expect(dialog.getByRole("combobox", { name: "Skill for everyone", exact: true })).toHaveValue("digraphs");
  await expect(dialog).toContainText("3 selected students");
});

test("keyboard leaves the shared reading title list in one Tab and selection stays visible", async ({ page }) => {
  await page.goto("/preview/teacher-session-simplicity.html?mode=reading");
  const grid = page.getByRole("group", { name: "Book choices" });
  await expect(grid.locator("button[tabindex='0']")).toHaveCount(1);
  const first = grid.getByRole("button").first();
  await first.focus();
  await page.keyboard.press("End");
  await expect(grid.getByRole("button").last()).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const next = page.getByRole("button", { name: "Continue", exact: true });
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
  await page.getByPlaceholder("Find a book").fill("Bouncy Won’t Stop");
  await expect(grid.getByRole("button")).toHaveCount(1);
  await grid.getByRole("button").first().click();
  await expect(page.locator(".reading-session-selection")).toContainText("Bouncy Won't Stop");
  await expect(next).toBeInViewport({ ratio: 1 });
});

test("the empty Facts shelf resets the title and every browsing filter", async ({ page }) => {
  await page.goto("/preview/child-surfaces.html?surface=reading-library");
  const button = name => page.getByRole("button", { name, exact: true });
  await button("Find a book").click();
  await button("Find by title").click();
  await page.getByRole("searchbox").fill("Bouncy Won’t Stop");
  await button("See 1 book").click();
  await expect(button("Clear title")).toBeVisible();
  await button("Facts").click();
  await button("Show all books").click();
  await expect(button("Clear title")).toHaveCount(0);
  await expect(button("All books")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".kg-book-card").nth(1)).toBeVisible();
});

test("public teacher tools text clears the contrast check", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#for-teachers .lp-landing-kicker-light")).toBeVisible();
  const result = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  expect(result.violations.flatMap(row => row.nodes.map(node => node.target))).toEqual([]);
});

test("muted Word Rescue has a readable target that advances the bridge", async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto("/preview/game-overlay.html?game=word-rescue&difficulty=easy&sound=0&music=0&taughtCycle=9");
  const prompt = page.locator(".pr-objective strong");
  await expect(prompt).toHaveText(/^Match “.+”$/);
  const word = (await prompt.innerText()).match(/“(.+)”/)[1];
  await page.getByRole("button", { name: "Read " + word + " plank", exact: true }).click();
  await expect(page.locator('[data-built="1"]')).toBeVisible();
});

test("tracing help plays a recorded letter name", async ({ page }) => {
  // Phonics preloads letter names when the trace panel mounts.
  const recording = page.waitForResponse(response => response.url().includes("/letter_name/a-letter-name-") && response.ok());
  await page.goto("/preview/child-surfaces.html?surface=phonics");
  const letter = page.getByRole("button", { name: /^Letter A(?:,|$)/ });
  await page.getByRole("main").last().waitFor();
  if (!await letter.count()) await page.getByRole("button", { name: "Choose a letter", exact: true }).click();
  await letter.click();
  await page.getByText("Help me trace", { exact: true }).click();
  const audio = page.getByRole("group", { name: "Supported tracing" }).getByRole("button", { name: "Play audio" });
  await recording;
  await audio.click();
  await expect(audio).toHaveAttribute("aria-pressed", "true");
  await expect(audio).toHaveAttribute("aria-pressed", "false");
});

test("discussion uses the visible position while navigating by original illustration number", async ({ page }) => {
  await page.goto("/preview/guided-reading-preview.html?book=meadow-pals-23-giggly-and-clucky-bake-a-cake&mode=teacher");
  const discussion = page.getByText("Discuss this book", { exact: true });
  if (!await discussion.isVisible()) await page.getByLabel("More reader controls").click();
  await discussion.click();
  await page.getByRole("button", { name: "Look again at page 8" }).click();
  await expect(page.getByRole("status", { name: "Reading progress" })).toHaveText(/Page 8 of 9/);
});

test("identical names remain separate during selection, rescheduling and partial follow-up", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/tests/release/fixtures/group-plan.html?twins=1");
  await page.getByRole("button", { name: "Plan this group for Digraphs" }).first().click();
  const planner = page.locator(".teacher-intervention-planner");
  await expect(planner.getByLabel("Ali (1)")).toBeChecked();
  await expect(planner.getByLabel("Ali (2)")).toBeChecked();
  const teaching = planner.getByLabel("Teaching date");
  const check = planner.getByLabel("Check after teaching");
  await teaching.fill("2098-12-28");
  await expect(check).toHaveValue("2099-01-04");
  await check.fill("2099-01-12");
  await teaching.fill("2099-01-02");
  await expect(check).toHaveValue("2099-01-12");
  await planner.getByText("Save support plan").click();
  const card = page.locator(".teacher-intervention-card").first();
  await card.getByText("Mark as taught").click();
  await expect(card).toContainText(/Ali \(1\) · Before 3\/10 .*After 8\/10/);
  await expect(card.getByRole("listitem").filter({hasText:"Ali (2)"})).not.toContainText("8/10");
  await expect(card.getByText("Prepare independent check (4)")).toBeVisible();
});
