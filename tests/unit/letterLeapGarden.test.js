import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leapGarden } from '../../src/components/learn/games/games/letterLeapGarden.js';

test('Letter Leap coin contacts, flowers and restored visitors follow the real platform',()=>{
  const level={plats:[{trailShelf:true,x:60,y:124,baseY:100,w:100}],coins:[{x:110,y:74,taken:false},{x:210,y:66,taken:true}]};
  const garden=leapGarden(level);
  assert.equal(garden.count(),0);
  assert.deepEqual(garden.position(level.coins[0]),{x:110,y:98});
  assert.equal(level.coins[0].y,74);
  level.plats[0].y=76;
  level.coins[0].taken=true;
  const resumed=structuredClone(level);
  const after=leapGarden(resumed);
  assert.equal(after.count(),1);
  assert.deepEqual(after.position(resumed.coins[0]),{x:110,y:50});
  assert.deepEqual(after.position(resumed.coins[0],p=>({...p,y:85})),{x:110,y:59});
  assert.equal(after.position(resumed.coins[1]),resumed.coins[1]);
});
