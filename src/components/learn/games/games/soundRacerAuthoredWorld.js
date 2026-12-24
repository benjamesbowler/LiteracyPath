import * as THREE from 'three';
import {groveGeometry} from './soundRacerLeague.js';
import {createSportsVenueBatches} from './sportsStaticBatch.js';
import {disposeOwnedSportsGltf,disposeOwnedSportsPrimaryGroup,disposeOwnedSportsTexture} from './sportsOwnedGltfResources.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sampleCircuitPath, offsetCircuitPoint, RACER_ROAD_WIDTH } from '../../../../utils/soundRacerPhysics.js';
import { composeBouncyLocomotion } from '../shared/bouncyLocomotion.js';
import { withRepairedImageVersion } from '../../../../utils/repairedImageVersion.js';
import { PHYSICAL_PAL_ART } from '../shared/physicalPalArtData.js';
import { RALLY_PALS_WORLD_ART } from '../../../../utils/rallyPalsRules.js';
import { RACER_SURFACE_METRES, racerHorizonMapFragment } from './racerCanvasWorldArt.js';

const WORLD_CHARACTER = { meadow: 'bouncy', dino: 'chompy', moonwood: 'pip' };
const surfaceDelivery = new WeakMap();
const densityForTier = tier => tier === 'low' ? .42 : tier === 'medium' ? .72 : 1;
// Sample across the complete circuit when reducing quality. Removing a prefix
// would leave the last bends entirely bare after a sustained-frame reduction.
export function racerDensityIncludes(index, density) {
  return index === 0 || Math.floor(index * density) > Math.floor((index - 1) * density);
}
export const RACER_AUTHORED_WORLD_URLS = Object.freeze(Object.fromEntries(Object.keys(WORLD_CHARACTER).map(world => [world, {
  venues: `/game-assets/sound-racer/venues/${world}-circuit-venues-v1.glb`,
  horizon: `/game-assets/physical-arcade/rally-pals/${world}-horizon-v1.webp`,
  scenery: `/game-assets/physical-arcade/rally-pals/${world}-scenery-v1.webp`,
  grass: '/game-assets/physical-arcade/burrow-builders/materials/grass-albedo-v1.webp',
  paving: '/game-assets/spell-skate/materials/fine-concrete-albedo-v1.webp',
}])));

// Image files are project-owned originals. Each race owns the actual texture
// transform and GPU resource; a previous map cannot recolour the next one.
export function createRacerSurfaceTexture(kind, world, renderer) {
  const url = RACER_AUTHORED_WORLD_URLS[world]?.[kind];
  let settle;
  const ready = new Promise(resolve => { settle = resolve; });
  const texture = new THREE.TextureLoader().load(url, delivered => {
    delivered.userData.delivery = 'delivered'; settle(true);
  }, undefined, error => {
    texture.userData.delivery = 'unavailable'; texture.userData.deliveryError = String(error); settle(false);
  });
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
  const repeats = kind === 'grass' ? 500 / RACER_SURFACE_METRES.grass : 1;
  texture.repeat.set(repeats, repeats);
  texture.userData.originalSource = url;
  texture.userData.delivery = 'pending';
  surfaceDelivery.set(texture, ready);
  return texture;
}
export const racerSurfaceTextureReady = texture => surfaceDelivery.get(texture) || Promise.resolve(false);

const RADII = { clubhouse: 5.1, grandstand: 4.5, bench: 1.9, flowerbed: 1.6, landmark: 4.9 };
export function racerVenuePlacements(track, clearance, terrainHeight, tier = 'high') {
  const count = tier === 'low' ? 38 : tier === 'medium' ? 50 : 64;
  const result = [];
  for (let i = 0; i < count; i++) {
    const distance = (i + .42) * track.totalLength / count;
    const point = sampleCircuitPath(track.path, distance);
    const side = i % 2 ? 1 : -1;
    const name = ['flowerbed','clubhouse','flowerbed','grandstand','bench','flowerbed','landmark','flowerbed','bench','flowerbed','grandstand'][i % 11];
    const radius = RADII[name];
    let offset = side * (RACER_ROAD_WIDTH / 2 + radius + (name === 'flowerbed' || name === 'bench' ? 1.1 : 3.5));
    let p = offsetCircuitPoint(point, offset);
    for (let n = 0; n < 3 && clearance(track.path, p.x, p.z) < RACER_ROAD_WIDTH / 2 + radius + .9; n++) {
      offset += side * 5;
      p = offsetCircuitPoint(point, offset);
    }
    if (clearance(track.path, p.x, p.z) < RACER_ROAD_WIDTH / 2 + radius + .9) continue;
    result.push({ name, x: p.x, z: p.z, y: terrainHeight(track.path, p.x, p.z), heading: -point.heading - side * Math.PI / 2, distance, radius, side });
  }
  return result;
}

