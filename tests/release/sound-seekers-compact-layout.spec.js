import { expect, test } from "@playwright/test";

if (process.platform === 'darwin') test.use({ channel: 'chromium' });
test.use({ hasTouch: true });

async function openCampaign(page, scope) {
  await page.goto('/preview/rounded-campaign.html?stage=meadow-01&simple=1&scope=' + scope);
  await page.locator('.rc-title .rc-primary').tap();
  const game = page.locator('[data-sound-seekers-game="rounded-campaign"]');
  await expect(game).toHaveAttribute('data-mode', 'explore');
  await expect(game).toHaveAttribute('data-scene-ready', 'true');
}

async function expectVisiblePreschoolTargets(page, locator) {
  const targets = await locator.evaluateAll(nodes => nodes.map(node => {
    const bounds = node.getBoundingClientRect();
    return {
      label: node.getAttribute("aria-label") || node.textContent?.trim() || "control",
      left: bounds.left,
      top: bounds.top,
      right: bounds.right,
      bottom: bounds.bottom,
      width: bounds.width,
      height: bounds.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight
    };
  }));
  expect(targets.length).toBeGreaterThan(0);
  for (const target of targets) {
    expect(target.width, `${target.label} width`).toBeGreaterThanOrEqual(56);
    expect(target.height, `${target.label} height`).toBeGreaterThanOrEqual(56);
    expect(target.left, `${target.label} left edge`).toBeGreaterThanOrEqual(0);
    expect(target.top, `${target.label} top edge`).toBeGreaterThanOrEqual(0);
    expect(target.right, `${target.label} right edge`).toBeLessThanOrEqual(target.viewportWidth + 0.5);
    expect(target.bottom, `${target.label} bottom edge`).toBeLessThanOrEqual(target.viewportHeight + 0.5);
  }
}

for (const viewport of [
  { width: 568, height: 320 },
  { width: 720, height: 450 },
  { width: 844, height: 390 }
]) {
  test(`compact expedition keeps movement and learning controls in frame at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openCampaign(page, `compact-layout-${viewport.width}x${viewport.height}`);

    const movement = page.locator(".rc-movement button");
    const learning = page.getByRole("button", { name: "Walk to Muddy", exact: true });
    await expectVisiblePreschoolTargets(page, page.locator(".rc-jump"));
    await expect(movement).toHaveCount(4);
    await expect(learning).toHaveCount(1);

    await expectVisiblePreschoolTargets(page, movement);
    await expectVisiblePreschoolTargets(page, learning);

    // The second beacon sits close above Muddy. Neither mission may turn
    // into a keyboard-only stop or take the other one's tap.
    const first = page.getByRole("button", { name: "Walk to Muddy: Listen at the Roots", exact: true });
    const second = page.getByRole("button", { name: "Walk to Muddy: Soap on the Shelf", exact: true });
    for (const marker of [first, second]) {
      await expect(marker).toBeVisible();
      await expectVisiblePreschoolTargets(page, marker);
      await expect.poll(() => marker.evaluate(node => {
        const rect = node.getBoundingClientRect();
        return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === node;
      })).toBe(true);
    }
    await second.tap();
    await expect(page.locator(".rc-landscape canvas")).toHaveAttribute("data-navigation-target", "meadow-01-2");

    expect(await page.evaluate(() => ({
      documentOverflow: document.documentElement.scrollWidth
        - document.documentElement.clientWidth,
      bodyOverflow: document.body.scrollWidth - document.body.clientWidth,
      gameOverflow: document.querySelector("[data-sound-seekers-game]").scrollWidth
        - document.querySelector("[data-sound-seekers-game]").clientWidth
    }))).toEqual({ documentOverflow: 0, bodyOverflow: 0, gameOverflow: 0 });
  });
}

test("phone modal paints above expedition toolbar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCampaign(page, "compact-layout-modal");
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  const point = await pause.evaluate(button => {
    const box = button.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  await pause.tap();
  const dialog = page.getByRole("dialog", { name: "Paused" });
  await expect(dialog).toBeVisible();

  // Native modal dialogs paint in the browser top layer, above every z-index.
  const stacking = await dialog.evaluate((modal, { x, y }) => ({
    inTopLayer: modal.matches(":modal"),
    pointOwnedByModal: modal.contains(document.elementFromPoint(x, y)),
    focusOwnedByModal: modal.contains(document.activeElement),
    horizontalOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }), point);
  expect(stacking).toEqual({
    inTopLayer: true,
    pointOwnedByModal: true,
    focusOwnedByModal: true,
    horizontalOverflow: 0
  });
  await dialog.getByRole('button', { name: 'Keep playing', exact: true }).tap();
  await expect(dialog).toBeHidden();
});
