import { expect, test } from '@playwright/test';
import { elSkillsBlockCycles } from '../../src/data/elSkillsBlockCycles.js';
import { buildCyclePlan, cycleStorageKey } from '../../src/components/cycle-practice/cyclePracticeState.js';
import { cycleActivityRevision, CYCLE_ACTIVITY_REVISION, defaultCycleCheckRevision, CYCLE_PRACTICE_VERSION } from '../../src/policy/cyclePracticePolicy.js';
import { resolveCyclePracticeAudio } from '../../src/components/cycle-practice/cyclePracticeAudio.js';
import { getCyclePracticeFeedbackAudio } from '../../src/components/cycle-practice/cyclePracticeAudio.js';
import { LEARNING_PACE } from '../../src/utils/learningPace.js';
import { createCycleTraceModel } from '../../src/components/cycle-practice/cycleTraceRules.js';

const scope = 'child-surface-preview';
const seed = `${scope}:preview`;
const cycles = elSkillsBlockCycles.filter(cycle => cycle.cycleNumber);
const families = ['pictureSound', 'letterMatch', 'rhymeMatch', 'wordBuild', 'soundSort', 'letterTrace'];
test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });

async function start(page, cycle, match, { duration = 8, mode = 'practice', expectMediaFailure = false, blockTargetAudio = false, blockSentence = false, priorSpellingRevision = "" } = {}) {
  const rounds = buildCyclePlan(cycle, mode === 'assessment' ? `${seed}:assessment` : seed, 0, mode === 'assessment', { includeSpellingTransfer: !priorSpellingRevision }).rounds;
  const index = rounds.findIndex(match);
  expect(index).toBeGreaterThanOrEqual(0);
  const key = cycleStorageKey(scope, 'preview', cycle.id);
  await page.addInitScript(({ key, index, duration, mode, revision, checkRevision, version, blockedClip, practiceSeconds }) => {
    localStorage.setItem(key, JSON.stringify({ version, activityRevision: revision, checkRevision, mode, practiceIndex: index, assessmentIndex: index,
      pass: 0, assessmentRecords: [], practiceRecords: [], attempts: 0, earnedCount: 0, paused: false,
      pendingAttempt: null, result: null, attemptId: 'cycle-touch-audit', startedAt: '2026-09-09T01:00:00Z',
      clock: { activePracticeSeconds: practiceSeconds, sessionElapsedSeconds: practiceSeconds, checkSeconds: 0 } }));
    window.__touchAudio = { duration, played: [], loads: [], created: 0, active: new Set() };
    window.Audio = class extends EventTarget {
      constructor() { super(); this.id = ++window.__touchAudio.created; this.src = ''; this.currentTime = 0; this.volume = 1; this.readyState = 4; this.paused = true; }
      load() { window.__touchAudio.loads.push({ id: this.id, src: this.src }); this.dispatchEvent(new Event('canplay')); }
      play() {
        if (blockedClip && this.src.endsWith(blockedClip)) return Promise.reject(new Error("Recorded word unavailable"));
        this.paused = false;
        window.__touchAudio.active.add(this.id);
        window.__touchAudio.played.push(this.src);
        this.timer = setTimeout(() => { this.paused = true; window.__touchAudio.active.delete(this.id); this.dispatchEvent(new Event('ended')); }, window.__touchAudio.duration);
        return Promise.resolve();
      }
      pause() { clearTimeout(this.timer); this.paused = true; window.__touchAudio.active.delete(this.id); }
    };
  }, { key, index, duration, mode, revision: priorSpellingRevision || cycleActivityRevision(cycle.cycleNumber), version: CYCLE_PRACTICE_VERSION,
    checkRevision: mode === 'assessment' ? defaultCycleCheckRevision(cycle.cycleNumber) : undefined,
    blockedClip: blockSentence ? resolveCyclePracticeAudio(rounds[index]).contentAudio : blockTargetAudio ? rounds[index].audio : "", practiceSeconds: priorSpellingRevision ? 640 : 0 });
  page.on('pageerror', error => { throw error; });
  await page.goto(`/preview/child-surfaces.html?surface=cycle-practice&cycle=${cycle.id}&motion=reduced`, { waitUntil: 'domcontentloaded' });
  if (!expectMediaFailure) await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
  return { round: rounds[index], index, key, records: () => page.evaluate(({ key, mode }) => JSON.parse(localStorage.getItem(key))[`${mode}Records`], { key, mode }) };
}

async function ready(page) {
  await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'ready');
  await expect(page.locator('.cycle-activity-space')).not.toHaveAttribute('inert');
}

test('spelling transfer hides the full word until a child completes its missing spelling', async ({ page }) => {
  await page.setViewportSize({ width: 812, height: 375 });
  const { round, records } = await start(page, cycles[21], item => item.variant === 'spellingTransfer' && item.targetWord === 'skirt');
  await ready(page);
  const model = page.locator('.cycle-vowel-word');
  await expect(model).toHaveText('skt');
  await expect(model).toHaveAttribute('aria-label', 'sk missing letters t');
  await expect(page.getByRole('button', { name: 'Hear the word', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hear skirt/i })).toHaveCount(0);
  await expect.poll(() => page.evaluate(clip => window.__touchAudio.played.some(path => path.endsWith(clip)), round.audio)).toBe(true);
  await page.getByRole('button', { name: 'ir', exact: true }).tap();
  await expect(model).toHaveText('skirt');
  await expect.poll(async () => (await records())[0]?.responseStatus).toBe('supported');
  expect((await records())[0].evidence.supportUsed).toContain('partial_word_model');
});

