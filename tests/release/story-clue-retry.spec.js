import { test, expect } from "@playwright/test";
import { passageById } from "../../src/content/comprehension/passages.js";
import { CYCLE_SHORTS } from "../../src/content/cycle-shorts/passages.js";

for (const { collection, passage, surface } of [
  { collection: "Reading Comprehension", passage: passageById("pip-bag"), surface: "reading-comprehension" },
  { collection: "Cycle Shorts", passage: CYCLE_SHORTS[0], surface: "reading-library" }
]) {
  test(`${collection} keeps the story clue available through a retry`, async ({ page, hasTouch }) => {
    test.setTimeout(120_000);
    const press = target => hasTouch ? target.tap() : target.click();
    const button = name => page.getByRole("button", { name, exact: true });
    await page.goto(`/preview/child-surfaces.html?surface=${surface}`);
    if (passage.cycleNumber) {
      if (!await button("Cycle Shorts").isVisible()) {
        await press(button("Find a book"));
        await press(button("More reading"));
      }
      await press(button("Cycle Shorts"));
      await press(button(`Read Cycle ${passage.cycleNumber}: ${passage.title}`));
    } else {
      await press(button(`Read ${passage.title}`));
    }

    const stage = page.locator("#rc-lesson-stage");
    await expect(stage.getByRole("heading", { name: passage.title, exact: true })).toBeVisible();
    const compact = await button("Questions").isVisible();
    if (compact) await press(button("Questions"));
    const q = passage.questions[0];
    const wrong = q.options.find(option => option !== q.answer);
    const choices = stage.getByRole("group", { name: "Answer choices" });
    const order = await choices.getByRole("button").allTextContents();
    await press(button(wrong));
    await press(button("Check answer"));

    const evidence = stage.locator(compact ? ".rc-lesson-clue" : ".rc-lesson-inline-feedback");
    await expect(evidence).toBeVisible();
    await expect(evidence).toContainText(q.evidence[0]);
    if (compact) {
      await press(button("Back to choices"));
      await expect(button("Story clue")).toBeInViewport({ ratio: 0.99 });
      await press(button("Story clue"));
      await expect(evidence).toBeVisible();
      await expect(evidence).toContainText(q.evidence[0]);
      await press(button("Back to choices"));
    } else {
      await expect(button("Story clue")).toHaveCount(0);
    }

    await expect(choices.getByRole("button")).toHaveText(order);
    await expect(button(wrong)).toHaveAttribute("aria-pressed", "true");
    await press(button(q.answer));
    await press(button("Check answer"));
    await expect(evidence).toContainText("That fits the story.");
    if (compact) {
      await press(button("Back to choices"));
      await press(button("Read story clue"));
      await expect(evidence).toContainText(q.evidence[0]);
    } else {
      await expect(button("Read story clue")).toHaveCount(0);
    }
    await expect(button("Next")).toBeEnabled();

    const response = await page.evaluate(({ passageId, questionId }) => {
      const run = Object.keys(sessionStorage)
        .filter(key => key.startsWith("lp-comprehension:"))
        .map(key => JSON.parse(sessionStorage.getItem(key)))
        .find(entry => entry.passageId === passageId);
      return run?.responses[questionId];
    }, { passageId: passage.id, questionId: q.id });
    expect(response).toEqual({ first: wrong, last: q.answer, attempts: 2, correct: true });
  });
}
