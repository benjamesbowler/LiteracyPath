import { expect, test } from "@playwright/test";

test("session setup stays responsive and cancellable while its component is downloading", async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let release;
  let requested = 0;
  const held = new Promise(resolve => { release = resolve; });
  const isSetupModule = url => url.pathname === '/src/components/student-sessions/StudentSessionSetup.jsx';
  await page.route(isSetupModule, async route => {
    requested += 1;
    await held;
    await route.continue();
  });
  try {
    await page.goto('/preview/student-session-controls.html?lazy=1', { waitUntil: 'domcontentloaded' });
    const open = page.getByRole('button', { name: 'Open student session', exact: true });
    await expect(open).toBeVisible();
    expect(requested).toBe(0);
    await open.click();
    const dialog = page.getByRole('dialog', { name: 'Start student session', exact: true });
    await expect(dialog.getByRole('status')).toHaveText('Loading session options…');
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true });
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(cancel).toBeFocused();
    await page.screenshot({ path: testInfo.outputPath('student-session-loading.png') });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
    await open.click();
    await expect(cancel).toBeFocused();
    await cancel.click();
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
    const response = page.waitForResponse(response => isSetupModule(new URL(response.url())));
    release();
    await (await response).finished();
    await expect(dialog).toHaveCount(0);
    await open.click();
    await expect(dialog.getByRole('heading', { name: 'Prepare student activity', exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
    await expect(dialog.getByRole('status')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Practise', exact: true }).click();
    await expect(dialog.getByRole('button', { name: /^Adventure Map/ })).toBeVisible();
    expect(requested).toBe(1);
    expect(errors).toEqual([]);
  } finally { release(); }
});

const IPAD_VIEWPORTS = [
  { name: "iPad landscape", width: 1024, height: 768 },
  { name: "iPad portrait", width: 768, height: 1024 },
  { name: "short landscape", width: 568, height: 320 }
];

test("session purposes distinguish independent assessment from supported practice", async ({ page }) => {
  await page.goto("/preview/student-session-controls.html");
  const dialog = page.getByRole("dialog", { name: "Start student session", exact: true });
  await dialog.getByRole("button", { name: "Assess", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Assess", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.locator(".student-session-targets > button")).toHaveCount(1);
  await expect(dialog).toContainText("Practice and supported answers stay separate from independent results.");
  await expect(dialog.getByRole("button", { name: /^Each student's next skill/ })).toBeVisible();
  await dialog.getByRole("button", { name: "Practise", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Practise", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(dialog).toContainText("This session does not replace an independent Skills assessment.");
  await expect(dialog.locator(".student-session-targets > button.selected")).toContainText("Cycle Practice");
});

test("an empty practice target opens Cycle Practice and dispatches its selected cycle", async ({ page }) => {
  await page.goto("/preview/student-session-controls.html?target=&purpose=practise");
  const dialog = page.getByRole("dialog", { name: "Start student session", exact: true });
  await expect(dialog.getByRole("button", { name: "Practise", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.locator(".student-session-targets > button.selected")).toContainText("Cycle Practice");
  await expect(dialog.locator(".student-session-start-summary")).toContainText("Cycle 1");
  await dialog.getByRole("button", { name: "Start for whole class", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc)).toMatchObject({
    name: "teacher_start_cycle_practice_session",
    args: { p_whole_class: true, p_student_ids: [], p_duration_minutes: 60, p_assignments: { "*": { cycle_id: "cycle-1" } } }
  });
});

test("assessment purpose resolves an empty or practice target to a Skills assignment", async ({ page }) => {
  for (const target of ["", "cycle_practice"]) {
    await page.goto(`/preview/student-session-controls.html?target=${target}&purpose=assess`);
    const dialog = page.getByRole("dialog", { name: "Start student session", exact: true });
    await expect(dialog.getByRole("button", { name: "Assess", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(dialog.locator(".student-session-targets > button.selected")).toContainText("Skills Assessment");
    await dialog.getByRole("button", { name: "Start for whole class", exact: true }).click();
    await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc)).toMatchObject({
      name: "teacher_start_student_focus_session",
      args: { p_target: "skills_assessment", p_whole_class: true, p_student_ids: [] }
    });
  }
});

test("explicit book and game practice targets remain selected", async ({ page }) => {
  for (const [target, label] of [["assigned_book", "One Guided Reading Book"], ["arcade_game", "One Game"]]) {
    await page.goto(`/preview/student-session-controls.html?target=${target}&purpose=practise`);
    const dialog = page.getByRole("dialog", { name: "Start student session", exact: true });
    await expect(dialog.getByRole("button", { name: "Practise", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(dialog.locator(".student-session-targets > button.selected")).toContainText(label);
    expect(await page.evaluate(() => window.__studentSessionPreviewLastRpc?.name)).not.toBe("teacher_start_cycle_practice_session");
  }
});

async function pageGeometry(page) {
  return page.evaluate(() => {
    const dialog = document.querySelector(".student-session-setup");
    const backdrop = document.querySelector(".student-session-modal-backdrop");
    return {
      documentOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      documentOverflowY: document.documentElement.scrollHeight - document.documentElement.clientHeight,
      dialogOverflowX: dialog.scrollWidth - dialog.clientWidth,
      dialogFitsViewport: dialog.getBoundingClientRect().bottom <= window.innerHeight + 1,
      backdropPosition: getComputedStyle(backdrop).position,
      dialogOverflowYStyle: getComputedStyle(dialog).overflowY
    };
  });
}

test("Adventure Map whole-class setup stays usable across classroom iPad sizes", async ({ page }) => {
  for (const viewport of IPAD_VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/preview/student-session-controls.html", { waitUntil: "domcontentloaded" });

    const dialog = page.getByRole("dialog", { name: "Start student session" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close" })).toBeVisible();

    await page.getByRole("button", { name: "Practise", exact: true }).click();
    const adventure = page.getByRole("button", { name: /^Adventure Map/ });
    await adventure.scrollIntoViewIfNeeded();
    await adventure.click();
    await expect(page.getByRole("button", { name: /^Each student's current space/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /^Whole class/ })).toHaveAttribute("aria-pressed", "true");

    const exactMode = page.getByRole("button", { name: /^One space for everyone/ });
    await exactMode.scrollIntoViewIfNeeded();
    await exactMode.click();
    const spaceSelect = page.getByLabel("Adventure Map space");
    await expect(spaceSelect).toBeEnabled();
    await spaceSelect.selectOption("cycle-14");
    await expect(dialog).toContainText("Fern Jungle, Cycle 14");

    const start = page.getByRole("button", { name: "Start for whole class" });
    await start.scrollIntoViewIfNeeded();
    await expect(start).toBeEnabled();
    const keyControlHeights = await Promise.all([
      adventure,
      exactMode,
      page.getByRole("button", { name: /^Each student's current space/ }),
      start
    ].map(locator => locator.evaluate(element => element.getBoundingClientRect().height)));
    expect(Math.min(...keyControlHeights), `${viewport.name} controls meet the 44px touch floor`)
      .toBeGreaterThanOrEqual(44);

    const geometry = await pageGeometry(page);
    expect(geometry.documentOverflowX, `${viewport.name} has no page-width overflow`).toBeLessThanOrEqual(1);
    expect(geometry.documentOverflowY, `${viewport.name} keeps scrolling inside the modal`).toBeLessThanOrEqual(1);
    expect(geometry.dialogOverflowX, `${viewport.name} modal has no sideways scroll`).toBeLessThanOrEqual(1);
    expect(geometry.dialogFitsViewport, `${viewport.name} modal remains inside the viewport`).toBe(true);
    expect(geometry.backdropPosition).toBe("fixed");
    expect(geometry.dialogOverflowYStyle).toBe("auto");
  }
});

test("whole-class exact-space start sends one bounded assignment", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/preview/student-session-controls.html", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Practise", exact: true }).click();
  await page.getByRole("button", { name: /^Adventure Map/ }).click();
  await page.getByRole("button", { name: /^One space for everyone/ }).click();
  await page.getByLabel("Adventure Map space").selectOption("cycle-14");
  await page.getByRole("button", { name: "Start for whole class" }).click();

  await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc)).toEqual({
    name: "teacher_start_student_focus_session",
    args: {
      p_class_id: "class-preview",
      p_target: "adventure_map",
      p_student_ids: [],
      p_assignments: {
        "*": {
          map_mode: "one_space_for_everyone",
          cycle_id: "cycle-14",
          cycle_number: 14,
          space_name: "Fern Jungle"
        }
      },
      p_duration_minutes: 60,
      p_content_version: expect.any(String),
      p_whole_class: true
    }
  });
});

test("Cycle Practice reserves time for 30 minutes of practice and its check", async ({ page }) => {
  for (const viewport of IPAD_VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/preview/student-session-controls.html?target=cycle_practice", { waitUntil: "domcontentloaded" });
    const expiry = page.getByLabel("End access after");
    await expect(expiry).toHaveValue("60");
    await expect(expiry.locator("option")).toHaveText(["1 hour", "90 minutes", "2 hours"]);
    await expiry.scrollIntoViewIfNeeded();
    await expect(page.getByText("Allows 30 minutes of active practice and a short assessment.")).toBeVisible();
    const geometry = await pageGeometry(page);
    expect(geometry.dialogFitsViewport, viewport.name).toBe(true);
    expect(geometry.documentOverflowX, viewport.name).toBeLessThanOrEqual(1);
    expect(geometry.dialogOverflowX, viewport.name).toBeLessThanOrEqual(1);
  }
});

test("switching from a 30-minute activity to Cycle Practice sends a 60-minute expiry", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/preview/student-session-controls.html", { waitUntil: "domcontentloaded" });
  const expiry = page.getByLabel("End access after");
  await expiry.selectOption("30");
  await page.getByRole("button", { name: "Practise", exact: true }).click();
  await page.getByRole("button", { name: /^Cycle Practice/ }).click();
  await expect(expiry).toHaveValue("60");
  await expect(expiry.locator('option[value="30"]')).toHaveCount(0);
  await page.getByText("Change cycle", {exact:true}).click();
  await page.getByRole("button", { name: /^Cycle 4 / }).click();
  await page.getByRole("button", { name: "Start for whole class" }).click();
  await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc)).toMatchObject({
    name: "teacher_start_cycle_practice_session",
    args: { p_duration_minutes: 60, p_whole_class: true, p_student_ids: [], p_assignments: { "*": { cycle_id: "cycle-4" } } }
  });
});

test("Cycle Practice preserves a longer expiry and other activities retain 30 minutes", async ({ page }) => {
  await page.goto("/preview/student-session-controls.html", { waitUntil: "domcontentloaded" });
  const expiry = page.getByLabel("End access after");
  await expiry.selectOption("90");
  await page.getByRole("button", { name: "Practise", exact: true }).click();
  await page.getByRole("button", { name: /^Cycle Practice/ }).click();
  await expect(expiry).toHaveValue("90");
  await page.getByRole("button", { name: "Practise", exact: true }).click();
  await page.getByRole("button", { name: /^Adventure Map/ }).click();
  await expect(expiry).toHaveValue("90");
  await expiry.selectOption("30");
  await page.getByRole("button", { name: "Start for whole class" }).click();
  await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc?.args.p_duration_minutes)).toBe(30);
});

test("Cycle 27 practice uses a word-and-sound title without changing its curriculum assignment", async ({ page }) => {
  await page.goto("/preview/student-session-controls.html?target=cycle_practice", { waitUntil: "domcontentloaded" });
  await page.getByText("Change cycle", {exact:true}).click();
  await page.getByRole("button", { name: /Cycle 27: Word and sound review/ }).click();
  await expect(page.locator(".student-session-start-summary")).toContainText("Cycle 27: Word and sound review");
  await expect(page.getByRole("dialog")).not.toContainText("Poem Launch");
  await page.getByRole("button", { name: "Start for whole class" }).click();
  await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc?.args.p_assignments)).toMatchObject({
    "*": { cycle_id: "cycle-27", cycle_number: 27, cycle_title: "Cycle 27" }
  });
});

test("a preselected small group can use each learner's current map space", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(
    "/preview/student-session-controls.html?selected=student-b",
    { waitUntil: "domcontentloaded" }
  );
  await page.getByRole("button", { name: "Practise", exact: true }).click();
  await page.getByRole("button", { name: /^Adventure Map/ }).click();
  await expect(page.getByRole("button", { name: /^Choose students/ })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await expect(page.getByRole("button", { name: /^Each student's current space/ })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await page.getByRole("button", { name: "Start for 1 student" }).click();

  await expect.poll(() => page.evaluate(() => window.__studentSessionPreviewLastRpc)).toEqual({
    name: "teacher_start_student_focus_session",
    args: {
      p_class_id: "class-preview",
      p_target: "adventure_map",
      p_student_ids: ["student-b"],
      p_assignments: { "*": { map_mode: "each_child_current" } },
      p_duration_minutes: 60,
      p_content_version: expect.any(String),
      p_whole_class: false
    }
  });
});

test("live controls distinguish normal end from immediate student switching", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/preview/student-session-controls.html?active=1", { waitUntil: "domcontentloaded" });

  await expect(page.getByText("Adventure Map: One space for everyone · Fern Jungle, Cycle 14")).toBeVisible();
  await page.getByRole("button", { name: "End & switch students" }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.lastEndAction))
    .toBe("student_picker");

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "End session" }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.lastEndAction))
    .toBe("return_home");
});

test("Cycle practice teacher results show independent denominator and unscored reasons", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/preview/student-session-controls.html?active=1&cycleResults=1", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Open session", exact: true }).click();
  await expect(page.getByText(/1 of 2 independent responses correct/)).toBeVisible();
  await expect(page.getByText(/^No independent score\./).first()).toBeVisible();
  await expect(page.getByText(/Active practice 30 min 10 sec/).first()).toBeVisible();
  await expect(page.getByText("Media unavailable", { exact: true })).toHaveCount(3);
  await page.getByText("View practice and assessment results", {exact:true}).first().click();
  await expect(page.getByText(/Areas practised .*letter sound .*12 responses/).first()).toBeVisible();
  await expect(page.getByText("Areas assessed: letter sound, letter formation, phoneme").first()).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export practice results" }).click();
  expect((await download).suggestedFilename()).toBe("cycle-practice-results.csv");
  await expect(page.getByText("Practice results · not a formal assessment").first()).toBeVisible();
  const evidence = page.getByText(/1 of 2 independent responses correct/);
  expect(await evidence.evaluate(element => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.left + 5, box.top + 5));
  })).toBe(true);
  await expect(page.getByRole("heading", { name: "Practice coverage and next steps", exact: true }).first()).toBeVisible();
  await expect(page.getByText(/Practice responses guide the next teaching move/).first()).toBeVisible();
  await page.getByText("Targets, recorded responses and teaching moves", { exact: true }).click();
  await expect(page.getByText(/Response: “n”/)).toBeVisible();
  await expect(page.getByText(/Teach next:/).first()).toBeVisible();
  await expect(page.getByText(/required media|media.*unavailable/i).first()).toBeVisible();
  await page.screenshot({ path: ".artifacts/cycle-practice-teacher-results.png" });
  const mediaRetry = page.getByText(/Teach next:/).first();
  await mediaRetry.scrollIntoViewIfNeeded();
  expect(await mediaRetry.evaluate(element => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.left + 5, box.top + 5));
  })).toBe(true);
  await page.screenshot({ path: ".artifacts/cycle-practice-teacher-next-media.png" });
});