test('spelling transfer offers a readable model only when the word audio fails', async ({ page }) => {
  const { records } = await start(page, cycles[22], item => item.variant === 'spellingTransfer' && item.targetWord === 'playing', { blockTargetAudio: true });
  await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'unavailable');
  await expect(page.locator('.cycle-vowel-word')).toHaveText('play');
  await page.getByRole('button', { name: 'Read the word', exact: true }).tap();
  await expect(page.locator('.cycle-vowel-word')).toHaveText('playing');
  await page.getByRole('button', { name: 'ing', exact: true }).tap();
  await expect.poll(async () => (await records())[0]?.responseStatus).toBe('media_failed');
  expect((await records())[0].evidence.supportUsed).toContain('word_model');
});

test('spelling transfer starts on the next pass after a saved spelling session finishes its original deck', async ({ page }) => {
  const revision = 'cycle-play-spelling-extensions-2026-12';
  const { key, round, index } = await start(page, cycles[21], (_round, offset, rounds) => offset === rounds.length - 1, { priorSpellingRevision: revision });
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  await ready(page);
  expect((await saved()).activityRevision).toBe(revision);
  expect((await saved()).practiceIndex).toBe(index);
  await answer(page, round);
  await expect.poll(async () => (await saved()).pass).toBe(1);
  const next = await saved();
  expect(next.activityRevision).toBe(cycleActivityRevision(22));
  expect(next.practiceIndex).toBe(0);
  expect(next.clock.activePracticeSeconds).toBeGreaterThanOrEqual(640);
  expect(next.practiceRecords.some(record => record.evidence.activityRevision === revision)).toBe(true);
});

async function answer(page, round, drifting = false) {
  const activate = locator => drifting ? drift(page, locator) : locator.tap();
  if (round.mechanicId === 'letterTrace') {
    while (await page.getByRole('button', { name: 'Help me trace one part' }).isEnabled()) {
      await activate(page.getByRole('button', { name: 'Help me trace one part' }));
    }
  } else if (round.objects) {
    for (const object of round.objects) {
      await ready(page);
      await activate(page.locator(`[data-cycle-bin="${object.answer}"]`));
    }
  } else if (round.mechanicId === 'wordBuild' && round.variant !== 'wordParts') {
    if (round.variant === 'wordChange') await activate(page.getByRole('button', { name: `Change letter ${round.changeIndex + 1}: ${round.beforeLetters[round.changeIndex]}`, exact: true }));
    const missingIndex = round.variant === 'wordComplete' ? round.missingIndex : round.variant === 'wordChange' ? round.changeIndex : null;
    for (const letter of missingIndex !== null ? [round.answer[missingIndex]] : round.answer) await activate(page.getByRole('button', { name: `Add ${letter}`, exact: true }));
  } else if (round.mechanicId === 'soundSort') {
    await activate(page.locator(`[data-cycle-bin="${round.answer}"]`));
  } else {
    const choice = round.choices.find(choice => String(choice.value) === String(round.answer));
    await activate(page.getByRole('button', { name: choice.label || String(choice.value), exact: true }));
  }
}

async function drift(page, locator, { outside = false, cancel = false } = {}) {
  const box = await locator.boundingBox();
  const client = await page.context().newCDPSession(page);
  const point = { x: box.x + box.width / 2 - 7, y: box.y + box.height / 2 - 7 };
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: outside ? box.x - 20 : point.x + 14, y: point.y + 14 }] });
  await client.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
  await client.detach();
}

test('cancelled and outside finger releases never answer; repeated letters and keyboard each act once', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Trusted touch movement uses the Chromium input protocol.');
  await start(page, cycles.find(cycle => cycle.highFrequencyWords.includes('good')), round => round.variant === 'highFrequency' && round.targetWord === 'good');
  await ready(page);
  const first = page.getByRole('button', { name: 'Add g', exact: true });
  await drift(page, first, { cancel: true });
  await drift(page, first, { outside: true });
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: empty');
  await drift(page, first);
  await expect(page.locator('.cycle-word-car').nth(1)).toHaveAttribute('aria-label', 'Letter 2: empty');
  const repeated = page.getByRole('button', { name: 'Add o', exact: true });
  await repeated.tap();
  await expect(page.locator('.cycle-word-car').nth(1)).toHaveAttribute('aria-label', 'Letter 2: o');
  await expect(page.locator('.cycle-word-car').nth(2)).toHaveAttribute('aria-label', 'Letter 3: empty');
  await repeated.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.cycle-word-car').nth(2)).toHaveAttribute('aria-label', 'Letter 3: o');
  await expect(page.locator('.cycle-word-car').nth(3)).toHaveAttribute('aria-label', 'Letter 4: empty');
});

test('lost focus cancels a held answer before re-entry and fresh touch still works', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Trusted held touch uses the Chromium input protocol.');
  await start(page, cycles[2], round => round.variant === 'highFrequency' && round.targetWord === 'and');
  await ready(page);
  const button = page.getByRole('button', { name: 'Add a', exact: true });
  const box = await button.boundingBox();
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: empty');
  await button.tap();
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: a');
});

