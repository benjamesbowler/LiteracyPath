import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CAMPAIGN_VISTAS } from '../../src/features/soundSeekers/rounded/campaignVista.js';
import { actorShadows } from '../../src/features/soundSeekers/rounded/campaignContactShadows.js';
import { makeHorizon, SKYLINES } from '../../src/features/soundSeekers/rounded/campaignHorizon.js';
import { bakeGroveShade } from '../../src/features/soundSeekers/rounded/campaignLandscapeLight.js';
import { createRootBridge } from '../../src/features/soundSeekers/rounded/campaignRootBridge.js';
import { CAMPAIGN_ROUNDED_RESTORATIONS, getRoundedCampaignRestoration } from '../../src/features/soundSeekers/rounded/campaignRestorations.js';
import { campaignWalkHeight, campaignCollisionLayout, campaignRepairLookout } from '../../src/features/soundSeekers/rounded/campaignWorld.js';
import { CAMPAIGN_WORLD_LAYOUTS, CAMPAIGN_WORLD_THEMES, campaignCanWalk, campaignTerrainHeight } from '../../src/features/soundSeekers/rounded/campaignWorldLayouts.js';

test('every landscape is a self-contained, grounded Blender kit on the offline vista list', async () => {
  const manifest=JSON.parse(readFileSync('demos/sound-seekers/source/campaign-landscapes.json'));
  assert.deepEqual(manifest.assets.map(asset=>asset.world),Object.keys(CAMPAIGN_VISTAS));
  for(const asset of manifest.assets){
    assert.equal(CAMPAIGN_VISTAS[asset.world][2],asset.path);
    const data=readFileSync('public'+asset.path);
    assert.equal(data.length,asset.bytes);
    assert.ok(data.length<450000);
    assert.equal(createHash('sha256').update(data).digest('hex'),asset.sha256);
    const doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
    assert.ok(doc.buffers.every(buffer=>!buffer.uri));
    assert.equal(doc.images?.length??0,0);
    const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
    for(const name of ['Skyline','Canopy']){
      const mesh=scene.getObjectByName(name);
      assert.ok(mesh.isMesh && mesh.material.vertexColors);
      assert.equal(mesh.geometry.index.count/3,asset.triangles[name]);
      assert.ok(asset.triangles[name]<10000);
      if(name==='Canopy')assert.ok(Math.abs(new THREE.Box3().setFromObject(mesh,true).min.y)<.02);
    }
    for(const layout of Object.values(CAMPAIGN_WORLD_LAYOUTS).filter(l=>l.worldId===asset.world)){
      const {minX,maxX,minZ,maxZ}=layout.bounds;
      const play=new THREE.Box3(new THREE.Vector3(minX,0,minZ),new THREE.Vector3(maxX,3,maxZ));
      const group=new THREE.Group();
      const horizon=makeHorizon(layout,group,()=>.5);
      horizon.install(undefined);
      assert.ok(group.children.length);
      horizon.install(scene.getObjectByName('Skyline'));
      const kits=group.children.filter(m=>m.name==='Skyline');
      assert.ok(kits.length);
      for(const kit of kits)assert.ok(!play.intersectsBox(new THREE.Box3().setFromObject(kit,true)),layout.stageId);
      for(const object of group.children.filter(o=>o.material.uniforms?.flow)){
        horizon.update(30,false,false);
        assert.equal(object.material.uniforms.flow.value,30);
        horizon.update(45,false,true);
        assert.equal(object.material.uniforms.flow.value,0);
        horizon.update(60,true,false);
        assert.equal(object.material.uniforms.flow.value,0);
      }
    }
  }
});

test('thirty named horizons, land-specific blooms and independent road, rock and canopy coverage',()=>{
  const layouts=Object.values(CAMPAIGN_WORLD_LAYOUTS);
  assert.equal(layouts.length,30);
  assert.equal(new Set(Object.values(SKYLINES).map(tuple=>tuple.join(','))).size,30);
  for(const layout of layouts){
    const palette=CAMPAIGN_WORLD_THEMES[layout.worldId];
    assert.ok(palette.petals[SKYLINES[layout.kind][6]]);
    const map=bakeGroveShade(layout);
    const {data,width}=map.image;
    const sample=(x,z,channel)=>data[(Math.floor((x+40)/80*width)+Math.floor((z+40)/80*width)*width)*4+channel];
    layout.trees.forEach((tree,index)=>assert.ok(sample(tree.x,tree.z,index%3?2:1)>75));
    for(const road of layout.roads){
      const [x,z]=road.points[0];
      assert.ok(sample(x,z,3)>115,layout.stageId);
    }
    map.dispose();
  }
});

test('the mat receipt opens a real arch, with supported boards, blocked railings and two clear exits',()=>{
  const layout=CAMPAIGN_WORLD_LAYOUTS['meadow-01'];
  const ids=CAMPAIGN_ROUNDED_RESTORATIONS[layout.stageId].jobs.map(job=>job.missionId);
  const bridge=createRootBridge(layout,{remember(){}});
  bridge.updateMatrixWorld();
  const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  for(const low of [false,true]){
    const before=campaignCollisionLayout(layout,ids.slice(0,2),low);
    assert.equal(before.rootBridge,null);
    const earned=campaignCollisionLayout(layout,ids.slice(0,3),low);
    const {x,z,halfLength,halfWidth}=earned.rootBridge;
    assert.deepEqual(campaignRepairLookout(earned,ids[2],ids),{x,z});
    assert.equal(campaignWalkHeight(before,x,z),campaignTerrainHeight(layout,x,z));
    assert.ok(campaignWalkHeight(earned,x,z)>campaignWalkHeight(before,x,z)+.4);
    assert.equal(campaignCollisionLayout(layout,ids,low).rootBridge,earned.rootBridge);
    for(const side of [-1,1]){
      assert.ok(!campaignCanWalk(earned,x,z+side*halfWidth));
      assert.ok(campaignCanWalk(earned,x+side*(halfLength+.88),z));
    }
    for(let i=0;i<16;i++){
      const u=x+(i-7.5)*halfLength/8;
      assert.ok(campaignCanWalk(earned,u,z));
      down.ray.origin.set(u,1.3,z);
      const visible=down.intersectObject(bridge)[0].point.y;
      assert.ok(Math.abs(visible-campaignWalkHeight(earned,u,z))<.012);
    }
  }
  const repaired=getRoundedCampaignRestoration(layout.stageId,ids);
  assert.deepEqual(repaired.props.filter(p=>p.kind==='bucket').map(p=>p.filled),[true]);
});

test('one pass places moving sole contacts, removing them while the feet are airborne',()=>{
  const layout=CAMPAIGN_WORLD_LAYOUTS['meadow-01'];
  const sun=new THREE.DirectionalLight();
  sun.position.set(-20,29,13);
  const shadows=actorShadows(1,{geometries:new Set(),materials:new Set()},sun);
  const player={x:0,z:0,lift:0};
  const actor={feet:[new THREE.Object3D(),new THREE.Object3D()]};
  actor.feet[0].position.x=.36;
  actor.feet[1].position.x=-.36;
  const update=()=>shadows.placeActors(layout,player,[],campaignWalkHeight,actor);
  update();
  assert.equal(shadows.count,3);
  actor.feet[1].position.set(.13,1,0);
  actor.feet[0].position.z=.27;
  update();
  assert.equal(shadows.count,2);
  const pose=new THREE.Matrix4();
  shadows.getMatrixAt(1,pose);
  assert.ok(Math.abs(pose.elements[14]-.27)<.001);
  player.lift=1;
  update();
  assert.equal(shadows.count,1);
});
