import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSoundRacerRace} from '../../src/utils/soundRacerRace.js';
import {createKart,stepKart,racerDriveSpeed} from '../../src/utils/soundRacerPhysics.js';
import {racerBends,chooseRacerLine,checkRacerExit,racerLineOffset,cleanRacerGhost,racerGhostPosition,RACER_COOL_DOWN} from '../../src/utils/soundRacerLines.js';
import {racerVenuePlacements,spaceRacerTrees} from '../../src/components/learn/games/games/soundRacerAuthoredWorld.js';
import {circuitClearance,racerTerrainHeight,racerSceneryPlacements} from '../../src/components/learn/games/games/soundRacerScenery.js';
import {rallyPartner,rallyCrowdOpacity} from '../../src/utils/rallyPalsMotor.js';
import {rocketDestination,nextRocketWing} from '../../src/components/learn/games/games/rocketStation.js';
import {drumStones,drumTrailActor,drumTrailReview,drumTrailRound,buildDrumTrailRounds,commitDrumTrailAnswer,newDrumTrailEvidence} from '../../src/utils/drumTrailRules.js';

const race=buildSoundRacerRace('b',{difficulty:'easy',seed:0});
test('both racing lines clear their boost and merge before the same reading window',()=>{
  const bends=racerBends(race);
  assert.ok(bends.length>=3);
  for(const bend of bends.slice(0,5)){
    const frames=[1,-1].map(direction=>{
      const line=chooseRacerLine(bends,bend.start,direction,0);
      assert.ok(bend.next-bend.end>RACER_COOL_DOWN);
      let kart={...createKart(race.path,bend.start),speed:15};
      let exit=null,readable=0;
      for(let i=0;i<900 && kart.progress<bend.next;i++){
        const lead=bend.next-kart.progress;
        if (lead<=RACER_COOL_DOWN) kart.speed=Math.min(kart.speed,15);
        const boosted=Boolean(exit?.clean)&&lead>RACER_COOL_DOWN;
        if (lead<26) {assert.equal(boosted,false);readable++;}
        const aim=exit ? lead>26?0:null : racerLineOffset(bend,direction,kart.progress+5);
        const speed=racerDriveSpeed({wordDistance:lead,boosted});
        kart=stepKart(race.path,kart,{aim,speed,roadAssist:true},1/60);
        if(!exit) exit=checkRacerExit(line,kart,0);
      }
      assert.ok(exit?.clean);
      assert.ok(readable>=120);
      return readable;
    });
    assert.ok(Math.abs(frames[0]-frames[1])<=1,'within one 60 Hz tick '+frames.join('/'));
  }
});

test('a ghost accepts only a complete, bounded physical trajectory',()=>{
  const samples=[-30,20,30];
  assert.equal(cleanRacerGhost(samples,6),samples);
  assert.equal(racerGhostPosition(samples,1),-.5);
  for(const invalid of [Object.assign(new Array(3),{0:0,2:1}),[1,NaN,1],[0,'book',1],[0,61,0],[1,2]])assert.equal(cleanRacerGhost(invalid,6),null);
  const [bend]=racerBends(race);
  assert.equal(chooseRacerLine([bend],bend.end,1,0),null);
  const line=chooseRacerLine([bend],bend.start,-1,0);
  assert.equal(checkRacerExit(line,{progress:bend.end,lateral:racerLineOffset(bend,-1,bend.end)},1).clean,false);
});

test('trees stand on the hill outside each occupied venue footprint',()=>{
  const structures=racerVenuePlacements(race,circuitClearance,racerTerrainHeight);
  const raw=racerSceneryPlacements(race,'meadow').filter(p=>p.height>5);
  const trees=spaceRacerTrees(raw,structures,race,circuitClearance,racerTerrainHeight);
  assert.ok(trees.length>25);
  for (const tree of trees) {
    assert.equal(tree.y,racerTerrainHeight(race.path,tree.x,tree.z));
    assert.ok(structures.every(p=>Math.hypot(tree.x-p.x,tree.z-p.z)>tree.height*.43+p.radius));
  }
});

test('station routes wrap and choose the next wing without disturbing word state',()=>{
  assert.equal(rocketDestination(0,0),rocketDestination(9,1));
  assert.notEqual(rocketDestination(0,0),rocketDestination(1,0));
  assert.equal(nextRocketWing(['Solar']),'Garden');
  assert.equal(nextRocketWing(['Solar','Garden','Lab'],'Lab'),'Solar');
});

test('pair order alternates by sound. Hits never change the serving player',()=>{
  for(const partner of ['first','second']){
    const s={mode:'coop',partner,index:0};
    const start=partner==='first'?1:2;
    assert.equal(rallyPartner(s).player,start);
    assert.equal(rallyPartner({...s,rally:3,motorMisses:1}).player,start);
    assert.equal(rallyPartner({...s,index:1}).player,3-start);
    assert.equal(rallyPartner(s).goal,3);
  }
  assert.equal(rallyPartner({mode:'coop'}).goal,6);
  assert.equal(rallyCrowdOpacity({z:0}),.24);
  assert.equal(rallyCrowdOpacity({z:6}),1);
});

test('review recurs on a different picture even when the four-beat bank was fully dealt',()=>{
  for(const difficulty of ['easy','medium','hard']){
    const rounds=buildDrumTrailRounds(difficulty,0);
    const first=rounds[0];
    const wrong=first.routes.find(r=>r.drums!==first.syllables);
    const {evidence}=commitDrumTrailAnswer(newDrumTrailEvidence(),first,wrong.drums);
    const replacements=drumTrailReview(rounds,2,{evidence})||{};
    const revised=rounds.map((_,i)=>drumTrailRound(rounds,i,replacements));
    assert.equal(revised[2].syllables,first.syllables);
    assert.notEqual(revised[2].id,first.id);
    assert.deepEqual(revised[2].routes,rounds[2].routes);
    assert.equal(new Set(revised.map(row=>row.id)).size,rounds.length);
    for (const route of first.routes) {
      const stones=drumStones(route);
      assert.equal(stones.length,route.drums);
      stones.forEach((stone,i)=>{
        const pose=drumTrailActor(route,(i+1)/(route.drums+1));
        assert.equal(pose.stone,i);
        assert.equal(pose.x,stone.x);
        assert.equal(pose.y,stone.y);
      });
    }
  }
});