test('pausing a held touch cancels it through resume and requires a fresh released choice', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Trusted held touch uses the Chromium input protocol.');
  await start(page, cycles[2], round => round.variant === 'highFrequency' && round.targetWord === 'and');
  await ready(page);
  const button = page.getByRole('button', { name: 'Add a', exact: true });
  const box = await button.boundingBox();
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
  await page.getByRole('button', { name: 'Pause practice', exact: true }).evaluate(button => button.click());
  await expect(page.locator('.cycle-play-overlay')).toBeVisible();
  await page.locator('.cycle-play-overlay').getByRole('button', { name: 'Keep playing', exact: true }).evaluate(button => button.click());
  await ready(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: empty');
  await button.tap();
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: a');
});

test('word construction retains the first letter on pause and records the original error through guided practice', async ({ page }) => {
  const { round, records, key, index } = await start(page, cycles[2], round => round.mechanicId === 'wordBuild' && !round.variant);
  const state = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  await ready(page);
  await page.getByRole('button', { name: `Add ${round.answer[0]}`, exact: true }).tap();
  await page.getByRole('button', { name: 'Pause practice', exact: true }).tap();
  await page.locator('.cycle-play-overlay').getByRole('button', { name: 'Keep playing', exact: true }).tap();
  await ready(page);
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', `Letter 1: ${round.answer[0]}`);
  const wrong = round.choices.find(choice => choice.value !== round.answer[1]);
  await page.getByRole('button', { name: `Add ${wrong.value}`, exact: true }).tap();
  const model = page.locator('[data-learning-phase="teaching"]');
  await expect(model).toBeVisible();
  const initial = await records();
  expect(initial).toHaveLength(1);
  expect(initial[0]).toMatchObject({ responseStatus: 'incorrect', selected: [round.answer[0], wrong.value] });
  const parts = model.locator('[data-guided-model][aria-pressed="false"]');
  const steps = await parts.count();
  expect(steps).toBeGreaterThan(0);
  for (let step = 0; step < steps; step++) await parts.first().tap();
  const episode = (await state()).responseEpisode;
  if (episode?.transfer) {
    await expect.poll(async () => (await state()).responseEpisode?.role).toBe('transfer');
    await answer(page, (await state()).responseEpisode.question);
  }
  await expect.poll(async () => (await state()).practiceIndex).toBe(index + 1);
  const final = await records();
  expect(final[0]).toEqual(initial[0]);
  expect(final.at(-1)).toMatchObject({ responseStatus: 'supported', selected: round.answer, activityCompleted: true });
});

test('accepted sorting pictures occupy a separate gallery without covering labels or speakers', async ({ page }) => {
  const { round } = await start(page, cycles[2], round => round.objects?.length);
  await ready(page);
  for (const object of round.objects.slice(0, 2)) {
    await page.locator(`[data-cycle-bin="${object.answer}"]`).tap();
    await ready(page);
  }
  await expect(page.locator('.cycle-sorted-pictures img')).toHaveCount(2);
  const overlaps = await page.locator('.cycle-sort-bin-wrap').evaluateAll(wrappers => wrappers.flatMap(wrapper => {
    const gallery = wrapper.querySelector('.cycle-sorted-pictures');
    if (!gallery) return [];
    return [...gallery.querySelectorAll('img')].flatMap(img => [...wrapper.querySelectorAll('strong,button')].filter(control => {
      const a = img.getBoundingClientRect(), b = control.getBoundingClientRect();
      return Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
    }).map(control => control.getAttribute('aria-label') || control.textContent));
  }));
  expect(overlaps).toEqual([]);
});

test('a missing picture reload does not manufacture an incorrect or supported response', async ({ page }) => {
  const target = buildCyclePlan(cycles[0], seed).rounds.find(round => round.mechanicId === 'pictureSound');
  const picture = target.choices.find(choice => choice.value === target.answer);
  const pattern = url => url.pathname === picture.image;
  await page.route(pattern, route => route.abort());
  const { round, key, records } = await start(page, cycles[0], round => round.id === target.id, { expectMediaFailure: true });
  await expect(page.getByRole('button', { name: 'Reload pictures', exact: true })).toBeVisible();
  expect(await records()).toHaveLength(0);
  await page.unroute(pattern);
  await page.getByRole('button', { name: 'Reload pictures', exact: true }).tap();
  await ready(page);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).attempts, key)).toBe(0);
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0].responseStatus).toBe('correct');
});

test('a stalled picture offers reload without scoring or support', async ({ page }) => {
  await page.clock.install();
  const target = buildCyclePlan(cycles[0], seed).rounds.find(round => round.mechanicId === 'pictureSound');
  const picture = target.choices.find(choice => choice.value === target.answer);
  const pattern = url => url.pathname === picture.image;
  let release, finish;
  const pending = new Promise(resolve => { release = resolve; });
  const delivered = new Promise(resolve => { finish = resolve; });
  await page.route(pattern, async route => { await pending; await route.continue(); finish(); });
  const { round, key, records } = await start(page, cycles[0], round => round.id === target.id);
  await expect(page.locator('.cycle-activity-space').getByRole('img', { name: picture.label, exact: true })).toBeAttached();
  await page.clock.fastForward(16000);
  await expect(page.getByRole('button', { name: 'Reload pictures', exact: true })).toBeVisible();
  expect(await records()).toHaveLength(0);
  release();
  await delivered;
  await page.getByRole('button', { name: 'Reload pictures', exact: true }).tap();
  await ready(page);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).attempts, key)).toBe(0);
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0].responseStatus).toBe('correct');
});

