import test from 'node:test';
import assert from 'node:assert/strict';
import { conductorPlatform } from '../../src/components/learn/games/games/sentenceExpressRailGeometry.js';
import { reelReadStageLayout } from '../../src/utils/reelReadMotion.js';
import { reelSurfaceContact, tensionGauge } from '../../src/components/learn/games/games/reelReadWater.js';

test('The stationary conductor leaves room for the caboose or stands above the rolling stock',()=>{
  for(const width of [320,568,768,834,1024,1200])for(const span of [290,512,1110]){
    const start=(width-span)/2,end=start+span;
    const p=conductorPlatform(width,310,125,start,end);
    assert.ok(p.x>0 && p.x<width);
    assert.ok(p.y<230 || p.x-p.height*.5>end || p.x+p.height*.5<start);
  }
});

test('Tension stays clear of the caught word and the controls at both banks',()=>{
  for(const [width,height] of [[320,568],[568,320],[768,1024],[1024,768]]){
    const layout=reelReadStageLayout(width,height);
    for(const x of [8,width/2,width-8]){
      const dial=tensionGauge({x,y:height-25},layout);
      assert.ok(Math.abs(x-dial.x)>layout.fishFaceWidth/2+27);
      assert.ok(dial.y+27<layout.controlsTop && dial.x>27 && dial.x+27<width);
    }
  }
});

test('The fishing line intersects the surface in either direction, only while submerged',()=>{
  const tip={x:100,y:40};
  assert.equal(reelSurfaceContact({x:155,y:75},tip,80,100),null);
  for(const x of [50,150]){
    assert.deepEqual(reelSurfaceContact({x,y:120},tip,80,100,{tension:1}),{x:(x+100)/2,y:80,depth:.4});
    const slack=reelSurfaceContact({x,y:120},tip,80,100);
    const t=(slack.x-tip.x)/(x-tip.x);
    assert.ok(t>0 && t<.5);
    assert.ok(Math.abs(40+80*t+44.8*t*(1-t)-80)<1e-8);
    assert.equal(reelSurfaceContact({x,y:120},tip,80,100,{tension:1,sway:1}).x,(x+100)/2+4);
  }
});
