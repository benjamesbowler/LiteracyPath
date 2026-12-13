import { expect, test } from "@playwright/test";
import { TRANSFER_MISSIONS } from "../../src/content/transfer/transferMissionRegistry.js";
import { STUDENT_DEVICE_PROFILES, STUDENT_MINIMUM_TARGET_PX } from "../../src/policy/studentDeviceMatrix.js";
import { getLedaWordAudioPath } from "../../src/data/ledaProductionAudio.js";

const preview = "/preview/student-home-preview.html?scenario=transfer";
const key = "lp-transfer-missions:student-home-preview";
const start = page => page.getByRole("button", { name: "Try a new challenge", exact: true });
const resume = page => page.getByRole("button", { name: "Continue challenge", exact: true });
const dialog = page => page.getByRole("dialog");
const choice = (page, label) => dialog(page).getByRole("button", { name: label, exact: true });
const stored = page => page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)), key);
const distractor = item => item.choices.find(response => response !== item.answer);

async function loadHome(page, mission) {
  // Select with the real Home policy. Only earlier missions are complete.
  await page.addInitScript(({ storageKey, completed }) => {
    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, JSON.stringify({ completed, offers: [], evidence: [], active: null }));
    }
  }, { storageKey: key, completed: TRANSFER_MISSIONS.slice(0, TRANSFER_MISSIONS.indexOf(mission)).map(m => m.id) });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(preview);
  await expect(start(page)).toBeVisible();
}

async function fits(page) {
  const violations = await dialog(page).evaluate((overlay, minimum) => {
    const failures = [];
    if (overlay.scrollWidth > overlay.clientWidth || overlay.scrollHeight > overlay.clientHeight) failures.push("overflow");
    for (const button of overlay.querySelectorAll("button")) {
      const box = button.getBoundingClientRect();
      if (box.width < minimum || box.height < minimum || box.x < 0 || box.y < 0
        || box.right > window.innerWidth || box.bottom > window.innerHeight) failures.push(button.textContent);
    }
    return failures;
  }, STUDENT_MINIMUM_TARGET_PX);
  expect(violations).toEqual([]);
}

for (const mission of TRANSFER_MISSIONS) {
  test(mission.id + " saves first choices through feedback, reload, completion and exit", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    await loadHome(page, mission);
    await start(page).click();
    const practice = mission.mechanicRehearsal;
    await expect(dialog(page)).toContainText("Practice first");
    await expect(dialog(page)).toContainText(practice.prompt);
    await expect.poll(async () => (await stored(page)).offers.length).toBe(1);
    await choice(page, distractor(practice)).click();
    await expect(dialog(page).getByRole("status")).toHaveText(practice.incorrectFeedback);
    await choice(page, practice.answer).click();
    expect((await stored(page)).active.itemResults).toEqual([]);
    await expect(dialog(page)).toContainText(mission.instruction);

    for (const [index, item] of mission.items.entries()) {
      await expect(dialog(page)).toContainText(`Step ${index + 1} of 3`);
      await expect(dialog(page).getByRole("heading")).toHaveText(item.prompt);
      await fits(page);
      if (item.listen) {
        const path = getLedaWordAudioPath(item.completedWord);
        const audio = page.waitForResponse(response => new URL(response.url()).pathname === path);
        await choice(page, "Hear the word").click();
        expect((await audio).ok()).toBe(true);
        await expect(dialog(page)).not.toContainText("try the sound again");
      }
      if (index !== 1) {
        const wrong = distractor(item);
        await choice(page, wrong).click();
        await expect(dialog(page).getByRole("status")).toHaveText(item.incorrectFeedback);
        expect((await stored(page)).active.pending).toMatchObject({
          itemId: item.id, firstResponse: wrong, firstResponseCorrect: false, attempts: 1
        });
        if (index === 0) {
          await choice(page, "Leave for now").click();
          await expect(resume(page)).toBeVisible();
          await page.reload();
          await resume(page).click();
          await expect(dialog(page)).toContainText("Step 1 of 3");
          await expect(dialog(page).getByRole("status")).toHaveText(item.incorrectFeedback);
          await expect(choice(page, wrong)).toBeDisabled();
          await expect(choice(page, item.answer)).toBeFocused();
        }
        await fits(page);
      }
      await choice(page, item.answer).click();
      if (index === 0) {
        await page.keyboard.press("Escape");
        await expect(resume(page)).toBeFocused();
        await resume(page).click();
      }
    }
    await expect(page.getByRole("dialog", { name: "Transfer mission result" })).toContainText("Your level stays the same.");
    const saved = await stored(page);
    expect(saved.completed.filter(id => id === mission.id)).toHaveLength(1);
    expect(saved.offers).toHaveLength(1);
    expect(saved.active).toBeNull();
    expect(saved.evidence).toHaveLength(1);
    expect(saved.evidence[0]).toMatchObject({
      missionId: mission.id, context: mission.context, contentVersion: mission.contentVersion,
      masteryEligible: false, purpose: "transfer_separate_from_mastery", supportState: "corrective_feedback",
      itemResults: mission.items.map((item, index) => ({
        itemId: item.id, firstResponse: index === 1 ? item.answer : distractor(item),
        firstResponseCorrect: index === 1, response: item.answer, wordCueRequested: Boolean(item.listen),
        attempts: index === 1 ? 1 : 2, state: index === 1 ? "correct" : "correct_after_support"
      }))
    });
    await choice(page, "Back home").click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(start(page)).toHaveCount(0);
    await expect(resume(page)).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });
}