test('a wrong check classification keeps its first record while the gallery shows the correct sound match', async ({ page }) => {
  const { round, records } = await start(page, cycles[2], round => round.objects?.length, { mode: 'assessment' });
  await ready(page);
  const first = round.objects[0];
  const wrong = round.choices.find(choice => String(choice.value) !== String(first.answer));
  await page.locator(`[data-cycle-bin="${wrong.value}"]`).tap();
  await ready(page);
  expect((await records())[0].selected).toBe(wrong.value);
  expect((await records())[0].responseStatus).toBe('incorrect');
  await expect(page.getByLabel(`Pictures with ${first.answer}`, { exact: true }).getByAltText(first.word, { exact: true })).toBeVisible();
  await answer(page, { ...round, objects: round.objects.slice(1) });
  await expect.poll(async () => (await records()).length).toBe(3);
  expect((await records())[0].selected).toBe(wrong.value);
});

test('stalled teaching audio never blocks the playfield or fabricates delivery', async ({ page }) => {
  const { round, records } = await start(page, cycles[0], round => round.mechanicId === 'pictureSound', { duration: 60000 });
  await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'playing');
  await expect(page.locator('.cycle-activity-space')).not.toHaveAttribute('inert');
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0].audioDelivery).not.toBe('delivered');
});

test('stalled feedback preserves the answer and releases the next activity at the audio deadline', async ({ page }) => {
  await page.clock.install();
  const { round, records } = await start(page, cycles[0], round => round.mechanicId === 'pictureSound', { duration: 60000 });
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  const feedbackClip = getCyclePracticeFeedbackAudio('correct');
  await expect.poll(() => page.evaluate(clip => window.__touchAudio.played.some(src => src.endsWith(clip)), feedbackClip)).toBe(true);
  await expect(page.locator('.cycle-activity-space')).toHaveAttribute('inert', '');
  await page.clock.fastForward(20_000);
  await expect(page.locator('.cycle-activity-space')).not.toHaveAttribute('inert', { timeout: LEARNING_PACE.settle + 1000 });
  await expect(page.locator('.cycle-playground')).toHaveAttribute('data-feedback', 'ready');
  expect(await records()).toHaveLength(1);
  expect((await records())[0].audioDelivery).not.toBe('delivered');
});

test('replay interrupts and restarts a speaking instruction immediately', async ({ page }) => {
  await start(page, cycles[0], round => round.mechanicId === 'pictureSound', { duration: 60000 });
  const replay = page.getByRole('button', { name: 'Hear what to do', exact: true });
  await expect(replay).toHaveAttribute('data-audio-state', 'playing');
  const before = await page.evaluate(() => window.__touchAudio.played.length);
  await expect(replay).toBeEnabled();
  await replay.tap();
  await expect.poll(() => page.evaluate(() => window.__touchAudio.played.length)).toBeGreaterThan(before);
  await expect(page.locator('.cycle-answer').first()).toBeEnabled();
});

test('a native touch click without a pointer sequence is retained as an accessible fallback', async ({ page }) => {
  await start(page, cycles[2], round => round.variant === 'highFrequency' && round.targetWord === 'and');
  await ready(page);
  await page.getByRole('button', { name: 'Add a', exact: true }).evaluate(button => {
    button.dispatchEvent(new PointerEvent('click', { bubbles: true, pointerType: 'touch', detail: 1 }));
  });
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: a');
});

test('thirty rapid replay taps keep one voice, reuse loaded audio and leave answers responsive', async ({ page }) => {
  const { round, records, index } = await start(page, cycles[0], round => round.mechanicId === 'pictureSound', { duration: 60000 });
  const replay = page.getByRole('button', { name: 'Hear what to do', exact: true });
  await expect(replay).toHaveAttribute('data-audio-state', 'playing');
  // The picture and all three rounds warm asynchronously. Do not count
  // new sources in the look-ahead window as repeated instruction loads.
  const sources = [...new Set(buildCyclePlan(cycles[0],seed).rounds.slice(index,index+3).flatMap(item => {
    const audio = resolveCyclePracticeAudio(item);
    return [...(audio.sequence || []), ...(audio.choiceAudio || [])].filter(Boolean);
  }))];
  await expect.poll(() => page.evaluate(paths => paths.filter(path => !window.__touchAudio.loads.some(load => load.src === path)),sources)).toEqual([]);
  const before = await page.evaluate(() => ({ created: window.__touchAudio.created, played: window.__touchAudio.played.length }));
  for (let tap = 0; tap < 30; tap += 1) await replay.tap();
  expect(await page.evaluate(() => ({ created: window.__touchAudio.created, played: window.__touchAudio.played.length, active: window.__touchAudio.active.size }))).toEqual({ ...before, played: before.played + 30, active: 1 });
  // The replayed instruction is still speaking when the child answers.
  // Let the following feedback recording finish normally.
  await page.evaluate(() => { window.__touchAudio.duration = 8; });
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  await expect(page.locator('.cycle-activity-space')).not.toHaveAttribute('inert', { timeout: LEARNING_PACE.word + LEARNING_PACE.settle + 1000 });
});

