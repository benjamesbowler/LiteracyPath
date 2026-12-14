import { createRegisteredPalArtBank, registeredPalFrameGeometry } from '../shared/registeredPalArt.js';
import { GROVE_SCENERY_ASSETS } from './starGallerySceneryData.js';

const backgroundAtlas = asset => ({ ...asset, pixelsPerUnit: asset.height / 2.2, nominalHeight: 2.2,
  frames: [{ id: 'retained-complete-image', cell: [0, 0, asset.width, asset.height], anchor: [asset.width / 2, asset.height / 2], sockets: {} }] });
export function groveSceneryPlan(world) {
  return { world, groundTileWorldSize: 12,
    horizons: [{ x: 0, y: 12, z: -108, yaw: 0 }, { x: 0, y: 12, z: 108, yaw: Math.PI },
      { x: -138, y: 12, z: 0, yaw: Math.PI / 2 }, { x: 138, y: 12, z: 0, yaw: -Math.PI / 2 }],
    plants: [-72, -48, -24, 0, 24, 48, 72].flatMap((z,index) => [-1,1].flatMap(side => [
      { x: side * (8 + index % 3), z: z + side * 2, action: 'flower-bed', height: 2.7 + index % 2 * .4 },
      { x: side * (34 + index % 2 * 9), z: z + 7, action: 'sapling', height: 2.1 + index % 3 * .3 }
    ])) };
}

// The same soil tile feeds both the Canvas recovery and the WebGL road.
function wornGravel(image,world) {
  if(typeof document==='undefined')return image;
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');
  if(!ctx)return image;
  ctx.drawImage(image,0,0,512,512);
  ctx.fillStyle={meadow:'#eec2778c',dino:'#c479407a',moonwood:'#9589b694'}[world]||'#edc28880';
  ctx.fillRect(0,0,512,512);
  const tyre=ctx.createLinearGradient(0,0,512,0);
  for(const [x,a] of [[0,0],[.19,.02],[.3,.19],[.39,.025],[.5,.01],[.61,.025],[.7,.19],[.81,.02],[1,0]])tyre.addColorStop(x,'rgba(90,49,34,'+a+')');
  ctx.fillStyle=tyre;ctx.fillRect(0,0,512,512);
  ctx.globalCompositeOperation='destination-in';
  const edge=ctx.createLinearGradient(0,0,512,0);
  for(const [x,a] of [[0,0],[.04,0],[.14,.7],[.22,1],[.78,1],[.86,.7],[.96,0],[1,0]])edge.addColorStop(x,'rgba(0,0,0,'+a+')');
  ctx.fillStyle=edge;ctx.fillRect(0,0,512,512);
  ctx.globalCompositeOperation='source-over';
  let seed=121;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<470;i++){
    const x=25+random()*66,y=random()*512;
    ctx.fillStyle=i%3?'#ffecb44d':'#392c2740';
    ctx.beginPath();ctx.ellipse(i%2?x:512-x,y,1+random()*5,1+random()*2,random()*2,0,Math.PI*2);ctx.fill();
  }
  return c;
}

// Soften the high-frequency blades once per world. Canvas and Three use
// the same reduced-contrast tile, including at the seam between paths.
function groveGrass(image,world) {
  if (typeof document === 'undefined') return image;
  const tile = document.createElement('canvas');
  tile.width = image.width; tile.height = image.height;
  const ctx = tile.getContext('2d');
  if (!ctx) return image;
  ctx.fillStyle = world === 'moonwood' ? '#64709a' : world === 'dino' ? '#92aa63' : '#88bd75';
  ctx.fillRect(0,0,tile.width,tile.height);
  ctx.globalAlpha = .14;
  ctx.drawImage(image,0,0);
  return tile;
}

