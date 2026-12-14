import { expect, test } from '@playwright/test';
import { loadLiteracyMockBank } from '../../src/data/literacyMockBank.js';
import { resolveLiteracyMockAudioPath } from '../../src/data/literacyMockAudioDelivery.js';
import { resolveLiteracyMockImagePath } from '../../src/data/literacyMockImageDelivery.js';
import { selectLiteracyMockPlan } from '../../src/utils/literacyMockPlanner.js';

const version = 'literacy-mock-v18';
const fixture = '/tests/fixtures/literacy-mock.html?device=1&count=15&policy=continuous-v1&version=' + version;
const question = (page, n) => page.getByRole('region', { name: 'Question ' + n, exact: true });

async function firstQuestionPaths() {
  const bank = await loadLiteracyMockBank({ contentVersion: version, includeUnavailable: true });
  const plan = selectLiteracyMockPlan(bank.filter(item => item.mediaReady), {
    sessionId: 'mock-session', studentId: 'student-a', itemCount: 15, routingPolicy: 'continuous-v1'
  });
  const first = bank.find(item => item.id === plan.itemIds[0]);
  return [...first.requiredAudioPaths.map(path => resolveLiteracyMockAudioPath(path.split('#')[0])),
    ...first.requiredImagePaths.map(path => resolveLiteracyMockImagePath(path.split('#')[0]))];
}

for (const stage of ['shell', 'media']) test('Mock MAP resumes the same attempt after ' + stage + ' cache quota failure', async ({ page }, info) => {
  test.skip(stage === 'shell' && process.env.LP_MOCK_PRODUCTION_PROOF !== '1', 'Executable caching runs in production builds only.');
  test.setTimeout(210000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // Leave the first question usable even when optional background downloads fail.
  const allowed = stage === 'media' ? await firstQuestionPaths() : [];
  await page.addInitScript(({ stage, allowed }) => {
    const write = Cache.prototype.put;
    const keep = new Set(allowed.map(path => new URL(path, location.href).pathname));
    window.__quota = { blocked: true, failures: 0 };
    // The production worker may have precached every asset. Simulate a single
    // missing shell entry so the real executable retention path must write it.
    if (stage === 'shell') {
      const match = Cache.prototype.match;
      let missing;
      Cache.prototype.match = async function (request, options) {
        const path = new URL(request.url || request, location.href).pathname;
        if (!missing && path.startsWith('/assets/')) missing = path;
        if (window.__quota.blocked && missing === path) return undefined;
        return match.call(this, request, options);
      };
    }
    Cache.prototype.put = async function (request, response) {
      const path = new URL(request.url || request, location.href).pathname;
      const target = stage === 'shell' ? path.startsWith('/assets/') : /^\/(audio|images|media)\//.test(path) && !keep.has(path);
      if (target && window.__quota.blocked) {
        window.__quota.failures++;
        throw new DOMException('No space for cache', 'QuotaExceededError');
      }
      return write.call(this, request, response);
    };
  }, { stage, allowed });
  await page.goto(fixture + '&case=' + encodeURIComponent(info.testId));
  const count = stage === 'media' ? 1 : 0;
  if (stage === 'media') {
    await expect(question(page, 1)).toBeVisible({ timeout: 90000 });
    await expect.poll(() => page.evaluate(() => window.__quota.failures)).toBeGreaterThan(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.getByRole('button', { name: 'Listen to the question' }).click();
    await page.locator('.literacy-mock-choice').first().click();
    const next = page.getByRole('button', { name: 'Next question', exact: true });
    await expect(next).toBeEnabled({ timeout: 45000 });
    await next.click();
  }
  await expect.poll(() => page.evaluate(() => window.__quota.failures), { timeout: 90000 }).toBeGreaterThan(0);
  await expect(page.getByRole('alert')).toContainText('needs more storage space', { timeout: 3000 });
  await expect(page.getByText(/without clearing website data/)).toBeVisible();
  await expect(question(page, count + 1)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Go to another question' })).toHaveCount(0);
  const saved = await page.evaluate(() => window.__literacyMock.device());
  expect(saved.run.responses).toHaveLength(count);
  expect(saved.requests.filter(request => request.response)).toHaveLength(count);
  if (count) {
    const audio = Object.values(saved.run.responses[0].audioDelivery);
    expect(audio.length).toBeGreaterThan(0);
    expect(audio.every(status => status === 'completed')).toBe(true);
  }
  expect(saved.run.presentations).toHaveLength(count);
  expect(saved.run.mediaFailures).toEqual([]);
  expect(saved.serverRun.offlineLeaseId).toBeTruthy();
  const retry = page.getByRole('button', { name: 'Try again', exact: true });
  await expect(retry).toBeInViewport();
  await expect(page.locator('[data-child-progress]')).toHaveText(count ? '1 question finished' : '0 questions finished');
  await page.screenshot({ path: info.outputPath(stage + '-storage-warning.png'), scale: 'css' });
  await page.evaluate(() => { window.__quota.blocked = false; });
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await retry.tap();
  else await retry.click();
  await expect(question(page, count + 1)).toBeVisible({ timeout: 90000 });
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__literacyMock.device().run.presentations.length)).toBe(count + 1);
  const resumed = await page.evaluate(() => window.__literacyMock.device());
  expect(resumed.serverRun.offlineLeaseId).toBe(saved.serverRun.offlineLeaseId);
  expect(resumed.run.responses).toEqual(saved.run.responses);
  expect(resumed.requests.slice(0, saved.requests.length)).toEqual(saved.requests);
  expect(resumed.run.presentations[count].questionId).toBe(saved.run.plan.itemIds[count]);
  expect(resumed.run.mediaFailures).toEqual([]);
  const leases = await page.evaluate(() => window.__literacyMock.state().calls.filter(call =>
    call.name === 'student_sync_literacy_mock_batch' && !call.args.p_lease_id).length);
  expect(leases).toBe(1);
  expect(errors).toEqual([]);
  await page.screenshot({ path: info.outputPath(stage + '-resumed.png'), scale: 'css' });
});

test('a transient Mock MAP cache failure still retries automatically', async ({ page }, info) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    const open = CacheStorage.prototype.open;
    window.__mediaCacheAttempts = 0;
    CacheStorage.prototype.open = async function (name) {
      if (name === 'lp-mock-public-media-v1' && ++window.__mediaCacheAttempts === 1) {
        throw new TypeError('Temporary cache failure');
      }
      return open.call(this, name);
    };
  });
  await page.goto(fixture + '&case=' + encodeURIComponent(info.testId));
  await expect(question(page, 1)).toBeVisible({ timeout: 90000 });
  expect(await page.evaluate(() => window.__mediaCacheAttempts)).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(await page.evaluate(() => window.__literacyMock.device().run.mediaFailures)).toEqual([]);
});