test('a retry reuses warmed recordings instead of recreating the entire audio window', async ({ page }) => {
  const { round, records } = await start(page, cycles[0], round => round.mechanicId === 'pictureSound');
  await ready(page);
  const before = await page.evaluate(() => window.__touchAudio.loads.filter(load => load.src));
  const wrong = round.choices.find(choice => String(choice.value) !== String(round.answer));
  await page.getByRole('button', { name: wrong.label || String(wrong.value), exact: true }).tap();
  await expect.poll(async () => (await records()).length).toBe(1);
  await ready(page);
  const after = await page.evaluate(() => window.__touchAudio.loads.filter(load => load.src));
  for (const warmed of before) {
    expect(after.filter(load => load.src === warmed.src).map(load => load.id), warmed.src).toEqual([warmed.id]);
  }
});

test('WebKit touch unlocks the real recorded instruction and records a delivered-audio word response', async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit', 'The parent independently exercises real recorded audio in Chromium.');
  test.setTimeout(45_000);
  const cycle = cycles[2];
  const rounds = buildCyclePlan(cycle, seed).rounds;
  const index = rounds.findIndex(round => round.variant === 'highFrequency' && round.targetWord === 'and');
  const key = cycleStorageKey(scope, 'preview', cycle.id);
  await page.addInitScript(({ key, index, version, revision }) => {
    localStorage.setItem(key, JSON.stringify({ version, activityRevision: revision, mode: 'practice', practiceIndex: index, assessmentIndex: 0, pass: 0,
      assessmentRecords: [], practiceRecords: [], attempts: 0, earnedCount: 0, paused: false, pendingAttempt: null, result: null,
      clock: { activePracticeSeconds: 0, sessionElapsedSeconds: 0, checkSeconds: 0 } }));
    window.__realMediaEnded = [];
    const nativePlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      this.addEventListener('ended', () => window.__realMediaEnded.push(this.currentSrc || this.src), { once: true });
      return nativePlay.apply(this, args);
    };
  }, { key, index, version: CYCLE_PRACTICE_VERSION, revision: CYCLE_ACTIVITY_REVISION });
  await page.goto('/preview/child-surfaces.html?surface=cycle-practice&cycle=cycle-3&motion=reduced');
  await expect(page.locator(".cycle-play-overlay")).toHaveCount(0);
  await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'ready', { timeout: 25000 });
  await ready(page);
  expect((await page.evaluate(() => window.__realMediaEnded)).length).toBeGreaterThanOrEqual(2);
  await answer(page, rounds[index]);
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)).practiceRecords.length, key)).toBe(1);
  const record = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).practiceRecords[0], key);
  expect(record.selected).toEqual(['a', 'n', 'd']);
  expect(record.audioDelivery).toBe('delivered');
  await page.screenshot({ path: test.info().outputPath('webkit-real-audio-and.png') });
});

test('a sorting drag follows the finger, cancels cleanly and accepts its released basket exactly once', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Trusted drag movement uses the Chromium input protocol.');
  const { round, records } = await start(page, cycles[2], round => round.objects?.length);
  await ready(page);
  const source = page.getByRole('button', { name: `Pick up ${round.objects[0].word}`, exact: true });
  const sourceBox = await source.boundingBox();
  const targetBox = await page.locator(`[data-cycle-bin="${round.objects[0].answer}"]`).boundingBox();
  const target = { x: targetBox.x + targetBox.width / 2, y: targetBox.y + targetBox.height / 2 };
  const client = await page.context().newCDPSession(page);
  const down = () => client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sourceBox.x + sourceBox.width / 2, y: sourceBox.y + sourceBox.height / 2 }] });
  await down();
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [target] });
  const ghost = await page.locator('.cycle-drag-picture').boundingBox();
  expect(Math.abs(ghost.x + ghost.width / 2 - target.x)).toBeLessThan(1);
  expect(Math.abs(ghost.y + ghost.height * .65 - target.y)).toBeLessThan(1);
  await expect(page.locator(`[data-cycle-bin="${round.objects[0].answer}"]`)).toHaveClass(/cycle-sort-bin--hovered/);
  await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect(page.locator('.cycle-drag-picture')).toHaveCount(0);
  expect(await records()).toHaveLength(0);
  await down();
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [target] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(async () => (await records()).length).toBe(1);
  await ready(page);
  await expect(page.locator('.cycle-sorted-pictures img')).toHaveCount(1);
});

test('answer hit regions remain stationary from press through release', async ({ page }) => {
  await start(page, cycles[2], round => round.variant === 'highFrequency' && round.targetWord === 'and');
  await ready(page);
  const button = page.getByRole('button', { name: 'Add a', exact: true });
  const before = await button.boundingBox();
  await page.mouse.move(before.x + before.width / 2, before.y + 1);
  await page.mouse.down();
  const held = await button.boundingBox();
  expect(held).toEqual(before);
  await page.mouse.up();
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: a');
});

test('a finger drifting inside a letter still activates on release without scrolling or losing the tap', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Trusted touch movement uses the Chromium input protocol.');
  await start(page, cycles[2], round => round.variant === 'highFrequency' && round.targetWord === 'and');
  await ready(page);
  const button = page.getByRole('button', { name: 'Add a', exact: true });
  const box = await button.boundingBox();
  const client = await page.context().newCDPSession(page);
  const point = { x: box.x + box.width / 2 - 9, y: box.y + box.height / 2 - 9 };
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + 18, y: point.y + 18 }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('.cycle-word-car').first()).toHaveAttribute('aria-label', 'Letter 1: a');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

