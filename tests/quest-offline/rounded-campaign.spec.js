import { test, expect } from '@playwright/test';
import { collectCampaignPortraits } from '../../src/features/soundSeekers/rounded/campaignQuestionArtOffline.js';

if (process.platform === 'darwin') test.use({ channel: 'chromium' });
test.use({ hasTouch: true, viewport: { width: 1180, height: 820 } });

test('a child can cold-start the rounded game, collect a note and reach Muddy offline', async ({ context }) => {
  test.setTimeout(160_000);
  const errors = [];
  const portraits = collectCampaignPortraits('meadow-01');
  for (const offline of [false, true]) {
    await context.setOffline(offline);
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => {
      if (request.url().includes('/sound-seekers/') && request.failure()?.errorText !== 'net::ERR_ABORTED') {
        errors.push(new URL(request.url()).pathname);
      }
    });
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    if (offline) expect(response.fromServiceWorker()).toBe(true);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const button = name => page.getByRole('button', { name, exact: true });
    await button('Try for free').tap();
    await button('Start playing').tap();
    const chooser = page.getByRole('dialog', { name: 'Choose your Little Literacy Guide' });
    await page.getByRole('navigation', { name: 'Where to go' }).or(chooser).first().waitFor();
    if (await chooser.isVisible()) await chooser.getByRole('button', { name: 'Fluff Bob and Nan' }).tap();
    await page.locator('.kg-home-door[data-rail-destination="sounds"]').tap();
    await page.locator('.rc-title .rc-primary').tap();
    await expect(page.locator('.rc-game')).toHaveAttribute('data-scene-ready', 'true', { timeout: 45_000 });
    await expect.poll(() => page.evaluate(async () => {
      const media = await caches.open('lp-quest-media-v1');
      return (await media.keys()).map(request => new URL(request.url).pathname);
    })).toEqual(expect.arrayContaining(portraits));
    await expect.poll(() => page.locator('.rc-game img').evaluateAll(images =>
      images.filter(image => !image.naturalWidth).map(image => image.src)
    )).toEqual([]);
    const canvas = page.locator('.rc-landscape canvas');
    await expect(canvas).toHaveAttribute('data-resident-states', /muddy:attend/);
    await expect(page.locator('.rc-world-marker img')).toHaveCount(0);
    await button('Find a music note').tap();
    await expect(canvas).toHaveAttribute('data-song-notes', '1');
    await expect(canvas).toHaveAttribute('data-player-on-spring', 'true');
    await button('Walk to Muddy').tap();
    await expect(button('Help Muddy')).toBeVisible({ timeout: 40_000 });
    expect(errors).toEqual([]);
    await page.close();
  }
});