// One engine owns its texture instances and decoded-image references. These
// surfaces decorate the existing world; answer placement/collision are external.
export function createGroveSceneryDetails(THREE, { world, root, ground, paths, atlases }) {
  const plan = groveSceneryPlan(world), kit = atlases[`${world}-grove-kit`];
  const assets = { grass: GROVE_SCENERY_ASSETS['grass-albedo-v1'], soil: GROVE_SCENERY_ASSETS['soil-albedo-v1'],
    horizon: GROVE_SCENERY_ASSETS[`${world}-horizon-v1`] };
  const bank = createRegisteredPalArtBank({ ...Object.fromEntries(Object.entries(assets).map(([name,asset]) => [name,backgroundAtlas(asset)])), kit });
  const group = new THREE.Group(); group.name = 'Original grove route plants and boundary landscapes'; root.add(group);
  const images = {}, textures = new Set(), materials = new Set(), geometries = new Set(), replacedMaterials = new Set(), plantCards = [];
  const cameraQuaternion = new THREE.Quaternion(), parentQuaternion = new THREE.Quaternion();
  let disposed = false;
  function texture(image,repeat) {
    const map = new THREE.Texture(image); map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
    if (repeat) { map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(...repeat); }
    map.anisotropy = 4; textures.add(map); return map;
  }
  function replaceMap(mesh,map) {
    const material = mesh.material;
    if (material.map && !textures.has(material.map)) material.map.dispose();
    material.map = map; material.needsUpdate = true; replacedMaterials.add(material);
  }
  const ready = bank.preload().then(decoded => {
    if (disposed) return false;
    ['grass','soil','horizon','kit'].forEach((name,index) => { if(decoded[index]) images[name] = decoded[index]; });
    if (images.grass) { images.grass=groveGrass(images.grass,world); const map=texture(images.grass,[(236 + 20) / plan.groundTileWorldSize,(176 + 20) / plan.groundTileWorldSize]);map.offset.y=(1-map.repeat.y%1)%1;replaceMap(ground,map); }
    if (images.soil) {
      const map=texture(wornGravel(images.soil,world),[1,24]);
      paths.traverse(mesh=>{
        if(!mesh.isMesh)return;
        mesh.material.transparent=true;mesh.material.depthWrite=false;mesh.renderOrder=-2;
        replaceMap(mesh,map);
      });
    }
    if (images.horizon) {
      const map=texture(images.horizon),material=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.025,depthWrite:false,side:THREE.FrontSide,toneMapped:false,fog:false});materials.add(material);
      const geometry=new THREE.PlaneGeometry(128 * images.horizon.width / images.horizon.height,128);geometries.add(geometry);
      for(const place of plan.horizons){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(place.x,place.y + 11,place.z);mesh.rotation.y=place.yaw;mesh.renderOrder=-4;mesh.userData.groveAuthoredHorizon=true;group.add(mesh);}
    }
    if (images.kit) {
      const map=texture(images.kit),material=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.04,depthWrite:true,side:THREE.DoubleSide,toneMapped:false});materials.add(material);
      const frames = new Map();
      for(const action of ['flower-bed','sapling']) {
        const frame=kit.frames.find(candidate=>candidate.action===action);if(!frame)continue;
        const registration=registeredPalFrameGeometry(kit,frame),geometry=new THREE.PlaneGeometry(...registration.scale),uv=geometry.attributes.uv,[l,t,r,b]=frame.cell;
        uv.setXY(0,l/kit.width,1-t/kit.height);uv.setXY(1,r/kit.width,1-t/kit.height);uv.setXY(2,l/kit.width,1-b/kit.height);uv.setXY(3,r/kit.width,1-b/kit.height);
        geometry.translate((.5-registration.center[0])*registration.scale[0],(.5-registration.center[1])*registration.scale[1],0);geometries.add(geometry);frames.set(action,geometry);
      }
      for(const plant of plan.plants){const geometry=frames.get(plant.action);if(!geometry)continue;
        const holder=new THREE.Group(),mesh=new THREE.Mesh(geometry,material);holder.position.set(plant.x,.025,plant.z);holder.scale.setScalar(plant.height/kit.nominalHeight);holder.add(mesh);group.add(holder);plantCards.push(holder);}
    }
    return Boolean(images.grass&&images.soil&&images.horizon&&images.kit);
  });
  return { ready, plan,
    update(camera) { if(disposed)return;camera.getWorldQuaternion(cameraQuaternion);group.getWorldQuaternion(parentQuaternion);parentQuaternion.invert();for(const card of plantCards)card.quaternion.copy(parentQuaternion).multiply(cameraQuaternion); },
    canvasAssets:()=>disposed?null:{images,plan,group,ground,paths,kit},
    inspect:()=>({world,delivery:bank.delivery(),plantCount:plantCards.length,horizonCount:group.children.filter(child=>child.userData.groveAuthoredHorizon).length,
      representation:'retained-authored-materials-and-world-placed-boundary-scenery',collisionObjectsAdded:0,disposed}),
    dispose(){if(disposed)return;disposed=true;group.removeFromParent();group.clear();for(const material of replacedMaterials)if(textures.has(material.map))material.map=null;
      for(const map of textures)map.dispose();for(const material of materials)material.dispose();for(const geometry of geometries)geometry.dispose();bank.dispose();for(const name of Object.keys(images))delete images[name];}
  };
}