test("leaving rehearsal keeps one daily offer and a valid keyboard focus loop", async ({ page }) => {
  await loadHome(page, TRANSFER_MISSIONS[0]);
  await start(page).click();
  const leave = choice(page, "Leave for now");
  await leave.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(choice(page, TRANSFER_MISSIONS[0].mechanicRehearsal.choices.at(-1))).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(leave).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(resume(page)).toBeFocused();
  await resume(page).click();
  await expect(dialog(page)).toContainText("Practice first");
  expect((await stored(page)).offers).toHaveLength(1);
});

test("a failed optional word recording leaves the written clue and first choice available", async ({ page }) => {
  const mission = TRANSFER_MISSIONS[3];
  await page.route("**/isolated_word/**", route => route.abort());
  await loadHome(page, mission);
  await start(page).click();
  await choice(page, mission.mechanicRehearsal.answer).click();
  await choice(page, "Hear the word").click();
  await expect(dialog(page).getByRole("status")).toContainText("Read the clue");
  await choice(page, mission.items[0].answer).click();
  expect((await stored(page)).active.itemResults[0]).toMatchObject({
    state: "correct", attempts: 1, wordCueRequested: true, firstResponseCorrect: true
  });
});

test("a saved challenge never bypasses missing taught coverage", async ({ page }) => {
  await loadHome(page, TRANSFER_MISSIONS[3]);
  await start(page).click();
  await expect.poll(async () => (await stored(page)).active?.missionId).toBe(TRANSFER_MISSIONS[3].id);
  await page.goto("/preview/student-home-preview.html");
  await expect(page.locator(".kg-stage")).toBeVisible();
  await expect(resume(page)).toHaveCount(0);
  await expect(start(page)).toHaveCount(0);
});

test.describe("touch and device coverage", () => {
  test.use({ hasTouch: true });
  for (const { id, width, height } of [...STUDENT_DEVICE_PROFILES, { id: "phone", width: 390, height: 844 }]) {
    test("transfer home and worked answers fit " + id, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const mission = TRANSFER_MISSIONS[6];
      await loadHome(page, mission);
      const home = await start(page).evaluate(button => ({
        height: Math.round(button.getBoundingClientRect().height),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        smallest: Math.min(...[...document.querySelectorAll(".kg-stage button")]
          .filter(element => element.getBoundingClientRect().width > 0)
          .map(element => Math.round(element.getBoundingClientRect().height)))
      }));
      expect(home.overflow).toBe(0);
      expect(home.height).toBeGreaterThanOrEqual(STUDENT_MINIMUM_TARGET_PX);
      expect(home.smallest).toBeGreaterThanOrEqual(STUDENT_MINIMUM_TARGET_PX);
      await start(page).tap();
      await fits(page);
      for (const item of [mission.mechanicRehearsal, ...mission.items]) {
        await choice(page, distractor(item)).tap();
        await fits(page);
        await choice(page, item.answer).tap();
      }
      await fits(page);
      await choice(page, "Back home").tap();
    });
  }
});
