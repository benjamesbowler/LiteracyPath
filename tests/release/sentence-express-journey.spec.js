import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // These coupling fixtures exercise the authored railway deck, including repeats.
  await page.addInitScript(() => {
    const key = 'literacy-guide-learn-games:fullscreen-overlay-preview';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ games: {
      'sentence-express': { checkpoints: Object.fromEntries(['easy', 'medium', 'hard'].map(difficulty => [difficulty, { level: 0, totalLevels: 10, sessionSeed: 0 }])) }
    } }));
  });
});

async function continueSavedRailway(page) {
  const resume = page.getByRole('button', { name: 'Continue', exact: true });
  await expect(page.locator('.sx-stage').or(resume)).toBeVisible();
  if (await resume.isVisible()) await resume.click();
  await expect(page.locator('.sx-stage')).toBeVisible();
}

test('a coupled sentence waits for Send, departs engine-first and freezes its journey while paused', async ({ page }) => {
  await page.goto('/preview/game-overlay.html?game=sentence-express&sound=0&music=0');
  await continueSavedRailway(page);
  const train = page.locator('.sx-train');
  for (const word of ['I', 'can', 'run']) await page.getByRole('button', { name: `couple ${word}`, exact: true }).click();
  await expect(train.locator('.sx-ghostbox')).toHaveCount(0);
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase', 'shunt');
  await page.getByRole('button', { name: 'Send the train!', exact: false }).click();

  await expect(page.locator('.sx-motion-out')).toBeVisible();
  const x = () => train.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m41);
  const before = await x();
  await expect.poll(x).toBeLessThan(before - 10);
  await page.getByRole('button', { name: 'Close Sentence Express', exact: true }).click();
  await page.evaluate(async () => { await Promise.allSettled(document.querySelector('.sx-stage').getAnimations({ subtree: true }).map(animation => animation.ready)); });
  const paused = await x();
  await page.waitForTimeout(1700);
  expect(await x()).toBeCloseTo(paused, 0);
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase', 'depart');
  await page.getByRole('button', { name: 'Keep playing', exact: true }).click();
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase', 'shunt');
  await expect(page.getByText(/train 2 of 3/i)).toBeVisible();
});

