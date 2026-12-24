import { test, expect } from '@playwright/test';
import { DRUM_TRAIL_WORDS } from '../../src/data/drumTrailContent.js';

const snapshot = page => page.evaluate(() => window.__arcadePreviewSnapshot?.());
const route = (page, drums) => page.getByRole('button', { name: `Choose the path with ${drums} ${drums === 1 ? 'drum' : 'drums'}`, exact: true });
async function open(page, difficulty = 'medium', sound = false) {
  await page.addInitScript(() => localStorage.setItem('lp-arcade-onboarded-v1:drum-trail', '1'));
  await page.goto(`/preview/game-overlay.html?game=drum-trail&difficulty=${difficulty}&sound=${sound ? 1 : 0}&music=0`);
  await expect(page.locator('.drum-trail')).toBeVisible();
  await expect.poll(async () => (await snapshot(page))?.phase).toBe('ready');
}

for (const [name, width, height] of [['phone',320,568], ['phone-landscape',568,320], ['tablet',1024,768], ['desktop',1280,900]]) {
  test(`Drum Trail ${name}: equal drum targets, no overlaps, complete keyboard/tap layout`, async ({ page }, testInfo) => {
    await page.setViewportSize({width,height}); await open(page,'hard');
    await expect(page.locator('.drum-trail__supported-word')).toHaveText('Say it together');
    const pad = page.getByRole('button', {name:/Tap a beat/});
    await pad.click(); await pad.click();
    await expect(pad).toHaveText('2');
    expect((await snapshot(page)).evidence.firstResponses).toHaveLength(0);
    await expect(page.locator('.drum-trail__prompt')).toContainText('Ask a grown-up');
    await expect(page.getByRole('img', { name: 'Word picture. Say its name together.', exact: true })).toBeVisible();
    expect(await page.getByRole('img', { name: 'Word picture. Say its name together.', exact: true }).evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
    const rectangles = await page.locator('.drum-trail__route').evaluateAll(buttons => buttons.map(button => {
      const rect=button.getBoundingClientRect(), style=getComputedStyle(button);
      return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,right:rect.right,bottom:rect.bottom,touchAction:style.touchAction,userSelect:style.userSelect};
    }));
    expect(rectangles).toHaveLength(3);
    for (const rect of rectangles) {
      expect(rect.width).toBeGreaterThanOrEqual(56); expect(rect.height).toBeGreaterThanOrEqual(56);
      expect(rect.x).toBeGreaterThanOrEqual(0); expect(rect.right).toBeLessThanOrEqual(width);
      expect(rect.y).toBeGreaterThanOrEqual(0); expect(rect.bottom).toBeLessThanOrEqual(height);
      expect(rect.touchAction).toBe('none'); expect(rect.userSelect).toBe('none');
    }
    expect(new Set(rectangles.map(rect=>rect.height)).size).toBe(1);
    for (let i=1;i<rectangles.length;i++) expect(rectangles[i].x-rectangles[i-1].right).toBeGreaterThanOrEqual(8);
    const drums=await page.locator('.drum-trail__drum').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).width));
    expect(new Set(drums).size).toBe(1,'single drum icon size is independent of expected answer');
    for (const button of await page.locator('.drum-trail button:visible').all()) {
      const rect=await button.boundingBox(); expect(rect.width).toBeGreaterThanOrEqual(56);expect(rect.height).toBeGreaterThanOrEqual(56);
    }
    await page.screenshot({path:testInfo.outputPath(`${name}-ready.png`)});
    const first=page.locator('.drum-trail__route').first();await first.focus();await page.keyboard.press('ArrowRight');await expect(page.locator('.drum-trail__route').nth(1)).toBeFocused();
    await page.keyboard.press('Space');await expect.poll(async()=>(await snapshot(page)).evidence.firstResponses.length).toBe(1);
    await page.screenshot({path:testInfo.outputPath(`${name}-response.png`)});
  });
}

test('picture/audio keeps the spelling hidden, including a failed picture', async ({page}) => {
  await open(page, 'medium', true);
  await expect.poll(async () => (await snapshot(page)).delivery).toBe('delivered');
  const initial = await snapshot(page);
  await expect(page.locator('.drum-trail__supported-word')).toHaveText('Hear the word');
  await route(page, initial.syllables).click();
  const answer = (await snapshot(page)).evidence.firstResponses[0];
  expect(answer.wordVisible).toBe(false);
  expect(answer.independentOralPractice).toBe(true);
  expect(answer.pictureDelivery).toBe('delivered');
  await page.route('**/media/**', request => request.abort());
  await page.route('**/images/child-mode/**', request => request.abort());
  await page.route('**/images/assessment/**', request => request.abort());
  await expect.poll(async () => (await snapshot(page)).index).toBe(1);
  await expect(page.locator('.drum-trail__supported-word')).toHaveText('Hear the word');
  await expect(page.locator('.drum-trail__picture-missing')).toHaveText('Picture unavailable');
});

