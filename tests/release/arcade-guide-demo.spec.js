import { expect, test } from '@playwright/test';
import { ARCADE_GUIDE_EXAMPLES, arcadeGuideForGame } from '../../src/components/learn/games/shared/arcadeGuideExamples.js';
import { GAME_LIST } from '../../src/data/learnGamesData.js';

const sizes = [[320, 568], [568, 320], [390, 844], [844, 390], [1024, 768]];
const guideCases = Object.keys(ARCADE_GUIDE_EXAMPLES);

async function openGuide(page, id) {
  await page.goto(`/preview/game-overlay.html?game=${id}&sound=1`);
  const entry = page.getByRole('button', { name: /mission guide|Open game controls/i }).first();
  await entry.waitFor();
  const tools = page.getByRole('button', { name: 'Open game controls' });
  if (await tools.isVisible()) await tools.click();
  await page.getByRole('button', { name: /mission guide/i }).click();
  const dialog = page.getByRole('dialog', { name: /mission guide/i });
  await expect(dialog).toBeVisible();
  return dialog;
}

test('Arcade examples show three independent steps and fit small screens', async ({ page }, testInfo) => {
  test.setTimeout(200_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of guideCases) {
    await page.setViewportSize({width: 1024, height: 768});
    const dialog = await openGuide(page, id);
    const example = arcadeGuideForGame(GAME_LIST.find(game => game.id === id));
    const demo = dialog.locator('.lg-action-demo');
    const next = dialog.getByRole('button', { name: 'Next step' });
    await expect(dialog.getByRole('button', { name: 'Keep playing' })).toBeFocused();
    await expect(demo.locator('li')).toHaveText(example.pieces);
    await expect.poll(() => demo.locator('img').evaluateAll(images => images.every(image => image.naturalWidth > 0))).toBe(true);
    for (const [index, frame] of example.frames.entries()) {
      if (index) await next.press('Enter');
      await expect(demo).toHaveAttribute('data-demo-frame', String(index));
      const caption = demo.getByRole('status');
      for (const label of [frame.caption, frame.touch, frame.keys]) await expect(caption).toContainText(label);
      await expect(demo.locator('[data-marked=true]')).toHaveCount(frame.marked.length);
      expect(await demo.evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0);
      for (const [width, height] of [sizes[0], sizes[1], sizes[2 + index]]) {
        await page.setViewportSize({width, height});
        const problems = await dialog.evaluate(el => {
          const panel = el.firstElementChild;
          const errors = [];
          if (panel.scrollWidth > panel.clientWidth + 1) errors.push('horizontal overflow');
          if (panel.scrollHeight > panel.clientHeight + 1) errors.push('scroll ' + (panel.scrollHeight - panel.clientHeight));
          for (const button of el.querySelectorAll('button,summary')) {
            const rect = button.getBoundingClientRect();
            if (rect.width < 56 || rect.height < 56) errors.push('small button');
          }
          return errors;
        });
        expect.soft(problems, `${id} frame ${index} • ${width}×${height}`).toEqual([]);
      }
      if (index === 1) await dialog.locator(':scope > div').screenshot({path:testInfo.outputPath(id+'.png')});
    }
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await dialog.getByRole('button', { name: 'Replay' }).click();
    await expect(demo).toHaveAttribute('data-demo-frame', '0');
    await demo.getByRole('button', { name: 'Pause' }).click();
    await next.click();
    await demo.getByRole('button', { name: 'Previous step' }).click();
    await expect(demo).toHaveAttribute('data-demo-frame', '0');
    await dialog.getByRole('button', { name: 'Keep playing' }).click();
    await expect(dialog).toHaveCount(0);
  }
});

test('Arcade dialogs cover the inert controls in short landscape', async ({ page }) => {
  await page.setViewportSize({width: 568, height: 320});
  const panel = page.locator('.lg-game-confirm');
  const header = page.locator('.lg-game-player-header');
  async function checkLayer() {
    await expect(panel).toBeVisible();
    await expect(header).toHaveAttribute('inert', '');
    expect(await panel.evaluate(el => Number(getComputedStyle(el).zIndex)))
      .toBeGreaterThan(await header.evaluate(el => Number(getComputedStyle(el).zIndex)));
  }
  await openGuide(page, 'rally-pals');
  await checkLayer();
  await panel.getByRole('button', { name: 'Keep playing' }).click();
  await page.getByRole('button', { name: 'Pause Rally Pals' }).click();
  await checkLayer();
  await panel.getByRole('button', { name: 'Resume game' }).click();
  await page.locator('.lg-game-close').click();
  await checkLayer();
  await panel.getByRole('button', { name: 'Keep playing' }).click();
  await expect(header).not.toHaveAttribute('inert', '');
});
