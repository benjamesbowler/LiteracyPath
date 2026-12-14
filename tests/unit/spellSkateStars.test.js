import assert from 'node:assert/strict';
import { test } from 'node:test';
import { skateRoute, rollOverStar } from '../../src/components/learn/games/games/spellSkateStars.js';

test('Only grounded rolling banks a park star, once per visit, on both lines',()=>{
  const pads=skateRoute({variation:1});
  const home=skateRoute({variation:1,returnJourney:true});
  assert.equal(pads[1].x,-home[1].x);
  const player={pos:{x:0,z:18},onGround:true,speed:0,grind:0,stun:0};
  assert.equal(rollOverStar(pads,player),false);
  player.speed=8;
  assert.equal(rollOverStar(pads,{...player,onGround:false}),false);
  assert.equal(rollOverStar(pads,{...player,grind:.5}),false);
  assert.equal(rollOverStar(pads,player),true);
  assert.equal(rollOverStar(pads,player),false);
  assert.equal(pads.filter(p=>p.lit).length,1);
  assert.equal(home[0].lit,false);
});
