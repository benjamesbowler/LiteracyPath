import { expect, test } from "@playwright/test";

async function openLesson(page, cycle, day) {
  await page.goto("/preview/teacher-a11y.html?surface=present");
  await page.getByLabel("Cycle", { exact: true }).selectOption(cycle);
  await page.getByLabel("Day", { exact: true }).selectOption(day);
  const popup = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Present", exact: true }).click();
  return popup;
}

test("Friday shows its focus, groups rounds and finishes after the story questions", async ({ page }) => {
  const projector = await openLesson(page, "cycle-15", "friday");
  await expect(page.locator('#pr-online-time')).toContainText(/priority rounds/i);
  await expect(page.locator('#pr-offline-time')).toContainText('All rounds');
  await expect(page.getByRole('heading', { name: /Weekly review/ })).toBeVisible();
  const start = projector.getByRole("dialog", { name: /Cycle 15/ });
  await expect(start).toContainText("Friday · Weekly review");
  await start.getByRole("button", { name: "Start presentation" }).click();

  const slides = projector.getByRole("button", { name: "Choose a slide" });
  await slides.click();
  const chooser = projector.getByRole("dialog", { name: "Choose a slide" });
  for (const block of ["Recall", "Focus", "Blend", "Games", "Reading"]) {
    await expect(chooser.getByRole("heading", { name: block, exact: true })).toBeVisible();
  }
  await expect(chooser.getByRole("button", { name: /Build a word · Round 1/ })).toBeVisible();
  await expect(chooser.getByRole("button", { name: /Build a word · Round 2.*Extra practice/ })).toBeVisible();
  await chooser.getByRole("button", { name: /Our week · Monday to Thursday/ }).click();
  await expect(projector.getByRole("button", { name: "Next card", exact: true })).toBeVisible();
  await expect(projector.getByRole("button", { name: "Next slide", exact: true })).toBeVisible();

  await slides.click();
  await chooser.getByRole("button", { name: /Weekly round-up/ }).click();
  await expect(projector.getByRole("button", { name: "Finish lesson" })).toBeHidden();
  await slides.click();
  await chooser.getByRole("button", { name: /Cycle Shorts · Question 3 of 3/ }).click();
  const finish = projector.getByRole("button", { name: "Finish lesson" });
  await finish.click();
  const complete = projector.getByRole("dialog", { name: "Week complete" });
  await expect(complete.getByRole("button", { name: "Return to Teach" })).toBeFocused();
  await complete.getByRole("button", { name: "Review last slide" }).click();
  await projector.getByRole("button", { name: "Show choices" }).click();
  await expect(projector.getByRole("button", { name: "Show the answer" })).toBeVisible();
  await finish.click();
  await page.route(url => url.pathname === "/", route => route.fulfill({ contentType: "text/html", body: "<title>Teach route test</title>" }));
  await Promise.all([
    page.waitForURL(url => url.hash.startsWith("#teacher/teach?class=")),
    projector.waitForEvent("close"),
    complete.getByRole("button", { name: "Return to Teach" }).click()
  ]);
});

test("phone layout keeps native lesson controls large and avoids horizontal clipping", async ({ page }) => {
  const projector = await openLesson(page, "cycle-23", "tuesday");
  await projector.setViewportSize({ width: 390, height: 844 });
  await projector.evaluate(() => { document.documentElement.requestFullscreen = undefined; });
  await projector.getByRole("button", { name: "Start presentation" }).click();
  const slides = projector.getByRole("button", { name: "Choose a slide" });
  for (const title of [/Uppercase · finger trace/, /Sentence Mix-Up/, /Starting sound picture sort/, /Cycle Shorts · Question 3 of 3/]) {
    await slides.click();
    await projector.getByRole("dialog", { name: "Choose a slide" }).getByRole("button", { name: title }).first().click();
    const fit = await projector.locator(".slide.active").evaluate(slide => {
      const buttons = [...slide.querySelectorAll("button")].filter(button => button.getClientRects().length && getComputedStyle(button).visibility !== "hidden");
      return {
        horizontalOverflow: slide.scrollWidth - slide.clientWidth,
        undersized: buttons.filter(button => {
          const { height, width } = button.getBoundingClientRect();
          return height < 44 || width < 44;
        }).map(button => button.textContent.trim())
      };
    });
    expect(fit.horizontalOverflow, String(title)).toBeLessThanOrEqual(1);
    expect(fit.undersized, String(title)).toEqual([]);
  }
});

