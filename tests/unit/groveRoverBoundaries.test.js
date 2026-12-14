import test from 'node:test';
import assert from 'node:assert/strict';
import { GROVE_ROVER_CLEARANCE, moveGroveRover, nearestCuttableTree } from '../../src/components/learn/games/games/sentenceGroveContact.js';

test('Rover stops before a tree from all directions, can cut and back out, and never decides an answer',()=>{
  for(let n=0;n<32;n++){
    const yaw=n*Math.PI/16;
    const tree=Object.freeze({position:{x:0,z:0},get isCorrect(){throw Error('No answer lookup for collisions');}});
    const p={x:-12*Math.sin(yaw),z:-12*Math.cos(yaw),yaw,speed:22};
    moveGroveRover(p,[tree],1);
    assert.ok(Math.abs(Math.hypot(p.x,p.z)-GROVE_ROVER_CLEARANCE)<1e-7);
    assert.equal(nearestCuttableTree(p,[tree]),tree);
    p.speed=-6;
    moveGroveRover(p,[tree],1);
    assert.ok(Math.hypot(p.x,p.z)>8);
  }
});

test('An intact tree still blocks during retry cooldown. Removing it releases the lane.',()=>{
  const p={x:0,z:-4,yaw:0,speed:10};
  const tree={group:{position:{x:0,z:0}},cooldown:1};
  moveGroveRover(p,[tree],1);
  assert.equal(p.z,-GROVE_ROVER_CLEARANCE);
  assert.equal(nearestCuttableTree(p,[tree]),null);
  tree.smashed=true;p.speed=10;
  moveGroveRover(p,[tree],1);
  assert.ok(p.z>6);
});