const variants = [
  ['first-sound', round => round.mechanicId === 'pictureSound' && round.soundPosition === 'first'],
  ['ending-sound', round => round.mechanicId === 'pictureSound' && round.soundPosition === 'ending'],
  ['letter-sound', round => round.mechanicId === 'letterMatch' && !round.variant],
  ['case', round => round.variant === 'letterCase'],
  ['heard-word', round => round.variant === 'wordListen' && !round.decodableWord],
  ['cvc-word', round => round.decodableWord],
  ['rhyme', round => round.mechanicId === 'rhymeMatch'],
  ['spelling', round => round.mechanicId === 'wordBuild' && !round.variant],
  ['copy', round => round.variant === 'highFrequency' && round.targetWord === 'little'],
  ['baskets', round => round.objects?.length],
  ['beats', round => round.variant === 'syllableSort'],
  ['trace-team', round => round.mechanicId === 'letterTrace' && round.targetGrapheme.length > 1],
];
const layoutPlans = new Map();
function layoutRounds(cycle) {
  if (!layoutPlans.has(cycle.id)) layoutPlans.set(cycle.id, buildCyclePlan(cycle, seed).rounds);
  return layoutPlans.get(cycle.id);
}
for (const viewport of [{ width: 1024, height: 768 }, { width: 834, height: 1194 }, { width: 568, height: 320 }, { width: 320, height: 568 }]) {
  test(`all variant controls fit at ${viewport.width}x${viewport.height} with physical targets and separation`, async ({ page }) => {
    // Twelve full page loads share one test. Keep the normal four minutes
    // and allow a longer suite timeout on a busy local browser host.
    test.setTimeout(Math.max(240_000, test.info().timeout));
    await page.setViewportSize(viewport);
    for (const [variant, match] of variants) {
      const cycle = cycles.find(cycle => layoutRounds(cycle).some(match));
      const { round } = await start(page, cycle, match);
      await ready(page);
      if (variant === 'baskets') {
        for (const object of round.objects.slice(0, 2)) {
          await page.locator(`[data-cycle-bin="${object.answer}"]`).tap();
          await ready(page);
        }
      }
      if (['first-sound', 'ending-sound', 'rhyme'].includes(variant)) {
        expect(await page.locator('.cycle-answer--picture .cycle-picture').count()).toBeGreaterThan(1);
      }
      if (variant === 'copy') {
        await expect(page.locator('.cycle-context-replays button')).toHaveCount(2);
        await expect(page.locator('.cycle-copy-model')).toHaveText('little');
        await page.evaluate(() => document.fonts.ready);
      }
      await page.screenshot({ path: test.info().outputPath(`${viewport.width}x${viewport.height}-${variant}.png`) });
      const errors = await page.locator('.cycle-practice-page').evaluate(root => {
        const errors = [];
        const frame = root.getBoundingClientRect();
        const controls = [...root.querySelectorAll('button')].filter(button => button.getClientRects().length);
        for (const control of controls) {
          const r = control.getBoundingClientRect(), label = control.getAttribute('aria-label');
          if (r.width < 55.8 || r.height < 55.8) errors.push(`${label}: target ${r.width.toFixed(1)}x${r.height.toFixed(1)}`);
          if ((r.top < Math.max(0, frame.top) - 1 || r.left < Math.max(0, frame.left) - 1 || r.right > Math.min(innerWidth, frame.right) + 1 || r.bottom > Math.min(innerHeight, frame.bottom) + 1)) errors.push(`${label}: outside frame`);
        }
        for (let i = 0; i < controls.length; i++) for (const other of controls.slice(i + 1)) {
          const a = controls[i].getBoundingClientRect(), b = other.getBoundingClientRect();
          const dx = Math.max(b.left - a.right, a.left - b.right, 0), dy = Math.max(b.top - a.bottom, a.top - b.bottom, 0);
          if (Math.hypot(dx, dy) < 7.8) errors.push(`${controls[i].getAttribute('aria-label')} / ${other.getAttribute('aria-label')}: gap ${Math.hypot(dx, dy).toFixed(1)}`);
        }
        for (const image of root.querySelectorAll('.cycle-answer--picture .cycle-picture')) {
          const button = image.closest('button');
          const b = button.getBoundingClientRect(), r = image.getBoundingClientRect();
          if (getComputedStyle(image).objectFit !== "contain") errors.push("Picture is cropped");
          for (const x of [r.left + 1, r.right - 1]) for (const y of [r.top + 1, r.bottom - 1]) {
            if (!button.contains(document.elementFromPoint(x, y))) errors.push(`${image.alt} corner is outside its answer`);
          }
          if (r.width < b.width * 0.6 || r.height < b.height * 0.6) errors.push(`${image.alt} is too small for its answer (${Math.round(r.width)}x${Math.round(r.height)} on ${Math.round(b.width)}x${Math.round(b.height)})`);
        }
        const model = root.querySelector('.cycle-copy-model')?.getBoundingClientRect();
        if (model) for (const button of root.querySelectorAll('.cycle-build-target .cycle-picture-hear')) {
          const replay = button.getBoundingClientRect();
          const gap = Math.max(replay.left - model.right, model.left - replay.right, replay.top - model.bottom, model.top - replay.bottom);
          if (gap < 7.8) errors.push(`Copy model / replay: gap ${gap.toFixed(1)}`);
        }
        const instruction = root.querySelector('.cycle-instruction-row').getBoundingClientRect();
        const instructionFrame = root.querySelector('.cycle-instruction-row').parentElement.getBoundingClientRect();
        if (instruction.top < instructionFrame.top || instruction.bottom > instructionFrame.bottom) errors.push('Instruction clipped');
        const space = root.querySelector('.cycle-activity-space').getBoundingClientRect();
        const status = root.querySelector('.cycle-readiness').getBoundingClientRect();
        if (status.top < space.bottom - 1) errors.push('Status overlaps learning area');
        if (innerWidth <= 360 && status.bottom > innerHeight + 1) errors.push('Status outside phone viewport');
        for (const object of root.querySelectorAll('.cycle-activity-space img, .cycle-sound-sun, .cycle-copy-model, .cycle-trace__pad, .cycle-word-car, .cycle-sort-bin strong')) {
          if (!object.getClientRects().length) continue;
          const r = object.getBoundingClientRect();
          if (r.top < space.top - 1 || r.bottom > space.bottom + 1 || r.left < space.left - 1 || r.right > space.right + 1) errors.push(`${object.className.baseVal || object.className}: learning object clipped`);
        }
        if (innerHeight <= 560) {
          const title = root.querySelector('.cycle-practice-topbar__identity h1').getBoundingClientRect();
          const progress = root.querySelector('.cycle-practice-topbar__round').getBoundingClientRect();
          if (title.bottom > progress.top) errors.push('Title overlaps activity progress');
        }
        if (root.querySelector('.cycle-playground').scrollTop !== 0) errors.push('Playground scrolled under header');
        for (const button of root.querySelectorAll('.cycle-activity-space button')) {
          const rect = button.getBoundingClientRect();
          if (!button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))) {
            errors.push(`${button.getAttribute('aria-label')} does not receive a touch at its centre`);
          }
        }
        return errors;
      });
      expect(errors, `${variant} at ${viewport.width}x${viewport.height}`).toEqual([]);
      await answer(page, variant === 'baskets' ? { ...round, objects: round.objects.slice(2) } : round);
    }
  });
}

