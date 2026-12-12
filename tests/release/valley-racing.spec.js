import {test,expect} from '@playwright/test';

test.use({reducedMotion:'reduce'});
const state=page=>page.evaluate(()=>window.__arcadePreviewSnapshot?.());
const button=(page,name)=>page.getByRole('button',{name,exact:true});
async function open(page,game,{checkpoint=false,canvas=true}={}) {
  await page.addInitScript(({game,checkpoint,canvas})=>{
    localStorage.setItem('lp-arcade-onboarded-v1:'+game,'1');
    if (checkpoint) localStorage.setItem('literacy-guide-learn-games:fullscreen-overlay-preview',
      JSON.stringify({games:{[game]:{checkpoints:{easy:{level:0,totalLevels:10,sessionSeed:0,chapter:0}}}}}));
    if(canvas) {
      const context=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args) {
        return /webgl/i.test(type)?null:context.call(this,type,...args);
      };
    }
  },{game,checkpoint,canvas});
  await page.goto('/preview/game-overlay.html?game='+game+'&difficulty=easy&sound=0&music=0');
  if(checkpoint) await button(page,'Continue').click();
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot?.());
}

test('both racing lines end before the next pair and neither arms a word',async({page},info)=>{
  test.setTimeout(110000);
  await open(page,'sound-racer',{checkpoint:true});
  const offer=page.locator('[data-sr="line"]');
  for(const kind of ['Smooth','Switchback']) {
    await offer.waitFor({state:'visible',timeout:60000});
    const options=await offer.innerText();
    expect(options).toContain('Switchback');
    if(kind==='Smooth')await page.screenshot({path:info.outputPath('bend.png')});
    await page.keyboard.press(options.startsWith('← '+kind)?'ArrowLeft':'ArrowRight');
    await expect.poll(async()=>(await state(page)).racingLine).toBe(kind);
    await page.waitForFunction(kind=>window.__arcadePreviewSnapshot().lastExit?.kind===kind,kind);
    expect((await state(page)).lastExit.clean).toBe(true);
    await page.locator('.sr-road-sign').first().waitFor();
    expect(await state(page)).toMatchObject({boosting:false,hasLaneIntent:false});
    const position=JSON.parse(await page.locator('.sound-racer-hud').getAttribute('data-sound-racer-position'));
    expect(position).toMatchObject({wordsCorrect:0,wordsWrong:0});
  }
});

test('a real context loss preserves the active Rocket word, lane, time and station',async({page},info)=>{
  test.setTimeout(120000);
  await open(page,'rocket-run',{checkpoint:true,canvas:false});
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot()?.readableWord);
  test.skip((await state(page)).renderer!=='webgl','This browser did not expose WebGL.');
  await page.locator('[data-rr="wing"]').click();
  await page.waitForFunction(()=>{
    const s=window.__arcadePreviewSnapshot();
    return s.carriers.some(c=>c.correct&&c.word===s.readableWord&&c.lead>25);
  },null,{timeout:80000});
  const b=await page.locator('[data-rr="carrier"]').boundingBox();
  await page.mouse.click(b.x+b.width/2,b.y+b.height/2);
  const pair=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas[data-rocket-renderer="webgl"]');
    const extension=canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    return new Promise(resolve=>{
      const before=window.__arcadePreviewSnapshot();
      canvas.addEventListener('webglcontextlost',()=>resolve({before,after:window.__arcadePreviewSnapshot()}),{once:true});
      extension.loseContext();
    });
  });
  expect(pair.before.selectedWord).toBeTruthy();
  expect(pair.after.renderer).toBe('canvas');
  for (const key of ['readableWord','selectedWord','station','lane','caught','wrongHits','target','queued']) {
    expect(pair.after[key]).toEqual(pair.before[key]);
  }
  expect(pair.after.station.wing).toBe('Garden');
  expect(Math.abs(pair.after.carriers[0].lead-pair.before.carriers[0].lead)).toBeLessThan(1);
  await page.screenshot({path:info.outputPath('flight-recovery.png')});
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot().caught===1);
});

test('pairs swap sound after three returns and distinguish missed ball from wrong sound',async({page},info)=>{
  test.setTimeout(80000);
  await open(page,'rally-pals');
  const mode=page.getByRole('combobox',{name:'Game mode and tennis court'});
  await mode.selectOption('steady:meadow');
  expect((await state(page)).partner).toMatchObject({steady:true,pairs:false,goal:3});
  await mode.selectOption('second:meadow');
  expect((await state(page)).partner).toMatchObject({player:2,pairs:true});
  const model=page.locator('.rally-pals-visual-model b');
  await button(page,'Footwork on').click();
  await button(page,'Aim at '+await model.innerText()).click();
  await button(page,'Serve').click();
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot().crowdOpacity<.45);
  await page.screenshot({path:info.outputPath('pairs.png')});
  const first=await state(page);
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot().motorMisses>0);
  const missed=await state(page);
  expect(missed.evidence).toEqual(first.evidence);
  expect(missed.rally).toBe(0);
  expect(missed.completions).toBe(1);
  await button(page,'Footwork off').click();
  for (let shot=1;shot<=3;shot++) {
    await page.waitForFunction(()=>{const b=window.__arcadePreviewSnapshot().ball;return b?.direction==='near'&&b.z>6.8;});
    const s=await state(page);
    expect(s.ball.duration).toBe(2.7);
    expect(s.ball.to.x).toBe(0);
    await button(page,'Swing').click();
    await expect.poll(async()=>(await state(page)).rally).toBe(shot);
  }
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot().index===1);
  const next=await state(page),expected=await model.innerText();
  expect(next.partner.player).toBe(1);
  await button(page,'Aim at '+next.choices.find(x=>x!==expected)).click();
  await button(page,'Serve').click();
  const wrong=await state(page);
  expect(wrong.evidence.firstResponses.at(-1).correct).toBe(false);
  expect(wrong.motorMisses).toBe(missed.motorMisses);
});

test('silent free tempo rehearsal does not answer a word or earn listening evidence',async({page},info)=>{
  await open(page,'drum-trail');
  const pad=page.getByRole('button',{name:/Tap a beat/});
  await button(page,'Choose rain dance').click();
  await pad.click();
  await page.waitForTimeout(800);
  await pad.click();
  await pad.click();
  await expect(pad).toHaveText('3');
  const before=await state(page);
  expect(before.evidence.firstResponses).toEqual([]);
  expect(before.parade).toBe('rain');
  await page.screenshot({path:info.outputPath('rain.png')});
  await button(page,'Choose the path with '+before.syllables+(before.syllables===1?' drum':' drums')).click();
  const after=await state(page);
  expect(after.score).toBe(10);
  expect(after.evidence.firstResponses[0].independentOralPractice).toBe(false);
  expect(after.evidence.firstResponses[0]).not.toHaveProperty('tempo');
});
