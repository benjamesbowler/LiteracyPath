import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Box3,Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CAMPAIGN_STAGES, getCampaignMission } from '../../src/features/soundSeekers/v3/content/campaign.js';
import { CAST } from '../../src/features/soundSeekers/v3/content/cast.js';
import { getCampaignWorldLayout, campaignCanWalk } from '../../src/features/soundSeekers/rounded/campaignWorldLayouts.js';
import { campaignStepPlayer, campaignGroundRoute,campaignCollisionLayout, campaignSpringSteps } from '../../src/features/soundSeekers/rounded/campaignWorld.js';
import { campaignSong } from '../../src/features/soundSeekers/rounded/campaignSong.js';
import { actorFootprint } from '../../src/features/soundSeekers/rounded/campaignActing.js';
import { getCampaignTrail } from '../../src/features/soundSeekers/rounded/campaignWorldTrails.js';
import { occupiedGround,walkResident,settleResident,HERO_RADIUS } from '../../src/features/soundSeekers/rounded/campaignBodies.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const measured=new Map();
async function footprint(id){
  if(measured.has(id))return measured.get(id);
  const file=['clucky','woolly','splashy'].includes(id)?'characters':'pals';
  const data=readFileSync('demos/sound-seekers/assets/'+file+'/'+id+'.glb');
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  const size=2.16*CAST[id].scale;
  scene.scale.setScalar(size/new Box3().setFromObject(scene,true).getSize(new Vector3()).y);
  const radius=Math.max(actorFootprint(scene),.56,size*.345);
  measured.set(id,radius);return radius;
}

test('Muddy has a body from all directions, even in a jump or on a touch step',async()=>{
  const raw=getCampaignWorldLayout('meadow-01');
  const space={...campaignCollisionLayout(raw),springSteps:campaignSpringSteps(raw)};
  const actor={radius:await footprint('muddy'),home:{x:-10.63,z:12.26}};
  const board=occupiedGround(space,[actor]);
  for(let n=0;n<16;n++){
    const x=Math.cos(n*Math.PI/8),z=Math.sin(n*Math.PI/8);
    const p={x:actor.home.x+x*2.2,z:actor.home.z+z*2.2,vx:0,vz:0,lift:n%2};
    for(let i=0;i<90;i++){
      campaignStepPlayer(board,p,{x:-x,z:-z,run:true},1/60);
      assert.ok(dist(p,actor.home)>=HERO_RADIUS+actor.radius, 'passed through Muddy');
    }
    assert.ok((p.x-actor.home.x)*x+(p.z-actor.home.z)*z>0);
  }
});
test('every Pal has a reachable greeting and can move without crossing bodies, in each scenery tier',async()=>{
  for(const stage of CAMPAIGN_STAGES)for(const low of [false,true]){
    const raw=getCampaignWorldLayout(stage.id);
    const space={...campaignCollisionLayout(raw,[],low),springSteps:campaignSpringSteps(raw)};
    const reserve=[...raw.missions,...campaignSong(raw,space.springSteps),...raw.discoveries.map(d=>d.source),raw.spawn,...getCampaignTrail(raw).checkpoints];
    const people=[], player={...raw.spawn};
    for(const job of raw.missions){
      const id=getCampaignMission(job.missionId).residentId;
      if(id==='bouncy'||people.some(p=>p.id===id))continue;
      const actor={id,radius:await footprint(id),home:{}};
      people.push(actor);
      walkResident(space,people,actor,player,job,0,reserve);
      assert.ok(Number.isFinite(actor.home.x),stage.id+' '+id);
    }
    const board=occupiedGround(space,people);
    for(const point of raw.missions)assert.ok(campaignGroundRoute(board,player,point).length,point.missionId);
    for(const actor of people){
      Object.assign(player,actor.home);
      settleResident(space,people,actor,player,reserve);
      assert.ok(dist(player,actor.home)>actor.radius+HERO_RADIUS);
      Object.assign(player,raw.spawn);
      for(const job of raw.missions.filter(p=>getCampaignMission(p.missionId).residentId===actor.id)){
        for(let i=0;i<275;i++){
          const before={...actor.home};
          walkResident(space,people,actor,player,job,.06,reserve);
          assert.ok(dist(before,actor.home)<=.313);
          assert.ok(campaignCanWalk(space,actor.home.x,actor.home.z),stage.id);
          assert.ok(dist(player,actor.home)>actor.radius+HERO_RADIUS);
          for(const other of people)if(other!==actor)assert.ok(dist(other.home,actor.home)>actor.radius+other.radius,stage.id);
          if(dist(actor.home,job)<2.55)break;
        }
        assert.ok(dist(actor.home,job)<2.55,job.missionId+' '+JSON.stringify(actor.home));
      }
    }
  }
});