test('the full short-landscape letter team accepts continuous released finger strokes without scrolling', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Continuous trusted touch paths use the Chromium input protocol.');
  await page.setViewportSize({ width: 568, height: 320 });
  const match = round => round.mechanicId === 'letterTrace' && round.targetGrapheme.length > 1;
  const cycle = cycles.find(cycle => buildCyclePlan(cycle, seed).rounds.some(match));
  const { round, records } = await start(page, cycle, match);
  await ready(page);
  const strokes = await page.locator('.cycle-trace__pad').evaluate((pad, model) => model.strokes.map(stroke => stroke.points.filter((_, i) => i % 3 === 0 || i === stroke.points.length - 1).map(([x, y]) => {
    const p = new DOMPoint(x, y).matrixTransform(pad.getScreenCTM());
    return { x: p.x, y: p.y };
  })), createCycleTraceModel(round.targetGrapheme));
  const client = await page.context().newCDPSession(page);
  for (const stroke of strokes) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [stroke[0]] });
    for (const point of stroke.slice(1)) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await client.detach();
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0].evidence.supportUsed).not.toContain('trace_motor_help');
  expect(await page.locator('.cycle-activity-space').evaluate(space => space.scrollTop)).toBe(0);
});

test('a Cycle Check answer is accepted while its instruction is still playing', async ({ page }) => {
  const { round, records } = await start(page, cycles[0], round => round.mechanicId === 'pictureSound', { duration: 60000, mode: 'assessment' });
  await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'playing');
  await expect(page.locator('.cycle-answer').first()).toBeEnabled();
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0].audioDelivery).not.toBe('delivered');
});

for (const [number, mode, word] of [[16, 'practice', 'cake'], [19, 'assessment', 'cube']]) {
  test(`Cycle ${number} ${mode} records a long-vowel spelling response`, async ({ page }) => {
    const cycle = cycles[number - 1];
    const { round, records } = await start(page, cycle, current => current.variant === 'longVowelSpelling'
      && (mode === 'assessment' ? current.targetGrapheme === 'ue' : current.targetWord === word), { mode });
    await ready(page);
    await expect(page.locator('.cycle-vowel-word')).toHaveText(round.targetWord);
    await expect(page.getByText('Listen for the vowel. Tap the spelling in the word.', { exact: true })).toBeVisible();
    const visibleChoices = page.getByRole('group', { name: 'Choose a vowel spelling' });
    await expect(visibleChoices.getByRole('button')).toHaveCount(3);
    const clips = await page.evaluate(() => window.__touchAudio.played);
    expect(clips.some(src => src.endsWith(round.soundAudio))).toBe(true);
    expect(clips.some(src => src.endsWith(round.audio))).toBe(true);
    await visibleChoices.getByRole('button', { name: round.answer, exact: true }).tap();
    await expect.poll(async () => (await records())[0]?.targetSound).toBe(round.answer);
    expect((await records())[0]).toMatchObject({ audioDelivery: 'delivered', mode,
      construct: 'long_vowel_spelling_identification', responseStatus: 'correct' });
  });
}

