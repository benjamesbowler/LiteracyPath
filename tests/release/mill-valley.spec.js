import {test,expect} from '@playwright/test';

const snap=page=>page.evaluate(()=>window.__arcadePreviewSnapshot?.());
const name=(page,label)=>page.getByRole('button',{name:label,exact:true});

test('Mill Valley routes both streams and saves the bypass',async({page},testInfo)=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:1180,height:820});
  await page.goto('/preview/game-overlay.html?game=burrow-builders&difficulty=easy&sound=0&music=0');
  await page.locator('.burrow-builders__hud').getByRole('button',{name:'Build the watermill'}).click();
  await expect.poll(async()=> (await snap(page))?.mill?.mill).toBe(true);
  const turn=page.locator('.burrow-builders__hud').getByRole('button',{name:'Turn the mill gate'});
  await turn.click();
  await expect.poll(async()=> (await snap(page))?.mill?.garden).toBe(true);
  await name(page,'Open island tools').click();
  await name(page,'Dig a second channel').click();
  await expect(name(page,'Place selected building piece')).toBeEnabled();
  await page.locator('.burrow-builders').focus();
  await page.keyboard.press('e');
  await expect.poll(async()=> (await snap(page))?.mill).toMatchObject({mill:true,garden:true});
  await page.reload();
  await expect(turn.or(name(page,'Continue'))).toBeVisible();
  if(await name(page,'Continue').isVisible())await name(page,'Continue').click();
  await expect.poll(async()=> (await snap(page))?.mill,{timeout:30000}).toMatchObject({mill:true,garden:true});
  await expect(page.locator('.burrow-builders__world canvas')).toBeVisible();
  await expect(page.getByText('Turn the gate. Can both stay wet?',{exact:true})).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('mill.jpg')});
  await name(page,'Undo this edit').click();
  await expect.poll(async()=> (await snap(page))?.mill).toMatchObject({mill:false,garden:true});
});

