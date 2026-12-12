import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createBurrowWorld, placeBurrowPart, undoBurrowEdit, picnicCrossing, burrowSeedBeds} from '../../src/utils/burrowBuildersRules.js';
import {wordMatchBoardWords} from '../../src/utils/wordMatchProgression.js';
import {resolvePicnic,picnicPlaces,revisitCard} from '../../src/components/learn/games/picnicTrip.js';
import {buildLanternLagoonDeck} from '../../src/utils/lanternLagoonModel.js';
test('Return cards require completed boards and keep every option within the words already paired',()=>{
  const steps=[];
  const progress={games:{'sight-word-memory':{practiceRecord:{completions:[{steps}]}}}};
  for (let b=0; b<8; b++) {
    wordMatchBoardWords(b).forEach(({word},i)=>{
      if(!b)assert.equal(revisitCard(progress,10,0),null);
      steps.push({round:'word-match-cycles-v1:'+b+':'+i,target:word});
    });
    const seen=new Set(steps.map(s=>s.target));
    for (let t=0;t<12;t++) {
      const {word,options}=revisitCard(progress,19,t);
      assert.equal(new Set(options).size,3);
      assert.ok(options.includes(word)&&options.every(w=>seen.has(w)));
    }
  }
});

const put=(w,type,x,z)=>{const result=placeBurrowPart(w,{type,x,z,free:true});assert.equal(result.changed,true);return result.world;};
test('No credit from the starter bridge, partial spans, blocked landings or dry beds',()=>{
  const base=createBurrowWorld('meadow',{starter:true});
  const count=w=>resolvePicnic({difficulty:'easy',games:{}},{meadow:w}).count;
  assert.equal(count(base),0);
  const bridge=put(base,'bridge',5,5);
  assert.equal(count(bridge),1);
  assert.equal(count(undoBurrowEdit(bridge)),0);
  assert.equal(count(put(bridge,'stone',4,5)),0);
  assert.equal(count(put(bridge,'dam',5,4)),0);
  const incomplete=put(base,'bridge',5,7);
  assert.equal(picnicCrossing(incomplete),false);
  assert.equal(picnicCrossing(put(put(incomplete,'bridge',4,7),'bridge',6,7)),true);
});
test('Seed beds follow water through save, restore, dams and undo. No material costs or spelling awards.',()=>{
  const start=createBurrowWorld(), dry=put(start,'channel',3,5), wet=put(dry,'channel',4,5);
  assert.deepEqual(burrowSeedBeds(start),[{x:3,z:5,wet:false}]);
  assert.deepEqual(burrowSeedBeds(put(start,'channel',4,5)),[{x:3,z:5,wet:true}]);
  assert.equal(burrowSeedBeds(dry)[0].wet,false);
  assert.equal(burrowSeedBeds(JSON.parse(JSON.stringify(wet))).filter(b=>b.wet).length,2);
  const dam=put(wet,'dam',5,4);
  assert.ok(burrowSeedBeds(dam).every(b=>!b.wet));
  assert.deepEqual(burrowSeedBeds(undoBurrowEdit(dam)),burrowSeedBeds(wet));
  assert.deepEqual(wet.materials,start.materials);
  assert.equal(wet.blocks.length,2);
});
test('Picnic keeps the relation and changes both nouns, with one correct spot',()=>{
  for (const turn of [0,2]) {
    const a=picnicPlaces(turn),b=picnicPlaces(turn+1);
    assert.notEqual(a.prop,b.prop);
    assert.equal(a.target.split(' ')[0],b.target.split(' ')[0]);
    assert.notEqual(a.target,b.target);
    for(const item of [a,b]){assert.equal(new Set(item.choices).size,3);assert.ok(item.choices.includes(item.target));}
  }
});
test('Return outings contain a delayed changed-noun relation with distinct, taught scenes',()=>{
  for (const difficulty of ['easy','medium','hard']) for(let sessionSeed=0;sessionSeed<80;sessionSeed++) {
    const {rounds}=buildLanternLagoonDeck({difficulty,sessionSeed,taughtCycle:60,journey:{index:1}});
    assert.equal(new Set(rounds.map(item=>item.id)).size,rounds.length);
    const answers=rounds.map(item=>item.choices.find(c=>c.id===item.answerId));
    assert.ok(answers.some((a,i)=>answers.slice(i+2).some(b=>a.species!==b.species&&a.object!==b.object&&a.relation===b.relation)));
  }
});
