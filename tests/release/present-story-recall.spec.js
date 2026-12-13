import { expect, test } from '@playwright/test';
import { cycleShortFor } from '../../src/content/cycle-shorts/passages.js';
import { buildCyclePresentation } from '../../src/utils/present/presentationBuilder.js';

async function openFirstQuestion(page, cycle, day) {
  const deck = buildCyclePresentation(`cycle-${cycle}`, { day });
  const first = deck.slideCount - 3;
  await page.route('**/present-story-recall', route => route.fulfill({ contentType: 'text/html', body: deck.html }));
  await page.goto('/present-story-recall');
  await page.getByRole('button', { name: 'Start presentation' }).click();
  await page.locator('#overview-toggle').click();
  await page.locator(`[data-go-slide="${first}"]`).click();
  const slide = page.locator('.slide.active');
  await expect(slide.locator('.p-short-prompt')).toHaveText(cycleShortFor(cycle).questions[0].prompt);
  return { slide, firstQuestion: deck.manifest.slides[first] };
}

test('Monday lets the teacher model how to match the choices to story evidence', async ({ page }) => {
  const { slide, firstQuestion } = await openFirstQuestion(page, 1, 'monday');
  await expect(slide.locator('.p-short-options li')).toHaveText(firstQuestion.options);
  await expect(slide.locator('.p-short-options')).toBeVisible();
  await expect(slide.locator('.p-answer')).toBeHidden();
  await slide.getByRole('button', { name: 'Show the answer' }).click();
  await expect(slide.locator('.p-answer')).toBeVisible();
  await expect(slide.locator('.p-answer strong')).toHaveText(firstQuestion.answer);
  await expect(slide.locator('.p-answer p')).toHaveText(firstQuestion.evidence.join(' '));
  await page.keyboard.press('r');
  await expect(slide.locator('.p-answer')).toBeHidden();
  await expect(slide.locator('.p-short-options')).toBeVisible();
});

test('rereads invite an oral answer before choices and evidence, and reset after navigation', async ({ page }) => {
  const { slide, firstQuestion: q } = await openFirstQuestion(page, 19, 'tuesday');
  const list = slide.locator('.p-short-options');
  const clue = slide.locator('.p-short-recall');
  const answer = slide.locator('.p-answer');
  const button = slide.locator('[data-reveal-toggle]');
  const counter = await page.locator('#counter').innerText();

  await expect(slide.locator('.p-short-reread')).toHaveText(cycleShortFor(19).text);
  await expect(slide.locator('.p-short-picture')).toBeVisible();
  await expect(clue).toHaveText(q.recallPrompt);
  await expect(clue).toBeVisible();
  await expect(list).toBeHidden();
  await expect(slide.getByRole('listitem')).toHaveCount(0);
  await expect(answer).toBeHidden();
  await expect(button).toHaveAccessibleName('Show choices');
  await expect(button).toHaveAttribute('aria-controls', `choices-${q.questionId}`);
  await button.focus();
  await page.keyboard.press('r');
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleName('Show the answer');
  await expect(button).toHaveAttribute('aria-controls', `answer-${q.questionId}`);
  await expect(clue).toBeHidden();
  await expect(list).toBeVisible();
  await expect(slide.getByRole('listitem')).toHaveText(q.options);
  await expect(answer).toBeHidden();
  await page.keyboard.press('b');
  await expect(page.locator('#blank-screen')).toBeVisible();
  await page.keyboard.press('b');
  await expect(list).toBeVisible();
  await expect(answer).toBeHidden();
  await page.keyboard.press('r');
  await expect(answer).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(button).toHaveAccessibleName('Hide the answer and choices');
  await expect(answer.locator('strong')).toHaveText(q.answer);
  await expect(answer.locator('p')).toHaveText(q.evidence.join(' '));
  await button.click();
  await expect(button).toHaveAccessibleName('Show choices');
  await expect(list).toBeHidden();
  await expect(answer).toBeHidden();
  await expect(clue).toBeVisible();
  await expect(page.locator('#counter')).toHaveText(counter);

  await button.press('Enter');
  await expect(list).toBeVisible();
  await expect(answer).toBeHidden();
  await button.press('Space');
  await expect(answer).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(slide.locator('.p-short-prompt')).toHaveText(cycleShortFor(19).questions[1].prompt);
  await expect(list).toBeHidden();
  await expect(answer).toBeHidden();
  await page.keyboard.press('ArrowLeft');
  await expect(slide.locator('.p-short-prompt')).toHaveText(q.target);
  await expect(list).toBeHidden();
  await expect(answer).toBeHidden();
  await expect(button).toHaveAccessibleName('Show choices');
});

test.describe('phone touch controls', () => {
  test.use({ hasTouch: true });
  for (const [width, height] of [[320, 568], [568, 320]]) {
    test(`revealing the story brings the new action and evidence into view at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const { slide, firstQuestion: q } = await openFirstQuestion(page, 12, 'friday');
      await page.evaluate(() => document.fonts.ready);
      const control = slide.locator('[data-reveal-toggle]');
      await control.tap();
      await expect(control).toHaveAccessibleName('Show the answer');
      await expect(control).toBeInViewport({ ratio: 0.99 });
      await expect(slide.locator('.p-answer')).toBeHidden();
      await control.tap();
      const answer = slide.locator('.p-short-evidence');
      await expect(answer).toBeInViewport({ ratio: 0.99 });
      await expect(answer.locator('p')).toHaveText(q.evidence.join(' '));
      await expect(slide.locator('.p-short-prompt')).toHaveText(q.target);
    });
  }
});