test("ending a session opens its own receipt and safely recovers late results", async ({ page }) => {
  const sessionId = "focus-preview";
  let ended = false;
  let endCalls = 0;
  let exactReads = 0;
  let mode = "unavailable";
  await page.route("**/fixture/focus-session/*", async route => {
    const name = new URL(route.request().url()).pathname.split("/").at(-1);
    const args = route.request().postDataJSON();
    if (name === "teacher_end_student_focus_session") {
      expect(args.p_session_id).toBe(sessionId);
      endCalls += 1;
      ended = true;
      return route.fulfill({ json: { ok: true, status: "ended" } });
    }
    if (args.p_session_id) {
      expect(args.p_session_id).toBe(sessionId);
      exactReads += 1;
      if (mode === "unavailable") return route.abort();
    }
    const session = ended && !args.p_session_id ? null : {
      id: sessionId,
      class_id: mode === "foreign" ? "other-class" : "class-preview",
      teacher_id: "teacher-preview",
      status: ended ? "ended" : "active",
      target: "cycle_practice"
    };
    const members = session ? [
      { student_id: "student-a", status: "active", resolved_config: { cycle_id: "cycle-1" },
        cycle_practice_result: mode === "received" ? {
          status: "completed", attemptId: "late-attempt", receivedAfterSessionEnd: true,
          totalQuestions: 2, scoredQuestions: 2, correctCount: 1, accuracy: 50, supportedCount: 0, mediaFailedCount: 0
        } : null },
      { student_id: "student-b", status: "needs_attention", resolved_config: { cycle_id: "cycle-1" },
        cycle_practice_result: mode === "received" ? {
          status: "incomplete", attemptId: "partial-attempt",
          totalQuestions: 2, scoredQuestions: 1, correctCount: 1, accuracy: 100, supportedCount: 1, mediaFailedCount: 0
        } : null },
      { student_id: "student-c", status: "completed", resolved_config: { cycle_id: "cycle-1" } }
    ] : [];
    return route.fulfill({ json: { ok: true, session, members } });
  });

  await page.goto("/preview/student-session-controls.html?focusReceipt=1");
  await page.getByRole("button", { name: "End session", exact: true }).click();
  await page.getByRole("button", { name: "View session results", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Student session results" })).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Could not load results for this session.");
  mode = "waiting";
  await page.getByRole("button", { name: "Retry session results" }).click();
  await expect(page.getByText("Completion confirmed · result not received")).toBeVisible();
  await expect(page.getByText("Unfinished · no completion received")).toHaveCount(2);

  mode = "received";
  await page.getByRole("button", { name: "Refresh session results" }).click();
  await expect(page.getByText(/2 practice results received/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Export practice results" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Result received", { exact: true })).toBeVisible();
  await expect(page.getByText("Partial result received", { exact: true })).toBeVisible();
  expect(endCalls).toBe(1);
  expect(exactReads).toBeGreaterThanOrEqual(4);

  mode = "foreign";
  await page.getByRole("button", { name: "Refresh session results" }).click();
  await expect(page.getByRole("status")).toContainText("unavailable for the selected class");
  await expect(page.getByText("Amina", { exact: true })).toHaveCount(0);
});
