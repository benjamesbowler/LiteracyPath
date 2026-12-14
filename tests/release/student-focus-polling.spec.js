import { expect, test } from "@playwright/test";

async function openPolling(page, scenario) {
  await page.clock.install();
  await page.goto(`/tests/fixtures/student-focus-polling.html?scenario=${scenario}`);
  await expect(page.getByTestId("connection")).toBeVisible();
}

const requestCount = page => page.evaluate(() => window.__focusPollingRequests.length);

test("a stalled first session read times out and retries successfully", async ({ page }) => {
  await openPolling(page, "first-stall");
  await page.clock.runFor(10_000);
  await expect(page.getByTestId("connection")).toHaveText("connecting");
  expect(await page.evaluate(() => window.__focusPollingRequests[0].aborted)).toBe(true);
  await page.clock.runFor(1000);
  await expect(page.getByTestId("connection")).toHaveText("connected");
  await expect(page.getByTestId("assignment")).toHaveText("focus-first");
  expect(await requestCount(page)).toBe(2);
});

test("a stalled heartbeat retains its assignment and recovers after retry", async ({ page }) => {
  await openPolling(page, "active-stall");
  await expect(page.getByTestId("connection")).toHaveText("connected");
  await page.clock.runFor(11_000);
  await expect(page.getByTestId("connection")).toHaveText("reconnecting");
  await expect(page.getByTestId("assignment")).toHaveText("focus-first");
  await page.clock.runFor(1000);
  await expect(page.getByTestId("connection")).toHaveText("connected");
  expect(await requestCount(page)).toBe(3);
});

test("an online event cancels a stalled heartbeat and reads the assignment afresh", async ({ page }) => {
  await openPolling(page, "active-stall");
  await expect(page.getByTestId("connection")).toHaveText("connected");
  await page.clock.runFor(1000);
  expect(await requestCount(page)).toBe(2);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect.poll(() => requestCount(page)).toBe(3);
  expect(await page.evaluate(() => window.__focusPollingRequests[1].aborted)).toBe(true);
  await expect(page.getByTestId("assignment")).toHaveText("focus-first");
});

test("hiding an iPad cancels an in-flight read and foregrounding starts a fresh one", async ({ page }) => {
  await openPolling(page, "always-stall");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(await page.evaluate(() => window.__focusPollingRequests[0].aborted)).toBe(true);
  await page.clock.runFor(20_000);
  expect(await requestCount(page)).toBe(1);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => requestCount(page)).toBe(2);
});

test("a late answer for the previous student cannot overwrite the new student's assignment", async ({ page }) => {
  await openPolling(page, "first-stall");
  await page.getByRole("button", { name: "Switch student" }).click();
  await expect(page.getByTestId("assignment")).toHaveText("focus-second");
  expect(await page.evaluate(() => window.__focusPollingRequests[0].aborted)).toBe(true);
  await page.evaluate(() => window.__completeFocusPollingRequest(1));
  await expect(page.getByTestId("assignment")).toHaveText("focus-second");
  expect(await requestCount(page)).toBe(2);
});

test("changing student clears the previous lock while the new assignment loads", async ({ page }) => {
  await openPolling(page, "switch-after-connected");
  await expect(page.getByTestId("assignment")).toHaveText("focus-first");
  await page.getByRole("button", { name: "Switch student" }).click();
  await expect(page.getByTestId("assignment")).toHaveText("none");
  await page.evaluate(() => window.__completeFocusPollingRequest(2));
  await expect(page.getByTestId("assignment")).toHaveText("focus-second");
});

async function openWithWakeLock(page, scenario, mode = "grant") {
  await page.addInitScript(mode => {
    const states = [];
    window.__lockStates = states;
    const wakeLock = {
      async request(type) {
        if (type !== "screen") throw new Error("Expected a screen lock");
        const index = states.push("pending") - 1;
        if (mode === "deny") {
          states[index] = "denied";
          throw new DOMException("Denied", "NotAllowedError");
        }
        if (mode === "defer" && !index) {
          await new Promise(resolve => { window.__grantFirst = resolve; });
        }
        states[index] = "held";
        return {
          get released() { return states[index] === "released"; },
          async release() { states[index] = "released"; }
        };
      }
    };
    Object.defineProperty(navigator, "wakeLock", { value: mode === "unsupported" ? undefined : wakeLock });
  }, mode);
  await openPolling(page, scenario);
  await expect(page.getByTestId("assignment")).not.toHaveText("none");
}