for (const resumed of [false, true]) test(`if picture and recording both fail, offer an equivalent word without accepting a guess (${resumed ? 'saved supplemental cue' : 'new game'})`, async ({page})=>{
  if (resumed) await page.addInitScript(() => {
    const key = 'literacy-guide-learn-games:fullscreen-overlay-preview';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ v: 1, games: {
      'drum-trail': { checkpoints: { medium: { level: 0, totalLevels: 16, sessionSeed: 25, chapter: 0 } } }
    } }));
  });
  const art = /\/(images\/(child-mode|assessment)|media\/(vocabulary|initial-sounds))\//;
  // Some recorded cues, including hat, live in the supplemental bank.
  const paths = new Set(DRUM_TRAIL_WORDS.map(item => item.audio.split('?')[0]));
  const words = url => paths.has(url.pathname);
  const unavailable = route => route.abort();
  await page.route(art, unavailable);
  await page.route(words, unavailable);
  if (resumed) {
    await page.addInitScript(() => localStorage.setItem('lp-arcade-onboarded-v1:drum-trail', '1'));
    await page.goto('/preview/game-overlay.html?game=drum-trail&difficulty=medium&sound=1&music=0');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect.poll(async () => (await snapshot(page))?.word).toBe('hat');
  } else await open(page, 'medium', true);
  const initial = await snapshot(page);
  const another = page.getByRole('button', {name:'New word', exact:true});
  await expect(another).toBeEnabled();
  expect((await snapshot(page)).delivery).toBe('unavailable');
  await expect(route(page,initial.syllables)).toBeDisabled();
  await expect(page.locator('.drum-trail__prompt')).not.toContainText('Tap Hear');
  await page.unroute(art, unavailable);
  await page.unroute(words, unavailable);
  await another.click();
  await expect.poll(async () => (await snapshot(page)).delivery).toBe('delivered');
  const next = await snapshot(page);
  expect(next.index).toBe(initial.index);
  expect(next.word).not.toBe(initial.word);
  expect(next.routes.map(row => row.drums)).toEqual(initial.routes.map(row => row.drums));
  expect(next.evidence.firstResponses).toHaveLength(0);
  await page.reload();
  await page.getByRole('button', {name:'Continue', exact:true}).click();
  await expect.poll(async () => (await snapshot(page))?.word).toBe(next.word);
  await route(page,next.syllables).click();
  await expect.poll(async () => (await snapshot(page)).evidence.firstResponses.length).toBe(1);
});

test('first wrong response keeps the same uncued word; second wrong models and a correct retry awards once',async({page})=>{
  await open(page);const initial=await snapshot(page),wrong=initial.routes.find(r=>r.drums!==initial.syllables).drums;
  await route(page,wrong).click();await expect(page.locator('.drum-trail__parts')).toHaveCount(0);
  expect((await snapshot(page)).score).toBe(0);
  await expect.poll(async()=>(await snapshot(page)).phase).toBe('ready');
  expect((await snapshot(page)).word).toBe(initial.word);
  await route(page,wrong).click();await expect(page.locator('.drum-trail__parts')).toBeVisible();
  await expect.poll(async()=>(await snapshot(page)).phase).toBe('ready');
  await route(page,initial.syllables).click();
  const answer=await snapshot(page);expect(answer.score).toBe(10);expect(answer.evidence.firstResponses[0].correct).toBe(false);
  expect(answer.evidence.assistedRetries.at(-1).modelUsed).toBe(true);expect(answer.evidence.assistedRetries.at(-1).independentOralPractice).toBe(false);
  await expect.poll(async()=>(await snapshot(page)).index).toBe(1);
});

