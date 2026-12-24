import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { AnimationMixer, Group, Scene, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import sharp from 'sharp';
import manifest from '../../demos/sound-seekers/assets/pals/manifest.json' with {type:'json'};
import { actorFootprint, campaignWalkRate, createCampaignActor } from '../../src/features/soundSeekers/rounded/campaignActing.js';
import { createOutfits, OUTFITS } from '../../src/features/soundSeekers/rounded/campaignOutfits.js';
import { createBath } from '../../src/features/soundSeekers/rounded/campaignBath.js';
import { createTreehouse, FURNISHINGS } from '../../src/features/soundSeekers/rounded/campaignTreehouse.js';

async function model(id) {
  const group=manifest.models[id] ? 'pals' : 'characters';
  const bytes=readFileSync(new URL('../../demos/sound-seekers/assets/'+group+'/'+id+'.glb',import.meta.url));
  const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  const root=new Group();
  root.add(scene);
  const actor=createCampaignActor(root,id);
  return {root,actor,mixer:new AnimationMixer(scene),animations};
}

test('a paired bound pins both hooves through stance, then leaves the floor together', async()=>{
  const {root,actor,mixer,animations}=await model('bouncy');
  root.scale.setScalar(1.1);
  const clip=animations.find(c=>c.name==='Walk');
  mixer.clipAction(clip).play();
  const speed=4.6, rate=campaignWalkRate('bouncy',speed,root.scale.x);
  assert.equal(actor.feet.length,2);
  let first;
  for (let frame=0;frame<=20;frame++) {
    const t=frame*clip.duration/20;
    mixer.setTime(t);
    root.position.z=t*speed/rate;
    actor.update(1/60,{speed});
    const soles=actor.feet.map(foot=>foot.getWorldPosition(new Vector3()));
    if (!frame) first=soles;
    if(frame<=4) soles.forEach((p,i)=>assert.ok(first[i].distanceTo(p)<.0001,'slip at '+frame));
    if(frame>=7 && frame<=16) soles.forEach(p=>assert.ok(p.y>.08,'airborne '+frame));
  }
  actor.dispose();
});

test('every Pal plants separate feet, turns to a partner and freezes when paused', async()=>{
  for(const id of ['woolly','clucky','splashy',...Object.keys(manifest.models)]) {
    const {root,actor,mixer,animations}=await model(id);
    const radius=actorFootprint(root);
    assert.ok(radius>.18 && radius<1.5,id);
    root.scale.setScalar(.75);
    assert.ok(Math.abs(actorFootprint(root)-radius*.75)<.0001,id);
    assert.ok([2,4].includes(actor.feet.length),id);
    mixer.clipAction(animations.find(clip=>clip.name==='Walk')).play();
    const landed=new Set(), swung=new Set();
    for (let i=0;i<60;i++) {
      root.position.z=i*2/60;
      mixer.update(campaignWalkRate(id,2,.75)/60);
      actor.update(1/60,{speed:2,gaze:.42,welcome:i<18,turn:1.2});
      for (const foot of actor.feet) {
        const p=foot.getWorldPosition(new Vector3());
        if (Math.abs(p.y)<.01) landed.add(foot);
        if (p.y>.05) swung.add(foot);
      }
    }
    assert.equal(landed.size,actor.feet.length,id+' contact');
    assert.equal(swung.size,actor.feet.length,id+' swing');
    const head=root.getObjectByName('Head'), pose=head.matrix.clone();
    actor.update(.2,{paused:true,gaze:-.63});
    assert.deepEqual(head.matrix,pose);
    actor.update(.2,{gaze:-.63});
    assert.notDeepEqual(head.matrix,pose);
    actor.dispose();
    assert.ok(head.matrixAutoUpdate);
  }
});

test('Bouncy grips a carried object with two hooves without adding limbs',async()=>{
  const {root,actor}=await model('bouncy');
  for(let i=0;i<45;i++) actor.update(1/60,{carry:true,turn:.25});
  for(const sign of [-1,1]) {
    const bone=root.getObjectByName(sign<0?'ArmL':'ArmR');
    const hoof=actor.grip.worldToLocal(bone.localToWorld(new Vector3(sign*.139,-.049,-.327)));
    assert.ok(Math.abs(hoof.x-sign*.2)<.02 && Math.abs(hoof.y)<.02 && Math.abs(hoof.z)<.045);
  }
  actor.dispose();
  assert.equal(actor.grip.parent,null);
});

test('outfits stay on their own joints and the treehouse restores the current exploration pose', async()=>{
  const {root:hero,actor:heroActor,mixer,animations}=await model('bouncy');
  const scene=new Scene();
  hero.rotation.y=.483;
  hero.position.set(-4,2.6,12);
  hero.scale.setScalar(1.1);
  hero.children[0].rotation.y=.91;
  scene.add(hero);
  const wardrobe=createOutfits(hero);
  const available=FURNISHINGS.map(f=>f.id);
  let cabin, camera;
  const renderer={getSize:v=>v.set(1180,820),render:(s,c)=>{cabin=s;camera=c;}};
  mixer.clipAction(animations.find(c=>c.name==='Idle')).play();
  const room=createTreehouse({renderer,scene,hero,heroActor,mixer,settings:{outfit:'classic',furniture:available}});
  const radius=actorFootprint(hero);
  for (const {id} of OUTFITS) {
    wardrobe.wear(id);
    const hat=hero.getObjectByName('Bouncy headwear');
    if (id==='classic') assert.equal(hat,undefined);
    else assert.equal(hat.parent.name,'Head');
    if (['ranger','alpine'].includes(id)) assert.equal(hero.getObjectByName('Explorer pack').parent.name,'Body');
    room.configure({outfit:id,furniture:available});
    room.render(1120,false,true,true);
    assert.ok(Math.abs(actorFootprint(hero)-radius)<.001);
    assert.equal(hero.parent,cabin);
    assert.ok(camera.isPerspectiveCamera);
    for (const item of FURNISHINGS) assert.ok(cabin.getObjectByName(item.name).visible);
  }
  assert.equal(OUTFITS[0].id,'classic');
  assert.equal(OUTFITS[1].cost,1);
  assert.equal(FURNISHINGS.filter(f=>f.cost===0).length,2);
  room.configure({furniture:[]});
  for (const item of FURNISHINGS) assert.equal(cabin.getObjectByName(item.name).visible,false);
  room.dispose();
  assert.equal(hero.parent,scene);
  assert.deepEqual(hero.position.toArray(),[-4,2.6,12]);
  assert.deepEqual(hero.scale.toArray(),[1.1,1.1,1.1]);
  assert.equal(hero.children[0].rotation.y,.91);
  assert.ok(Math.abs(hero.rotation.y-.483)<.000001);
  assert.equal(hero.getObjectByName('Bouncy headwear').parent.name,'Head');
  wardrobe.wear('missing');
  assert.equal(hero.getObjectByName('Bouncy headwear'),undefined);
  wardrobe.dispose();
  heroActor.dispose();
});

test('the reader sees a distinct transparent model render for every item including locked choices',async()=>{
  const atlas=readFileSync(new URL('../../src/features/soundSeekers/rounded/campaignWardrobe.webp',import.meta.url));
  const {width,height,hasAlpha}=await sharp(atlas).metadata();
  assert.ok(hasAlpha);
  assert.equal(width,560);
  assert.equal(height,336);
  const tiles=new Set();
  for(const [i,item] of [...OUTFITS,...FURNISHINGS].entries()) {
    const data=await sharp(atlas).extract({left:i%5*112,top:Math.floor(i/5)*112,width:112,height:112}).ensureAlpha().raw().toBuffer();
    const opaque=data.filter((v,j)=>j%4===3 && v>220).length;
    assert.ok(opaque>700 && opaque<10900,item.name);
    tiles.add(data.toString('base64'));
  }
  assert.equal(tiles.size,15);
});

test('Muddy clears the wooden rim, splashes towards Bouncy and settles in reduced motion',async()=>{
  const {root:pal,actor,mixer,animations}=await model('muddy');
  const scene=new Scene(),hero=new Group();
  hero.position.set(2.7,0,.59);
  pal.position.set(-2.35,0,-.04);
  pal.rotation.y=.45;
  scene.add(hero,pal);
  const start=pal.position.clone(),size=pal.scale.clone();
  const bath=createBath(scene,0,0,0,pal,false,hero);
  const spray=scene.getObjectByName('Splash'),skin=pal.getObjectByName('muddyCoat');
  mixer.clipAction(animations.find(c=>c.name==='Idle')).play();
  const point=new Vector3();
  let peak=0,reach=0,reaction=0,impact=false;
  for(let i=0;i<180;i++){
    mixer.update(1/60);
    actor.update(1/60,{welcome:i>=12,celebrate:i>=12});
    bath(i/60,1/60,i>=12);
    if(i<12) assert.deepEqual(pal.position,start);
    peak=Math.max(peak,pal.position.y);
    pal.updateMatrixWorld(true);
    if(i<72){
      for(let j=0;j<skin.geometry.attributes.position.count;j++){
        skin.getVertexPosition(j,point).applyMatrix4(skin.matrixWorld);
        if(Math.abs(point.y-.811)>.076)continue;
        const distance=Math.hypot(point.x,point.z);
        assert.ok(Math.abs(distance-1.168)>.076,'clipped the rim at frame '+i);
      }
    }
    if(i<88 && spray.count>=20 && scene.getObjectByName('Landing wave').visible)impact=true;
    if(i>100)reaction=Math.max(reaction,bath.splash);
    if(i>100)for(let j=0;j<spray.count;j++){
      reach=Math.max(reach,spray.instanceMatrix.array[16*j+12]);
    }
  }
  assert.ok(peak>1.15 && peak<1.3 && impact && reach>2.5 && reaction>.96);
  assert.ok(Math.abs(pal.position.x)<.01 && Math.abs(pal.position.z)<.01);
  actor.update(.1,{reduced:true});
  bath(3.1,.1,true,true);
  const still=pal.position.clone(),arm=pal.getObjectByName('ArmLeft').matrix.clone();
  bath(3.2,.1,true,true);
  assert.equal(spray.count,0);
  assert.equal(bath.splash,0);
  assert.deepEqual(pal.position,still);
  assert.deepEqual(pal.getObjectByName('ArmLeft').matrix,arm);
  bath.dispose();
  assert.deepEqual(pal.position,start);
  assert.deepEqual(pal.scale,size);
  assert.equal(scene.getObjectByName('Bath time'),undefined);
  actor.dispose();
});

test('a splash makes Bouncy blink and flick an ear without changing the underlying pose',async()=>{
  const {root,actor}=await model('bouncy');
  const eye=root.getObjectByName('EyeL'),ear=root.getObjectByName('EarR');
  const start=ear.matrix.clone();
  actor.update(.016,{splash:1});
  assert.ok(new Vector3().setFromMatrixScale(eye.matrix).z<.1);
  assert.notDeepEqual(ear.matrix,start);
  actor.update(.016,{splash:0});
  assert.ok(new Vector3().setFromMatrixScale(eye.matrix).z>.99);
  assert.deepEqual(ear.matrix,start);
  actor.dispose();
});
