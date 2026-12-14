import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_STAGES } from '../../src/features/soundSeekers/v3/content/campaign.js';
import { normalizeCampaignProgress,mergeCampaignProgress } from '../../src/features/soundSeekers/v3/engine/campaignProgress.js';
import { ROUND_CAMPAIGN,recordRoundedDiscovery } from '../../src/features/soundSeekers/rounded/campaignController.js';
import { courseFor,gate,tripStep,tripAction,tripStart,tripProgress,tripReward,tripStamp } from '../../src/features/soundSeekers/rounded/campaignTrips.js';
import { composeRound } from '../../src/features/soundSeekers/rounded/campaignScore.js';

test('all 30 outings can be steered, guided, aligned, left and resumed one stop at a time',()=>{
  const names=new Set(),kinds=new Set();
  for(const stage of CAMPAIGN_STAGES){
    const course=courseFor(stage);
    names.add(course.name);
    kinds.add(course.kind);
    assert.equal(course.finale,stage.number%10===0);
    for(const assist of [false,true]){
      const state=tripStart(course,[]),saved=[];
      for(const station of course.stations){
        assert.ok(station.action && Number.isFinite(station.lane));
        assert.equal(gate(state,course).ready,false);
        if(assist)assert.equal(tripAction(state,course),'guide');
        for(let tick=0;tick<450;tick++){
          const dx=station.lane-state.lateral;
          const before=state.distance;
          const move=assist?{x:0,z:0}:{x:Math.abs(dx)>.16?Math.sign(dx):0,z:-1};
          tripStep(state,course,move,1/60);
          assert.ok(Math.abs(state.distance-before)<.16,'teleport on '+course.name);
          assert.ok(Math.abs(state.lateral)<=1.24 && state.distance<=station.distance);
          if(gate(state,course).ready && !state.assist)break;
        }
        const task=gate(state,course);
        assert.ok(task.ready,course.name+' '+station.action);
        for(let j=0;j<task.turns;j++)assert.equal(tripAction(state,course),'turn');
        assert.equal(gate(state,course).hint,station.action);
        const id=tripAction(state,course);
        assert.equal(id,tripStamp(station.index));
        saved.push(id);
        assert.equal(tripProgress(course,saved),state.index);
        const done=state.index===course.stations.length;
        assert.equal(tripReward(stage,saved),done);
        assert.equal(tripStart(course,saved).index,done?0:state.index);
      }
      assert.equal(gate(state,course).done,true);
      assert.equal(tripAction(state,course),undefined);
    }
  }
  assert.equal(names.size,30);
  assert.equal(kinds.size,11);
});

test('only ordered narrative discoveries survive merge and they cannot grant teaching credit',()=>{
  const initial=normalizeCampaignProgress(null,ROUND_CAMPAIGN);
  const event={stageId:CAMPAIGN_STAGES[0].id,kind:'outing',id:'outdoor-1'};
  const stamp=(p,id)=>recordRoundedDiscovery(p,{...event,id},100);
  assert.equal(recordRoundedDiscovery(initial,{...event,stageId:'meadow-02'},100),initial);
  for(const invalid of ['hideaway','outdoor-2','outdoor-0','outdoor-9','mission'])assert.equal(stamp(initial,invalid),initial);
  let p=stamp(initial,event.id);
  for(const id of ['hideaway','outdoor-2','outdoor-3','outdoor-4','outdoor-5'])p=stamp(p,id);
  assert.equal(stamp(p,event.id),p);
  const saved=mergeCampaignProgress({scopeKey:"journey",progress:initial},{scopeKey:"journey",progress:p},ROUND_CAMPAIGN).progress;
  assert.equal(Object.keys(saved.campaign.gameDiscoveries).length,6);
  for(const item of Object.values(saved.campaign.gameDiscoveries))assert.equal(item.narrativeOnly,true);
  for(const key of ['completedMissions','evidence','taught','checkpoints','gameInventory'])assert.deepEqual(saved.campaign[key],initial.campaign[key]);
});

test('all nine music arrangements are distinct, finite, audible and have room below clipping',()=>{
  const prints=new Set();
  for(const world of ['meadow','dino','moonwood'])for(const room of ['home','trip','explore']){
    const {samples,rate}=composeRound(world,room);
    let peak=0,power=0;
    assert.ok(samples.length>rate*8);
    for(const sample of samples){peak=Math.max(peak,Math.abs(sample));power+=sample*sample;}
    assert.ok(peak<.95 && peak>.1);
    assert.ok(Math.abs(samples[0]-samples.at(-1))<.1);
    prints.add(power);
  }
  assert.equal(prints.size,9);
});

test('a stopped spring lands after resume and the last action settles a jumping explorer',()=>{
  const course=courseFor(CAMPAIGN_STAGES[21]), state=tripStart(course,[]);
  state.distance=4;
  state.lift=1.28;
  for(let i=0;i<90;i++)tripStep(state,course,{x:0,z:0},1/60);
  assert.ok(state.distance>=6 && !state.lift);
  const end=course.stations.at(-1);
  Object.assign(state,{index:end.index,distance:end.distance,lateral:end.lane,lift:1,airborne:.5});
  assert.equal(tripAction(state,course),tripStamp(end.index));
  assert.equal(state.lift,0);
  assert.equal(state.airborne,0);
});