test('recorded stimulus must end before the first answer; delayed delivery never repairs that response',async({page})=>{
  await page.route('**/audio/production/**', async request=>{await new Promise(resolve=>setTimeout(resolve,1500));await request.continue();});
  await open(page,'easy',true);const initial=await snapshot(page);expect(initial.delivery).toBe('pending');
  await expect(page.locator('.drum-trail__supported-word')).toHaveText('Hear the word');
  await route(page,initial.syllables).click();
  await page.waitForTimeout(100);
  const answer=await snapshot(page);expect(answer.evidence.firstResponses[0].stimulusDelivered).toBe(false);expect(answer.evidence.firstResponses[0].deliveryAtResponse).toBe('pending');
  expect(answer.evidence.firstResponses[0].independentOralPractice).toBe(false);
  await expect.poll(async()=>(await snapshot(page)).index,{timeout:15000}).toBe(1);
  expect((await snapshot(page)).evidence.firstResponses[0].stimulusDelivered).toBe(false);
});

test('pause, replay and visibility pause retain the same result, foreground scene and owned voice dwell',async({page})=>{
  await open(page,'medium',true);
  await page.getByRole('button',{name:'Hear the whole word again',exact:true}).click();
  await expect.poll(async()=>(await snapshot(page)).delivery).toBe('delivered');
  const initial=await snapshot(page);await route(page,initial.syllables).click();
  await page.waitForTimeout(120);await page.getByRole('button',{name:'Pause Drum Trail',exact:true}).click();
  await expect.poll(async()=>(await snapshot(page)).paused).toBe(true);const held=await snapshot(page);
  await page.waitForTimeout(1800);const later=await snapshot(page);expect(later.index).toBe(held.index);expect(later.sceneElapsed).toBe(held.sceneElapsed);
  await page.getByRole('button',{name:'Resume game',exact:true}).click();
  await page.getByRole('button',{name:'Hear the whole word again',exact:true}).click();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  await expect.poll(async()=>(await snapshot(page)).paused).toBe(true);const hidden=await snapshot(page);
  await page.waitForTimeout(1800);expect((await snapshot(page)).index).toBe(initial.index);expect((await snapshot(page)).sceneElapsed).toBe(hidden.sceneElapsed);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
  await expect.poll(async()=>(await snapshot(page)).index,{timeout:15000}).toBe(initial.index+1);
  const result=await snapshot(page);expect(result.evidence.firstResponses[0].stimulusDelivered).toBe(true);expect(result.evidence.firstResponses[0].independentOralPractice).toBe(true);expect(result.evidence.firstResponses[0].wordVisible).toBe(false);expect(result.evidence.completions.length).toBe(1);expect(result.score).toBe(10);
});

test('first wrong answer survives reload and Help marks current oral practice supported',async({page})=>{
  await open(page,'medium',true);await expect.poll(async()=>(await snapshot(page)).delivery).toBe('delivered');
  const initial=await snapshot(page);await route(page,initial.routes.find(r=>r.drums!==initial.syllables).drums).click();
  await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
  await expect(page.locator('.drum-trail')).toBeVisible();const restored=await snapshot(page);
  expect(restored.index).toBe(0);expect(restored.word).toBe(initial.word);expect(restored.evidence.firstResponses).toHaveLength(1);expect(restored.evidence.firstResponses[0].correct).toBe(false);
  expect(restored.cursor).toBe(0);
  await page.getByRole('button',{name:'Open Drum Trail mission guide',exact:true}).click();
  expect((await snapshot(page)).supportReasons).toContain('mission-help');
  await page.getByRole('button',{name:/Keep playing/}).click();
  await route(page,initial.syllables).click();expect((await snapshot(page)).evidence.assistedRetries.at(-1).independentOralPractice).toBe(false);
});

test('host checkpoint0 without local support history repeats the unresolved word as supported practice',async({page})=>{
  await open(page,'easy',true);await expect.poll(async()=>(await snapshot(page)).delivery).toBe('delivered');const initial=await snapshot(page);
  await route(page,initial.routes.find(r=>r.drums!==initial.syllables).drums).click();
  await page.evaluate(()=>{const key='literacy-guide-learn-games:fullscreen-overlay-preview';const data=JSON.parse(localStorage.getItem(key));delete data.games['drum-trail'].practiceSession;localStorage.setItem(key,JSON.stringify(data));});
  await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
  await expect.poll(async()=>(await snapshot(page))?.delivery).toBe('delivered');const recovered=await snapshot(page);
  expect(recovered.index).toBe(0);expect(recovered.word).toBe(initial.word);expect(recovered.evidence.firstResponses.length).toBe(0);expect(recovered.supportReasons).toContain('resume_without_support_record');
  await route(page,recovered.syllables).click();expect((await snapshot(page)).evidence.firstResponses[0].independentOralPractice).toBe(false);
});

