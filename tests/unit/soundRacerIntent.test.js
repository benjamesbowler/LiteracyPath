import test from 'node:test';
import assert from 'node:assert/strict';
import {armRacerIntent,ownsRacerGate,racerSignForWheel} from '../../src/utils/soundRacerIntent.js';
import {buildSoundRacerRace} from '../../src/utils/soundRacerRace.js';
import {classifyRacerContact} from '../../src/utils/soundRacerPhysics.js';
import {soundRacerLadder} from '../../src/utils/soundRacerTracks.js';
import {isBeginnerSoundGameWord,wordStartsWithTargetSound} from '../../src/utils/rocketRunRounds.js';

test('Racer authorises a single exact visible sign, even for two identical lanes or repeated physical approaches',()=>{
  const gates=buildSoundRacerRace('b',{difficulty:'easy',seed:0}).gates.filter(g=>g.word);
  const signs=gates.slice(0,2);
  const [left,right]=signs;
  const cue={targetDelivery:'pending',soundEnabled:true,supportReasons:new Set()};
  assert.equal(armRacerIntent([],left,cue),null);
  assert.equal(armRacerIntent(signs,gates[2],cue),null);
  assert.equal(racerSignForWheel(signs,-1,-3.15),left);
  assert.equal(racerSignForWheel(signs,1,3.15),right);
  const armed=armRacerIntent(signs,right,cue);
  cue.supportReasons.add('target-audio-replay');
  cue.targetDelivery='delivered';
  assert.deepEqual(armed.supportReasons,[]);
  assert.equal(armed.targetDelivery,'pending');
  assert.equal(ownsRacerGate(armed,right),true);
  assert.equal(ownsRacerGate(armed,left),false);
  assert.equal(ownsRacerGate(armed,{...right}),false);
  assert.equal(ownsRacerGate(armed,gates[3]),false);
  assert.equal(classifyRacerContact({...right,hit:true,hasLaneIntent:ownsRacerGate(null,right)}),right.correct?'missed':'none');
  right.resolved=true;
  assert.equal(ownsRacerGate(armed,right),false);
  assert.equal(armRacerIntent(signs,right,cue),null);
});

test('every Racer cup varies the paired choices by seed while preserving the authored sound and clear approach',()=>{
  for(const difficulty of ['easy','medium','hard']) {
    for(const target of soundRacerLadder(difficulty)) {
      const orders=new Set(),foils=new Set(),sides=new Set();
      for(const seed of [0,33,98,111,420,956]){
        const race=buildSoundRacerRace(target,{difficulty,seed});
        const words=race.gates.filter(gate=>gate.word);
        assert.equal(words.length,2*race.needed);
        assert.equal(new Set(words.map(gate=>gate.word)).size,words.length);
        const goals=words.filter(gate=>gate.correct);
        orders.add(goals.map(gate=>gate.word).join(' '));
        foils.add(words.filter(gate=>!gate.correct).map(gate=>gate.word).join(' '));
        sides.add(goals.map(gate=>gate.lane).join(''));
        for (let i=0; i<words.length; i+=2) {
          const [a,b]=words.slice(i,i+2);
          assert.equal(a.z,b.z);
          assert.deepEqual([a.lane,b.lane],[0,2]);
          assert.notEqual(a.correct,b.correct);
          for (const g of [a,b]) {
            assert.equal(wordStartsWithTargetSound(g.word,target),g.correct);
            if(difficulty==='easy') assert.ok(isBeginnerSoundGameWord(g.word));
          }
          assert.ok(!race.gates.some(g=>g.z<a.z&&a.z-g.z<30));
        }
      }
      for(const samples of [orders,foils,sides]) assert.ok(samples.size>1,difficulty+' '+target);
    }
  }
});