// One soft texture per owner, batched across grounded scenery. This also
// works at the low quality tier where dynamic shadow maps are disabled.
export function racerContactShadows(capacity=1) {
  // A radial alpha map needs no second graphics context. Use texel
  // centres and linear filtering so small distant shadows stay soft.
  const size=64;
  const pixels=new Uint8Array(size*size*4).fill(255);
  for(let i=0;i<size*size;i++){
    const r=Math.hypot((i%size)+.5-size/2,Math.floor(i/size)+.5-size/2)/(size/2);
    pixels[4*i+3]=Math.round(r<.4 ? 255-33*r/.4 : 222*Math.max(0,1-r)/.6);
  }
  const map=new THREE.DataTexture(pixels,size,size);
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const material=new THREE.MeshBasicMaterial({color:0x15262c,map,transparent:true,opacity:.52,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});
  const geometry=new THREE.PlaneGeometry(1,1);
  geometry.rotateX(-Math.PI/2);
  const shadows=new THREE.InstancedMesh(geometry,material,capacity);
  shadows.name='Ground contact';shadows.count=0;
  return shadows;
}

// Move a conflicting tree further out on its own verge. Never move it across
// the road or plant one in the neighbouring hairpin to avoid a building.
export function spaceRacerTrees(locations,venues,track,clearance,terrainHeight) {
  const trees=[];
  for (const original of locations) {
    const road=sampleCircuitPath(track.path,original.distance);
    const dx=original.x-road.x,dz=original.z-road.z,length=Math.max(.1,Math.hypot(dx,dz));
    const radius=original.height*.43;
    for (let push=0;push<=21;push+=7) {
      const x=original.x+dx*push/length,z=original.z+dz*push/length;
      if (venues.some(p=>Math.hypot(p.x-x,p.z-z)<radius+p.radius*1.28+1.4)) continue;
      if (trees.some(p=>Math.hypot(p.x-x,p.z-z)<radius+p.height*.29)) continue;
      if (push && clearance(track.path,x,z)<RACER_ROAD_WIDTH/2+radius+1) continue;
      trees.push({...original,x,z,y:terrainHeight(track.path,x,z)});
      break;
    }
  }
  return trees;
}

