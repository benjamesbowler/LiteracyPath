import { test, expect } from '@playwright/test';
import { sightWordPool } from '../../src/utils/recognitionPractice.js';

const scope = 'fullscreen-overlay-preview';
const key = `literacy-guide-phonics-play:${scope}:target:hard`;
const read = page => page.evaluate(name => JSON.parse(localStorage.getItem(name)), key);

test('Pop the Word restores original balloon keys and prints capitals throughout practice', async ({ page }, info) => {
  const options = ['english', 'washington', "i'll", 'japanese', 'french', 'british'];
  const labels = ['English', 'Washington', "I'll", 'Japanese', 'French', 'British'];
  await page.addInitScript(({ key, scope, options, pool }) => {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(`literacy-guide-learn-games:${scope}`, JSON.stringify({
      games: { 'pop-the-word': { checkpoints: { hard: { level: 0, totalLevels: 24, sessionSeed: 3 } } } }
    }));
    localStorage.setItem(key, JSON.stringify({
      v: 1, round: 0, score: 0, correct: 0,
      gameState: { words: ['english', "i'll", ...pool.filter(word => !options.includes(word)).slice(0, 22)], pool, sessionSeed: 3, rerollKey: 0 },
      stage: { round: 0, data: { options, still: true } }
    }));
  }, { key, scope, options, pool: sightWordPool('hard') });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/preview/game-overlay.html?game=pop-the-word&difficulty=hard&sound=0&music=0');
  const resume = page.getByRole('button', { name: 'Continue', exact: true });
  await resume.click();
  const balloons = page.locator('.pr-word-balloon');
  await expect(page.locator('.pr-objective b')).toHaveText('English');
  await expect(balloons.locator('strong')).toHaveText(labels);
  expect(await balloons.evaluateAll(nodes => nodes.map(node => node.dataset.word))).toEqual(options);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath('saved-balloons.png') });
  await page.getByRole('button', { name: 'Pop English', exact: true }).click();
  await expect(page.locator('.pr-festival-stall')).toContainText('English');
  await expect(page.locator('.pr-objective b')).toHaveText("I'll");
  const saved = await read(page);
  expect(saved.evidence.firstResponses[0]).toMatchObject({ target: 'english', response: 'english', correct: true });
  expect(saved.score).toBe(20);
  expect((await balloons.locator('strong').allTextContents()).filter(text => /^[A-Z]/.test(text)).length).toBeGreaterThanOrEqual(2);

  await balloons.filter({ hasNotText: "I'll" }).first().click();
  const match = page.getByRole('button', { name: "Match I'll", exact: true });
  await expect(match).toBeVisible();
  await page.reload();
  await resume.click();
  await expect(match).toBeVisible();
  await expect(page.locator('.learning-teaching-explanation')).toContainText("Look at I'll.");
  expect((await read(page)).stage.data.recovery.task.episode.expected).toBe("i'll");
  await match.click();
  await expect(page.locator('[data-learning-phase=answer]')).toBeVisible();
  const transfer = (await read(page)).stage.data.recovery.task.episode;
  expect(transfer.role).toBe('transfer');
  const printed = await page.locator('.learning-teaching-passage').innerText();
  expect(printed.toLowerCase()).toBe(transfer.expected);
  await page.getByRole('button', { name: 'Choose ' + printed, exact: true }).click();
  await expect.poll(async () => (await read(page)).round).toBe(2);
});