test('failed durable answer save holds the shown result and Retry save never duplicates its score',async({page})=>{
  await open(page);const initial=await snapshot(page);
  await page.evaluate(()=>{window.__drumStorageSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='literacy-guide-learn-games:fullscreen-overlay-preview')throw new Error('test quota');return window.__drumStorageSetItem.call(this,key,value);};});
  await route(page,initial.syllables).click();await expect(page.getByRole('button',{name:'Retry save',exact:true})).toBeVisible();
  await page.waitForTimeout(2200);expect((await snapshot(page)).index).toBe(0);expect((await snapshot(page)).score).toBe(10);
  await page.evaluate(()=>{Storage.prototype.setItem=window.__drumStorageSetItem;delete window.__drumStorageSetItem;});
  await page.getByRole('button',{name:'Retry save',exact:true}).click();await expect.poll(async()=>(await snapshot(page)).index).toBe(1);
  const recovered=await snapshot(page);expect(recovered.score).toBe(10);expect(recovered.evidence.firstResponses.length).toBe(1);expect(recovered.evidence.completions.length).toBe(1);
});

test('sound-off and unavailable recording are explicitly supported, with fully playable routes',async({page})=>{
  await page.route('**/audio/production/**',request=>request.abort());await open(page,'easy',true);
  await expect(page.locator('.drum-trail__supported-word')).toBeVisible();
  let initial=await snapshot(page);expect(initial.delivery).toBe('unavailable');
  await route(page,initial.syllables).click();expect((await snapshot(page)).evidence.firstResponses[0].independentOralPractice).toBe(false);
  await expect.poll(async()=>(await snapshot(page)).index).toBe(1);
  await page.getByRole('button',{name:'Turn spoken audio and game sounds off',exact:true}).click();
  initial=await snapshot(page);await expect(page.locator('.drum-trail__supported-word')).toBeVisible();await route(page,initial.syllables).click();
  expect((await snapshot(page)).evidence.firstResponses.at(-1).supportReasons).toContain('sound-disabled');
});

test('blocked drum art retains visibly distinct native count shapes and fully playable choices',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:568});
  await page.route('**/images/arcade/drum-trail/props.webp',request=>request.abort());
  await open(page,'hard');
  await expect(page.locator('.drum-trail')).toHaveAttribute('data-props-ready','false');
  const initial=await snapshot(page),counts=[];
  for(const [index,button] of (await page.locator('.drum-trail__route').all()).entries()){
    const shapes=button.locator('.drum-trail__drum-vector');counts.push(await shapes.count());
    expect(await shapes.count()).toBe(initial.routes[index].drums);
    for(const shape of await shapes.all()){
      await expect(shape).toBeVisible();
      const drawn=await shape.evaluate(node=>({visibility:getComputedStyle(node).visibility,width:node.getBoundingClientRect().width,fill:node.querySelector('ellipse').getAttribute('fill')}));
      expect(drawn.visibility).toBe('visible');expect(drawn.width).toBeGreaterThanOrEqual(20);expect(drawn.fill).not.toBe('none');
    }
  }
  expect(counts.sort()).toEqual([2,3,4]);
  await page.screenshot({path:testInfo.outputPath('native-count-fallback.png')});
  await route(page,initial.syllables).click();
  expect((await snapshot(page)).score).toBe(10);
  await expect.poll(async()=>(await snapshot(page)).index).toBe(1);
});