test('Mill Valley is optional, returns to its three stops and supports a director role swap',async({page},info)=>{
  await page.setViewportSize({width:820,height:1024});
  await page.goto('/preview/child-surfaces.html?surface=arcade');
  await page.locator('.lg-picnic-link').click();
  await name(page,'Mill Valley').click();
  await expect(page.locator('.pt-valley-stops button')).toHaveCount(3);
  await page.screenshot({path:info.outputPath('trip.jpg')});
  await page.locator('[data-stop="word-rescue"]').click();
  await expect(name(page,'Return to my trip')).toBeVisible({timeout:30000});
  await name(page,'Return to my trip').click();
  await name(page,'Leave').click();
  await expect(page.locator('.pt-valley-stops button')).toHaveCount(3);
  await name(page,'The picnic train').click();
  await name(page,'More ways to play').click();
  await name(page,'Direct a scene').click();
  const director=page.locator('.river-director');
  const prompt=await director.locator('.river-clue').innerText();
  const animal=prompt.split(' ')[1];
  await director.getByRole('button',{name:animal,exact:true}).click();
  await director.locator('.point-beside,.point-behind').click();
  await expect(director.getByRole('status')).toContainText('other spot');
  await director.locator('.point-on').click();
  await expect(director.getByRole('status')).toContainText('That matches');
  await director.scrollIntoViewIfNeeded();
  await director.screenshot({path:info.outputPath('director.jpg')});
  await name(page,'Swap roles').click();
  await director.locator('button:has(img)').first().click();
  await director.locator('.point-on').click();
  await director.locator('.river-lines button').filter({hasText:' is on '}).click();
  await expect(director.getByRole('status')).toContainText('That matches');
  await page.setViewportSize({width:320,height:667});
  await expect.poll(()=>page.locator('.picnic-trip').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
});

test('A sent sentence lands on the log, then beside it with the same actor',async({page},info)=>{
  await page.setViewportSize({width:1180,height:820});
  await page.goto('/preview/game-overlay.html?game=sentence-express&difficulty=medium&sound=0&music=0');
  const stage=page.locator('.sx-stage');
  await expect(stage).toBeVisible({timeout:30000});
  let actor='';
  for(const where of ['on','beside']){
    await name(page,'engine The').click({timeout:30000});
    const prompt=page.locator('.sx-target');
    await expect(prompt).toContainText(' is '+where+' the log.',{timeout:30000});
    const words=(await prompt.innerText()).replace('.','').split(' ');
    if(actor) expect(words[1]).toBe(actor);
    actor=words[1];
    for(const word of words.slice(1))await name(page,'couple '+word).first().click();
    await page.getByRole('button',{name:/Send the train!/}).click();
    await expect(stage.locator('[data-arrival="'+where+'"]')).toBeVisible();
    await expect.poll(()=>stage.getAttribute('data-journey').then(Number)).toBeGreaterThan(.71);
    await page.screenshot({path:info.outputPath('station-'+where+'.jpg')});
  }
});

test('drive all four repairs of a clearing and read the finished story',async({page},info)=>{
  test.setTimeout(180000);
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind === 'webgl' || kind === 'webgl2') return null;
      return getContext.call(this, kind, ...args);
    };
    localStorage.setItem('literacy-guide-learn-games:fullscreen-overlay-preview', JSON.stringify({
      games: { 'star-gallery': { checkpoints: { easy: { level: 0, totalLevels: 10, sessionSeed: 23 } } } }
    }));
  });
  await page.clock.install();
  await page.goto('/preview/game-overlay.html?game=star-gallery&sound=0&music=0');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('[data-role="cut"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Getting your grove ready…', { exact: true })).toBeHidden({ timeout: 30_000 });
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 250));
  let state = await page.evaluate(()=>window.__sentenceGroveSnapshot?.());
  for(let i=1;i<=4;i++){
  const target = state.tokens.filter(t => t.isCorrect).sort((a,b) => Math.hypot(a.position.x-state.player.x,a.position.z-state.player.z)-Math.hypot(b.position.x-state.player.x,b.position.z-state.player.z))[0];
  const held = new Set();
  for (let step=0; step<700 && state.nearTreeLabel !== target.label; step++) {
    const dx=target.position.x-state.player.x,dz=target.position.z-state.player.z;
    const angle=Math.atan2(Math.sin(Math.atan2(dx,dz)-state.player.yaw),Math.cos(Math.atan2(dx,dz)-state.player.yaw));
    const next=new Set(Math.abs(angle)>0.09?[angle>0?'ArrowLeft':'ArrowRight']:[]);
    if(Math.abs(angle)<0.65)next.add('ArrowUp');
    for(const key of held)if(!next.has(key)){await page.keyboard.up(key);held.delete(key);}
    for(const key of next)if(!held.has(key)){await page.keyboard.down(key);held.add(key);}
    await page.clock.runFor(80);
    state=await page.evaluate(()=>window.__sentenceGroveSnapshot?.());
  }
  for(const key of held)await page.keyboard.up(key);
  expect(state.nearTreeLabel).toBe(target.label);
  const before=state.correct+state.mistakes;
  await page.getByRole('button',{name:'Cut the nearby answer tree',exact:true}).press('Enter');
  await page.clock.runFor(20);
  state=await page.evaluate(()=>window.__sentenceGroveSnapshot?.());
  expect(state.correct+state.mistakes).toBe(before+1);
  expect(state.correct).toBe(i);

    await expect(page.locator('.sg-story-strip img')).toHaveCount(i);
    if(i===4){
      await page.clock.runFor(2000);
      await page.screenshot({path:info.outputPath('clearing.jpg')});
      await expect(page.locator('.sg-story-strip img').nth(1)).toHaveClass(/sg-current/);
    }else{
      await page.clock.runFor(3700);
      state=await page.evaluate(()=>window.__sentenceGroveSnapshot?.());
    }
  }
});
