import { test, expect } from "@playwright/test";
import { secondRead } from "../../src/data/guidedReadingSecondRead.js";

for (const [id, note] of secondRead) {
  test(`a shared reread finds the correct page and partner for ${id}`, async ({page}) => {
    await page.goto("/preview/guided-reading-preview.html?mode=teacher&book=" + id);
    const discussion = page.getByText("Discuss this book", {exact:true}).locator("..");
    await discussion.locator("summary").click();
    await expect(discussion).toContainText(note.ask);
    await expect(discussion).toContainText(note.pairTitle);
    await expect(discussion).toContainText(note.compare);
    await discussion.getByRole("button", {name:"Find the clue on page " + note.page, exact:true}).click();
    await expect(page.getByRole("status", {name:"Reading progress"})).toHaveText(new RegExp("Page " + note.page + " of "));
  });
}
test("independent readers do not see the teacher's second reading notes", async ({page}) => {
  const [id, note] = [...secondRead][0];
  await page.goto("/preview/guided-reading-preview.html?book=" + id);
  await expect(page.getByRole("status", {name:"Reading progress"})).toBeVisible();
  await expect(page.locator("body")).not.toContainText(note.ask);
});
