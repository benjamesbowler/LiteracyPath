import * as THREE from 'three';
import { campaignTerrainHeight } from './campaignWorldLayouts.js';
import { campaignDiscoveryTargets } from './campaignNavigation.js';
import { SOUND_SEEKERS_ROUNDED_PALETTE as palette } from '../visual/visualTokens.js';

// A turned gemstone catches the light above each usable prop. A Pal is
// already a full-size landmark, so their gem is a small crown spark.
export function createCampaignBeacons(scene, resources, layout) {
  const group = new THREE.Group();
  const cut = new THREE.LatheGeometry([[.001,-.61],[.4,-.04],[.41,.13],[.22,.37],[.001,.37]]
    .map(([x,y]) => new THREE.Vector2(x,y)), 7);
  const crystal = color => new THREE.MeshStandardMaterial({
    color, emissive:color, emissiveIntensity:.22, roughness:.24, metalness:.27, flatShading:true,
  });
  const honey = crystal(palette['note-gold']), mint = crystal(palette['76b9b3']);
  const inset = new THREE.TorusGeometry(.41,.042,6,14).rotateX(Math.PI/2);
  const shine = new THREE.MeshBasicMaterial({color:palette.fff8e2});
  const ids = [...layout.missions.map(p => p.missionId), ...layout.discoveries.map(p => p.id)];
  const targets = new Map();
  const lights = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.078),shine,ids.length*5);
  lights.frustumCulled = false;
  const pose = new THREE.Object3D();
  for (const id of ids) {
    const jewel = new THREE.Mesh(cut,id.startsWith(layout.stageId) ? honey : mint);
    jewel.add(new THREE.Mesh(inset,shine));
    jewel.userData.destination = id;
    jewel.visible = false;
    targets.set(id,{jewel, center:new THREE.Vector3()});
    group.add(jewel);
  }
  group.add(lights);
  scene.add(group);
  resources.remember(group);
  return {
    group,
    position: id => targets.get(id).center,
    pick(ray) {
      const hit = ray.intersectObjects([...targets.values()].map(t => t.jewel).filter(o => o.visible),false)[0];
      return hit?.object.userData.destination;
    },
    update(residents, available, completed, state, time, reduced, active, player) {
      group.visible = active;
      if (!active) return;
      const objects = campaignDiscoveryTargets(layout,state);
      if (reduced) time = 0;
      let count = 0;
      for (const [id,{jewel,center}] of targets) {
        const task = layout.missions.find(p => p.missionId === id);
        const item = objects.find(o => o.id === id);
        const point = task || item?.point;
        jewel.visible = Boolean(point && (!task || (available.includes(id) && !completed.includes(id)))
          && Math.hypot(player.x-point.x,player.z-point.z)>2.6);
        if (!jewel.visible) continue;
        const actor = task && residents.find(r => r.job === task);
        const x = actor ? actor.home.x : point.x + (task ? 0 : item.action === 'place' ? 1.1 : .48);
        const z = actor ? actor.home.z : point.z - (task ? 0 : .8);
        const ground = campaignTerrainHeight(layout,x,z);
        const height = actor ? actor.size+.61 : item ? 1.93 : 1.39;
        center.set(x,ground+(actor ? actor.size*.66 : height-.18),z);
        if (actor) { jewel.visible = false; continue; }
        jewel.position.set(x,ground+height+Math.sin(time*2.7+x)*.091,z);
        jewel.rotation.y = time*1.7+z;
        jewel.scale.setScalar(actor ? .64 : 1.17);
        for(let i=0;i<5;i++){
          const t = i*1.257+time+x;
          pose.position.set(x+.68*Math.cos(t),jewel.position.y-.4+.52*Math.sin(t*2+time),z+.6*Math.sin(t));
          const size = .23+.73*(1+Math.sin(t*3+time))*.5;
          pose.scale.set(size,2*size,size);
          pose.updateMatrix();
          lights.setMatrixAt(count++,pose.matrix);
        }
      }
      lights.count=count;
      lights.instanceMatrix.needsUpdate=true;
    },
    dispose: () => lights.dispose(),
  };
}