export function createRacerAuthoredWorld(track, world, tier, { clearance, terrainHeight }) {
  const root = new THREE.Group(); root.name = `${world}-AuthoredRacingVillage`;
  const venues = new THREE.Group(); venues.name = 'RouteBoundVenueInstances'; root.add(venues);
  const spectators = new THREE.Group(); spectators.name = 'DistantOriginalPalSpectators'; root.add(spectators);
  const foliage=new THREE.Group();foliage.name='OriginalLayeredTreeArt';root.add(foliage);
  let foliageLocations=[],treeInstances=null,cameraView=null,lastTreeAngle=null;
  let disposed = false, template = null, currentTier = tier,venueBatches=null;
  const initialDensity = densityForTier(tier);
  let view = { x: track.path[0].x, z: track.path[0].z };

  const placements = racerVenuePlacements(track, clearance, terrainHeight, tier);
  const landmarks=[[.18,10,4],[.51,8,2],[.51,-8,2],
    ...Array.from({length:6},(_,i)=>[.82+i*4/track.totalLength,i%2?9:-9,3])];
  const reserved=landmarks.map(([fraction,offset,radius])=>({
    ...offsetCircuitPoint(sampleCircuitPath(track.path,track.totalLength*fraction),offset),radius
  }));
  const ordinal=new Map();
  for (let i=placements.length-1;i>=0;i--) {
    const p=placements[i];
    if (reserved.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<p.radius+q.radius+1)) placements.splice(i,1);
  }
  const counts={};
  for(const p of placements) {
    ordinal.set(p,counts[p.name]||0);
    counts[p.name]=ordinal.get(p)+1;
  }
  const contactMatrices=new WeakMap();
  const contact=racerContactShadows(placements.length+128);
  root.add(contact);
  root.userData = { assetState: 'loading', venueCount: placements.length, world, source: 'sound-racer/venues', failedAssets: [], treeDelivery:'pending' };

  // A continuous far panorama surrounds the complete circuit. These alpha
  // horizons contain only distant scenery; all road/terrain/near architecture
  // and the actor remain real moving 3D objects with contact and parallax.
  const center = new THREE.Box3();
  for (const p of track.path) center.expandByPoint(new THREE.Vector3(p.x, 0, p.z));
  const focus = center.getCenter(new THREE.Vector3());
  const radius = Math.max(190, center.getSize(new THREE.Vector3()).length() + 40);
  let settleHorizon;
  const horizonReady = new Promise(resolve => { settleHorizon = resolve; });
  const horizon = new THREE.TextureLoader().load(RACER_AUTHORED_WORLD_URLS[world].horizon, delivered => {
    if (disposed) { disposeOwnedSportsTexture(delivered); settleHorizon(false); return; }
    root.userData.horizonDelivery = 'delivered'; settleHorizon(true);
  }, undefined, error => {
    root.userData.horizonDelivery = 'unavailable'; root.userData.failedAssets.push(String(error)); settleHorizon(false);
  });
  root.userData.horizonDelivery = 'pending';
  horizon.colorSpace = THREE.SRGBColorSpace;
  const horizonGeo = new THREE.PlaneGeometry(radius * .93, radius * .31);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const horizonMat = new THREE.MeshBasicMaterial({ map: horizon, transparent: true, alphaTest: .04, depthWrite: false, side: THREE.DoubleSide, fog: false });
    horizonMat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',racerHorizonMapFragment(world,i));};
    horizonMat.customProgramCacheKey=()=> `racer-authored-${world}-horizon-panel-${i}-v2`;
    const mesh = new THREE.Mesh(horizonGeo, horizonMat);
    mesh.position.set(focus.x + Math.sin(a) * radius, radius * .10, focus.z + Math.cos(a) * radius);
    mesh.rotation.y = a;
    root.add(mesh);
  }

  let near=null;
  const size=new THREE.Vector3();
  const treeReady=new THREE.TextureLoader().loadAsync(RACER_AUTHORED_WORLD_URLS[world].scenery).then(texture=>{
    if(disposed){disposeOwnedSportsTexture(texture);return false;}
    texture.colorSpace=THREE.SRGBColorSpace;
    const data=RALLY_PALS_WORLD_ART[world],[x,y,w,h]=data.frames.tree;
    texture.repeat.set((w-1)/data.width,(h-1)/data.height);
    texture.offset.set((x+.5)/data.width,(data.height-y-h+.5)/data.height);
    const geo=new THREE.PlaneGeometry(w/h,1);geo.translate(0,.5,0);
    const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.16,depthWrite:true,side:THREE.DoubleSide,forceSinglePass:true});
    const capacity=Math.max(1,foliageLocations.length);
    near=new THREE.InstancedMesh(groveGeometry(world),new THREE.MeshStandardMaterial({roughness:.93,vertexColors:true}),capacity);
    near.name='CircuitGrove';near.count=0;foliage.add(near);
    treeInstances=new THREE.InstancedMesh(geo,mat,capacity);
    treeInstances.name='OriginalAuthoredWorldTrees';foliage.add(treeInstances);
    root.userData.treeDelivery='delivered';update(view,true,cameraView);return true;
  }).catch(error=>{root.userData.treeDelivery='unavailable';root.userData.failedAssets.push(String(error));return false;});
  const venueReady = new GLTFLoader().loadAsync(RACER_AUTHORED_WORLD_URLS[world].venues).then(gltf => {
    if (disposed) { disposeOwnedSportsGltf(gltf.scene); return false; }
    template = gltf.scene;
    template.updateMatrixWorld(true);
    const recipes=[];
    for (const name of Object.keys(RADII)) {
      const source = template.getObjectByName(name);
      const locations = placements.filter(p => p.name === name);
      if (!source || !locations.length) continue;
      source.traverse(mesh => {
        if (!mesh.isMesh) return;
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
          material.envMapIntensity = .34;
          for (const key of ['map', 'normalMap', 'roughnessMap']) if (material[key]) material[key].anisotropy = 4;
        }
        locations.forEach((p,index)=>recipes.push({geometry:mesh.geometry,material:mesh.material,location:p,ordinal:index,transform:new THREE.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(new THREE.Matrix4().makeRotationY(p.heading)).multiply(mesh.matrixWorld)}));
      });
    }
    venueBatches=createSportsVenueBatches(recipes);venues.add(venueBatches.root);root.userData.venueBatches=venueBatches.snapshot();
    addSpectators();
    root.userData.assetState = 'ready';
    setTier(currentTier);
    return true;
  }).catch(error => {
    root.userData.assetState = 'unavailable'; root.userData.failedAssets.push(String(error));
    return false;
  });

  function addSpectators() {
    const data = PHYSICAL_PAL_ART[WORLD_CHARACTER[world]];
    const frame = data.frames[0], [x, y, right, bottom] = frame.cell;
    const texture = new THREE.TextureLoader().load(withRepairedImageVersion(data.runtime), delivered => {
      if (disposed) { disposeOwnedSportsTexture(delivered); return; }
      // Texture delivery can happen behind Pause. Compose the atlas once
      // when the stands are actually needed by a visible frame.
      instance.onBeforeRender = () => {
        instance.onBeforeRender = THREE.InstancedMesh.prototype.onBeforeRender;
        const image = composeBouncyLocomotion(data, delivered.image);
        if (image !== delivered.image) {
          delivered.image = image;
          delivered.needsUpdate = true;
        }
      };
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.repeat.set((right - x - 1) / data.width, (bottom - y - 1) / data.height);
    texture.offset.set((x + .5) / data.width, (data.height - bottom + .5) / data.height);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .15, depthWrite: true, side: THREE.DoubleSide });
    const geometry = new THREE.PlaneGeometry((right - x) / data.pixelsPerUnit * .63, (bottom - y) / data.pixelsPerUnit * .63);
    const matrix = new THREE.Matrix4();
    const stands = placements.filter(p => p.name === 'grandstand');
    const instance = new THREE.InstancedMesh(geometry, material, stands.length * 6);
    instance.name = 'OriginalPlushSpectators';
    let index = 0;
    for (const p of stands) for (let j = 0; j < 6; j++) {
      const local = new THREE.Vector3((j % 3 - 1) * 1.52, 1.20 + Math.floor(j / 3) * .51, .28 + Math.floor(j / 3) * .77);
      local.applyAxisAngle(new THREE.Vector3(0, 1, 0), p.heading).add(new THREE.Vector3(p.x, p.y, p.z));
      matrix.makeTranslation(local.x, local.y, local.z).multiply(new THREE.Matrix4().makeRotationY(p.heading));
      instance.setMatrixAt(index++, matrix);
    }
    instance.instanceMatrix.needsUpdate = true; instance.computeBoundingSphere(); spectators.add(instance);
    root.userData.spectatorCount = index;
  }
  function setTier(next) {
    if(disposed)return;
    currentTier = next;
    venueBatches?.setShadows(next !== 'low');
    update(view, true, cameraView);
    root.userData.qualityTier = next;
  }
  function update(position, force = false, cameraPosition = null) {
    if (disposed || !position) return;
    if(cameraPosition)cameraView={x:cameraPosition.x,z:cameraPosition.z};
    const heading=Math.atan2((cameraView?.x??position.x)-position.x,(cameraView?.z??position.z+1)-position.z);
    if (!force && Math.hypot(position.x - view.x, position.z - view.z) < 2 && Math.abs(heading-(lastTreeAngle??heading))<.025) return;
    lastTreeAngle=heading;
    view = { x: position.x, z: position.z };
    const radius = currentTier === 'low' ? 95 : currentTier === 'medium' ? 130 : 165;
    const density = Math.min(1, densityForTier(currentTier) / initialDensity);
    venueBatches?.setVisible(({location:p,ordinal:index})=>racerDensityIncludes(index,density)&&Math.hypot(p.x-view.x,p.z-view.z)<=radius+p.radius);
    root.userData.activeVenueSurfaces=venueBatches?.snapshot().visibleSurfaces||0;
    contact.count=0;
    const addContact=(p,diameter,depth)=>{
      let pose=contactMatrices.get(p);
      if(!pose){
        const rise=terrainHeight(track.path,p.x,p.z+1)-p.y;
        const bank=terrainHeight(track.path,p.x+1,p.z)-p.y;
        pose=new THREE.Matrix4().makeRotationX(-Math.atan(rise)).multiply(new THREE.Matrix4().makeRotationZ(Math.atan(bank)))
          .multiply(new THREE.Matrix4().makeScale(diameter,1,depth));
        pose.setPosition(p.x,p.y+.11,p.z);
        contactMatrices.set(p,pose);
      }
      contact.setMatrixAt(contact.count++,pose);
    };
    if (venueBatches) placements.forEach(p=>{
      if (Math.hypot(p.x-view.x,p.z-view.z)<=radius+p.radius && racerDensityIncludes(ordinal.get(p),density))
        addContact(p,p.radius*2.7,p.radius*2.45);
    });
    if(treeInstances){
      let count=0,local=0;const matrix=new THREE.Matrix4();
      for(const [index,p] of foliageLocations.entries()){
        if(!racerDensityIncludes(index,density))continue;
        const distance=Math.hypot(p.x-view.x,p.z-view.z);
        if(distance>radius+8)continue;
        if(distance<104){
          const h=p.height*(.87+.2*Math.cos(index*2.4));
          matrix.makeRotationY(index*2.4).scale(size.setScalar(h)).setPosition(p.x,p.y,p.z);
          near.setMatrixAt(local++,matrix);
          addContact(p,p.height*.83,p.height*.68);
          continue;
        }
        const yaw=Math.atan2((cameraView?.x??view.x)-p.x,(cameraView?.z??view.z)-p.z);
        matrix.makeTranslation(p.x,p.y,p.z).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(p.height,p.height,p.height));
        treeInstances.setMatrixAt(count++,matrix);
        addContact(p,p.height*.78,p.height*.63);
      }
      treeInstances.count=count;treeInstances.instanceMatrix.needsUpdate=true;treeInstances.computeBoundingSphere();
      near.count=local;near.instanceMatrix.needsUpdate=true;near.computeBoundingSphere();
      root.userData.activeAuthoredTrees=count+local;
    }
    contact.instanceMatrix.needsUpdate=true;
    contact.computeBoundingSphere();
  }
  function setFoliagePlacements(locations){
    foliageLocations=spaceRacerTrees(locations,[...placements,...reserved],track,clearance,terrainHeight);
  }
  function dispose() {
    if(disposed)return;
    disposed = true; root.parent?.remove(root);
    venueBatches?.dispose();
    // Geometry/material are owned by the parsed template, exactly once.
    venues.clear();
    const parsed=template?disposeOwnedSportsGltf(template):null;
    const remaining=disposeOwnedSportsPrimaryGroup(root);
    template = null;venueBatches=null;treeInstances=near=null;
    root.userData.primaryReleased=true;root.userData.primaryRelease={parsed,remaining};
  }
  const ready=Promise.all([venueReady,treeReady,horizonReady]).then(([venuesReady,treesReady,horizonDelivered])=>{
    if(!disposed)root.userData.assetState=venuesReady&&treesReady&&horizonDelivered?'ready':'partial';
    return !disposed;
  });
  return { root, ready, setTier, update, dispose, setFoliagePlacements,canvasScene:()=>({world,urls:{...RACER_AUTHORED_WORLD_URLS[world]},art:structuredClone(RALLY_PALS_WORLD_ART[world]),trees:foliageLocations.map(p=>({...p})),venues:placements.map(p=>({...p}))}) };
}
