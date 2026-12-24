import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AnimationMixer, Box3 } from 'three';
import { CAMPAIGN_MISSIONS } from '../../src/features/soundSeekers/v3/content/campaign.js';
import manifest from '../../demos/sound-seekers/assets/pals/manifest.json' with { type:'json' };

test('every campaign host has a local model, including a rig and three playable clips', async () => {
  const current = new Set(CAMPAIGN_MISSIONS.map(m => m.residentId));
  const original = new Set(['bouncy','clucky','splashy','woolly']);
  assert.deepEqual(new Set([...original,...Object.keys(manifest.models)]),current);
  const loader = new GLTFLoader();
  let total = 0;
  for (const [key, spec] of Object.entries(manifest.models)) {
    const bytes = readFileSync(new URL('../../demos/sound-seekers/assets/pals/'+key+'.glb',import.meta.url));
    assert.equal(bytes.length,spec.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),spec.sha256);
    total += bytes.length;
    const {scene,animations,parser} = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    assert.ok(parser.json.buffers.every(buffer=>!buffer.uri));
    assert.deepEqual(animations.map(clip=>clip.name),['Idle','Celebrate','Walk']);
    let triangles=0;
    scene.traverse(o=>{
      if(!o.isMesh) return;
      assert.ok(o.isSkinnedMesh && o.skeleton.getBoneByName('Head'),key);
      assert.equal(o.geometry.attributes.color.count,o.geometry.attributes.position.count);
      triangles+=o.geometry.index.count/3;
    });
    assert.equal(triangles,spec.triangles);
    const mixer=new AnimationMixer(scene);
    for(const clip of animations) {
      mixer.stopAllAction();
      mixer.clipAction(clip).play();
      const head=scene.getObjectByName('Head');
      const poses=new Set();
      for(const t of [0,.12,.25,.5,.75,.97]) {
        mixer.setTime(t*clip.duration);
        scene.updateMatrixWorld(true);
        const box=new Box3().setFromObject(scene,true);
        assert.ok(box.min.y>=-.04 && box.min.y<.39 && box.max.y<4,key+' '+clip.name+' '+box.min.y);
        poses.add(head.rotation.z.toFixed(3));
      }
      assert.ok(poses.size>2,key);
    }
  }
  assert.ok(total<7*1024*1024);
});
