import { test } from 'node:test';
import assert from 'node:assert/strict';
import { climbLights } from '../../src/components/learn/games/games/wordClimbLights.js';

test('Only the chosen side lights the middle lantern and every arrow clears the thorns',()=>{
  const journey={routeChoices:[0],collected:['light-0-2'],lights:[],obstacles:[]};
  for(const [i,routeSide] of [0,-1,1,0].entries()){
    journey.obstacles.push({routeSide,id:'branch-0-'+i,side:i%2?-1:1,x:150});
    journey.lights.push({section:0,id:'light-0-'+i});
  }
  const world={step:0,journey};
  assert.equal(climbLights(world).beacons.length,4);
  journey.routeChoices[0]=1;
  assert.deepEqual(climbLights(world).lamps,[false,true,false]);
  assert.equal(climbLights(world).beacons.length,3);
  for(const beacon of climbLights(world).beacons)assert.equal(Math.abs(beacon.x-150),104);
  journey.routeChoices[0]=-1;
  assert.deepEqual(climbLights(world).lamps,[false,false,false]);
});
