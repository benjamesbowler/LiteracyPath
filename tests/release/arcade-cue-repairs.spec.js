import { expect, test } from '@playwright/test';

// Exercise real touch events, keyboard focus and the hosted full-screen overlay.
test.use({ viewport: { width: 568, height: 320 }, hasTouch: true });
if (process.platform === 'darwin') test.use({ channel: 'chromium' });

const snapshot = page => page.evaluate(() => window.__arcadePreviewSnapshot?.());
async function open(page, game, sound=false) {
  await page.goto(`/preview/game-overlay.html?game=${game}&difficulty=easy&sound=${Number(sound)}&music=0&taughtCycle=9`);
  await page.waitForFunction(() => Boolean(window.__arcadePreviewSnapshot?.()));
}

test('touch and keyboard both contrast the wrong SoundKeys unit with the needed sound', async ({page})=>{
  await open(page, 'soundkeys', true);
  await expect.poll(async () => (await snapshot(page)).evidence.audioReceipts.some(r=>r.kind==='target')).toBe(true);
  const initial = await snapshot(page), expected = initial.target.tokens[0];
  const keys = page.locator('.soundkeys-keyboard button');
  const index = (await keys.evaluateAll(list=>list.map(b=>b.dataset.token))).findIndex(value=>value!==expected);
  const key = keys.nth(index), wrong = await key.getAttribute('data-token');
  const sounds = async ()=>(await snapshot(page)).evidence.audioReceipts.filter(r=>r.kind==='unit').map(r=>r.token);
  await key.tap();
  await expect.poll(sounds).toEqual([wrong,expected]);
  await expect(page.locator('.sk-feedback')).toContainText('in bank');
  await key.focus();
  await page.keyboard.press(String(index+1));
  await expect.poll(sounds).toEqual([wrong,expected,wrong,expected]);
  const {tokens,evidence} = await snapshot(page);
  expect(tokens).toEqual([]);
  expect(evidence.firstResponses).toHaveLength(1);
  expect(evidence.firstResponses[0]).toMatchObject({expected,selected:wrong,correct:false,source:'pointer'});
  expect(evidence.assistedRetries[0]).toMatchObject({expected,selected:wrong,correct:false,source:'computer'});
});

test('a named Rhyme Pop anchor stays supported on the first choice', async ({page})=>{
  await open(page,'rhyme-pop');
  const anchor=(await snapshot(page)).currentTask.targetWord;
  await expect(page.locator('.rp-cue h2')).toHaveText('Pop every word that rhymes with this.');
  await page.getByRole('button',{name:'Show the picture name with help'}).tap();
  await expect(page.locator('.rp-cue h2')).toHaveText('Pop every word that rhymes with '+anchor+'.');
  const balloon = page.locator('.rp-balloon-control').first();
  await balloon.focus();
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await snapshot(page)).evidence.firstResponses.length).toBe(1);
  const answer=(await snapshot(page)).evidence.firstResponses[0];
  expect(answer.supportReasons).toContain('named-picture');
  expect(answer.wordVisible).toBe(true);
  expect(answer.independentRhymePractice).toBe(false);
});

test('Reel and Read offers stationary taps for the same swimming school', async ({page})=>{
  await open(page,'reel-read');
  await page.getByRole('button',{name:'Fish list'}).tap();
  const cards = page.getByRole('group',{name:'Choose from still word cards'}).getByRole('button');
  const school = (await snapshot(page)).fish;
  expect((await cards.allTextContents()).sort()).toEqual(school.map(row=>row.word).sort());
  for (const card of await cards.all()) {
    const box=await card.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(56);
    expect(box.height).toBeGreaterThanOrEqual(56);
    await expect(card).toBeInViewport({ratio:1});
  }
  await expect.poll(async () => (await snapshot(page)).fish.some(row=>row.visible)).toBe(true);
  const visible=(await snapshot(page)).fish.find(row=>row.visible);
  const card = page.getByRole('group',{name:'Choose from still word cards'}).getByRole('button',{name:visible.word,exact:true});
  await card.tap();
  await expect(page.locator('.rr-fish-list')).toBeHidden();
  await expect.poll(async () => (await snapshot(page)).performance.motorAim.last?.selectedId).toBe(visible.id);
});

test('Rally Pals short screens keep Footwork and Rally Hold inside Tools',async ({page})=>{
  await open(page,'rally-pals');
  const cue=page.locator('.rally-pals-cue'), lanes=page.locator('.rally-pals-lanes');
  await expect(cue).toContainText('Match');
  expect(await cue.evaluate(node=>node.getBoundingClientRect().bottom)).toBeLessThan((await lanes.boundingBox()).y);
  await expect(page.getByRole('button',{name:'Rally Hold'})).toHaveCount(0);
  await page.getByRole('button',{name:'Open game controls',exact:true}).tap();
  for (const control of [/Footwork/, /Rally Hold/]) {
    const button = page.getByRole('button',{name:control});
    await expect(button).toBeInViewport({ratio:1});
    const before = await button.getAttribute('aria-pressed');
    await button.tap();
    await expect(button).toHaveAttribute('aria-pressed', String(before!=='true'));
  }
  await page.getByRole('button',{name:'Back to the game'}).tap();
  await expect(cue).toBeVisible();
});

test('Rocket Run gives a missed carrier another approach with no wrong word',async ({page})=>{
  test.setTimeout(90000);
  await page.addInitScript(()=>localStorage.setItem('lp-arcade-onboarded-v1:rocket-run','1'));
  await page.goto('/preview/game-overlay.html?game=rocket-run&difficulty=easy&sound=0&music=0');
  await expect(page.locator('.rocket-run-status')).toBeHidden();
  await expect.poll(async()=>Boolean((await snapshot(page))?.target)).toBe(true);
  const cue=await snapshot(page);
  await expect(page.locator('[data-rr=copy]')).toContainText(['c','k'].includes(cue.target)?'cat or kite':`/${cue.target}/`);
  await page.locator('.lg-game-player-main').focus();
  await expect.poll(async()=>{
    const before=await snapshot(page), carrier=before.carriers.find(row=>row.correct&&row.lead>4);
    if(!carrier) return false;
    if(carrier.lane===before.lane)await page.keyboard.press(before.lane===0?'ArrowRight':'ArrowLeft');
    const changed=await snapshot(page);
    if(changed.lane===carrier.lane)return false;
    await expect.poll(async()=>{
      const next=await snapshot(page);
      return [...next.queued,...next.carriers].some(row=>row.word===carrier.word&&row.tries>0);
    },{timeout:15000}).toBe(true);
    const after=await snapshot(page);
    expect(after.wrongHits).toBe(changed.wrongHits);
    return true;
  },{timeout:30000}).toBe(true);
});