test('selected route plays its own counted beats, pause preserves a beat, and modelling remains assisted',async({page})=>{
  test.setTimeout(60000);
  await page.addInitScript(()=>{window.__drumNativeMedia=[];window.Audio=new Proxy(window.Audio,{construct(target,args){const audio=Reflect.construct(target,args);window.__drumNativeMedia.push(audio);return audio;}});});
  await open(page,'hard',true);
  await page.getByRole('button',{name:'Turn music on',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>window.__drumNativeMedia.filter(audio=>audio.loop&&!audio.paused).length)).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Hear the whole word again',exact:true}).click();
  await expect.poll(async()=>(await snapshot(page)).delivery).toBe('delivered');
  const initial=await snapshot(page),wrong=initial.routes.filter(r=>r.drums!==initial.syllables).sort((a,b)=>b.drums-a.drums)[0].drums;
  await page.evaluate(()=>{
    window.__drumObservedBeats=[];
    window.__drumBeatObserver=setInterval(()=>{const state=window.__arcadePreviewSnapshot?.();if(state?.beatIndex!=null){const key=`${state.beatCount}:${state.beatIndex}`;if(window.__drumObservedBeats.at(-1)!==key)window.__drumObservedBeats.push(key);}},40);
  });
  await route(page,wrong).click();
  await expect.poll(async()=>(await snapshot(page)).beatIndex).toBe(0);
  expect((await snapshot(page)).beatCount).toBe(wrong);
  await expect.poll(()=>page.evaluate(()=>window.__drumNativeMedia.filter(audio=>audio.loop&&!audio.paused).every(audio=>audio.volume<=.055))).toBe(true);
  await page.getByRole('button',{name:'Pause Drum Trail',exact:true}).click();
  const held=await snapshot(page);await page.waitForTimeout(700);
  expect((await snapshot(page)).beatIndex).toBe(held.beatIndex);expect((await snapshot(page)).sceneElapsed).toBe(held.sceneElapsed);
  expect(await page.evaluate(()=>window.__drumNativeMedia.filter(audio=>audio.loop).every(audio=>audio.paused))).toBe(true);
  await page.getByRole('button',{name:'Resume game',exact:true}).click();
  await expect.poll(async()=>(await snapshot(page)).phase).toBe('ready');
  expect(await page.evaluate(()=>window.__drumObservedBeats)).toEqual(Array.from({length:wrong},(_,index)=>`${wrong}:${index}`));
  expect((await snapshot(page)).word).toBe(initial.word);
  await page.evaluate(()=>{window.__drumObservedBeats=[];});
  await expect(page.getByRole('button',{name:'Show the word parts — supported practice',exact:true}).filter({visible:true})).toBeDisabled();
  await route(page,wrong).click();
  await expect.poll(async()=>(await snapshot(page)).phase).toBe('ready');
  await page.evaluate(()=>{window.__drumObservedBeats=[];});
  await page.getByRole('button',{name:'Show the word parts — supported practice',exact:true}).filter({visible:true}).click();
  await expect.poll(async()=>(await snapshot(page)).beatCount).toBe(initial.syllables);
  await expect.poll(async()=>(await snapshot(page)).beatIndex).toBe(null);
  expect(await page.evaluate(()=>window.__drumObservedBeats)).toEqual(Array.from({length:initial.syllables},(_,index)=>`${initial.syllables}:${index}`));
  await route(page,initial.syllables).click();
  expect((await snapshot(page)).evidence.assistedRetries.at(-1).modelUsed).toBe(true);
  await page.evaluate(()=>clearInterval(window.__drumBeatObserver));
});

test('complete outing, final result and fresh replay work with reduced motion and honest supported evidence',async({page},testInfo)=>{
  test.setTimeout(90000);await page.emulateMedia({reducedMotion:'reduce'});await open(page,'hard');
  const words=[];
  for(let index=0;index<16;index++){
    await expect.poll(async()=>(await snapshot(page)).phase).toBe('ready');const current=await snapshot(page);words.push(current.word);expect(current.index).toBe(index);
    await route(page,current.syllables).click();
    if(index<15)await expect.poll(async()=>(await snapshot(page)).index).toBe(index+1);
  }
  await expect.poll(async()=>(await snapshot(page)).phase).toBe('complete');
  const result=await snapshot(page);expect(result.score).toBe(160);expect(result.evidence.completions.length).toBe(16);expect(result.evidence.firstResponses.length).toBe(16);
  expect(result.evidence.firstResponses.every(row=>row.independentOralPractice===false)).toBe(true);
  expect(new Set(words).size).toBe(16);
  await page.screenshot({path:testInfo.outputPath('completion.png')});
  const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('literacy-guide-learn-games:fullscreen-overlay-preview')));
  const saved = progress.games['drum-trail'].practiceRecord.completions.at(-1);
  expect(saved.steps).toHaveLength(16);
  expect(saved.practiceContext.construct).toBe('oral-whole-word-syllable-count');
  for (const step of saved.steps) {
    expect(step).toMatchObject({ presentationVersion: 3, wordVisible: false, construct: saved.practiceContext.construct });
  }
  await page.getByRole('button',{name:'Play this again',exact:true}).click();
  await expect.poll(async()=>(await snapshot(page)).index).toBe(0);expect((await snapshot(page)).score).toBe(0);expect((await snapshot(page)).evidence.firstResponses.length).toBe(0);
});
