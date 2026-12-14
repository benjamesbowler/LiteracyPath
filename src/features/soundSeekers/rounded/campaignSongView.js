import * as THREE from 'three';
import { campaignTerrainHeight } from './campaignWorldLayouts.js';
import { SOUND_SEEKERS_ROUNDED_PALETTE as palette } from '../visual/visualTokens.js';

// A single cast, rounded quaver, with an enamel face and a darker rolled edge.
function quaver() {
  const path = new THREE.Shape();
  path.moveTo(.02, -.08);
  path.lineTo(.02, .51);
  path.bezierCurveTo(.03, .6, .13, .61, .18, .53);
  path.bezierCurveTo(.26, .38, .55, .41, .47, .12);
  path.bezierCurveTo(.41, .2, .28, .17, .16, .25);
  path.lineTo(.16, -.27);
  path.bezierCurveTo(.16, -.56, -.4, -.65, -.41, -.35);
  path.bezierCurveTo(-.43, -.17, -.22, -.04, .02, -.08);
  return new THREE.ExtrudeGeometry(path, { depth:.165, bevelThickness:.056, bevelSize:.045, bevelSegments:3, curveSegments:10 });
}

function butterfly(worldId) {
  const insect = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(.19, .39, .57, .52, .39, .13);
  shape.quadraticCurveTo(.33, .04, .22, .02);
  shape.bezierCurveTo(.43, -.11, .15, -.41, 0, -.06);
  const wing = new THREE.ShapeGeometry(shape);
  const ink = new THREE.MeshBasicMaterial({color:palette['234b73'], side:THREE.DoubleSide});
  const silk = new THREE.MeshBasicMaterial({color:palette[{meadow:'ffd391',dino:'76b9b3',moonwood:'fff8e2'}[worldId]], side:THREE.DoubleSide});
  for (const sign of [-1, 1]) {
    const half = new THREE.Mesh(wing, ink);
    half.scale.x = sign;
    for (const z of [-.01, .01]) {
      const patch = new THREE.Mesh(wing, silk);
      patch.scale.setScalar(.8);
      patch.position.set(.02, 0, z);
      half.add(patch);
    }
    insect.add(half);
  }
  return insect;
}

export function createSongView(scene, resources, notes, layout) {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({color:palette['note-gold'], emissive:palette['note-amber'], emissiveIntensity:.44, roughness:.24, metalness:.27});
  const edge = new THREE.MeshStandardMaterial({color:palette['note-amber'], roughness:.29, metalness:.21});
  const mesh = new THREE.InstancedMesh(quaver(), [body,edge], notes.length);
  const halo = new THREE.InstancedMesh(new THREE.TorusGeometry(1,.047,6,36).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:palette['fff3d5']}), notes.length);
  const landing = new THREE.Mesh(new THREE.TorusGeometry(1,.032,6,32).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:palette['fff8e2'], transparent:true, depthWrite:false}));
  const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), body, 12);
  const pet = butterfly(layout.worldId);
  group.add(mesh, halo, sparks, landing, pet);
  resources.remember(group);
  scene.add(group);
  for (const part of [mesh, halo, sparks]) part.frustumCulled = false;
  const pose = new THREE.Object3D(), projected = new THREE.Vector3();
  const targets = notes.map(note => ({note, position:new THREE.Vector3(note.x,0,note.z),
    floor:note.top ?? campaignTerrainHeight(layout,note.x,note.z) + .05}));
  let sparkAge=1, dustAge=1;
  function burst(note, reduced) {
    if (reduced) return;
    sparks.position.set(note.x, (note.top ?? campaignTerrainHeight(layout,note.x,note.z)) + .85, note.z);
    sparkAge=0;
  }
  function land(player, y, reduced) {
    if (reduced) return;
    landing.position.set(player.x,y+.07,player.z);
    dustAge=0;
  }
  function update(player, y, found, time, dt, reduced, active) {
    group.visible=active;
    if (!active) return;
    let count=0;
    for (const {note,position,floor} of targets) {
      if (found.has(note.id)) continue;
      const wave=reduced ? 0 : Math.sin(time*2.6 + note.x);
      position.y=floor + .96 + wave*.09;
      pose.position.copy(position);
      pose.rotation.set(-.28,.44 + wave*.61,-.15);
      // Keep foreground collectibles clear of the cast during greetings.
      const ahead = (note.z - player.z)*.905+(note.x-player.x)*.427;
      const sideways = Math.abs((note.x-player.x)*.905-(note.z-player.z)*.427);
      const crowding = ahead>0 && ahead<7 && sideways<2;
      pose.scale.setScalar(crowding ? .32 : note.raised ? .79 : .86);
      pose.updateMatrix();
      mesh.setMatrixAt(count,pose.matrix);
      pose.position.y=floor+.043;
      pose.rotation.set(0,0,0);
      pose.scale.setScalar(note.raised ? .78 : .59);
      pose.updateMatrix();
      halo.setMatrixAt(count++,pose.matrix);
    }
    mesh.count=halo.count=count;
    mesh.instanceMatrix.needsUpdate=halo.instanceMatrix.needsUpdate=true;
    pet.visible=count===0;
    if (pet.visible) {
      const t=reduced ? 0 : time;
      pet.position.set(player.x+1.24+.24*Math.sin(t*2.1),y+player.lift+2.04+.19*Math.sin(t*3.7),player.z-.48+.18*Math.cos(t*2));
      pet.rotation.set(-.68,.45,.3*Math.sin(t*2.5));
      const flap=.55+.65*Math.sin(t*18);
      pet.children[0].rotation.y=flap;
      pet.children[1].rotation.y=-flap;
    }
    sparkAge=reduced ? 1 : sparkAge+dt/.63;
    dustAge=reduced ? 1 : dustAge+dt/.32;
    landing.visible=dustAge<1;
    if (landing.visible) {
      landing.scale.setScalar(.34+dustAge*.67);
      landing.material.opacity=(1-dustAge)*.84;
    }
    sparks.visible=sparkAge<1;
    if (sparks.visible) {
      for (let i=0;i<sparks.count;i++) {
        const a=i*Math.PI/6, r=(.3+sparkAge)*(i%2?.84:1.2);
        pose.position.set(Math.sin(a)*r,Math.sin(sparkAge*2.6)*(.84+i%3*.34),Math.cos(a)*r);
        pose.rotation.set(0,a,a*.3);
        pose.scale.set(.076,.17,.076).multiplyScalar(1-sparkAge);
        pose.updateMatrix();
        sparks.setMatrixAt(i,pose.matrix);
      }
      sparks.instanceMatrix.needsUpdate=true;
    }
  }
  function pick(pointer,camera,box,found) {
    let closest, best=Infinity;
    for (const {note,position} of targets) {
      if (found.has(note.id)) continue;
      projected.copy(position).project(camera);
      if (projected.z<0 || projected.z>1) continue;
      const dx=(pointer.x-projected.x)*box.width/2, dy=(pointer.y-projected.y)*box.height/2;
      const distance=Math.hypot(dx,dy);
      const radius=Math.max(30,box.height*.72/camera.position.distanceTo(position));
      if (distance<radius && distance<best) { closest=note; best=distance; }
    }
    return closest;
  }
  return {group,update,pick,burst,land,dispose(){mesh.dispose();halo.dispose();sparks.dispose();}};
}
