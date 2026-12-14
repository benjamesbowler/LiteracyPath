import {test,expect} from '@playwright/test';

// Match the Mac rendering path used by the other Arcade WebGL checks.
if (process.platform === 'darwin') test.use({channel:'chromium'});

// Hold the actual asset request so the race always becomes ready behind
// Pause. A fast host can otherwise skip this path in ordinary playback.
for(const mode of ['webgl','canvas'])test(`Sound Racer ${mode} defers its late first frame until Resume`,async({page})=>{
  test.setTimeout(60000);
  await page.addInitScript(canvas=>{
    if(canvas){
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return /webgl/i.test(type)?null:original.call(this,type,...args);
      };
    }
    window.raceDraws=0;
    for(const [prototype,methods] of [
      [CanvasRenderingContext2D.prototype,['drawImage','fillRect']],
      [WebGLRenderingContext.prototype,['drawArrays','drawElements']],
      [WebGL2RenderingContext.prototype,['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']]
    ])for(const method of methods){
      const draw=prototype[method];
      if(draw)prototype[method]=function(...args){window.raceDraws++;return draw.apply(this,args);};
    }
  },mode==='canvas');
  let release;
  const held=new Promise(resolve=>{release=resolve;});
  await page.route('**/bouncy-kart-v2.glb*',async route=>{await held;await route.continue();});
  const count=()=>page.evaluate(()=>window.raceDraws);
  let before;
  try{
    await page.goto('/preview/game-overlay.html?game=sound-racer&difficulty=easy&sound=0&music=0');
    await page.waitForFunction(()=>window.__arcadePreviewSnapshot?.()?.assetsLoading);
    await page.getByRole('button',{name:'Pause Sound Racer',exact:true}).click();
    await page.waitForFunction(()=>window.__arcadePreviewSnapshot().paused);
    await page.waitForTimeout(750);
    before=await count();
  }finally{release();}
  await page.waitForFunction(()=>{
    const state=window.__arcadePreviewSnapshot();
    return !state.assetsLoading&&!state.graphicsLoading;
  });
  await page.waitForTimeout(450);
  expect(await count()).toBe(before);
  expect(await page.evaluate(()=>window.__arcadePreviewSnapshot())).toMatchObject({
    paused:true,timeMs:0,presentation:{mode}
  });
  await page.getByRole('button',{name:'Resume game',exact:true}).click();
  await page.waitForFunction(()=>window.__arcadePreviewSnapshot().timeMs>100);
  expect(await count()).toBeGreaterThan(before);
});
