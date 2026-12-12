import { expect, test } from '@playwright/test';

const snapshot = page => page.evaluate(() => window.__sentenceGroveSnapshot?.());

test('Sentence Grove shows the actual cat and keeps movement live with sound off', async ({ page }) => {
  // Use the authored deck without replacing randomness used by the renderer.
  await page.addInitScript(() => {
    const key = 'literacy-guide-learn-games:fullscreen-overlay-preview';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      games: { 'star-gallery': { checkpoints: { easy: { level: 0, totalLevels: 10, sessionSeed: 0 } } } }
    }));
  });
  await page.goto('/preview/game-overlay.html?game=star-gallery&sound=0&music=0');
  const continueButton=page.getByRole('button',{name:'Continue',exact:true});
  await expect(page.locator('[data-role="picture-image"]').or(continueButton)).toBeVisible();
  if(await continueButton.isVisible())await continueButton.click();
  // The loading notice is also absent before the scene mounts. Wait for
  // the actual renderer, including a switch to Canvas during GPU warmup.
  await expect(page.locator('.sg-clearing')).toContainText('Apple Hill · 0/4');
  await page.waitForFunction(() => window.__sentenceGroveSnapshot?.()?.graphicsLoading === false, null, {timeout:60000});
  await expect(page.getByText('Getting your grove ready…',{exact:true})).toBeHidden();
  const picture = page.locator('[data-role="picture-image"]');
  await expect(picture).toHaveAttribute('alt', 'A cat');
  await expect.poll(() => picture.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.locator('[data-role="display"]')).toHaveText('__ cat sat on the mat.');
  await expect(page.getByText(/Picture cue:/)).toHaveCount(0);
  await expect.poll(async () => (await snapshot(page)).countdown).toBe(0);
  const before = await snapshot(page);
  await page.keyboard.down('ArrowUp');
  await expect.poll(async () => (await snapshot(page)).player.z).not.toBe(before.player.z);
  await page.keyboard.up('ArrowUp');
  const moved = await snapshot(page);
  expect(Math.abs(-Math.sin(moved.vehicleYaw) - Math.sin(moved.player.yaw))).toBeLessThan(0.001);
  expect(Math.abs(-Math.cos(moved.vehicleYaw) - Math.cos(moved.player.yaw))).toBeLessThan(0.001);
});

test('a physically driven nearby tree always accepts the advertised cut', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind === 'webgl' || kind === 'webgl2') return null;
      return getContext.call(this, kind, ...args);
    };
    localStorage.setItem('literacy-guide-learn-games:fullscreen-overlay-preview', JSON.stringify({
      games: { 'star-gallery': { checkpoints: { easy: { level: 0, totalLevels: 10, sessionSeed: 0 } } } }
    }));
  });
  await page.clock.install();
  await page.goto('/preview/game-overlay.html?game=star-gallery&sound=1&music=0');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('[data-role="cut"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Getting your grove ready…', { exact: true })).toBeHidden({ timeout: 30_000 });
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 250));
  let state = await snapshot(page);
  const target = state.tokens.filter(t => t.isCorrect).sort((a,b) => Math.hypot(a.position.x-state.player.x,a.position.z-state.player.z)-Math.hypot(b.position.x-state.player.x,b.position.z-state.player.z))[0];
  const held = new Set();
  for (let step=0; step<700 && state.nearTreeLabel !== target.label; step++) {
    const dx=target.position.x-state.player.x,dz=target.position.z-state.player.z;
    const angle=Math.atan2(Math.sin(Math.atan2(dx,dz)-state.player.yaw),Math.cos(Math.atan2(dx,dz)-state.player.yaw));
    const next=new Set(Math.abs(angle)>0.09?[angle>0?'ArrowLeft':'ArrowRight']:[]);
    if(Math.abs(angle)<0.65)next.add('ArrowUp');
    for(const key of held)if(!next.has(key)){await page.keyboard.up(key);held.delete(key);}
    for(const key of next)if(!held.has(key)){await page.keyboard.down(key);held.add(key);}
    await page.clock.runFor(80);
    state=await snapshot(page);
  }
  for(const key of held)await page.keyboard.up(key);
  expect(state.nearTreeLabel).toBe(target.label);
  const before=state.correct+state.mistakes;
  await page.getByRole('button',{name:'Cut the nearby answer tree',exact:true}).press('Enter');
  await page.clock.runFor(20);
  state=await snapshot(page);
  expect(state.correct+state.mistakes).toBe(before+1);
  expect(state.correct).toBe(1);
  await expect(page.locator('[data-role="display"]')).toHaveText('The cat sat on the mat.');
  const replay = page.getByRole('button', { name: 'Hear your repaired sentence', exact: true });
  await expect(replay).toBeEnabled();
  const { width, height } = await replay.boundingBox();
  expect(width).toBeGreaterThanOrEqual(56);
  expect(height).toBeGreaterThanOrEqual(56);
  expect(await replay.evaluate(button => parseFloat(getComputedStyle(button).fontSize))).toBeGreaterThanOrEqual(16);
});


test('missing garden artwork retains the original rover and usable answer trees', async ({ page }) => {
  await page.route('**/game-assets/arcade-worlds/*.glb', route => route.abort());
  await page.goto('/preview/game-overlay.html?game=star-gallery&sound=0&music=0');
  await expect(page.locator('[data-garden-world-state]')).toHaveAttribute('data-garden-world-state','fallback');
  const before=await snapshot(page);
  expect(before.tokens.length).toBeGreaterThan(0);
  await page.keyboard.down('ArrowUp');
  await expect.poll(async () => (await snapshot(page)).player.z).not.toBe(before.player.z);
  await page.keyboard.up('ArrowUp');
  await expect(page.getByRole('button',{name:'Cut the nearby answer tree',exact:true})).toBeVisible();
});
