import { test, expect } from "@playwright/test";
import { fillMockQuestion } from "./support/mockAnswer.js";

test("V18 keeps the first answers on reload and explains the actual tasks and choice order to the teacher", async ({ page }, info) => {
  test.setTimeout(420000);
  await page.setViewportSize({ width:1024, height:768 });
  const route = "/tests/fixtures/literacy-mock.html?case=" + encodeURIComponent(info.testId)
    + "&version=literacy-mock-v18&device=1&count=15&policy=continuous-v1";
  await page.goto(route + "&focusHook=1");
  const wait = { timeout:90000 };
  await expect(page.getByRole("region",{name:"Question 1",exact:true})).toBeVisible(wait);
  await expect.poll(() => page.evaluate(() => Boolean(window.__literacyMock.device()?.serverRun.offlineLeaseId)), wait).toBe(true);
  const plan = await page.evaluate(() => window.__literacyMock.device().run.plan);
  expect(plan.itemIds).toHaveLength(15);
  const recorded = [];
  for (let i=0; i<15; i++) {
    if (i===5) await page.reload();
    await expect(page.getByRole("region",{name:"Question "+(i+1),exact:true})).toBeVisible(wait);
    const item = await page.evaluate(() => window.__literacyMock.deviceItem());
    expect(item.contentVersion).toBe("literacy-mock-v18");
    const selected = await fillMockQuestion(page, item, plan.seed, true);
    recorded.push(selected);
    const next = page.getByRole("button",{name:/^(Next question|Finish test)$/});
    await expect(next).toBeEnabled({timeout:35000});
    await next.click();
    await expect.poll(() => page.evaluate(() => window.__literacyMock.device()?.run.responses.length), wait).toBe(i+1);
  }
  await expect.poll(() => page.evaluate(() => window.__literacyMock.rawResponses().map(r => r.selected)), wait).toEqual(recorded);
  await page.evaluate(() => window.__literacyMock.teacher("collect"));
  await page.goto(route+"&mode=teacher&session=mock-session&student=student-a&phase=results");
  const panel = page.locator(".literacy-mock-response-profile");
  await expect(panel.locator("summary")).toBeVisible(wait);
  await panel.locator("summary").click();
  await expect(panel).toContainText("Choice order");
  await expect(panel).toContainText("On another day");
  const counts = await panel.locator("li").allTextContents();
  expect(counts.reduce((n,s) => n + Number(s.split("·").at(-1)),0)).toBe(15);
  for (const width of [1024,390]) {
    await page.setViewportSize({width,height:780});
    await panel.scrollIntoViewIfNeeded();
    await expect.poll(() => panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await panel.screenshot({ path:info.outputPath("access-"+width+".png") });
  }
});