test('Cycle 23 finishes a spelling turn on an action word ending in -ing', async ({ page }) => {
  const cycle = cycles[22];
  const { round, records } = await start(page, cycle, current => current.variant === 'supplementalSpelling'
    && current.targetWord === 'jumping');
  await ready(page);
  await expect(page.locator('.cycle-vowel-word')).toHaveText('jumping');
  await expect(page.getByText('Action word: jump', { exact: true })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Choose a spelling' }).getByRole('button', { name: '-ing', exact: true })).toBeEnabled();
  expect(round.answer).toBe('ing');
  await answer(page, round);
  await expect.poll(async () => (await records())[0]?.construct).toBe('spelling_pattern_identification');
  expect((await records())[0]).toMatchObject({ targetSound: 'ing', audioDelivery: 'delivered', responseStatus: 'correct' });
});

for (const cycle of cycles) {
  const family = families[(cycle.cycleNumber - 1) % families.length];
  test(`${cycle.id} accepts released touch in ${family} and saves exactly its learning actions`, async ({ page, browserName }) => {
    const { round, records } = await start(page, cycle, round => round.mechanicId === family);
    await ready(page);
    for (const image of await page.locator('.cycle-activity-space img').all()) await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await answer(page, round, browserName === 'chromium');
    await expect.poll(async () => (await records()).length).toBe(round.objects?.length || 1);
    expect((await records()).every(record => record.correct === true || record.evidence?.objectCorrect === true || record.responseStatus === 'supported' || record.responseStatus === 'correct')).toBe(true);
  });
}

for (const cycle of cycles) {
  test(`Cycle ${cycle.cycleNumber} sentence and word controls replay only their own clip and save one recognition response`, async ({ page }, info) => {
    const { round, records } = await start(page, cycle, item => item.variant === "wordListen" && item.contextText, { mode: "assessment" });
    await ready(page);
    const audio = resolveCyclePracticeAudio(round);
    const heard = () => page.evaluate(() => window.__touchAudio.played.map(src => new URL(src, location.href).pathname));
    const baseline = await heard();
    expect(baseline.slice(-3)).toEqual([audio.instructionAudio, audio.contentAudio, round.audio]);
    await expect(page.locator('.cycle-picture-model img')).toHaveAttribute('alt', round.imageWord);
    for (const [part, path] of [["sentence", audio.contentAudio], ["word", round.audio]]) {
      const control = page.getByRole("button", { name: "Hear the " + part, exact: true });
      await control.tap();
      baseline.push(path);
      await expect.poll(heard).toEqual(baseline);
      await ready(page);
      expect(await records()).toEqual([]);
      expect(await heard()).toEqual(baseline);
    }
    if ([1, 17, 27].includes(cycle.cycleNumber)) await page.screenshot({ path: info.outputPath(cycle.id + "-word.png") });
    await answer(page, round);
    await expect.poll(async () => (await records()).length).toBe(1);
    expect((await records())[0]).toMatchObject({ responseStatus: "correct", audioRequired: true, audioDelivery: "delivered", targetWord: round.targetWord });
  });
}
test("a child answering during optional sentence replay keeps credit for the complete first prompt", async ({ page }) => {
  const { round, records } = await start(page, cycles[0], item => item.variant === "wordListen" && item.contextText, { mode: "assessment" });
  await ready(page);
  await page.evaluate(() => { window.__touchAudio.duration = 60000; });
  await page.getByRole("button", { name: "Hear the sentence", exact: true }).tap();
  await expect(page.locator(".cycle-listen-button")).toHaveAttribute("data-audio-state", "playing");
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0]).toMatchObject({ responseStatus: "correct", audioRequired: true, audioDelivery: "delivered" });
});

test("an interrupted first prompt needs a complete replay before the same answer earns credit", async ({ page }) => {
  const { round, records } = await start(page, cycles[0], item => item.variant === "wordListen" && item.contextText,
    { mode: "assessment", duration: 60000 });
  const listen = page.locator(".cycle-listen-button");
  await expect(listen).toHaveAttribute("data-audio-state", "playing");
  await page.evaluate(() => { window.__touchAudio.duration = 8; });
  await page.getByRole("button", { name: "Hear the word", exact: true }).tap();
  await expect(listen).toHaveAttribute("data-audio-state", "incomplete");
  expect(await records()).toEqual([]);
  await listen.tap();
  await ready(page);
  await answer(page, round);
  await expect.poll(async () => (await records()).length).toBe(1);
  expect((await records())[0]).toMatchObject({ responseStatus: "correct", audioRequired: true, audioDelivery: "delivered" });
});

for (const blocked of ["sentence", "word"]) {
  test(`an apple and a ${blocked} failure cannot earn listening credit through the other replay`, async ({ page }) => {
    const { round, records } = await start(page, cycles[0], item => item.variant === "wordListen" && item.targetWord === (blocked === "sentence" ? "am" : "i"),
      { mode: "assessment", blockSentence: blocked === "sentence", blockTargetAudio: blocked === "word" });
    await expect(page.locator('.cycle-picture-model img')).toHaveAttribute('alt', "apple");
    await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'unavailable');
    await page.getByRole("button", { name: blocked === "sentence" ? "Hear the word" : "Hear the sentence", exact: true }).tap();
    await expect(page.locator('.cycle-listen-button')).toHaveAttribute('data-audio-state', 'incomplete');
    expect(await records()).toEqual([]);
    await answer(page, round);
    await expect.poll(async () => (await records())[0]?.responseStatus).toBe("media_failed");
    expect((await records())[0].audioDelivery).toBe("unavailable");
  });
}