test("Present compares Cycle 16 spellings and fits Cycle 20 spelling practice on a phone", async ({ page }) => {
  for (const { cycle, day, vowel, spellings, example } of [
    { cycle: "cycle-16", day: "monday", vowel: "A", spellings: ["a_e", "ai"], example: "cake" },
    { cycle: "cycle-20", day: "tuesday", vowel: "E", spellings: ["ey"], example: "key" }
  ]) {
    const projector = await openLesson(page, cycle, day);
    if (vowel === "E") await projector.setViewportSize({ width: 390, height: 844 });
    await projector.evaluate(() => { document.documentElement.requestFullscreen = undefined; });
    const start = projector.getByRole("dialog", { name: new RegExp(`Long ${vowel} sound`) });
    await expect(start).toBeVisible();
    await start.getByRole("button", { name: "Start presentation" }).click();
    await projector.getByRole("button", { name: "Choose a slide" }).click();
    await projector.getByRole("dialog", { name: "Choose a slide" })
      .getByRole("button", { name: new RegExp(`Long ${vowel} sound · Spelling patterns$`) }).click();
    const slide = projector.locator(".p-long-vowel-focus.active");
    await expect(slide).toBeVisible();
    expect(await slide.locator("[data-vowel-spelling]").evaluateAll(rows => rows.map(row => row.dataset.vowelSpelling))).toEqual(spellings);
    const exampleCue = slide.getByRole("button", { name: `Hear ${example}` });
    await expect(exampleCue).toBeVisible();
    if (vowel === "A") await expect(exampleCue.locator("mark")).toHaveText(["a", "e"]);
    const recording = await exampleCue.getAttribute("data-play");
    expect((await page.request.get(recording)).headers()["content-type"]).toMatch(/audio/);
    await exampleCue.click();
    if (vowel === "E") {
      expect(await slide.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      expect((await exampleCue.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await projector.close();
  }
});

for (const [cycle, day] of [["cycle-6", "wednesday"], ["cycle-14", "friday"], ["cycle-23", "tuesday"]]) {
  test(`${cycle} ${day} preserves the priority route and its extra practice`, async ({page}, info) => {
    const projector = await openLesson(page, cycle, day);
    await page.locator(".pr-notes summary").click();
    const estimate = page.getByText("Estimated teaching time is", {exact:false});
    await expect(estimate).toContainText("2 extra seconds");
    await expect(estimate).toContainText("Finish after the third story question");
    await page.screenshot({ path: info.outputPath(cycle + "-" + day + "-pace.png"), fullPage:true });
    await projector.getByRole("button", {name:"Start presentation"}).click();
    const expected = await projector.locator(".slide").evaluateAll(els => els.map((el,i) =>
      ({ index:i, extra:el.dataset.lessonPriority === "extra", title:el.className })));
    const core = expected.filter(item => !item.extra);
    const skipped = expected.filter(item => item.extra);
    expect(skipped.length).toBeGreaterThan(0);
    expect(core.filter(item => item.title.includes("p-cycle-short-question"))).toHaveLength(3);
    expect(core.some(item => item.title.includes("p-daily-roundup"))).toBe(true);
    for (const item of core) {
      await expect(projector.locator(".slide").nth(item.index)).toHaveClass(/active/);
      if (item !== core.at(-1)) await projector.locator("#next").click();
    }
    await expect(projector.getByRole("button", {name:"Finish lesson"})).toBeVisible();
    await projector.locator("#overview-toggle").click();
    await projector.locator('[data-go-slide="' + skipped[0].index + '"]').click();
    await expect(projector.locator(".slide.active")).toHaveAttribute("data-lesson-priority","extra");
  });
}

test("teachers can switch between discussion and the longer practice route", async ({ page }) => {
  await page.goto("/preview/teacher-a11y.html?surface=present");
  await page.getByLabel("Cycle", { exact: true }).selectOption("cycle-14");
  await page.getByLabel("Day", { exact: true }).selectOption("friday");
  const discussion = page.getByRole("checkbox", { name: "Leave time to talk and try again" });
  const time = page.getByText("Estimated teaching time is", {exact:false});
  await expect(discussion).toBeChecked();
  const offline = page.locator("#pr-offline-time");
  await expect(offline).toContainText("About 36 min");
  await page.locator(".pr-notes summary").click();
  await expect(time).toContainText("18 seconds per turn");
  const launch = async () => {
    const popup = page.waitForEvent("popup");
    await page.getByRole("button", { name: "Present", exact: true }).click();
    const projector = await popup;
    await projector.getByRole("button", {name:"Start presentation"}).click();
    const core = await projector.locator('.slide[data-lesson-priority="core"]').count();
    await projector.close();
    return core;
  };
  const short = await launch();
  await discussion.uncheck();
  await expect(offline).toContainText("About 36 min");
  await expect(time).toContainText("14 seconds per turn");
  expect(await launch()).toBeGreaterThan(short);
});
