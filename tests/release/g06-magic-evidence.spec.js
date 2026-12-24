import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => page.setViewportSize({ width: 1024, height: 768 }));

async function openMagic(page) {
  await page.goto('/preview/child-surfaces.html?surface=phonics&island=words&unlockWords=1&step=3');
  await page.getByRole('button', { name: 'at word family, Play', exact: true }).click();
  const task = page.locator('[data-sibling-learning-task="cvc_word_magic"]');
  await expect(task).toHaveAttribute('data-practice-question', 'magic:at:cat:bat');
  return task;
}

test('Magic freezes the source, intended target and first wrong choice through guided work and transfer', async ({ page }, testInfo) => {
  await page.route('**/*.mp3', route => route.abort());
  const task = await openMagic(page);
  await task.getByRole('button', { name: 'Choose b', exact: true }).click();
  await expect(task).toHaveAttribute('data-practice-question','magic:at:bat:hat');
  const image = task.locator('img');
  await expect(image).toHaveAttribute('src',/hat/);
  await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
  await expect(task.locator('.learning-teaching-passage')).toHaveText('bat');
  await expect(task).not.toContainText('hat');
  await page.screenshot({ path: testInfo.outputPath('magic-settled-bat-target-hat.png') });
  await task.getByRole('button', { name: 'Choose c', exact: true }).click();
  await expect(task).toHaveAttribute('data-learning-phase', 'teaching');
  await expect(task).toContainText('first sound in bat');
  await task.getByRole('button', { name: 'Choose h', exact: true }).click();
  await expect(task).toHaveAttribute('data-learning-phase', 'answer');
  await expect(task).not.toHaveAttribute('data-practice-question','magic:at:bat:hat');
  const transfer = await page.evaluate(() => JSON.parse(localStorage.getItem('lp_cvc_progress_child-surface-preview:practice-session-v1')).at.checkpoint.task.episode);
  expect(transfer.role).toBe('transfer');
  expect(transfer.expected).not.toBe('hat');
  await task.getByRole('button', {name:`Choose ${transfer.expected[0]}`,exact:true}).click();
  await expect(page.getByText('Nest Built!', { exact: true })).toBeVisible();
  const magic = await page.evaluate(() => JSON.parse(localStorage.getItem('lp_cvc_progress_child-surface-preview')).at.completions.at(-1).steps.find(step => step.step === 'magic'));
  expect(magic.learningEpisodes[1].firstResponse).toMatchObject({question:{baseWord:'bat',target:'hat'},expected:'hat',selected:'cat',observedCorrect:false});
  expect(magic.learningEpisodes[1].responses.map(row=>row.presentationRole)).toEqual(['first_probe','transfer']);
  expect(magic.learningEpisodes[1].guidedActions).toHaveLength(1);
  expect(magic.attempts).toBe(2);
  expect(magic.independent).toBe(false);
  expect(magic.completionKind).toBe('supported');
  expect(magic.supportUsed).toEqual(expect.arrayContaining(['target_grapheme_prompt', 'correction', 'media_unavailable']));
});

test('Magic replay supersedes the modeled phoneme without its queued word stealing the voice', async ({ page }) => {
  const task = await openMagic(page);
  await expect(task).toHaveAttribute('data-audio-delivery','delivered');
  await page.evaluate(() => {
    window.__magicAudioCalls = [];
    const emit = window.Howl.prototype._emit;
    window.Howl.prototype._emit = function(event, id, ...args) {
      if (event === 'play') {
        if (!window.__magicAudioCalls.length) this.loop(true,id);
        window.__magicAudioCalls.push(this._src);
      }
      return emit.call(this,event,id,...args);
    };
  });
  await task.getByRole('button',{name:'Choose b',exact:true}).click();
  await expect.poll(() => page.evaluate(() => window.__magicAudioCalls.length)).toBe(1);
  await task.getByRole('button',{name:'Listen again',exact:true}).click();
  await expect(task).toHaveAttribute('data-feedback-delivery','interrupted');
  await expect(task).toHaveAttribute('data-audio-delivery','delivered');
  await page.waitForTimeout(300);
  const calls = await page.evaluate(() => window.__magicAudioCalls);
  expect(calls).toHaveLength(2);
  expect(calls[0]).not.toBe(calls[1]);
  expect(calls[1]).toMatch(/bat/);
  await expect(task).toHaveAttribute('data-practice-question','magic:at:bat:hat');
  expect(await page.evaluate(src=>window.Howler._howls.some(howl=>howl._src===src&&howl.playing()),calls[0])).toBe(false);
});