const lockStates = page => page.evaluate(() => window.__lockStates);
const visibility = (page, hidden) => page.evaluate(value => {
  Object.defineProperty(document, "hidden", { configurable: true, value });
  document.dispatchEvent(new Event("visibilitychange"));
}, hidden);

for (const scenario of ["focus", "reading"]) {
  test(`${scenario} holds one screen lock across polling and reconnect, releases on hide and End`, async ({ page }) => {
    await openWithWakeLock(page, scenario);
    await page.clock.runFor(4000);
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await expect.poll(() => lockStates(page)).toEqual(["held"]);
    await visibility(page, true);
    await expect.poll(() => lockStates(page)).toEqual(["released"]);
    await visibility(page, false);
    await expect.poll(() => lockStates(page)).toEqual(["released", "held"]);
    await page.evaluate(() => window.__endSession());
    await page.clock.runFor(1100);
    await expect(page.getByTestId("assignment")).toHaveText("none");
    await expect.poll(() => lockStates(page)).toEqual(["released", "released"]);
  });

  test(`${scenario} discards a previous pupil's delayed grant without losing the new lock`, async ({ page }) => {
    await openWithWakeLock(page, scenario, "defer");
    await page.clock.runFor(3000);
    await expect.poll(() => lockStates(page)).toEqual(["pending"]);
    await page.getByRole("button", { name: "Switch student" }).click();
    await expect.poll(() => lockStates(page)).toEqual(["pending", "held"]);
    await page.evaluate(() => window.__grantFirst());
    await expect.poll(() => lockStates(page)).toEqual(["released", "held"]);
    await page.evaluate(() => window.__unmountSession());
    await expect.poll(() => lockStates(page)).toEqual(["released", "released"]);
  });

  test(`${scenario} releases its screen lock when content becomes unavailable`, async ({ page }) => {
    await openWithWakeLock(page, scenario);
    await expect.poll(() => lockStates(page)).toEqual(["held"]);
    await page.evaluate(() => window.__changeContent());
    await page.clock.runFor(1500);
    await expect.poll(() => lockStates(page)).toEqual(["released"]);
    await visibility(page, true);
    await visibility(page, false);
    await page.clock.runFor(1500);
    expect(await lockStates(page)).toEqual(["released"]);
  });
}

for (const action of ["end", "unmount", "hide"]) {
  test(`Focus releases a late grant after ${action}`, async ({ page }) => {
    await openWithWakeLock(page, "focus", "defer");
    await expect.poll(() => lockStates(page)).toEqual(["pending"]);
    if (action === "end") {
      await page.evaluate(() => window.__endSession());
      await page.clock.runFor(1100);
      await expect(page.getByTestId("assignment")).toHaveText("none");
    } else if (action === "unmount") {
      await page.evaluate(() => window.__unmountSession());
    } else {
      await visibility(page, true);
    }
    await page.evaluate(() => window.__grantFirst());
    await expect.poll(() => lockStates(page)).toEqual(["released"]);
  });
}

for (const mode of ["deny", "unsupported"]) {
  test(`Focus keeps polling when screen locks are ${mode === "deny" ? "denied" : mode}`, async ({ page }) => {
    await openWithWakeLock(page, "focus", mode);
    await page.clock.runFor(4000);
    expect(await requestCount(page)).toBeGreaterThanOrEqual(4);
    await expect(page.getByTestId("connection")).toHaveText("connected");
    expect(await lockStates(page)).toEqual(mode === "deny" ? ["denied"] : []);
  });
}

test("Focus replaces a browser-revoked lock once on reconnect", async ({ page }) => {
  await openWithWakeLock(page, "focus");
  await expect.poll(() => lockStates(page)).toEqual(["held"]);
  await page.evaluate(() => {
    window.__lockStates[0] = "released";
    window.dispatchEvent(new Event("online"));
    window.dispatchEvent(new Event("online"));
  });
  await expect.poll(() => lockStates(page)).toEqual(["released", "held"]);
});
