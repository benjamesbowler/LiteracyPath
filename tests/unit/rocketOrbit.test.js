import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rocketCourseLane,rocketDestination } from '../../src/components/learn/games/games/rocketStation.js';

test('Rocket homeward courses visit the same ten ports in reverse and mirror both outer lanes',()=>{
  for(let route=0;route<6;route++) {
    const ports=Array.from({length:10},(_,i)=>rocketDestination(i,route));
    assert.equal(new Set(ports).size,10);
    assert.deepEqual(ports.map((_,i)=>rocketDestination(i,route,true)),[...ports].reverse());
  }
  assert.deepEqual([0,1,2].map(i=>rocketCourseLane(i,true)),[2,1,0]);
  assert.deepEqual([0,1,2].map(i=>rocketCourseLane(i,false)),[0,1,2]);
});
