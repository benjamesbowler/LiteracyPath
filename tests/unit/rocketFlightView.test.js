import test from 'node:test';
import assert from 'node:assert/strict';
import {flightLayout,leadingRocketWord} from '../../src/components/learn/games/games/rocketFlightView.js';

test('the exact leading visible Rocket carrier owns the reading interval on both renderers',()=>{
  const item=(z,word)=>({position:{z},userData:{word,alive:true}});
  const first=item(-12,'box'),second=item(-30,'box'),distant=item(-47,'cat'),heart=item(-5);
  const bubbles=[second,first,distant,heart];
  assert.equal(leadingRocketWord(bubbles,2),first);
  first.userData.passed=true;
  assert.equal(leadingRocketWord(bubbles,2),second);
  second.userData.alive=false;
  assert.equal(leadingRocketWord(bubbles,2),null);
  distant.position.z=-35;
  assert.equal(leadingRocketWord(bubbles,2),distant);
});

test('the three-lane Rocket controls retain full-size words across short and narrow play surfaces',()=>{
  for(const [width,height] of [[320,470],[390,720],[568,258],[768,904],[1024,704],[1280,802]]){
    const {cx,laneWidth,approachY,ringY,plateWidth,plateHeight}=flightLayout(width,height);
    assert.ok(approachY < ringY);
    assert.ok(plateHeight>=56);
    assert.ok(cx-laneWidth-plateWidth/2>=8);
    assert.ok(cx+laneWidth+plateWidth/2<=width-8);
    assert.ok(ringY+plateHeight/2<height-56);
  }
});
