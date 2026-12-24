import test from 'node:test';
import assert from 'node:assert/strict';
import { groveGeometry } from '../../src/components/learn/games/games/soundRacerLeague.js';
import { buildSoundRacerRace } from '../../src/utils/soundRacerRace.js';
import { racerBends, racerLineOffset, chooseRacerLine, checkRacerExit } from '../../src/utils/soundRacerLines.js';
import { towerTumbleGeometry } from '../../src/utils/towerTumbleRules.js';
import { launchBarrel, rollBarrel, barrelSquash } from '../../src/components/learn/games/games/towerTumbleBarrels.js';
import { riverLayout, minnow } from '../../src/components/learn/games/games/burrowRiver.js';
import { returnCue, courtSurface } from '../../src/components/learn/games/games/rallyPalsCourt.js';
import { safariGaze } from '../../src/components/learn/games/games/soundSafariHabitats.js';

test('groves stay planted in their shared instance sockets and use compact geometry',()=>{
  const counts=new Set();
  for(const world of ['meadow','dino','moonwood']){
    const g=groveGeometry(world);
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y<0);
    assert.ok(g.boundingBox.max.y<1.05);
    assert.equal(g.attributes.position.count,g.attributes.color.count);
    assert.ok(g.index.count/3<1000);
    counts.add(g.index.count);g.dispose();
  }
  assert.equal(counts.size,3);
});

test('precision hoops change per lap and score only once on word-free road',()=>{
  const track=buildSoundRacerRace('b',{difficulty:'easy',seed:0});
  const counts=new Set();
  for(const bend of racerBends(track)){
    const line=chooseRacerLine([bend],bend.start,bend.outside,0);
    counts.add(line.targets.length);
    for(const z of line.targets){
      assert.ok(z<bend.end && bend.next-z>52);
      const kart={progress:z,lateral:racerLineOffset(bend,line.direction,z)};
      for(let n=0;n<2;n++)checkRacerExit(line,kart,0);
    }
    assert.equal(line.rings,line.targets.length);
    const missed=chooseRacerLine([bend],bend.start,bend.outside,0);
    assert.equal(checkRacerExit(missed,{progress:bend.end,lateral:0},0).rings,0);
  }
  assert.deepEqual([...counts],[2,3,4]);
});

test('barrels track the actual changing platforms, fall continuously and reverse at the next ledge',()=>{
  for(let index=0;index<9;index++)for(const side of [-1,1]){
    const {platforms}=towerTumbleGeometry(Math.floor(index/3),0,'easy',index);
    const b=launchBarrel(platforms[2],side);
    const seen=[];
    for(let n=0;n<1900&&b.y>=0;n++){
      const {x,y,dir}=b;rollBarrel(b,platforms,1/60);
      assert.ok(Math.abs(y-b.y)<.2&&Math.abs(x-b.x)<.14);
      if(b.dir!==dir){
        const floor=platforms.find(p=>p.y===b.y);
        if(floor)assert.ok(Math.abs(b.x-floor.x)<floor.width/2);
        seen.push(b.y);
      }
      assert.equal(barrelSquash(b,true),0);
      assert.ok(Math.abs(barrelSquash(b,false))<.23);
    }
    assert.deepEqual(seen,[3,0]);
  }
});

test('fish turn upstream of a dam and leave dry or very short stream beds clear',()=>{
  for(let end=0;end<=11;end++){
    const river=riverLayout(Array.from({length:end},(_,z)=>({x:5,z})));
    if(end<3)assert.equal(river.count,0);
    for(let i=0;i<river.count;i++)for(let n=0;n<280;n++){
      const p=minnow(river,i,n/12);
      assert.ok(Math.abs(p.x)<.34&&p.z>=-5&&p.z<end-5);
      assert.ok(Number.isFinite(p.heading));
    }
  }
});

test('tennis return cues reflect the real contact window, never a serving answer',()=>{
  const player={x:0,z:7},to={x:2,z:7};
  const ball={direction:'near',to,x:2,y:1,z:7,time:1,duration:1.5};
  assert.equal(returnCue({ball:null,player}),null);
  assert.equal(returnCue({ball,player,soft:true}),null);
  assert.equal(returnCue({ball,player}).ready,false);
  assert.equal(returnCue({ball,player,assisted:true}).ready,true);
  assert.equal(returnCue({ball:{...ball,direction:'far'},player}),null);
  assert.notEqual(courtSurface('meadow','rooftop'),courtSurface('meadow','meadow'));
});

test('Safari eyes follow the rim with a bounded glance and rest in still mode',()=>{
  const right=safariGaze(50,50,1,0,{x:800,y:50});
  assert.ok(right.dx>0&&right.dx<1.6);
  assert.equal(right.dy,0);
  assert.deepEqual(safariGaze(50,50,0,0,null),{dx:0,dy:0,blink:false});
  assert.equal(safariGaze(50,50,0,0,{x:50,y:50}).blink,true);
});
