import { test, expect } from '@playwright/test';
import { sightWordPool } from '../../src/utils/recognitionPractice.js';
import { phonicsPictureClue } from '../../src/utils/phonicsPicturePrompts.js';
import { buildBurrowMissions } from '../../src/utils/burrowBuildersRules.js';
import { grammarGrindLadder } from '../../src/utils/grammarGrindLevels.js';
import { getChildWordAsset } from '../../src/data/childAssets.js';

test('Pop restores an old homophone board as supported print matching without moving balloons', async ({ page }) => {
  const key = 'literacy-guide-phonics-play:fullscreen-overlay-preview:target:hard';
  const pool = sightWordPool('hard');
  const options = ['sight', 'weight', 'passed', 'wait', 'site', 'past'];
  await page.addInitScript(({ key, pool, options }) => {
    localStorage.setItem('literacy-guide-learn-games:fullscreen-overlay-preview', JSON.stringify({
      games: { 'pop-the-word': { checkpoints: { hard: { level: 0, totalLevels: 24, sessionSeed: 8 } } } }
    }));
    localStorage.setItem(key, JSON.stringify({
      v: 1, round: 0, score: 0, correct: 0,
      gameState: { words: ['wait', ...pool.filter(word => word !== 'wait').slice(0, 23)], pool, sessionSeed: 8, rerollKey: 0 },
      stage: { round: 0, data: { options, still: true } }
    }));
  }, { key, pool, options });
  await page.goto('/preview/game-overlay.html?game=pop-the-word&difficulty=hard&sound=1&music=0');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Hear target', exact: true })).toBeEnabled();
  await expect(page.locator('.pr-objective strong')).toHaveText('Match wait');
  expect(await page.locator('.pr-word-balloon').evaluateAll(items => items.map(item => item.dataset.word))).toEqual(options);
  await page.getByRole('button', { name: 'Pop wait', exact: true }).click();
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)).evidence?.firstResponses?.[0]?.supportUsed, key))
    .toContain('printed_target');
});

const snapshot = page => page.evaluate(() => window.__arcadePreviewSnapshot?.());
const games = ['letter-leap', 'word-bridge', 'grammar-grind', 'tower-tumble', 'burrow-builders', 'sound-safari'];
for (const game of games) {
  test(`${game} keeps a usable clue without pictures or sound`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.addInitScript(id => {
      localStorage.setItem('lp-arcade-onboarded-v1:' + id, '1');
      if (id !== 'sound-safari') return;
      window.drawnLabels = new Set();
      const draw = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        window.drawnLabels.add(text);
        return draw.call(this, text, ...args);
      };
    }, game);
    // Fallback fonts can make the title wider just when the text clue is essential.
    const blocked = ['word-bridge', 'tower-tumble'].includes(game) ? ['image', 'font'] : ['image'];
    await page.route('**/*', route => blocked.includes(route.request().resourceType()) ? route.abort() : route.continue());
    await page.goto(`/preview/game-overlay.html?game=${game}&difficulty=easy&sound=0&music=0`);
    let word, prompt;
    if (game === 'letter-leap') {
      await page.waitForFunction(() => document.querySelector('.letter-leap')?.__letterLeapMotion?.().running);
      word = await page.locator('.letter-leap').evaluate(root => root.__letterLeapMotion().word);
      prompt = page.locator('[data-ll="lab"]');
    } else if (game === 'word-bridge') {
      await page.waitForFunction(() => document.querySelector('.word-bridge-world')?.bridgeSnapshot);
      word = await page.locator('.word-bridge-world').evaluate(root => root.bridgeSnapshot().slots.map(s => s.needed).join(''));
      prompt = page.locator('[data-wb="lab"]');
    } else if (game === 'grammar-grind') {
      await page.waitForFunction(() => window.__arcadePreviewSnapshot?.()?.picture?.delivery === 'unavailable');
      await page.waitForFunction(() => {
        const state = window.__arcadePreviewSnapshot?.();
        return state && !state.graphicsLoading && !state.assetsLoading && state.phase === 'playing';
      });
      const source = (await snapshot(page)).picture.source;
      word = grammarGrindLadder('easy').find(level => getChildWordAsset(level.audioWord)?.image === source)?.audioWord;
      prompt = page.locator('[data-gg="prompt"]');
    } else if (game === 'tower-tumble') {
      const retry = page.getByRole('button', { name: 'Retry the word picture' });
      await expect(retry).toBeVisible();
      for (const [width, height] of [[568, 320], [844, 390]]) {
        await page.setViewportSize({ width, height });
        await expect.poll(() => retry.evaluate(button => {
          const box = button.getBoundingClientRect();
          const title = document.querySelector('.lg-game-title-chip').getBoundingClientRect();
          return box.width >= 56 && box.height >= 56 && box.left >= title.right &&
            button.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
        })).toBe(true);
      }
      word = (await snapshot(page)).word;
      prompt = page.locator('.tower-tumble__mission > strong');
    } else if (game === 'burrow-builders') {
      await page.waitForFunction(() => window.__arcadePreviewSnapshot?.()?.phase === 'ready');
      await page.getByRole('button', { name: 'Word kits', exact: true }).click();
      const picture = page.locator('.burrow-builders__picture');
      await expect(picture).toContainText('Picture unavailable');
      expect(await picture.evaluate(box => box.scrollWidth <= box.clientWidth)).toBe(true);
      const state = await snapshot(page);
      word = buildBurrowMissions('easy', state.seed, 0)[state.cursor].word;
      prompt = page.locator('.burrow-builders__cue > strong');
    } else {
      await page.waitForFunction(() => window.__arcadePreviewSnapshot?.()?.currentTask?.item?.word);
      word = (await snapshot(page)).currentTask.item.word;
    }
    if (game === 'word-bridge' || game === 'tower-tumble') {
      const panel = page.locator(game === 'word-bridge' ? '[data-wb-panel="target"]' : '.tower-tumble__hud');
      for (const [width, height] of [[568, 320], [701, 390], [932, 430], [844, 390]]) {
        await page.setViewportSize({ width, height });
        await expect.poll(() => panel.evaluate(node => {
          const box = node.getBoundingClientRect();
          const title = document.querySelector('.lg-game-title-chip').getBoundingClientRect();
          const controls = document.querySelector('.lg-game-player-actions').getBoundingClientRect();
          return box.left >= title.right + 4 && box.right <= controls.left - 4;
        })).toBe(true);
      }
    }
    const clue = phonicsPictureClue(word);
    expect(clue).toBeTruthy();
    expect(clue).not.toMatch(new RegExp(`\\b${word}\\b`, 'i'));
    if (prompt) {
      await expect(prompt).toHaveText(clue);
      await expect(prompt).toBeInViewport({ ratio: 0.98 });
      const title = await page.locator('.lg-game-title-chip').boundingBox();
      const box = await prompt.boundingBox();
      expect(box.x >= title.x + title.width || box.y >= title.y + title.height).toBe(true);
    } else {
      await expect.poll(() => page.evaluate(label => window.drawnLabels.has(label), clue)).toBe(true);
    }
    await page.screenshot({ path: testInfo.outputPath(`${game}-without-media.png`) });
  });
}