const scope = 'literacy-guide-learn-games:fullscreen-overlay-preview';
async function openAt(page, difficulty, level = 0) {
  await page.addInitScript(({ scope, difficulty, level }) => {
    if (sessionStorage.getItem('sx-seeded')) return;
    localStorage.setItem(scope, JSON.stringify({ games: { 'sentence-express': { checkpoints: { [difficulty]: { level, totalLevels: 10 } } } } }));
    sessionStorage.setItem('sx-seeded', '1');
  }, { scope, difficulty, level });
  await page.goto(`/preview/game-overlay.html?game=sentence-express&difficulty=${difficulty}&sound=0&music=0`);
  await continueSavedRailway(page);
  await expect(page.locator('.sx-stage')).toBeVisible();
}
async function assemble(page, train) {
  if (train.engine) await page.getByRole('button', { name: `engine ${train.engine.correct}`, exact: true }).click();
  if (train.rusty) await page.getByRole('group', { name: 'Fix the rusty word' }).getByRole('button', { name: train.rusty.correct, exact: true }).click();
  if (train.gap) await page.getByRole('group', { name: 'Choose the missing word' }).getByRole('button', { name: train.gap.correct, exact: true }).click();
  for (const word of train.words.slice(train.engine ? 1 : 0)) await page.getByRole('button', { name: `couple ${word}`, exact: true }).first().click();
  if (train.caboose) await page.getByRole('group', { name: 'Choose the end mark' }).getByRole('button', { name: train.endMark, exact: true }).click();
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase', 'shunt');
  await page.getByRole('button', { name: 'Send the train!', exact: false }).click();
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');
  await expect(page.getByRole('button', { name: /pull whistle/i })).toHaveCount(0);
}
import { buildLevel } from '../../src/utils/sentenceExpressLevels.js';
test.describe('small touch screens', () => {
  test.use({ hasTouch: true });
  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
    test(`all four word cars can be tapped without scrolling at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openAt(page, 'easy', 1);
      const cars = page.getByRole('group', { name: 'Words to finish the sentence' });
      await expect(cars.getByRole('button')).toHaveCount(4);
      const words = buildLevel('easy', 1).trains[0].words;
      for (const word of words) {
        const car = cars.getByRole('button', { name: `couple ${word}`, exact: true });
        const { x, y, width, height } = await car.boundingBox();
        const center = { x: x + width / 2, y: y + height / 2 };
        expect(width).toBeGreaterThanOrEqual(56);
        expect(height).toBeGreaterThanOrEqual(56);
        expect(await car.evaluate((button, point) => button.contains(document.elementFromPoint(point.x, point.y)), center)).toBe(true);
        await page.touchscreen.tap(center.x, center.y);
        await expect(car).toHaveCount(0);
      }
      await page.getByRole('button', { name: /Send the train/ }).tap();
      await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase', 'depart');
    });
  }
});
for (const [difficulty, level] of [['easy', 6], ['medium', 4], ['hard', 9], ['hard', 2]]) {
 test(`${difficulty} level ${level + 1} repairs and all three journeys preserve separate repeated-word cars`, async ({ page }) => {
  test.setTimeout(120000); await openAt(page, difficulty, level);
  const trains = buildLevel(difficulty, level).trains;
  for (const train of trains) {
    await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id', train.id);
    await assemble(page, train);

    await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase', 'depart');
    await expect(page.locator('.sx-stage')).not.toHaveAttribute('data-phase', 'depart');
  }
  await expect(page.getByRole('button',{name:/NEXT DEPARTURE|FINISH THE LINE/})).toHaveCount(0);

  if (level === 9) {
    await expect.poll(() => page.evaluate(scope => JSON.parse(localStorage.getItem(scope)).games['sentence-express'].plays, scope)).toBe(1);
    const replay = page.getByRole('button',{name:'Replay level',exact:true});
    const next = page.getByRole('button',{name:'Next line',exact:true});
    await expect(next).toBeFocused();
    await page.screenshot({path:test.info().outputPath('sentence-express-complete.png')});
    await expect(page.locator('.lg-game-player-header')).toHaveAttribute('inert','');
    await page.keyboard.press('Tab');await expect(replay).toBeFocused();
    await page.keyboard.press('Shift+Tab');await expect(next).toBeFocused();
    await replay.click();
    await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','hard-l0-t0');
    await expect(page.locator('.sx-clock')).toContainText('ON TIME');
    const state=await page.evaluate(scope=>JSON.parse(localStorage.getItem(scope)),scope);
    expect(state.games['sentence-express'].plays).toBe(1);
    expect(state.games['sentence-express'].checkpoints.hard.level).toBe(0);
  }
  else await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id', `${difficulty}-l${level + 1}-t0`);
 });
}
for (const viewport of [{width:568,height:320},{width:390,height:844},{width:1024,height:768}]) {
 test(`${viewport.width}px full-size controls stay within their allocated work rows`,async({page})=>{
  await page.setViewportSize(viewport); await openAt(page,'hard',9);
  await page.waitForTimeout(1400);
  const bounds=await page.locator('.sx-stage').boundingBox();
  for(const selector of ['.sx-yard','.sx-mainline','.sx-workbench']) {
   const box=await page.locator(selector).boundingBox();expect(box.x).toBeGreaterThanOrEqual(bounds.x);expect(box.x+box.width).toBeLessThanOrEqual(bounds.x+bounds.width+1);expect(box.y+box.height).toBeLessThanOrEqual(bounds.y+bounds.height+1);
  }
  for (const box of await page.locator('.sx-yard button:visible').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()))) {expect(box.width).toBeGreaterThanOrEqual(56);expect(box.height).toBeGreaterThanOrEqual(56);}
  await assemble(page,buildLevel('hard',9).trains[0]);
  expect(await page.locator(".sx-stage").evaluate(node=>node.scrollLeft)).toBe(0);
  await expect(page.locator(".sx-lever")).toHaveCount(0);
  await page.screenshot({path:`.artifacts/sentence-express/assembled-${viewport.width}.png`});
 });
}
test('wrong coupling recovers; uncoupling and reload retain the exact partial train without awarding departure twice',async({page})=>{
 await openAt(page,'easy');
 await page.getByRole('button',{name:'couple run',exact:true}).click();
 await expect(page.locator('.sx-hint')).toBeVisible();
 await page.getByRole('button',{name:'couple I',exact:true}).click();
 await page.getByRole('button',{name:'couple can',exact:true}).click();
 await page.getByRole('button',{name:'Uncouple last car',exact:true}).click();
 await expect(page.getByRole('button',{name:'couple can',exact:true})).toBeVisible();
 await page.reload();await continueSavedRailway(page);
 await expect(page.locator('.sx-train .sx-ghostbox')).toHaveCount(2);
 await expect(page.locator('.sx-clock')).toContainText('Keep building');
 await page.getByRole('button',{name:'Open game controls'}).click();
 await page.getByRole('button',{name:'Timetable off'}).click();
 await page.getByRole('button',{name:'Back to the game',exact:true}).click();
 await expect(page.locator('.sx-clock')).toContainText('+1 min');
 await page.getByRole('button',{name:'couple can',exact:true}).click();
 await page.getByRole('button',{name:'couple run',exact:true}).click();
 await page.getByRole('button',{name:'Send the train!',exact:false}).click();
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');await page.reload();
 await continueSavedRailway(page);
 await expect(page.getByRole('button',{name:'Send the train!',exact:false})).toHaveCount(0);
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','easy-l0-t1');
 const snapshot = await page.evaluate(() => window.__arcadePreviewSnapshot({ history: true }));
 expect(snapshot.physical.express).toBe(0);
 expect(snapshot.physical.trainIndex).toBe(1);
 expect(snapshot.practice.evidence.sends).toHaveLength(1);
});

test('the complete easy railway reaches all ten stations, keeps totals through reload, and starts a fresh replay', async ({page})=>{
 test.setTimeout(300000); await openAt(page,'easy');
 for(let level=0;level<10;level++) {
  for(const train of buildLevel('easy',level).trains) {
   await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id',train.id);
   await assemble(page,train);
   await expect(page.locator('.sx-stage')).not.toHaveAttribute('data-phase','depart');
  }

  if(level<9) await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id',`easy-l${level+1}-t0`);
  if(level===4){await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();}
 }
 await expect.poll(()=>page.evaluate(scope=>JSON.parse(localStorage.getItem(scope)).games['sentence-express'].plays,scope)).toBe(1);
 const result=await page.evaluate(scope=>JSON.parse(localStorage.getItem(scope)).games['sentence-express'],scope);
 expect(result.highScore).toBe(450);
 await page.getByRole('button',{name:'Replay level',exact:true}).click();
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','easy-l0-t0');
 // Replay reshuffles the deck. A fresh first train can have more cars than the original.
 const replay = await page.evaluate(() => window.__arcadePreviewSnapshot({ history: true }));
 const seed = replay.practice.metadata.sessionSeed;
 expect(Number.isInteger(seed)).toBe(true);
 expect(seed).not.toBe(0);
 const first = buildLevel('easy', 0, seed).trains[0];
 expect(replay.physical.coupled).toEqual([]);
 expect(replay.practice.evidence.sends).toEqual([]);
 await expect(page.locator('.sx-train .sx-ghostbox')).toHaveCount(first.words.length);
 const cars = page.getByRole('group', { name: 'Words to finish the sentence' }).getByRole('button');
 await expect(cars).toHaveCount(first.words.length);
 for (const [slot, index] of first.sidingOrder.entries()) {
  await expect(cars.nth(slot)).toHaveAccessibleName(`couple ${first.words[index]}`);
 }
});

test('sound can be silenced during readback without halting travel or leaking stale clips into the next train',async({page})=>{
 await page.addInitScript(()=>{window.sxAudio=[];const Base=window.Audio;window.Audio=class extends Base {constructor(...args){super(...args);window.sxAudio.push(this);}};});
 await page.goto('/preview/game-overlay.html?game=sentence-express&sound=1&music=0');
  await continueSavedRailway(page);
 await assemble(page,buildLevel('easy',0).trains[0]);
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');
 await page.getByRole('button',{name:'Open game controls',exact:true}).click();
 await page.getByRole('button',{name:'Turn spoken audio and game sounds off',exact:true}).click();
 await page.getByRole('button',{name:'Back to the game',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.sxAudio.filter(a=>!a.paused&&!a.ended).length)).toBe(0);
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','easy-l0-t1');
 await expect.poll(()=>page.evaluate(()=>window.sxAudio.filter(a=>!a.paused&&!a.ended).length)).toBe(0);
});

test.describe('touch and keyboard railway controls',()=>{
 test.use({hasTouch:true,viewport:{width:568,height:320}});
 test('touch couples immediately and keyboard can undo and restore an individual carriage',async({page})=>{
  await page.goto('/preview/game-overlay.html?game=sentence-express&sound=1&music=0');
  await continueSavedRailway(page);
  await page.getByRole('button',{name:'couple run',exact:true}).tap();
  await expect(page.locator('.sx-hint')).toBeVisible();
  const bank=await page.locator('.sx-workbench').boundingBox();expect(bank.height).toBeGreaterThanOrEqual(56);
  await page.getByRole('button',{name:'couple I',exact:true}).tap();
  await page.getByRole('button',{name:'couple can',exact:true}).tap();
  await page.getByRole('button',{name:'Uncouple last car',exact:true}).focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:'couple can',exact:true})).toBeVisible();
  for(const word of ['can','run']){await page.getByRole('button',{name:`couple ${word}`,exact:true}).focus();await page.keyboard.press('Enter');}
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','shunt');
  await page.getByRole('button',{name:'Send the train!',exact:false}).focus();await page.keyboard.press('Enter');
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');
 });
});

test('a long rendered-frame gap catches travel up while preserving remaining readable highlights',async({page})=>{
 await page.goto('/preview/game-overlay.html?game=sentence-express&sound=0&music=0');
  await continueSavedRailway(page);
 await assemble(page,buildLevel('easy',0).trains[0]);
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');
 // Simulate a genuinely blocked rendering thread, not a fast-forwarded game.
 // Travel catches up immediately; remaining readback owns the same sentence.
 await page.evaluate(()=>{const start=performance.now();while(performance.now()-start<7100){/* synthetic frame gap */}});
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-journey','1.000',{timeout:1000});
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','easy-l0-t0');
 await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','easy-l0-t1',{timeout:3000});
});


test('long sentence readback survives the travel endpoint and pauses the exact current word', async ({ page }) => {
  test.setTimeout(60000);
  // Synthetic three-second word recordings exercise the current Howler owner
  // through real browser media, including its matching end events and abort.
  const samples = 44100 * 3, recording = Buffer.alloc(44 + samples * 2);
  recording.write('RIFF'); recording.writeUInt32LE(recording.length - 8, 4);
  recording.write('WAVEfmt ', 8); recording.writeUInt32LE(16, 16);
  recording.writeUInt16LE(1, 20); recording.writeUInt16LE(1, 22);
  recording.writeUInt32LE(44100, 24); recording.writeUInt32LE(88200, 28);
  recording.writeUInt16LE(2, 32); recording.writeUInt16LE(16, 34);
  recording.write('data', 36); recording.writeUInt32LE(samples * 2, 40);
  await page.route(/\/audio\/.*(?:isolated_word|words).*\.mp3(?:\?.*)?$/, request => request.fulfill({ contentType: 'audio/wav', body: recording }));
  await page.goto('/preview/game-overlay.html?game=sentence-express&sound=1&music=0');
  await continueSavedRailway(page);
  for (const word of ['I', 'can', 'run']) await page.getByRole('button', { name: `couple ${word}`, exact: true }).click();
  await page.getByRole('button', { name: 'Send the train!', exact: false }).click();
  const id=await page.locator('.sx-stage').getAttribute('data-train-id');
  await page.waitForTimeout(7100);
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id',id);
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','depart');
  const speaking = () => page.evaluate(() => window.Howler._howls.filter(audio => /isolated_word|words/.test(audio._src) && audio.playing()).length);
  expect(await speaking()).toBe(1);
  await page.getByRole('button',{name:'Close Sentence Express',exact:true}).click();
  const pausedReadback=await page.evaluate(() => window.__arcadePreviewSnapshot().readback);
  await page.waitForTimeout(3000);
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id',id);
  expect(await speaking()).toBe(0);
  expect(await page.evaluate(() => window.__arcadePreviewSnapshot().readback)).toEqual(pausedReadback);
  await page.getByRole('button',{name:'Keep playing',exact:true}).click();
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-train-id','easy-l0-t1');
});
