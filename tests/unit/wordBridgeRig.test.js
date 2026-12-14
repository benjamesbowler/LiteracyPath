import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bridgeAim } from '../../src/components/learn/games/games/wordBridgeRig.js';

test('Word Bridge shows child-selected physical pieces and open slots without consulting the answer',()=>{
  const tile={x:50,y:400,w:50,h:62};
  const slot={x:100,y:200,w:52,h:55};
  const pick=()=>bridgeAim({type:'tile',index:0},[tile],[]);
  const place=()=>bridgeAim({type:'slot',index:0},[],[slot]);
  assert.deepEqual(pick(),tile);
  tile.placed=true;
  assert.equal(pick(),null);
  assert.deepEqual(place(),{x:126,y:227.5,w:52,h:55});
  slot.filled=true;
  assert.equal(place(),null);
});
