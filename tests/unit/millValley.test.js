import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildMill} from '../../src/components/learn/games/games/burrowMill.js';

test('mill batches each rigid assembly by material and leaves the wheel free to turn',()=>{
  const cache = new Map();
  const resources = { get(key, create) {
    if (!cache.has(key)) cache.set(key, create());
    return cache.get(key);
  }};
  const {base,animate} = buildMill(THREE, resources, {z:4, turns:0, mill:true, garden:false});
  const [wheel,gate,spray] = base.children.filter(child=>child.isGroup);
  const meshCount = group=>group.children.filter(child=>child.isMesh).length;
  assert.deepEqual([base,wheel,gate,spray].map(meshCount), [4,4,2,8]);
  const start = wheel.rotation.z;
  animate(1);
  assert.notEqual(wheel.rotation.z,start);
  assert.equal(base.rotation.z,0);
  for (const resource of cache.values()) resource.dispose();
});

import {createBurrowWorld, turnMillGate, millBypass, millState, placeBurrowPart, undoBurrowEdit, pickupBurrowPart, burrowWaterCells} from '../../src/utils/burrowBuildersRules.js';
import {validBurrowWorld} from '../../src/utils/burrowBuildersSession.js';

test('the sluice changes one edge, preserves the island and survives a save, dam, undo and bypass',()=>{
  for (const island of ['meadow','river','moonwood']){
    const initial=createBurrowWorld(island,{starter:true});
    const wheel=turnMillGate(initial);
    const garden=turnMillGate(wheel);
    for (const world of [wheel,garden]){
      const copy=JSON.parse(JSON.stringify(world));
      assert.equal(validBurrowWorld(copy,island),true);
      assert.deepEqual(millState(copy),millState(world));
      assert.deepEqual(world.blocks.slice(0,3),initial.blocks);
      assert.equal(burrowWaterCells(world).has('5:10'),true);
      assert.equal(millState(world).mill,world===wheel);
      assert.equal(millState(world).garden,world===garden);
    }
    assert.deepEqual(undoBurrowEdit(garden).blocks,wheel.blocks);
    const both=placeBurrowPart(garden,{type:'channel',...millBypass(garden),free:true}).world;
    assert.equal(millState(both).mill && millState(both).garden,true);
    const dam=placeBurrowPart(both,{type:'dam',x:5,z:1,free:true}).world;
    assert.equal(millState(dam).mill || millState(dam).garden,false);
    assert.deepEqual(millState(undoBurrowEdit(dam)),millState(both));
    assert.equal(millState(pickupBurrowPart(garden).world),null);
  }
});
test('a full river is never overwritten',()=>{
  const initial=createBurrowWorld('meadow');
  const river={...initial,blocks:[1,2,4,9].map(z=>({type:'bridge',x:5,z,y:0,rotation:0}))};
  assert.equal(turnMillGate(river),river);
});
import { starGalleryLadder,starGalleryPicture,completedSentenceForRepair } from '../../src/utils/starGalleryRounds.js';
import { buildLine,stationSequence } from '../../src/utils/sentenceExpressLevels.js';
import { getLedaWordAudioPath } from '../../src/data/ledaProductionAudio.js';

test('ordered story arcs remain reproducible and have pictures and one valid repair in every slot',()=>{
  for(const level of ['easy','medium','hard']) for(let seed=1;seed<=20;seed++){
    const ladder=starGalleryLadder(level,seed,seed%12);
    assert.equal(ladder.length,10);
    assert.ok(ladder[0].story);
    for(const stage of ladder.filter(s=>s.story)){
      assert.equal(stage.items.length,4);
      for(const {repairs:[r]} of stage.items){
        assert.ok(starGalleryPicture(r)?.src,r.id);
        assert.equal(r.options.filter(x=>x===r.answer).length,1);
        assert.equal(r.acceptedAnswers.length,1);
        assert.match(completedSentenceForRepair(r),/^[A-Z].+[.?!]$/);
      }
    }
  }
});
test('station sequences change one thing, include real readback clips and preserve legacy decks',()=>{
  for(const difficulty of ['easy','medium','hard'])for(let i=0;i<12;i++){
    const line=buildLine(difficulty,7,i);
    const trains=line[difficulty==='easy'?5:0].trains;
    assert.deepEqual(trains.map(t=>t.words.join(' ')),stationSequence(difficulty,7,i));
    for(const train of trains)for(const w of train.words)assert.ok(getLedaWordAudioPath(w.toLowerCase()),w);
    for(const n of [1,2])assert.equal(trains[n].words.filter((w,j)=>w!==trains[n-1].words[j]).length,1);
    assert.deepEqual(buildLine(difficulty,7,null),buildLine(difficulty,7));
  }
});

import {returnPair} from '../../src/components/learn/games/picnicTrip.js';
test('review uses a recent eligible literacy miss, never a jump or an untaught pair',()=>{
  const steps=[{slot:0,expected:'P',correct:false},{slot:0,expected:'T',correct:false}];
  const progress={games:{'letter-leap':{practiceRecord:{completions:[{steps,motorEvents:{falls:10}}]}}}};
  const pairs=[['pig','big']];
  assert.equal(returnPair(progress,pairs).target,'pig');
  assert.equal(returnPair(progress,[]),null);
  steps.push({slot:0,expected:'P',correct:true});
  assert.equal(returnPair(progress,pairs),null);
});
