import { addRootCrossing, createRootBridge, rootBridgeHeight } from './campaignRootBridge.js';
import { craftProps, finishMaterials, softBoxGeometry } from './campaignPropMaterials.js';
import { actorShadows, groundRepairs } from './campaignContactShadows.js';
import { createOutfits } from './campaignOutfits.js';
import { actorFootprint, createCampaignActor, campaignWalkRate } from './campaignActing.js';
import { occupiedGround, walkResident, settleResident } from './campaignBodies.js';
import { CAMPAIGN_VISTAS } from './campaignVista.js';
import { createCampaignDiorama } from './campaignDiorama.js';
import { CAST } from '../v3/content/cast.js';
import { createCampaignBeacons } from './campaignBeacons.js';
import { fetchCampaignAsset } from './campaignAssetFetch.js';
import { campaignDiscoveryTargets, campaignRouteBreadcrumbs } from './campaignNavigation.js';
import { SOUND_SEEKERS_ROUNDED_PALETTE } from '../visual/visualTokens.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRenderer, disposeRenderer } from '../../../components/learn/games/shared/threeShell.js';
import { arcadePixelRatio } from '../../../components/learn/games/shared/arcadeRenderBudget.js';
import { stepCampaignResident } from './campaignResidentBehavior.js';
import { campaignGroundColour, campaignRoadGeometry, campaignSpringStoneGeometry, sampleCampaignRoads } from './campaignWorldSurface.js';
import { getCampaignStage, getCampaignMission } from '../v3/content/campaign.js';
import { getCampaignWorldLayout, CAMPAIGN_WORLD_THEMES, campaignTerrainHeight, campaignCanWalk, campaignRoute, campaignSegmentWalkable, segmentDistance, campaignRoadSamples } from './campaignWorldLayouts.js';
import { CAMPAIGN_ROUNDED_RESTORATIONS, getRoundedCampaignRestoration } from './campaignRestorations.js';
import { advanceCampaignTrail, campaignTrailTarget, campaignTrailProgress, getCampaignTrail } from './campaignWorldTrails.js';
import { createCampaignTrailView } from './campaignTrailView.js';

import { campaignSong, isSongNote, songRoute, touchedNote } from './campaignSong.js';
import { createSongView } from './campaignSongView.js';
import { createCountryside } from './campaignCountryside.js';

const V = THREE.Vector3;
export const ROUNDED_CAMPAIGN_PROP_KINDS = Object.freeze('apple bag bank basket beam bed bench blanket boat book bread bridge brush bucket camp card cart cloth cover crate cup cushion dock dome egg feather fern flag flower frame garden gate gem handle hedge ladder lantern ledge letter lever lily mat nest paint parcel path pillow plank plate pond post pot raft rail ramp reed reflector rock roof room root rope scroll seat seed shelf shell sign soap stair stick stone tool towel tray tree wheel window'.split(' '));
const solidKinds = new Set('basket bed bench boat bucket camp cart crate dome egg frame garden gate hedge ladder lantern ledge nest parcel post pot reflector rock roof room seat shelf stone tree wheel'.split(' '));
const standingScale = new Set(['post','roof','room','tree','dome','shelf','gate','frame','ladder','stair']);
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

// These pure helpers are shared with traversal tests. Movement integrates real
// visible collider bounds; a blocked destination cannot move Bouncy or complete
// a literacy task. Sliding follows an unobstructed axis rather than teleporting.
function canStep(layout,player,x,z) {
  const currentStep = campaignSpringHeight(layout, player.x, player.z);
  if (campaignSpringHeight(layout, x, z) > currentStep + (player.lift || 0) + .035) return false;
  if(campaignCanWalk(layout,x,z))return true;
  // A newly installed object may surround a stationary explorer. Permit only
  // outward escape from that overlap, with every other collider still active.
  const obstacles=layout.obstacles.filter(o=>{const old=Math.hypot(player.x-o.x,player.z-o.z),next=Math.hypot(x-o.x,z-o.z);return old>=o.r+.48||next<=old;});
  return obstacles.length<layout.obstacles.length&&campaignCanWalk({...layout,obstacles},x,z);
}
// Rendering may run below 15 Hz on a low-power device. Retain elapsed movement
// time in small collision steps, with a quarter-second ceiling after a hitch.
export function campaignFrameSteps(elapsed, remainder = 0) {
  const total = Math.min(.25, Math.max(0, Number.isFinite(elapsed) ? elapsed : 0))
    + Math.min(1 / 60, Math.max(0, Number.isFinite(remainder) ? remainder : 0));
  const steps = Math.min(15, Math.floor((total + 1e-9) * 60));
  return { steps, remainder: Math.max(0, total - steps / 60) };
}

const IDLE_SPEED = .15;
export function campaignStepPlayer(layout,player,input,dt) {
  const spring = campaignSpringAt(layout, player.x, player.z);
  const springHeight = spring ? spring.top - campaignTerrainHeight(layout, player.x, player.z) : 0;
  const length=Math.hypot(input.x,input.z),speed=input.run?7:4.6;
  const dx=length?input.x/Math.max(1,length)*speed:0,dz=length?input.z/Math.max(1,length)*speed:0;
  const damping=1-Math.exp(-dt*18);
  player.vx+=(dx-player.vx)*damping;player.vz+=(dz-player.vz)*damping;
  // Damping approaches zero forever. Settle on the frame that switches to
  // Idle so a released key cannot keep creeping or cross a pickup boundary.
  if (!length && Math.hypot(player.vx, player.vz) <= IDLE_SPEED) player.vx = player.vz = 0;
  const steps=Math.max(1,Math.ceil(Math.hypot(player.vx,player.vz)*dt/.12));
  for(let i=0;i<steps;i++) {
    const nx=player.x+player.vx*dt/steps,nz=player.z+player.vz*dt/steps;
    if(canStep(layout,player,nx,nz)){player.x=nx;player.z=nz;}
    else {
      if(canStep(layout,player,nx,player.z))player.x=nx;else player.vx=0;
      if(canStep(layout,player,player.x,nz))player.z=nz;else player.vz=0;
    }
  }
  if (spring !== campaignSpringAt(layout, player.x, player.z)) {
    const nextSpringHeight = campaignSpringHeight(layout, player.x, player.z);
    player.lift = Math.max(0, (player.lift || 0) + springHeight - nextSpringHeight);
    player.liftSpeed ||= 0;
  }
  return player;
}

// The spring arc is deterministic, independent of rendering speed and never
// bypasses a water or scenery collider. Relative lift keeps sloped paths safe.
const SPRING_SPEED = 6.9;
const SPRING_GRAVITY = 16;

export function requestCampaignJump(player) {
  if (player.lift > 0 || player.liftSpeed > 0) return false;
  player.lift = 0;
  player.liftSpeed = SPRING_SPEED;
  return true;
}

export function stepCampaignJump(player, dt) {
  if (!player.lift && !player.liftSpeed) return false;
  const nextLift = player.lift + player.liftSpeed * dt - SPRING_GRAVITY * dt * dt / 2;
  if (nextLift > 0) {
    player.lift = nextLift;
    player.liftSpeed -= SPRING_GRAVITY * dt;
    return false;
  }
  player.lift = player.liftSpeed = 0;
  return true;
}
export function campaignNearMission(layout,player,available=[],completed=[]) {
  const availableIds=new Set(available),done=new Set(completed);
  return layout.missions.filter(p=>availableIds.has(p.missionId)&&!done.has(p.missionId))
    .map(p=>({...p,distance:Math.hypot(p.x-player.x,p.z-player.z)}))
    .filter(p=>p.distance<=2.6).sort((a,b)=>a.distance-b.distance)[0]?.missionId||null;
}
export function campaignNearbyWorldInteraction(layout,player,state={}) {
  const done=new Set(state.discoveredIds||[]),candidates=[];
  for(const discovery of layout.discoveries){
    if(discovery.kind==='carry'&&done.has(discovery.id))continue;
    const delivery=discovery.kind==='carry'&&state.carrying===discovery.id;
    const point=delivery?discovery.destination:discovery.source;
    const distance=Math.hypot(player.x-point.x,player.z-point.z);
    if(distance>2.6)continue;
    const action=discovery.kind==='operate'?'operate':delivery?'place':'pickup';
    candidates.push({id:discovery.id,action,title:discovery.title,prompt:action==='operate'?discovery.title:action==='place'?`Place the ${discovery.itemTitle}`:`Carry the ${discovery.itemTitle}`,distance});
  }
  return candidates.sort((a,b)=>a.distance-b.distance)[0]||null;
}
export function campaignRestoreWorldInventory(layout,previous={},saved={}) {
  const discoveredIds=Array.from(new Set(saved.discoveredIds??previous.discoveredIds??[])).filter(id=>layout.discoveries.some(d=>d.id===id));
  const candidate=saved.carryingId===undefined?previous.carrying:saved.carryingId;
  const carrying=layout.discoveries.some(d=>d.id===candidate&&d.kind==='carry')&&!discoveredIds.includes(candidate)?candidate:null;
  const newlyRestored=discoveredIds.includes('operate')&&!(previous.discoveredIds||[]).includes('operate');
  return {discoveredIds,carrying,operated:discoveredIds.includes('operate')&&(newlyRestored||!!previous.operated)};
}
export function campaignUseWorldObject(layout,player,state={}) {
  const interaction=campaignNearbyWorldInteraction(layout,player,state);
  if(!interaction)return {accepted:false,state};
  const known=new Set(state.discoveredIds||[]),before=known.has(interaction.id);
  const next={discoveredIds:[...known],carrying:state.carrying||null,operated:!!state.operated};
  if(interaction.action==='pickup')next.carrying=interaction.id;
  else if(interaction.action==='place'){next.carrying=null;known.add(interaction.id);}
  else {next.operated=!next.operated;known.add(interaction.id);}
  next.discoveredIds=[...known];
  return {accepted:true,state:next,interaction,discovery:!before&&known.has(interaction.id)?{stageId:layout.stageId,id:interaction.id,kind:interaction.action==='operate'?'operate':'carry'}:null};
}
export function campaignEncounterProps(layout,completed=[]) {
  const done=new Set(completed),plan=CAMPAIGN_ROUNDED_RESTORATIONS[layout.stageId];
  return plan.jobs.flatMap(job=>{
    if(done.has(job.missionId))return [];
    const point=layout.missions.find(p=>p.missionId===job.missionId);
    return job.before.map((p,index)=>{
      let place=null;
      for(const radius of [2.9,3.6,4.5])for(let i=0;i<16&&!place;i++){
        const angle=(i+index*3)*Math.PI/8,x=point.x+Math.cos(angle)*radius,z=point.z+Math.sin(angle)*radius;
        if(!campaignCanWalk(layout,x,z,.8)||Math.hypot(x-layout.landmark.x,z-layout.landmark.z)<3.5)continue;
        if(layout.roads.some(r=>r.points.slice(1).some((b,j)=>segmentDistance(x,z,r.points[j],b)<r.width/2+.8)))continue;
        place={x,z};
      }
      if(!place)throw new Error(`Recovery supply needs a clear verge: ${job.missionId}`);
      return {...p,...place,lift:Math.min(.2,p.lift),missionId:job.missionId,installed:false};
    });
  });
}

export function campaignWorkCorners(layout) {
  const kinds = { 'sound-steps':'sign', 'word-pop':'wheel', 'rescue-bridge':'bench', 'tree-rescue':'ladder', 'pals-post':'post',
    'sound-herd':'basket', 'river-route':'rail', 'sentence-express':'cart', 'fix-it-workshop':'bench',
    'garden-kitchen':'pot', 'lantern-search':'post', 'story-rescue':'bench' };
  return layout.missions.flatMap(point => {
    let site;
    for (let i=0;i<16&&!site;i++) {
      const angle=i*Math.PI/8,x=point.x+Math.cos(angle)*4.6,z=point.z+Math.sin(angle)*4.6;
      if (!campaignCanWalk(layout,x,z,1.3)||Math.hypot(x-layout.landmark.x,z-layout.landmark.z)<5) continue;
      if (layout.roads.some(r=>r.points.slice(1).some((b,j)=>segmentDistance(x,z,r.points[j],b)<r.width/2+1.5))) continue;
      site={x,z};
    }
    return site ? [{kind:kinds[getCampaignMission(point.missionId)?.familyId]||'bench',...site,lift:0,size:1.2,installed:false},
      {kind:layout.worldId==='moonwood'?'lily':'flower',x:site.x+.8,z:site.z+.4,lift:0,size:.6,installed:false}] : [];
  });
}

export function campaignPropCollision(prop,landmark) {
  if(!solidKinds.has(prop.kind)||prop.lift>1.7||(prop.kind==='lantern'&&prop.lift>=1))return null;
  const size=prop.size*(standingScale.has(prop.kind)?1:.85);
  // Raised furniture has a visible footprint; flat blankets, ropes, planks and
  // installed crossings are walkable. Tiny recovered supplies remain scenery.
  const radius=prop.kind==='tree'?size*.3:prop.kind==='post'?size*(prop.variant==='beacon-tower'?.44:.08):prop.kind==='shelf'?size*.45:size*.42;
  if(radius<.28)return null;
  return {kind:prop.kind,x:landmark.x+prop.x,z:landmark.z+prop.z,r:radius};
}
// A lookout and the return stand are physical objects. Set them to one
// side of the road, keeping the action's original approach point walkable.
const placement = new WeakMap();
function discoveryStands(layout) {
  if(placement.has(layout))return placement.get(layout);
  const offsets=[];
  const roads=layout.roads.flatMap(road=>[road.points,campaignRoadSamples(road)]);
  for(const mission of layout.missions)roads.push([[layout.spawn.x,layout.spawn.z],[mission.x,mission.z]]);
  for(const d of layout.discoveries){
    const point=d.kind==='carry'?d.destination:d.source;
    const r=d.kind==='carry'?.32:.45;
    let best,score=-Infinity;
    for(const reach of [1.38,1.67,1.96,2.24])for(let i=0;i<24;i++){
      const a=-.72+i*Math.PI/12;
      const x=point.x+reach*Math.cos(a),z=point.z+reach*Math.sin(a);
      if(!campaignCanWalk(layout,x,z)) continue;
      const dist=Math.min(...roads.map(path=>Math.min(...path.slice(1).map((b,n)=>segmentDistance(x,z,path[n],b)))));
      const value= Math.min(0,dist-r-.59)*12 - reach + (Math.cos(a)+(d.kind==='carry'?2:-1)*Math.sin(a))*.18;
      if(value>score){best={x,z,r,kind:d.kind==='carry'?d.standKind:d.itemKind};score=value;}
    }
    offsets.push(best);
  }
  placement.set(layout,offsets);
  return offsets;
}

export function campaignCollisionLayout(layout,completed=[],low=false) {
  const state=getRoundedCampaignRestoration(layout.stageId,completed);
  const trees=low?layout.trees.filter((_,i)=>i%3===0):layout.trees;
  const obstacles=layout.obstacles.filter(o=>o.kind!=='tree'||trees.some(t=>t.x===o.x&&t.z===o.z));
  obstacles.push(...state.props.filter(p=>!p.missionId||p.installed).map(p=>campaignPropCollision(p,layout.landmark)).filter(Boolean));
  obstacles.push(...campaignWorkCorners(layout).map(p=>campaignPropCollision(p,{x:0,z:0})).filter(Boolean));
  obstacles.push(...campaignEncounterProps(layout,completed).map(p=>campaignPropCollision(p,{x:0,z:0})).filter(Boolean));
  const crossings=state.props.filter(p=>p.installed&&['bridge','dock','raft','path'].includes(p.kind)).map(p=>({
    minX:layout.landmark.x+p.x-p.size*(p.kind==='path'?1:1.28),maxX:layout.landmark.x+p.x+p.size*(p.kind==='path'?1:1.28),
    minZ:layout.landmark.z+p.z-p.size*(p.kind==='path'?.35:.75),maxZ:layout.landmark.z+p.z+p.size*(p.kind==='path'?.35:.75),
    height:campaignTerrainHeight(layout,layout.landmark.x,layout.landmark.z)+p.lift+p.size*(p.kind==='path'?.085:.23)
  }));
  obstacles.push(...discoveryStands(layout));
  const rootBridge=addRootCrossing(layout,state,obstacles);
  return {...layout,obstacles,crossings,rootBridge};
}
export function campaignWalkHeight(layout,x,z) {
  const ground=campaignTerrainHeight(layout,x,z);
  const deck=(layout.crossings||[]).filter(c=>x>=c.minX&&x<=c.maxX&&z>=c.minZ&&z<=c.maxZ).map(c=>c.height);
  if(layout.rootBridge)deck.push(rootBridgeHeight(layout,x,z));
  return Math.max(ground,...deck) + campaignSpringHeight(layout, x, z);
}

function campaignSpringAt(layout, x, z) {
  return layout.springSteps?.find(step => (x - step.x) ** 2 + (z - step.z) ** 2 <= step.radius ** 2);
}

function campaignSpringHeight(layout, x, z) {
  const step = campaignSpringAt(layout, x, z);
  return step ? step.top - campaignTerrainHeight(layout, x, z) : 0;
}

export function campaignSpringSteps(layout) {
  const [start, end] = layout.roads[0].points;
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const dx = (end[0] - start[0]) / length, dz = (end[1] - start[1]) / length;
  const trail = getCampaignTrail(layout);
  const trailLine = [trail.origin, ...trail.checkpoints].map(point => [point.x, point.z]);
  const landmarks = [...layout.missions, ...layout.discoveries.map(item => item.source)];
  const heights = [.56, .88, 1.16];
  for (const offset of [3.6, -3.6, 5.5, -5.5, 7.2, -7.2]) {
    for (const lead of [2.2, 3.6, 5]) {
      const steps = heights.map((height, index) => {
        const distance = lead + index * 2.75;
        const x = start[0] + dx * distance - dz * offset;
        const z = start[1] + dz * distance + dx * offset;
        return { x, z, height, top: campaignTerrainHeight(layout, x, z) + height, radius: 1 };
      });
      if (steps.every(({ x, z }) => campaignCanWalk(layout, x, z, 1.65)
        && landmarks.every(point => Math.hypot(x - point.x, z - point.z) >= 2.4)
        && trailLine.slice(1).every((point, i) => segmentDistance(x, z, trailLine[i], point) > 2.15)
        && layout.roads.every(road => road.points.slice(1).every((end, i) => segmentDistance(x, z, road.points[i], end) > road.width / 2 + 1.25)))) return steps;
    }
  }
  return [];
}

// Motor-assisted paths use the ground route around the optional raised pads.
// A player who requested help from the top can always step back down.
export function campaignGroundRoute(layout, start, goal) {
  const springObstacles = layout.springSteps.filter(step => Math.hypot(start.x - step.x, start.z - step.z) >= step.radius + .48)
    .map(step => ({ x: step.x, z: step.z, r: step.radius }));
  const ground = { ...layout, obstacles: [...layout.obstacles, ...springObstacles] };
  return campaignSegmentWalkable(ground, start, goal) ? [goal] : campaignRoute(ground, start, goal);
}

function trailVergePlants(layout) {
  const types = layout.worldId === 'meadow' ? ['flower', 'fern', 'flower']
    : layout.worldId === 'dino' ? ['fern', 'stone', 'flower'] : ['fern', 'flower', 'reed'];
  const plants = [];
  for (const [index, road] of layout.roads.entries()) {
    const samples = road.points.slice(1);
    for (const [i, end] of samples.entries()) {
      const [x, z] = road.points[i], dx = end[0] - x, dz = end[1] - z, length = Math.hypot(dx, dz);
      if (length < 6) continue;
      for (const [side, fraction] of [[-1, .28], [1, .68]]) {
        const setback = (road.width / 2 + 1.35) * side / length;
        const px = x + dx * fraction - dz * setback, pz = z + dz * fraction + dx * setback;
        if (!campaignCanWalk(layout, px, pz, .72)
          || layout.springSteps.some(step => Math.hypot(px - step.x, pz - step.z) < 2)
          || Math.hypot(px - layout.landmark.x, pz - layout.landmark.z) < 4
          || layout.roads.some(other => other.points.slice(1).some((point, j) =>
            segmentDistance(px, pz, other.points[j], point) < other.width / 2 + .8))) continue;
        const kind = types[(index + i + (side === 1 ? 1 : 0)) % types.length];
        plants.push({ kind, x: px, z: pz, lift: 0, size: kind === 'fern' ? 1.4 : .94, rotation: i * 1.8 });
        if (kind === 'flower') plants.push({ kind, x: px + .45, z: pz - .45, lift: 0, size: .64, rotation: i * .9 });
      }
    }
  }
  return plants;
}

export function campaignRepairLookout(layout, missionId, completed) {
  if (!completed.includes(missionId)) return null;
  const repair = getRoundedCampaignRestoration(layout.stageId, completed)?.props.find(prop => prop.missionId === missionId && prop.installed);
  if (!repair) return null;
  if (repair.kind==='mat' && layout.rootBridge) return { x:layout.rootBridge.x, z:layout.rootBridge.z };
  const subject = { x: layout.landmark.x + repair.x, z: layout.landmark.z + repair.z };
  // Stand on the camera-facing side so Bouncy and the new part share the
  // frame. Try nearby verges if a tree, water or another repair fills it.
  for (const radius of [4, 5.5, 7]) {
    for (const angle of [.45, 0, .95, -.55, 1.6, -1.2, 2.3, 3.1]) {
      const point = { x: subject.x + Math.sin(angle) * radius, z: subject.z + Math.cos(angle) * radius };
      if (campaignCanWalk(layout, point.x, point.z, .65)) return point;
    }
  }
  return null;
}

function ownsResources() {
  const geometries=new Set(),materials=new Set(),textures=new Set(),tints=new Map();
  const remember=root=>root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
  return {geometries,materials,tints,remember,rememberTexture:texture=>textures.add(texture),dispose(){textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());textures.clear();materials.clear();geometries.clear();tints.clear();}};
}
function makeFurniture(theme,resources) {
  const colors={wood:theme.wood,cream:theme.cream,sage:theme.leaf,rose:theme.flower,gold:SOUND_SEEKERS_ROUNDED_PALETTE['e8b76e'],soil:theme.soil,rock:theme.rock,water:theme.water,white:SOUND_SEEKERS_ROUNDED_PALETTE['fff8e5'],dark:SOUND_SEEKERS_ROUNDED_PALETTE['615f5b']};
  const mats=Object.fromEntries(Object.entries(colors).map(([id,color])=>{const m=new THREE.MeshStandardMaterial({color,roughness:.88});resources.materials.add(m);return[id,m];}));
  mats.glow=new THREE.MeshStandardMaterial({color:theme.cream,emissive:theme.light,emissiveIntensity:.6,roughness:.5});resources.materials.add(mats.glow);
  const sphere=new THREE.SphereGeometry(1,16,12),cylinder=new THREE.CylinderGeometry(1,1,1,14),torus=new THREE.TorusGeometry(1,.09,8,24),box=softBoxGeometry();
  [sphere,cylinder,torus,box].forEach(g=>resources.geometries.add(g));
  function mesh(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,mats[m]||m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  const oval=(p,x,y,z,sx,sy,sz,m)=>mesh(p,sphere,m,x,y,z,sx,sy,sz);
  const plank=(p,x,y,z,sx,sy,sz,m='wood')=>mesh(p,box,m,x,y,z,2*sx,2*sy,2*sz);
  const pole=(p,x,y,z,h=.8,r=.08,m='wood')=>mesh(p,cylinder,m,x,y+h/2,z,r,h,r);
  function ring(parent,x,y,z,r,m='cream',vertical=false){const o=mesh(parent,torus,m,x,y,z,r,r,r);if(!vertical)o.rotation.x=Math.PI/2;return o;}
  function curve(parent,points,r=.06,m='cream') {const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new V(...p))),20,r,7,false);resources.geometries.add(g);g.userData.transient=true;return mesh(parent,g,m);}
  finishMaterials(mats);
  resources.rememberTexture(mats.wood.map);
  const {vessel,basket,dish,textile,boat,wheel,lantern,shrubs}=craftProps({mesh,oval,plank,pole,ring,curve,resources});
  function flower(parent,x=0,z=0){pole(parent,x,.05,z,.5,.028,'sage');for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(parent,x+Math.cos(a)*.13,.58,z+Math.sin(a)*.13,.16,.05,.12,'rose');}oval(parent,x,.6,z,.08,.06,.08,'gold');}
  function frame(parent,width=1.5,height=1.6){pole(parent,-width/2,0,0,height);pole(parent,width/2,0,0,height);plank(parent,0,height,0,width/2+.12,.08,.11);}
  function sign(parent,direction){pole(parent,0,0,0,.95);plank(parent,0,.85,0,.66,.22,.08,'cream');const dir=direction==='left'?-1:1;const arrow=new THREE.Shape();arrow.moveTo(-.3*dir,-.035);arrow.lineTo(.2*dir,-.035);arrow.lineTo(.2*dir,-.13);arrow.lineTo(.43*dir,0);arrow.lineTo(.2*dir,.13);arrow.lineTo(.2*dir,.035);arrow.lineTo(-.3*dir,.035);arrow.closePath();const g=new THREE.ShapeGeometry(arrow);resources.geometries.add(g);g.userData.transient=true;const o=mesh(parent,g,'sage',0,.85,.087);return o;}
  function bridge(parent,length=2.26,rails=true){for(let i=0;i<12;i++)plank(parent,(i/11-.5)*length,.16,0,length/23,.07,.75);if(rails){for(const z of [-.68,.68]){for(const x of [-length/2,length/2])pole(parent,x,.15,z,.62,.05);curve(parent,[[-length/2,.74,z],[0,.66,z],[length/2,.74,z]],.035,'cream');}}}
  function shelf(parent){
    frame(parent,1.65,1.13);
    for(const y of [.15,.56,1.12])plank(parent,0,y,0,.88,.054,.3);
    for(const x of [-.81,.81])for(const z of [-.228,.228])pole(parent,x,0,z,1.11,.042);
  }
  function roof(parent,lift=0){const points=[new THREE.Vector2(0,.82),new THREE.Vector2(.1,.81),new THREE.Vector2(1,.15),new THREE.Vector2(1.05,0),new THREE.Vector2(.95,0),new THREE.Vector2(0,.72)];const g=new THREE.LatheGeometry(points,4);resources.geometries.add(g);g.userData.transient=true;const o=mesh(parent,g,'sage');o.rotation.y=Math.PI/4;o.scale.set(1,.75,1.25);o.position.y=lift+.075;}
  function crate(parent){for(const z of [-.38,.38])for(const y of [.16,.4,.64])plank(parent,0,y,z,.48,.095,.04);for(const x of [-.42,.42])for(const y of [.16,.4,.64])plank(parent,x,y,0,.04,.095,.4);plank(parent,0,.08,0,.5,.05,.42);}
  function page(parent,kind){mesh(parent,box,'cream',0,.13,0,.75,.025,.52);if(kind==='letter'){curve(parent,[[-.36,.15,-.24],[0,.15,.1],[.36,.15,-.24]],.018,'wood');}else for(let i=0;i<3;i++)plank(parent,0,.155,-.16+i*.12,.24,.008,.012,'wood');}
  function stairs(parent){
    for(let i=0;i<6;i++){
      const half=.09+i*.07;
      plank(parent,(i-2.5)*.25,half,0,.127,half,.56,'rock');
      plank(parent,(i-2.5)*.25,half*2,0,.13,.022,.58,'cream');
    }
  }
  function prop(desc,assets) {
    if(!ROUNDED_CAMPAIGN_PROP_KINDS.includes(desc.kind))throw new Error(`Unauthored rounded prop: ${desc.kind}`);
    const g=new THREE.Group(),kind=desc.kind,s=desc.size;
    // Each noun has its own readable construction. Residents are exclusively
    // the approved character assets, never any of this scenery geometry.
    switch(kind) {
      case 'tree': {
        const tree=assets.tree.scene.clone(true); tree.scale.setScalar(.38); g.add(tree);
        // A string of blossoms grows on the actual Hollow Tree, one flower
        // per installed repair. No change to its trunk collider or path.
        if (desc.blossoms) {
          curve(g,[[-.68,.97,.42],[-.38,.73,.68],[0,.63,.76],[.38,.73,.68],[.68,.97,.42]],.017,'sage');
          for (let i=0;i<desc.blossoms;i++) {
            const anchor = new THREE.Group(), side = i-2;
            anchor.position.set(side*.313,.63+side*side*.072,.8-side*side*.073);
            anchor.rotation.x = 1.12; anchor.scale.setScalar(.7);
            flower(anchor); g.add(anchor);
          }
        }
        break;
      }
      case 'ledge': {
        // A root-bound stone outcrop supports the high ladder destination.
        const h=desc.lift/s;
        oval(g,0,.28,0,.65,.3,.55,'rock');
        oval(g,0,-h*.4,0,.45,h*.65,.41,'rock');
        oval(g,.02,-h*.81,.05,.53,h*.27,.415,'rock');
        oval(g,.185,.45,0,.438,.145,.392,'sage');
        curve(g,[[.39,.45,.19],[.438,.14,.24],[.31,-h*.3,.27],[.28,-h*.54,.305]],.036,'sage');
        break;
      }
      case 'rock': case 'stone': case 'bank': oval(g,0,.17,0,.65,.24,.55,'rock');break;
      case 'pond': oval(g,0,.035,0,.95,.025,.5,'water');break;
      case 'bucket': case 'paint': case 'pot': case 'cup': vessel(g,kind,desc.filled);break;
      case 'basket': basket(g);if(desc.accessory==='carrot'){oval(g,0,.63,0,.18,.1,.34,'gold');for(let i=0;i<3;i++)oval(g,-.1+i*.1,.8,-.13,.06,.25,.07,'sage');}if(desc.accessory==='apple')oval(g,0,.63,0,.25,.23,.25,'rose');if(desc.accessory==='blanket')plank(g,0,.68,0,.4,.08,.3,'rose');break;
      case 'tray': case 'plate': dish(g,kind==='tray');break;
      case 'soap': oval(g,0,.1,0,.48,.11,.27,'cream');ring(g,0,.19,0,.18,'gold');break;
      case 'mat': case 'blanket': case 'cloth': case 'towel': case 'cover': textile(g,kind,desc.installed);break;
      case 'pillow': case 'cushion': oval(g,0,.16,0,.58,.16,.38,'cream');break;
      case 'rail': frame(g,1.6,.8);plank(g,0,.4,0,.8,.04,.04);break;
      case 'post': if(desc.variant==='beacon-tower'){pole(g,0,0,0,.68,.38,'cream');ring(g,0,.7,0,.44,'wood');for(const x of [-.27,.27])for(const z of [-.27,.27])pole(g,x,.7,z,.4,.027);plank(g,0,.21,.38,.12,.21,.025,'wood');break;}pole(g,0,0,0,1.25,.08,desc.worldId==='meadow'?'sage':desc.worldId==='dino'?'gold':desc.worldId==='moonwood'?'rose':'wood');break;
      case 'rope': curve(g,[[-.5,.1,0],[-.3,.5,0],[.25,.7,0],[.55,.15,0]],.035,'cream');break;
      case 'beam': case 'plank': case 'stick': case 'root': plank(g,0,.12,0,.68,kind==='root'?.15:.08,.11,'wood');if(kind==='root')curve(g,[[-.6,.1,0],[-.3,.3,.12],[.1,.1,.06],[.6,.12,-.1]],.13,'wood');break;
      case 'path': for(let i=-3;i<=3;i++)oval(g,i*.28,.04,0,.16,.045,.35,'cream');break;
      case 'bridge': case 'dock': case 'raft': bridge(g,2.26,kind==='bridge');break;
      case 'ramp': bridge(g,1.5,false);g.rotation.z=.14;break;
      case 'gate': frame(g,1.7,1.1);for(const dir of [-1,1]){const wing=new THREE.Group();wing.position.set(dir*.82,0,0);wing.rotation.y=desc.open?dir*Math.PI*.43:0;g.add(wing);for(const y of [.35,.7])plank(wing,-dir*.38,y,0,.38,.065,.07);pole(wing,-dir*.74,.15,0,.75,.065);}break;
      case 'bed': case 'bench': case 'seat': {
        const top=kind==='bed'?.35:kind==='bench'?.38:.305;
        for(const x of [-.6,.6]){
          for(const z of [-.3,.3])pole(g,x,0,z,top);
          plank(g,x,.176,0,.054,.06,.338);
        }
        for(const z of [-.294,0,.294])plank(g,0,top,z,.8,.076,.142);
        if(kind==='bed')plank(g,-.65,.5,0,.1,.35,.46);
        break;
      }
      case 'roof': roof(g);break;
      case 'room': frame(g,1.6,.7);plank(g,0,.15,0,.9,.1,.7,'rock');for(const x of [-.8,.8])plank(g,x,.38,0,.08,.26,.55,'rock');break;
      case 'dome': {const geo=new THREE.SphereGeometry(1,20,12,0,Math.PI*2,0,Math.PI/2);geo.userData.transient=true;resources.geometries.add(geo);mesh(g,geo,'sage',0,.1,0,1,.7,1);ring(g,0,.12,0,1,'cream');break;}
      case 'frame': frame(g,1.2,1.2);curve(g,[[-.5,1.2,0],[0,1.65,0],[.5,1.2,0]],.05,'cream');break;
      case 'window': ring(g,0,.5,0,.46,'cream',true);oval(g,0,.5,0,.4,.4,.02,'water');plank(g,0,.5,.025,.035,.42,.035);plank(g,0,.5,.025,.42,.035,.035);break;
      case 'ladder': for(const x of [-.28,.28])pole(g,x,0,0,1.8,.05);for(let i=0;i<7;i++)plank(g,0,.12+i*.25,0,.32,.04,.06);g.rotation.x=-.15;break;
      case 'stair': stairs(g);break;
      case 'shelf': shelf(g);break;
      case 'sign': sign(g,desc.direction);if(desc.turned)g.rotation.y=.85;break;
      case 'egg': oval(g,0,.35,0,.23,.35,.23,'cream');break;
      case 'nest': for(let i=0;i<6;i++){const t=ring(g,0,.08+i*.055,0,.53+i*.025,'wood');t.rotation.z=(i%2-.5)*.06;}oval(g,0,.08,0,.43,.035,.43,'soil');break;
      case 'feather': oval(g,0,.05,0,.14,.025,.48,'cream');curve(g,[[0,.08,-.4],[0,.08,.4]],.015,'wood');break;
      case 'fern': case 'reed': case 'hedge': shrubs(g,kind);break;
      case 'lily': oval(g,0,.04,0,.6,.025,.5,'sage');flower(g);break;
      case 'flower': flower(g);break;
      case 'garden': oval(g,0,.06,0,.8,.065,.6,'soil');for(let i=0;i<4;i++)flower(g,(i%2-.5)*.6,(Math.floor(i/2)-.5)*.5);break;
      case 'seed': {
        const acorn = new THREE.Group(); acorn.position.y=.39; acorn.rotation.z=-.43;
        oval(acorn,0,0,0,.29,.4,.28,'gold'); oval(acorn,0,.235,0,.333,.166,.319,'wood');
        pole(acorn,0,.32,0,.26,.048,'wood'); oval(acorn,.122,.505,0,.184,.055,.088,'sage').rotation.z=.29;
        g.add(acorn); break;
      }
      case 'apple': oval(g,0,.25,0,.25,.25,.26,'rose');pole(g,0,.46,0,.12,.025);oval(g,.08,.53,0,.13,.03,.06,'sage');break;
      case 'bread': oval(g,0,.17,0,.48,.18,.25,'gold');for(let i=-1;i<=1;i++)plank(g,i*.2,.33,0,.025,.012,.13,'cream');break;
      case 'parcel': {
        mesh(g,box,'cream',0,.342,0,.78,.65,.58);
        plank(g,0,.342,0,.045,.34,.297,'rose');
        plank(g,0,.342,0,.402,.34,.04,'rose');
        for(const side of [-1,1])curve(g,[[0,.687,0],[side*.125,.792,0],[side*.18,.712,0],[0,.687,0]],.022,'rose');
        oval(g,0,.71,0,.055,.054,.052,'gold');
        break;
      }
      case 'crate': crate(g);break;
      case 'bag': oval(g,0,.33,0,.4,.34,.32,'cream');ring(g,0,.62,0,.23,'wood');break;
      case 'cart': {
        const bed=new THREE.Group();bed.position.y=.125;g.add(bed);crate(bed);
        for(const x of [-.49,.49])for(const z of [-.305,.305]){
          const rim=ring(g,x,.187,z,.172,'wood',true);rim.rotation.y=Math.PI/2;
          for(let i=0;i<3;i++)plank(g,x,.187,z,.022,.164,.018,'cream').rotation.x=Math.PI*i/3;
          oval(g,x,.187,z,.074,.056,.056,'gold');
        }
        curve(g,[[-.45,.7,0],[-.85,.62,0],[-1.1,.48,0]],.05,'wood');
        break;
      }
      case 'boat': boat(g);break;
      case 'letter': case 'card': page(g,kind);break;
      case 'scroll': page(g,kind);for(const x of [-.4,.4]){const c=mesh(g,cylinder,'cream',x,.16,0,.07,.53,.07);c.rotation.x=Math.PI/2;}break;
      case 'book': mesh(g,box,'sage',0,.16,0,.7,.12,.55);mesh(g,box,'cream',0,.23,0,.62,.05,.48);break;
      case 'brush': case 'tool': plank(g,0,.08,0,.07,.06,.36,'wood');oval(g,0,.08,-.35,kind==='brush'?.2:.26,.06,.15,kind==='brush'?'cream':'rock');break;
      case 'handle': curve(g,[[-.25,.15,0],[-.25,.45,0],[.25,.45,0],[.25,.15,0]],.055,'wood');break;
      case 'lever': oval(g,0,.12,0,.32,.12,.3,'rock');curve(g,[[0,.15,0],[.3,.8,0]],.055,'wood');oval(g,.3,.8,0,.13,.1,.1,'gold');break;
      case 'wheel': wheel(g,desc.turned);break;
      case 'flag': pole(g,0,0,0,1.55,.04);plank(g,.24,1.25,0,.27,.18,.035,'rose');break;
      case 'lantern': lantern(g,desc.lit ?? desc.installed);break;
      case 'reflector': if(desc.turned)g.rotation.y=.85;pole(g,0,0,0,.75);ring(g,0,.9,0,.45,'wood',true);oval(g,0,.9,0,.4,.4,.04,'white');break;
      case 'shell': for(let i=0;i<7;i++){const a=(i/6-.5)*Math.PI*.7;const leaf=oval(g,Math.sin(a)*.18,.12,Math.cos(a)*.2,.12,.08,.4,'cream');leaf.rotation.y=a;}break;
      case 'gem': {const geo=new THREE.OctahedronGeometry(.4);geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));geo.userData.transient=true;resources.geometries.add(geo);mesh(g,geo,'water',0,.4,0);break;}
      case 'camp': frame(g,1.2,.8);roof(g,.74);plank(g,0,.08,0,.65,.05,.5,'rose');break;
      default: throw new Error(`Missing rounded construction: ${kind}`);
    }
    // Exposed posts go into the earth. Other raised pieces (roof, table
    // settings, towels) bear on the supporting furniture instead.
    if(desc.lift>0 && desc.installed && ['sign','post','flag','reflector','lantern'].includes(kind) && desc.lift<1.8){
      pole(g,0,-desc.lift/s-.03,0,desc.lift/s+.045,kind==='flag'?.04:kind==='lantern'?.062:.08);
    }
    g.position.set(desc.x,desc.lift,desc.z);g.scale.setScalar(s);
    return g;
  }
  function releaseTransient(object){
    object.traverse(({geometry})=>{
      if(geometry?.userData.transient && resources.geometries.delete(geometry))geometry.dispose();
    });
  }
  return {prop,mats,oval,pole,flower,releaseTransient};
}
// Batch static, tactile furniture by its actual material. All authored repairs
// remain present in the low tier; batching trims submission work, not content.
function batchFurniture(group,resources) {
  group.updateMatrixWorld(true);const byMaterial=new Map();
  group.traverse(o=>{if(!o.isMesh)return;const list=byMaterial.get(o.material)||[];list.push(o.geometry.clone().applyMatrix4(o.matrixWorld));byMaterial.set(o.material,list);});
  const result=new THREE.Group();
  for(const [material,geometries] of byMaterial){const geometry=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());if(!geometry)throw new Error('Rounded furniture could not be assembled');resources.geometries.add(geometry);const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;result.add(mesh);}
  const transient=new Set();group.traverse(o=>{if(o.geometry?.userData.transient)transient.add(o.geometry);});transient.forEach(g=>{g.dispose();resources.geometries.delete(g);});
  return result;
}
function sceneryHeight(layout,x,z) {
  const b=layout.bounds,outside=Math.max(0,b.minX-x,x-b.maxX,b.minZ-z,z-b.maxZ);
  return campaignTerrainHeight(layout,x,z)+outside*.055*(1+Math.sin(x*.09));
}
function terrainGeometry(layout,theme) {
  const g=new THREE.PlaneGeometry(240,240,160,160);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),w=layout.water;const wet=w?.circle?Math.hypot(x-w.circle[0],z-w.circle[1])<w.circle[2]:w?.axis&&Math.abs((w.axis==='x'?x:z)-w.at)<w.width/2&&(w.axis==='x'?z:x)>w.from&&(w.axis==='x'?z:x)<w.to;p.setY(i,sceneryHeight(layout,x,z)-(wet?(layout.kind==='canyon'?2.3:.48):0));const c=campaignGroundColour(theme,x,z);colors.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
function groundTexture(resources) {
  const size=64,data=new Uint8Array(size*size*4);let seed=541;
  for(let i=0;i<size*size;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=i%size,z=Math.floor(i/size),value=235+Math.round(6*Math.sin(x*Math.PI/32)*Math.sin(z*Math.PI/16))+seed%7-3;data.set([value,value,value,255],i*4);}
  const texture=new THREE.DataTexture(data,size,size);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(44,44);texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;texture.colorSpace=THREE.SRGBColorSpace;resources.rememberTexture(texture);return texture;
}

function contactShadowTexture(resources) {
  const size=32,data=new Uint8Array(size*size*4);
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const distance=Math.hypot((x+.5-size/2)/(size/2),(z+.5-size/2)/(size/2));
    data.set([255,255,255,Math.round(255*Math.max(0,1-distance)**1.6)],(z*size+x)*4);
  }
  const texture=new THREE.DataTexture(data,size,size);texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;resources.rememberTexture(texture);return texture;
}

// Cut away scenery between the lens and the player. Use view depth rather
// than the layer order so distant trees, real colliders and shadows stay put.
// A narrow, fixed screen-door transition leaves the central sightline clear.
function clearForeground(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
    #include <clipping_planes_fragment>
    float depth = vViewPosition.z;
    float clearance = max(0., length(vViewPosition.xy) - 1.6) * 1.28;
    float edge = smoothstep(9.8, 10.4, depth + clearance);
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00583))));
    if (edge < grain) discard;
  `);
}

function instanceAsset(asset,placements,scene,resources,theme,tint=false,shadows=true) {
  asset.scene.updateMatrixWorld(true);const result=new THREE.Group(),matrix=new THREE.Matrix4(),pose=new THREE.Object3D();
  asset.scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;let material=o.material;if(tint){const source=material;material=resources.tints.get(source);if(!material){material=source.clone();material.onBeforeCompile=clearForeground;material.color.multiply(new THREE.Color(theme.worldId==='dino'?SOUND_SEEKERS_ROUNDED_PALETTE['eddbb7']:theme.worldId==='moonwood'?SOUND_SEEKERS_ROUNDED_PALETTE['bfd6e6']:SOUND_SEEKERS_ROUNDED_PALETTE['ffffff']));resources.tints.set(source,material);resources.materials.add(material);}}const mesh=new THREE.InstancedMesh(o.geometry,material,placements.length);placements.forEach((p,i)=>{pose.position.set(p.x,sceneryHeight(theme.layout,p.x,p.z),p.z);pose.scale.setScalar(p.scale||1);pose.rotation.set(0,p.rotation||0,0);pose.updateMatrix();matrix.multiplyMatrices(pose.matrix,o.matrixWorld);mesh.setMatrixAt(i,matrix);});mesh.castShadow=shadows;mesh.receiveShadow=shadows;mesh.computeBoundingSphere();result.add(mesh);});scene.add(result);return result;
}

function instanceCampaignTrees(asset, placements, group, resources, theme, shadows) {
  // A single batch across the entire place survives every camera cull. Small
  // neighbouring batches keep the same approved trees and let the renderer
  // skip off-screen trunks and distant canopy.
  const sectors = new Map();
  for (const tree of placements) {
    const cell = `${Math.floor(tree.x / 12)},${Math.floor(tree.z / 12)}`;
    if (!sectors.has(cell)) sectors.set(cell, []);
    sectors.get(cell).push(tree);
  }
  for (const sector of sectors.values()) instanceAsset(asset, sector, group, resources, theme, true, shadows);
}

/** Rounded presentation for the canonical campaign; no movement/evidence writes. */
export async function createCampaignWorld(host,callbacks={},settings={}) {
  const layout=getCampaignWorldLayout(settings.stageId),stage=getCampaignStage(settings.stageId);
  if(!layout||!stage)throw new Error(`Unknown campaign place: ${settings.stageId}`);
  if(typeof settings.assetUrl!=='function')throw new Error('Approved rounded asset resolver is required');
  let disposed=false,failed=false,phase='title',paused=true,reduced=!!settings.reduced,low=!!settings.low,dirty=true,frame=0,last=0,acc=0,snapshotTime=0,drawTime=0,renderedFrames=0,frameAverage=16.7,completed=[],available=[],focusMissionId=null,repairKey='';
  const loadingController=new AbortController();
  const resources=ownsResources(),scene=new THREE.Scene(),theme=CAMPAIGN_WORLD_THEMES[layout.worldId],camera=new THREE.PerspectiveCamera(43,1,.1,140);
  camera.position.set(27,35,38);camera.lookAt(0,1,-3);
  scene.background=new THREE.Color(theme.sky);scene.fog=new THREE.Fog(theme.fog,25,99);
  let renderer;
  try {renderer=createRenderer(THREE,{pixelRatioCap:low?1:1.5,toneMappingExposure:1.13,shadowMap:!low,powerPreference:'high-performance'});}catch(error){callbacks.failure?.(error);throw error;}
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const canvas=renderer.domElement;canvas.tabIndex=-1;canvas.setAttribute('aria-label',`Explore ${stage.name}. Arrow keys move, Space jumps and E uses a nearby object or helps a Pal.`);host.append(canvas);
  const sun=new THREE.DirectionalLight(theme.light,2.42);sun.position.set(-16,29,13);sun.castShadow=!low;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-37;sun.shadow.camera.right=37;sun.shadow.camera.top=37;sun.shadow.camera.bottom=-37;sun.shadow.camera.far=90;sun.shadow.normalBias=.07;scene.add(sun);
  scene.add(new THREE.HemisphereLight(theme.fill,theme.ambient,1.84));
  const rim=new THREE.DirectionalLight(theme.rim,.94);
  rim.position.set(8,9,-22);
  scene.add(rim);
  const bounce = new THREE.DirectionalLight(theme.cream, .94);
  bounce.position.set(14, 8, 16);
  scene.add(bounce);
  const surfaceTexture=groundTexture(resources);
  const terrainMat=new THREE.MeshStandardMaterial({vertexColors:true,map:surfaceTexture,roughness:1}),roadMat=new THREE.MeshStandardMaterial({vertexColors:true,map:surfaceTexture,roughness:1}),waterMat=new THREE.MeshStandardMaterial({color:theme.water,roughness:.48,metalness:.06});
  [terrainMat,roadMat,waterMat].forEach(m=>resources.materials.add(m));
  // Sunlit patches drift through the canopy. Use the same coordinates
  // across road edges and meadow so the moving shade joins at the seam.
  const breeze = { value:0 };
  for (const material of [terrainMat,roadMat]) {
    material.onBeforeCompile = shader => {
      shader.uniforms.breeze = breeze;
      shader.vertexShader = 'varying vec2 gardenXZ;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\n gardenXZ = position.xz;');
      shader.fragmentShader = 'varying vec2 gardenXZ; uniform float breeze;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>', '#include <color_fragment>\n'+
        'vec2 p = gardenXZ + .26*vec2(sin(breeze*.4),cos(breeze*.29));'+
        'float shade = sin(p.x*.82 + sin(p.y*.73)) + cos(p.y*1.13 - .5*sin(p.x*1.9)) + .46*sin(p.x*3.7+p.y*2.94);'+
        'float lightPool = smoothstep(-1.88,1.02,shade);'+
        'diffuseColor.rgb *= mix(vec3(.47,.66,.84),vec3(1.07,1.02,.96),lightPool);');
    };
  }
  const ground=new THREE.Mesh(terrainGeometry(layout,theme),terrainMat);ground.receiveShadow=true;scene.add(ground);resources.geometries.add(ground.geometry);
  const sampledRoads=sampleCampaignRoads(layout);
  for(const road of layout.roads){const mesh=new THREE.Mesh(campaignRoadGeometry(layout,road,theme,sampledRoads),roadMat);mesh.receiveShadow=true;resources.geometries.add(mesh.geometry);scene.add(mesh);}
  const w=layout.water;
  if(w){const geometry=w.circle?new THREE.CircleGeometry(w.circle[2],40):new THREE.PlaneGeometry(w.width,w.to-w.from,1,24);geometry.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(geometry,waterMat),x=w.circle?.[0]??(w.axis==='x'?w.at:(w.from+w.to)/2),z=w.circle?.[1]??(w.axis==='x'?(w.from+w.to)/2:w.at);if(w.axis==='z')geometry.rotateY(Math.PI/2);const p=geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,campaignTerrainHeight(layout,x+p.getX(i),z+p.getZ(i))-(layout.kind==='canyon'?1.95:.05));geometry.computeVertexNormals();mesh.position.set(x,0,z);scene.add(mesh);resources.geometries.add(geometry);}
  const furniture=makeFurniture(theme,resources);
  let rootBridge=null;
  const springSteps = campaignSpringSteps(layout);
  const notes = campaignSong(layout, springSteps);
  const reserved = [...layout.missions, ...notes, ...layout.discoveries.map(d=>d.source), layout.spawn, ...getCampaignTrail(layout).checkpoints.map(c=>c.point||c)];
  let resettle=true, assistedDelay=0;
  function walkingSpace() { return occupiedGround(collisionLayout,residents); }
  function placeFriends() {
    for (const r of residents) settleResident(collisionLayout,residents,r,player,reserved);
    resettle=false;
  }
  const found = new Set();
  const song = createSongView(scene, resources, notes, layout);
  const shadeMap=contactShadowTexture(resources);
  const repairShade=new THREE.MeshBasicMaterial({map:shadeMap,color:theme.soil,transparent:true,opacity:.91,depthWrite:false});
  resources.materials.add(repairShade);
  const countryside = createCountryside(scene, resources, layout, springSteps, shadeMap, { terrainMat, roadMat, waterMat, sun, rim, bounce });
  const springGeometry = campaignSpringStoneGeometry(theme);
  const springMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  resources.geometries.add(springGeometry);
  resources.materials.add(springMaterial);
  const springs = new THREE.InstancedMesh(springGeometry, springMaterial, springSteps.length);
  const stone = new THREE.Object3D();
  springSteps.forEach((step, index) => {
    const height = step.height + .15;
    stone.scale.set(step.radius, height, step.radius);
    stone.position.set(step.x, step.top - height, step.z);
    stone.rotation.y = index * 1.18;
    stone.updateMatrix();
    springs.setMatrixAt(index, stone.matrix);
  });
  springs.castShadow = springs.receiveShadow = true;
  scene.add(springs);
  const beacons = createCampaignBeacons(scene, resources, layout);
  const navigationMaterial=new THREE.MeshBasicMaterial({color:SOUND_SEEKERS_ROUNDED_PALETTE['234b73'],depthWrite:false});resources.materials.add(navigationMaterial);
  const clickGeometry=new THREE.TorusGeometry(.65,.065,6,32);resources.geometries.add(clickGeometry);const clickRing=new THREE.Mesh(clickGeometry,navigationMaterial);clickRing.rotation.x=Math.PI/2;clickRing.visible=false;scene.add(clickRing);
  const breadcrumbGeometry=new THREE.CircleGeometry(.12,8);breadcrumbGeometry.rotateX(-Math.PI/2);resources.geometries.add(breadcrumbGeometry);
  const breadcrumbs=new THREE.InstancedMesh(breadcrumbGeometry,navigationMaterial,32),breadcrumbPose=new THREE.Object3D();breadcrumbs.count=0;breadcrumbs.visible=false;breadcrumbs.frustumCulled=false;scene.add(breadcrumbs);
  const player={...layout.spawn,vx:0,vz:0,lift:0,liftSpeed:0},input={x:0,z:0,run:false},look=new V(),cameraTarget=new V(),lookTarget=new V(),projected=new V(),destinationHit=new V(),pointer=new THREE.Vector2(),ray=new THREE.Raycaster();
  // The controls use the gameplay camera's final heading even while the
  // camera is easing out of the opening view or looking ahead on a trail.
  const forward = new V(-5.8, 0, -12.3).normalize();
  const right = new V().crossVectors(forward, new V(0, 1, 0)).normalize();
  let landTime = 0, firstView = true, jumpBuffer = 0, opening=0;
  let duet = null, spin = 0;
  // Playing a call and response with a friend is free play. No saved
  // discovery, collected note, phonics action or timer is involved.
  function startCall() {
    const friend = residents.find(r => Math.hypot(player.x-r.home.x,player.z-r.home.z)<3.4);
    if (!friend) return;
    const pair = duet?.friend===friend ? (duet.pair+1)%4 : 0;
    duet = { friend, pair, replied:false };
    callbacks.song?.([notes[2*pair].pitch]);
    song.burst({...player,top:campaignWalkHeight(collisionLayout,player.x,player.z)+.77},reduced);
  }
  function reply() {
    if (!duet || duet.replied) return;
    const {friend,pair} = duet;
    if (Math.hypot(player.x-friend.home.x,player.z-friend.home.z)>=3.4) { duet=null; return; }
    duet.replied = true;
    friend.welcome = reduced ? 0 : .76;
    callbacks.song?.([notes[2*pair+1].pitch]);
    song.burst({...friend.home,top:friend.model.position.y+friend.size*.56},reduced);
  }
  const trail = getCampaignTrail(layout);
  let trailIndex = 0, trailTime = 0;
  look.set(0,1,-3);
  let discoveryState={discoveredIds:[],carrying:null,operated:false};
  let wardrobe,heroActor,room,friendId=null,discoveryGroup=null,carriedObject=null,encounterGroup=null;
  let navigation=null;
  const buildCollisionLayout = () => ({ ...campaignCollisionLayout(layout, completed, low), springSteps });
  let destination=null,routeQueue=[],hero=null,mixer=null,actionName='',actions={},residents=[],contactShadows=null,restorationGroup=null,treesGroup=null,decorGroup=null,assets=null,collisionLayout=buildCollisionLayout();
  const trailView = createCampaignTrailView(scene, trail, { getHeight: (x, z) => campaignWalkHeight(collisionLayout, x, z) });
  let diorama = null;
  function clearInstances(group){group?.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}
  function cleanup(){if(disposed)return;disposed=true;diorama?.dispose();diorama=null;loadingController.abort();cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener('pointerdown',onGround);canvas.removeEventListener('webglcontextlost',lost);settings.signal?.removeEventListener('abort',cleanup);room?.dispose();wardrobe?.dispose();heroActor?.dispose();mixer?.stopAllAction();residents.forEach(r=>{r.actor.dispose();r.mixer.stopAllAction();});clearInstances(treesGroup);clearInstances(decorGroup);clearInstances(assets?.grove);contactShadows?.dispose();breadcrumbs.dispose();springs.dispose();beacons.dispose();song.dispose();countryside.dispose();trailView.dispose();resources.dispose();scene.clear();disposeRenderer(renderer,{forceContextLoss:true});}
  function clearNavigation(){navigation=null;clickRing.visible=false;breadcrumbs.count=0;breadcrumbs.visible=false;}
  function stopped(){jumpBuffer=0;input.x=input.z=0;input.run=false;player.vx=player.vz=0;destination=null;routeQueue=[];acc=0;clearNavigation();}
  function collectNote() {
    if (found.size === notes.length) return;
    const note = touchedNote(notes, found, player);
    if (!note) return;
    found.add(note.id);
    if (navigation?.id === note.id) stopped();
    song.burst(note, reduced);
    callbacks.discovery?.({ stageId: layout.stageId, id: note.id, kind: 'song' });
    callbacks.song?.(found.size === notes.length ? notes.map(n => n.pitch) : [note.pitch]);
    dirty = true;
  }
  function seekNote(selected) {
    if (disposed || failed || paused || phase !== 'explore' || player.lift || player.liftSpeed) return false;
    if (found.size === notes.length) {
      callbacks.song?.(notes.map(n => n.pitch));
      song.burst({ ...player, top: campaignWalkHeight(collisionLayout, player.x, player.z) + .6 }, reduced);
      return true;
    }
    const note = selected || notes.find(n => !found.has(n.id));
    if (!note || found.has(note.id)) return false;
    const route = songRoute(walkingSpace(), player, note, campaignGroundRoute);
    if (!route.length) return false;
    followRoute(route, { kind: 'song', id: note.id, point: note, label: note.raised ? 'Hop onto the stone' : 'Catch the note' });
    return true;
  }
  function reachTrailMark() {
    const next = advanceCampaignTrail(trail, trailIndex, player);
    if (next === trailIndex) return false;
    trailIndex = next;
    if (navigation?.kind === 'trail') stopped();
    const complete = next === trail.checkpoints.length;
    callbacks.trailStep?.(complete);
    callbacks.discovery?.({ stageId: layout.stageId, id: complete ? trail.id : trail.id+'-'+next, kind: 'trail' });
    dirty = true;
    return true;
  }
  function followRoute(route,target){stopped();assistedDelay=0;routeQueue=route;destination=routeQueue.shift();navigation=target;clickRing.position.set(target.point.x,campaignWalkHeight(collisionLayout,target.point.x,target.point.z)+.14,target.point.z);clickRing.visible=true;dirty=true;canvas.focus({preventScroll:true});}
  function navigationSnapshot(){return navigation ? {...navigation,arrived:!destination&&Math.hypot(player.x-navigation.point.x,player.z-navigation.point.z)<2.6} : null;}
  function fail(error){if(failed||disposed)return;failed=true;stopped();canvas.tabIndex=-1;callbacks.failure?.(error);}
  function action(name){if(actionName===name)return;const next=actions[name];if(!next)return;actions[actionName]?.fadeOut(.18);next.reset().fadeIn(.18).play();actionName=name;}
  function syncPixelRatio(){const ratio=arcadePixelRatio(low?1:1.5,host.clientWidth,host.clientHeight);if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);}
  function resize(){if(disposed||diorama)return;const {width,height}=host.getBoundingClientRect();syncPixelRatio();renderer.setSize(Math.max(1,width),Math.max(1,height));camera.aspect=Math.max(1,width)/Math.max(1,height);camera.updateProjectionMatrix();dirty=true;}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  function onGround(event){if(room||disposed||failed||paused||phase!=='explore'||event.button>0)return;const box=canvas.getBoundingClientRect();pointer.set((event.clientX-box.left)/box.width*2-1,-(event.clientY-box.top)/box.height*2+1);ray.setFromCamera(pointer,camera);
    const destinationId = beacons.pick(ray);
    if (destinationId) {
      if (available.includes(destinationId)) api.walkToMission(destinationId);
      else api.walkToDiscovery(destinationId);
      return;
    }
    for (const resident of residents) {
      if (!ray.intersectObject(resident.model,true).length) continue;
      if (resident.behavior?.nearby) {
        api.jump();
      } else if (resident.job) api.walkToMission(resident.job.missionId);
      return;
    }
    if (hero && ray.intersectObject(hero,true).length) { api.jump(); return; }
    const note = song.pick(pointer, camera, box, found);
    if (note) { seekNote(note); return; }
    const hit=ray.intersectObject(ground,false)[0];if(!hit||!campaignCanWalk(collisionLayout,hit.point.x,hit.point.z)||campaignSpringAt(collisionLayout,hit.point.x,hit.point.z))return;destinationHit.copy(hit.point);const route=campaignGroundRoute(walkingSpace(),player,destinationHit);if(!route.length)return;followRoute(route,{kind:'ground',label:'Along the path',point:{x:hit.point.x,z:hit.point.z}});}
  function lost(event){event.preventDefault();fail(new Error('The 3D view is unavailable. Continue on the illustrated trail; your reading progress is saved.'));}
  canvas.addEventListener('pointerdown',onGround);canvas.addEventListener('webglcontextlost',lost);
  settings.signal?.addEventListener('abort',cleanup,{once:true});
  if(settings.signal?.aborted)cleanup();
  const loader=new GLTFLoader(),residentFiles=new Set(layout.missions.map(p=>getCampaignMission(p.missionId)?.residentId).filter(id => id && id !== 'bouncy'));
  const residentPath = id => ['woolly','splashy','clucky'].includes(id) ? 'characters/'+id+'.glb' : 'pals/'+id+'.glb';
  const names=['characters/bouncy.glb','forest/tree.glb','forest/rock.glb','forest/mushrooms.glb',...(layout.features.some(f=>f.kind==='cottage')?['forest/cottage.glb']:[]),...Array.from(residentFiles,residentPath)];
  const vistaPaths = CAMPAIGN_VISTAS[layout.worldId];
  async function load(path){
    const url=vistaPaths.includes(path) ? path : settings.assetUrl(path);
    try{
      const response=await fetchCampaignAsset(url,{signal:loadingController.signal});
      if(!response.ok)throw new Error(`Approved rounded asset could not load: ${path}`);
      const gltf=await loader.parseAsync(await response.arrayBuffer(),url.slice(0,url.lastIndexOf('/')+1));
      resources.remember(gltf.scene);
      if(disposed){resources.dispose();throw new Error('Rounded place was closed');}
      gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(const material of Array.isArray(o.material)?o.material:[o.material])material.shadowSide=THREE.FrontSide;}});
      return[path,gltf];
    } catch(error) {
      // A remote landmark can be absent on a first disconnected visit.
      // Characters and playable scenery still require their exact models.
      if (vistaPaths.includes(path) && !loadingController.signal.aborted) return [path,null];
      loadingController.abort();
      throw error;
    }
  }
  try {
    const timeout=setTimeout(()=>loadingController.abort(),25000);
    let results;
    try{results=await Promise.allSettled([...names,...vistaPaths].map(load));}finally{clearTimeout(timeout);}
    const failure=results.find(result=>result.status==='rejected');
    if(disposed){resources.dispose();throw new Error('Rounded place was closed');}
    if(failure)throw failure.reason;
    const loaded=Object.fromEntries(results.map(result=>result.value));
    assets={tree:loaded['forest/tree.glb'],rock:loaded['forest/rock.glb'],mushrooms:loaded['forest/mushrooms.glb'],cottage:loaded['forest/cottage.glb']};
    assets.vistas = vistaPaths.map(path => loaded[path]?.scene);
    countryside.install(assets.vistas[2]);
    const [landmark, grove] = assets.vistas;
    if (landmark) {
      const z = layout.bounds.minZ - 5;
      const x = layout.spawn.x + (z-layout.spawn.z)*.264;
      const view = landmark.clone(true);
      const height = new THREE.Box3().setFromObject(view).getSize(new V()).y;
      view.scale.setScalar(9.7/height);
      view.rotation.y = -2.88;
      view.position.set(x,sceneryHeight(layout,x,z)-.12,z);
      scene.add(view);
      assets.rotor = view.getObjectByName('WindmillRotor');
    }
    if (grove) {
      const height = new THREE.Box3().setFromObject(grove).getSize(new V()).y;
      const trees = Array.from({length:20},(_,i) => ({
        x: i%2 ? -45+3*Math.sin(i) : -29 + i*3.12, z:i%2 ? -35+3.18*i : -47+4*Math.cos(i),
        rotation:1.63*i, scale:(3.2+.67*Math.sin(i*3.71))/height,
      }));
      // Slightly bury the footings of each copse on sloping ground.
      grove.position.y-=.19;
      assets.grove = new THREE.Group();
      scene.add(assets.grove);
      instanceAsset({scene:grove},trees,assets.grove,resources,{...theme,layout},false,false);
    }
    const bouncy=loaded['characters/bouncy.glb'];hero=new THREE.Group();hero.add(bouncy.scene);hero.scale.setScalar(1.1);scene.add(hero);mixer=new THREE.AnimationMixer(bouncy.scene);actions=Object.fromEntries(bouncy.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));action('Idle');
    heroActor=createCampaignActor(hero,'bouncy');
    wardrobe=createOutfits(hero);
    // Moving characters use the existing contact shadows. World shadows are
    // baked by the renderer only when scenery or quality changes.
    hero.traverse(object => { if (object.isMesh) object.castShadow = false; });
    // One actor per Pal, even where several jobs belong to the same host.
    assets.cast = { bouncy };
    for(const id of residentFiles){
      const source=loaded[residentPath(id)],model=cloneSkeleton(source.scene),rm=new THREE.AnimationMixer(model);
      model.traverse(object => { if (object.isMesh) object.castShadow = false; });
      const clips=Object.fromEntries(source.animations.map(clip=>[clip.name,rm.clipAction(clip)]));
      clips.Idle?.play();
      if(clips.Celebrate){clips.Celebrate.setLoop(THREE.LoopOnce,1);clips.Celebrate.clampWhenFinished=true;clips.Celebrate.timeScale=clips.Celebrate.getClip().duration/1.8;}
      assets.cast[id] = source;
      const jobs = layout.missions.filter(p => getCampaignMission(p.missionId)?.residentId === id);
      const height = new THREE.Box3().setFromObject(model, true).getSize(new V()).y;
      const size = 2.16 * CAST[id].scale;
      model.scale.setScalar(size / height);
      model.rotation.y = .4;
      scene.add(model);
      residents.push({model, mixer:rm, id, home:{}, jobs, size, actor:createCampaignActor(model,id),radius:Math.max(actorFootprint(model),.56,size*.345), clips, actionName:'Idle', behavior:null});
    }
    contactShadows=actorShadows(residents.length+1,resources,sun);
    scene.add(contactShadows);
    function plant() {
      if (treesGroup) { clearInstances(treesGroup); scene.remove(treesGroup); }
      treesGroup = new THREE.Group();
      scene.add(treesGroup);
      const treeTheme = { ...theme, worldId: layout.worldId, layout };
      instanceCampaignTrees(countryside.tree || assets.tree, low ? layout.trees.filter((_, i) => i % 3 === 0) : layout.trees, treesGroup, resources, treeTheme, true);
      if (!countryside.tree) instanceCampaignTrees(assets.tree, low ? layout.backdrop.filter((_, i) => i % 6 === 0) : layout.backdrop, treesGroup, resources, treeTheme, false);
      renderer.shadowMap.needsUpdate = true;
    }
    function dress(){
      if(decorGroup){clearInstances(decorGroup);decorGroup.traverse(o=>{if(o.userData.batched&&o.geometry){o.geometry.dispose();resources.geometries.delete(o.geometry);}});scene.remove(decorGroup);}
      decorGroup=new THREE.Group();scene.add(decorGroup);
      instanceAsset(assets.rock,layout.rocks,decorGroup,resources,{...theme,layout});
      for(const kind of ['rock','mushrooms','cottage']){const placements=layout.features.filter(f=>f.kind===kind);if(placements.length&&assets[kind])instanceAsset(assets[kind],placements,decorGroup,resources,{...theme,layout},kind==='cottage');}
      const plants=new THREE.Group();
      for(const feature of layout.features.filter(f=>!['rock','mushrooms','cottage'].includes(f.kind))){const object=furniture.prop({kind:feature.kind,x:feature.x,z:feature.z,lift:0,size:feature.scale,installed:true},assets);object.position.y+=campaignTerrainHeight(layout,feature.x,feature.z);object.rotation.y=feature.rotation;plants.add(object);}
      for (const spec of campaignWorkCorners(layout)) {
        const prop=furniture.prop(spec,assets);prop.position.y+=campaignTerrainHeight(layout,spec.x,spec.z);plants.add(prop);
      }
      for (const spec of trailVergePlants({ ...layout, springSteps })) {
        const prop = furniture.prop(spec, assets);
        prop.position.y += campaignTerrainHeight(layout, spec.x, spec.z);
        prop.rotation.y = spec.rotation;
        plants.add(prop);
      }
      const natural=batchFurniture(plants,resources);natural.traverse(o=>{o.userData.batched=true;});decorGroup.add(natural);
      if(!low){
        const spots=layout.trees.filter((_,i)=>i%5===0).map(t=>({x:t.x-.7,z:t.z+.8,scale:.48,rotation:t.rotation}));
        instanceAsset(assets.mushrooms,spots,decorGroup,resources,{...theme,layout});
        const flowers=new THREE.Group();
        for(let i=0;i<28;i++){const p=layout.trees[i%layout.trees.length];if(p){const small=new THREE.Group();small.position.set(p.x+Math.sin(i*2.4)*1.6,campaignTerrainHeight(layout,p.x,p.z),p.z+Math.cos(i*2.4)*1.6);small.scale.setScalar(.45);furniture.flower(small);flowers.add(small);}}
        const batched=batchFurniture(flowers,resources);batched.traverse(o=>{o.userData.batched=true;});decorGroup.add(batched);
      }
    }
    function discoveries(){
      if(discoveryGroup){scene.remove(discoveryGroup);discoveryGroup.traverse(o=>{if(o.geometry){o.geometry.dispose();resources.geometries.delete(o.geometry);}});}
      if(carriedObject){carriedObject.removeFromParent();furniture.releaseTransient(carriedObject);carriedObject=null;}
      const composition=new THREE.Group();
      for(const [i,d] of layout.discoveries.entries()){
        const anchor=discoveryStands(layout)[i];
        const known=discoveryState.discoveredIds.includes(d.id),delivered=d.kind==='carry'&&known;
        const location=delivered||d.kind==='operate'?anchor:{x:d.source.x+.48,z:d.source.z-.8};
        if(d.kind==='carry'){
          const stand=furniture.prop({kind:d.standKind,x:anchor.x,z:anchor.z,lift:0,size:.72,installed:true},assets);
          stand.position.y+=campaignTerrainHeight(layout,anchor.x,anchor.z);composition.add(stand);
          if(discoveryState.carrying===d.id){carriedObject=furniture.prop({kind:d.itemKind,x:0,z:0,lift:0,size:.48,installed:false},assets);carriedObject.traverse(object => { if (object.isMesh) object.castShadow = false; });heroActor.grip.add(carriedObject);continue;}
        }
        const object=furniture.prop({kind:d.itemKind,x:location.x,z:location.z,lift:delivered?.35:.1,size:d.kind==='operate'?1.22:1.16,installed:false,lit:discoveryState.operated,turned:discoveryState.operated,direction:'left'},assets);
        object.position.y+=campaignTerrainHeight(layout,location.x,location.z);composition.add(object);
        if(d.kind==='operate'&&known){const bloom=new THREE.Group();bloom.position.set(location.x-.8,campaignTerrainHeight(layout,location.x,location.z),location.z-.8);furniture.flower(bloom);composition.add(bloom);}
      }
      discoveryGroup=batchFurniture(composition,resources);scene.add(discoveryGroup);dirty=true;
      renderer.shadowMap.needsUpdate = true;
    }
    function repair(){
      const key=completed.slice().sort().join('|');
      if(key===repairKey&&restorationGroup)return;
      repairKey=key;
      if(restorationGroup){
        scene.remove(restorationGroup);
        restorationGroup.traverse(o=>{if(o.geometry){o.geometry.dispose();resources.geometries.delete(o.geometry);}});
      }
      const composition=new THREE.Group(),state=getRoundedCampaignRestoration(layout.stageId,completed);
      const props=state.props.filter(p=>(!p.missionId||p.installed)&&!(layout.water&&p.kind==='pond'));
      const mat=props.find(p=>p.kind==='mat');
      for(const desc of props){
        const object=furniture.prop(desc,assets);
        if(mat && desc.kind==='bucket') object.position.y+=.104*mat.size;
        composition.add(object);
      }
      restorationGroup=batchFurniture(composition,resources);
      groundRepairs(restorationGroup,layout,props,repairShade,resources);
      restorationGroup.position.set(layout.landmark.x,campaignTerrainHeight(layout,layout.landmark.x,layout.landmark.z),layout.landmark.z);
      scene.add(restorationGroup);
      if(encounterGroup){scene.remove(encounterGroup);encounterGroup.traverse(o=>{if(o.geometry){o.geometry.dispose();resources.geometries.delete(o.geometry);}});}
      const encounters=new THREE.Group();
      for(const p of campaignEncounterProps(layout,completed)){const object=furniture.prop(p,assets);object.position.y+=campaignTerrainHeight(layout,p.x,p.z);encounters.add(object);}
      for(const point of layout.missions){if(completed.includes(point.missionId))continue;const job=CAMPAIGN_ROUNDED_RESTORATIONS[layout.stageId].jobs.find(j=>j.missionId===point.missionId);if(job?.before.length)continue;const side=point.missionId.includes('-side-'),object=furniture.prop({kind:side?'lantern':'book',x:point.x+1,z:point.z-.85,lift:0,size:side?.65:.85,installed:false},assets);object.position.y+=campaignTerrainHeight(layout,point.x,point.z);encounters.add(object);}
      encounterGroup=batchFurniture(encounters,resources);scene.add(encounterGroup);collisionLayout=buildCollisionLayout();
      if(collisionLayout.rootBridge&&!rootBridge) {
        rootBridge=createRootBridge(layout,resources);
        scene.add(rootBridge);
      }
      if(rootBridge)rootBridge.visible=!!collisionLayout.rootBridge;
      resettle=true;renderer.shadowMap.needsUpdate = true;
    }
    assets.plant=plant;assets.dress=dress;assets.repair=repair;assets.discoveries=discoveries;plant();dress();repair();discoveries();callbacks.ready?.();
  } catch(error){if(!disposed){fail(error);cleanup();}}
  const trailStatus = () => ({
    label: trail.label, index: trailIndex, total: trail.checkpoints.length,
    complete: trailIndex === trail.checkpoints.length,
  });
  function snapshot(){const width=host.clientWidth,height=host.clientHeight;callbacks.snapshot?.({stageId:layout.stageId,x:player.x,z:player.z,trail:trailStatus(),nearMissionId:campaignNearMission(layout,player,available,completed),worldInteraction:campaignNearbyWorldInteraction(layout,player,discoveryState),song:{ count:found.size, total:notes.length, pairs:duet ? duet.pair + Number(duet.replied) : 0 },navigation:navigationSnapshot(),discoveryTargets:campaignDiscoveryTargets(layout,discoveryState).map(target=>{projected.copy(beacons.position(target.id)).project(camera);return {...target,x:(projected.x+1)/2*width,y:(1-projected.y)/2*height,visible:phase==='explore'&&!paused&&projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.94&&Math.abs(projected.y)<.9&&Math.hypot(player.x-target.point.x,player.z-target.point.z)>2.6&&Math.hypot(player.x-target.point.x,player.z-target.point.z)<22};}),carrying:discoveryState.carrying?{id:discoveryState.carrying,kind:layout.discoveries[0].itemKind,title:layout.discoveries[0].itemTitle}:null,markers:layout.missions.map(p=>{projected.copy(beacons.position(p.missionId)).project(camera);const job=CAMPAIGN_ROUNDED_RESTORATIONS[layout.stageId].jobs.find(j=>j.missionId===p.missionId);return {missionId:p.missionId,objectKind:job?.before[0]?.kind||job?.after[0]?.kind||'lantern',x:(projected.x+1)/2*width,y:(1-projected.y)/2*height,visible:phase==='explore'&&available.includes(p.missionId)&&!completed.includes(p.missionId)&&projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.94&&Math.abs(projected.y)<.9&&Math.hypot(player.x-p.x,player.z-p.z)>2.6&&Math.hypot(player.x-p.x,player.z-p.z)<29};}),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,renderedFrames,frameMs:frameAverage});}
  function update(now){
    if(disposed||failed)return;frame=requestAnimationFrame(update);
    if(room) {
      canvas.dataset.phase=room.kind;
      canvas.dataset.paused=String(paused);
      room.render(now,paused,reduced,dirty);
      dirty=false;last=now;
      return;
    }
    if (diorama) {
      canvas.dataset.phase = phase;
      canvas.dataset.paused = String(paused);
      diorama.render(now,paused,reduced,dirty);
      dirty = false;
      last = now;
      return;
    }
    if (phase === 'title' && settings.paintedEntrance) {
      if (dirty) {
        canvas.dataset.phase = phase;
        canvas.dataset.paused = String(paused);
        dirty = false;
        snapshot();
      }
      last = now;
      return;
    }
    const moving=!paused&&phase==='explore'&&(residents.some(r=>r.route?.length||r.wait>0)||destination||input.x||input.z||player.lift||player.liftSpeed||Math.hypot(player.vx,player.vz)>0||(!reduced&&landTime>0));
    if(!dirty&&!moving&&(reduced||paused||phase!=='explore')){last=now;return;}
    // Cap idle animations; a reduced idle scene never submits identical pixels.
    if(!dirty&&!moving&&!reduced&&now-drawTime<1000/30)return;
    const actual=last?(now-last)/1000:0,dt=Math.min(actual,.07);last=now;dirty=false;drawTime=now;
    if(resettle) placeFriends();
    if(!paused&&phase==='explore'){
      const space=walkingSpace();
      let dx=input.x,dz=input.z;
      if(dx||dz){destination=null;routeQueue=[];clearNavigation();}
      const following=Boolean(destination);
      if(!following){const x=right.x*dx-forward.x*dz,z=right.z*dx-forward.z*dz;dx=x;dz=z;}
      const clock=campaignFrameSteps(actual,acc);acc=clock.remainder;
      for(let step=0;step<clock.steps;step++){
        // Re-evaluate every waypoint per collision step so a slow rendered
        // frame cannot overshoot a corner and oscillate around its endpoint.
        if(following){
          while (destination && Math.hypot(destination.x - player.x, destination.z - player.z) < .18) {
            if (destination.launch) {
              player.vx = player.vz = 0;
              if (!requestCampaignJump(player)) break;
              callbacks.spring?.();
            }
            destination = routeQueue.shift() || null;
            if (!destination) player.vx = player.vz = 0;
          }
          const distance=destination?Math.hypot(destination.x-player.x,destination.z-player.z):0;
          dx=distance?(destination.x-player.x)/distance:0;dz=distance?(destination.z-player.z)/distance:0;
        }
        const x = player.x, z = player.z;
        campaignStepPlayer(space,player,{x:dx,z:dz,run:input.run},1/60);
        if (destination && !player.lift) {
          const progress = (player.x-x)*dx + (player.z-z)*dz;
          assistedDelay = progress < .019 ? assistedDelay+1/60 : 0;
          if (assistedDelay>.24) {
            assistedDelay=0;
            const goal=routeQueue.at(-1)||destination;
            const route=navigation?.kind==='song' ? songRoute(space,player,goal,campaignGroundRoute) : campaignGroundRoute(space,player,goal);
            if (route.length) { destination=route.shift();routeQueue=route; }
            else if(navigation?.kind==='ground' || Math.hypot(player.x-goal.x,player.z-goal.z)<.65) stopped();
          }
        }
        if (x !== player.x || z !== player.z) reachTrailMark();
        if (stepCampaignJump(player, 1/60)) {
          landTime = .22;
          spin = 0;
          reply();
          song.land(player, campaignWalkHeight(collisionLayout, player.x, player.z), reduced);
        }
        collectNote();
        if (jumpBuffer > 0) {
          if (requestCampaignJump(player)) {
            jumpBuffer = 0;
            startCall();
            callbacks.spring?.();
          } else jumpBuffer -= 1/60;
        }
      }
    }else acc=0;
    const routePoints=destination?campaignRouteBreadcrumbs(player,[destination,...routeQueue]):[];breadcrumbs.count=routePoints.length;breadcrumbs.visible=routePoints.length>0;routePoints.forEach((point,index)=>{breadcrumbPose.position.set(point.x,campaignWalkHeight(collisionLayout,point.x,point.z)+.15,point.z);breadcrumbPose.updateMatrix();breadcrumbs.setMatrixAt(index,breadcrumbPose.matrix);});if(routePoints.length)breadcrumbs.instanceMatrix.needsUpdate=true;
    const groundHeight=campaignWalkHeight(collisionLayout,player.x,player.z),speed=Math.hypot(player.vx,player.vz);
    const exploring = !paused && phase === 'explore';
    if (exploring) landTime = Math.max(0, landTime - dt);
    if (exploring) trailTime += dt;
    trailView.update(trailIndex, trailTime, { reduced, active: phase === 'explore' });
    if (hero) {
      const lastYaw=hero.rotation.y;
      hero.position.set(player.x, groundHeight + .04 + player.lift, player.z);
      if (speed > IDLE_SPEED && exploring) {
        const angle = Math.atan2(player.vx, player.vz);
        hero.rotation.y += Math.atan2(Math.sin(angle - hero.rotation.y), Math.cos(angle - hero.rotation.y)) * (reduced ? 1 : Math.min(1, dt * 14));
      }
      const partner = residents.find(r => r.behavior?.nearby);
      if (partner && speed <= IDLE_SPEED && exploring) {
        const bearing = Math.atan2(partner.home.x - player.x, partner.home.z - player.z);
        const angle = bearing + Math.atan2(Math.sin(.44-bearing), Math.cos(.44-bearing))*.38;
        hero.rotation.y += Math.atan2(Math.sin(angle - hero.rotation.y), Math.cos(angle - hero.rotation.y)) * (reduced ? 1 : Math.min(1, dt * 8));
      }
      if (spin && exploring) spin = Math.min(1,spin+dt/.43);
      // The animated skeleton keeps its authored Walk/Idle tracks. The
      // enclosing pivot turns independently of steering and foot collision.
      hero.children[0].rotation.y = reduced ? 0 : 2*Math.PI*spin*spin*(3-2*spin);
      action(speed > IDLE_SPEED && exploring && !player.lift ? 'Walk' : 'Idle');
      if (!reduced && exploring) {
        mixer.timeScale = actionName === 'Walk' ? campaignWalkRate('bouncy',speed,1.1) : 1;
        mixer.update(dt);
      }
      const aim=partner ? Math.atan2(partner.home.x-player.x,partner.home.z-player.z)-hero.rotation.y : 0;
      heroActor.update(dt,{speed,lift:player.lift,verticalSpeed:player.liftSpeed,turn:(hero.rotation.y-lastYaw)/Math.max(.001,dt),
        gaze:Math.atan2(Math.sin(aim),Math.cos(aim)),carry:!!carriedObject,reduced,paused:!exploring});
    }
    const nearbyJob = campaignNearMission(layout,player,available,completed);
    const completedCount=stage.missionIds.filter(id=>completed.includes(id)).length;
    for (const resident of residents) {
      // A host waits at the next main repair. A selected side job takes
      // priority until the player moves on. Changes happen between tasks.
      const keepGreeting = resident.job && Math.hypot(player.x-resident.job.x, player.z-resident.job.z) < 2.6;
      const job = resident.jobs.find(p => p.missionId === navigation?.id)
        || (keepGreeting && resident.job)
        || resident.jobs.find(p => p.missionId === nearbyJob)
        || resident.jobs.find(p => p.missionId === focusMissionId && !completed.includes(p.missionId))
        || resident.jobs.find(p => !completed.includes(p.missionId)) || resident.jobs[0];
      const meeting = navigation?.kind==='mission' ? navigation.id : nearbyJob;
      const join = friendId===resident.id && !resident.jobs.some(p=>p.missionId===meeting);
      walkResident(collisionLayout,residents,resident,player,job,exploring?dt:0,reserved,join);
      const {home, model} = resident;
      if (!Number.isFinite(home.x)) continue;
      const floor = campaignWalkHeight(collisionLayout, home.x, home.z);
      model.position.set(home.x, floor + .04, home.z);
      const wasNear = resident.behavior?.nearby;
      resident.behavior=stepCampaignResident(resident.behavior,{home,work:player,player,completedCount,dt,active:exploring,reduced});
      // Cheat the close two-shot towards the audience so both faces read.
      const walking=resident.speed>.075;
      const yaw = walking ? resident.bearing : resident.behavior.heading;
      const contact = Math.hypot(player.x-home.x,player.z-home.z) < 3.4;
      const aim=contact && !walking ? yaw + Math.atan2(Math.sin(.44-yaw), Math.cos(.44-yaw))*.2 : yaw;
      const lastHeading=model.rotation.y;
      model.rotation.y+=Math.atan2(Math.sin(aim-model.rotation.y),Math.cos(aim-model.rotation.y))*(reduced?1:1-Math.exp(-dt*13));
      if (exploring && !reduced && resident.behavior.nearby && !wasNear) resident.welcome = .76;
      if (!reduced && resident.welcome > 0) {
        if (exploring) resident.welcome = Math.max(0, resident.welcome - dt);
      }
      const nextAction=walking && resident.clips.Walk ? 'Walk' : resident.behavior.mode==='celebrate'&&!reduced?'Celebrate':'Idle';
      if(resident.actionName!==nextAction&&resident.clips[nextAction]){
        if(reduced)resident.mixer.stopAllAction();else resident.clips[resident.actionName]?.fadeOut(.15);
        const next=resident.clips[nextAction];next.reset();if(!reduced)next.fadeIn(.15);next.play();resident.mixer.update(0);resident.actionName=nextAction;
      }
      resident.mixer.timeScale=nextAction==='Walk' ? campaignWalkRate(resident.id,resident.speed,model.scale.x) : 1;
      if(!reduced&&exploring)resident.mixer.update(dt);
      const gaze=resident.behavior.heading-model.rotation.y;
      resident.actor.update(dt,{speed:resident.speed,turn:(model.rotation.y-lastHeading)/Math.max(.001,dt),
        gaze:Math.atan2(Math.sin(gaze),Math.cos(gaze)),welcome:resident.welcome>0,celebrate:nextAction==='Celebrate',reduced,paused:!exploring});
    }
    contactShadows?.placeActors(collisionLayout,player,residents,campaignWalkHeight,heroActor);
    beacons.update(residents, available, completed, discoveryState, trailTime, reduced, phase === 'explore', player);
    song.update(player, groundHeight, found, trailTime, exploring ? dt : 0, reduced, phase === 'explore');
    breeze.value = reduced || low ? 0 : trailTime;
    if (assets?.rotor) assets.rotor.rotation.z = -.42*breeze.value;
    countryside.update(trailTime, low, reduced, player);
    if (phase === 'title') {
      cameraTarget.set(27, 35, 38); lookTarget.set(0, 1, -3);
    } else {
      const extra = camera.aspect < .85 ? Math.min(1.66,1.24 + Math.max(0,.65-camera.aspect)*2.25) : 1;
      const lead = reduced ? 0 : .25;
      const x = player.x + player.vx * lead, z = player.z + player.vz * lead;
      const greeting = residents.some(r => Math.hypot(player.x-r.home.x, player.z-r.home.z) < 3.4) && speed < 1;
      const height = greeting ? 3.5 : camera.aspect > 1.95 ? 6.6 : 5.28;
      const distance = greeting ? 7.95 : 10.65;
      if (exploring) opening+=dt;
      const reveal=reduced || speed>.2 || greeting ? 0 : Math.max(0,1-opening/1.45)**3;
      if (speed>.2) opening=2;
      const base = campaignTerrainHeight(layout, player.x, player.z);
      cameraTarget.set(x - forward.x * distance * extra, base + (height + reveal*3.7) * extra, z - forward.z * distance * extra+reveal*3);
      lookTarget.set(x + forward.x * 1.6, base + 2.15, z + forward.z * 1.6);
      // The narrow-phone instruction spans the top of the scene. From
      // the arrival point, centre the first host just below that panel.
      const entry=clamp((.75-camera.aspect)*8,0,1)*clamp(1-Math.hypot(x-layout.spawn.x,z-layout.spawn.z)/7,0,1);
      if(entry && !greeting){
        const pal=residents.find(person=>person.job?.missionId===focusMissionId);
        if(pal){
          const dx=pal.home.x-x,dz=pal.home.z-z,length=Math.max(1,Math.hypot(dx,dz));
          const yaw=clamp(Math.atan2(right.x*dx+right.z*dz,forward.x*dx+forward.z*dz),-.55,.55)*entry;
          const ux=forward.x*Math.cos(yaw)+right.x*Math.sin(yaw);
          const uz=forward.z*Math.cos(yaw)+right.z*Math.sin(yaw);
          const heightBoost=entry*Math.min(1.28,.096*length);
          cameraTarget.x=x-ux*distance*extra;
          cameraTarget.z=z-uz*distance*extra+reveal*3;
          lookTarget.set(x+ux*1.6,base+2.15+heightBoost,z+uz*1.6);
        }
      }
      if (greeting) {
        const friend=residents.find(r=>Math.hypot(player.x-r.home.x,player.z-r.home.z)<3.4);
        lookTarget.set((x+friend.home.x)*.5,base+1.32,(z+friend.home.z)*.5);
      }
      if (firstView) {
        camera.position.copy(cameraTarget);
        look.copy(lookTarget);
        firstView = false;
      }
    }
    const damp=reduced?1:1-Math.exp(-Math.max(dt,.016)*6.5);camera.position.lerp(cameraTarget,damp);look.lerp(lookTarget,damp);camera.lookAt(look);
    renderer.render(scene,camera);renderedFrames++;if(moving)frameAverage+=(Math.min(actual*1000,250)-frameAverage)*.08;canvas.dataset.phase=phase;canvas.dataset.paused=String(paused);canvas.dataset.available=available.join(',');canvas.dataset.navigation=navigation?.kind||'';canvas.dataset.navigationTarget=navigation?.id||'';canvas.dataset.navigationArrived=String(navigationSnapshot()?.arrived||false);canvas.dataset.routeBreadcrumbs=String(breadcrumbs.count);canvas.dataset.destination=destination?`${destination.x},${destination.z}`:'';canvas.dataset.stageId=layout.stageId;canvas.dataset.playerX=player.x.toFixed(3);canvas.dataset.playerZ=player.z.toFixed(3);canvas.dataset.renderedFrames=String(renderedFrames);canvas.dataset.drawCalls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);canvas.dataset.frameMs=frameAverage.toFixed(2);if(now-snapshotTime>90||reduced){snapshotTime=now;snapshot();}
    canvas.dataset.actorBodies=JSON.stringify(residents.map(r=>[r.id,+r.home.x.toFixed(3),+r.home.z.toFixed(3),+r.radius.toFixed(3)]));
    canvas.dataset.pixelRatio=String(renderer.getPixelRatio());canvas.dataset.residentStates=residents.map(resident=>`${resident.id}:${resident.behavior.mode}:${resident.model.rotation.y.toFixed(3)}:${resident.actionName}`).join(',');canvas.dataset.contactShadows=String(contactShadows?.count||0);
    canvas.dataset.reducedMotion = String(reduced);
    if (duet && Math.hypot(player.x-duet.friend.home.x,player.z-duet.friend.home.z)>=3.4) duet=null;
    canvas.dataset.duetPairs = String(duet ? duet.pair + Number(duet.replied) : 0);
    canvas.dataset.spinning = String(Boolean(spin && !reduced && spin<1));
    canvas.dataset.playerLift = player.lift.toFixed(3);
    canvas.dataset.playerOnSpring = String(Boolean(campaignSpringAt(collisionLayout, player.x, player.z)) && player.lift === 0);
    canvas.dataset.songNotes = String(found.size);
    canvas.dataset.trailIndex = String(trailIndex);
    canvas.dataset.trailTotal = String(trail.checkpoints.length);
    if (exploring && !reduced && camera.position.distanceTo(cameraTarget) > .03) dirty = true;
  }
  if(!disposed)frame=requestAnimationFrame(update);
  const api = {
    visit(kind, makeRoom, options) {
      if (disposed || failed || !heroActor || !assets || !kind) return;
      stopped();
      action('Idle');
      mixer.update(.25);
      const held=carriedObject;
      if (held) held.visible=false;
      const originalLabel=canvas.getAttribute('aria-label');
      canvas.setAttribute('aria-label',kind==='home'?'Inside your treehouse':'Side journey. Use the arrows to move and E to act.');
      const current=makeRoom({renderer,hero,heroActor,scene,settings:options,stage,theme,assets,shadeMap,furniture,
        companion:residents.find(r=>r.id===stage.residentId)||residents[0],action,mixer,callbacks});
      current.kind=kind;room=current;dirty=true;
      return ()=>{
        if (room!==current || disposed) return;
        room=null;
        current.dispose();
        if (held) held.visible=true;
        canvas.setAttribute('aria-label',originalLabel);
        stopped();resize();dirty=true;renderer.shadowMap.needsUpdate=true;
      };
    },
    personal(settings) {
      if(disposed||failed)return;
      wardrobe?.wear(settings.outfit||'classic');
      friendId=settings.friend;
      room?.configure?.(settings);
      dirty=true;
    },
    playAction(){ if(!paused)room?.act?.(); },
    mountStage(view,resident,verb) {
      if (disposed || failed || !assets?.cast) return;
      const stageView = createCampaignDiorama(view, renderer, assets, theme, shadeMap, resident, verb, {
        scene,camera,layout,completed,player,
        hiddenForStage:[hero,...residents.map(r=>r.model),contactShadows,clickRing,breadcrumbs,beacons.group,song.group,trailView.fieldMarker,trailView.beads].filter(Boolean)
      });
      diorama = stageView;
      view.append(canvas);
      view.parentElement.dataset.depth = 'true';
      dirty = true;
      return () => {
        if (diorama !== stageView) return;
        delete view.parentElement.dataset.depth;
        stageView.dispose();
        diorama = null;
        host.append(canvas);
        resize();
        dirty = true;
      };
    },
    setState(state={}){
      if(disposed||failed)return;
      const before=JSON.stringify([phase,paused,reduced,low,completed,available,focusMissionId,discoveryState.discoveredIds,discoveryState.carrying]);
      const wasInteractive=phase==='explore'&&!paused,wasPaused=paused,previousPhase=phase,previousLow=low;
      phase=state.phase??phase;paused=state.paused??paused;reduced=state.reduced??reduced;low=state.low??low;
      completed=Array.from(state.completedMissionIds??completed);available=Array.from(state.availableMissionIds??available);
      focusMissionId=state.focusMissionId===undefined?focusMissionId:state.focusMissionId;
      const oldDiscoveries=discoveryState.discoveredIds.join('|'),oldCarrying=discoveryState.carrying;
      discoveryState=campaignRestoreWorldInventory(layout,discoveryState,state);
      const restored = campaignTrailProgress(trail,state.discoveredIds);
      if (restored > trailIndex) {
        trailIndex = restored;
        dirty = true;
      }
      for (const id of state.discoveredIds || []) {
        if (isSongNote(id) && !found.has(id)) { found.add(id); dirty = true; }
      }
      if(before===JSON.stringify([phase,paused,reduced,low,completed,available,focusMissionId,discoveryState.discoveredIds,discoveryState.carrying]))return;
      dirty=true;canvas.tabIndex=phase==='explore'&&!paused?0:-1;
      if(phase!=='explore'||paused){room?.stop?.();room?.move?.(0,0);stopped();player.lift=player.liftSpeed=landTime=spin=0;duet=null;}
      else if(!wasInteractive&&(state.focusOnResume!==false||previousPhase!=='explore'||!wasPaused))canvas.focus({preventScroll:true});
      sun.castShadow=!low;renderer.shadowMap.enabled=!low;syncPixelRatio();
      if(previousLow!==low&&assets){assets.plant();assets.dress();collisionLayout=buildCollisionLayout();resettle=true;}
      assets?.repair();
      if(oldDiscoveries!==discoveryState.discoveredIds.join('|')||oldCarrying!==discoveryState.carrying)assets?.discoveries();
    },
    restore(position){if(disposed||failed||!position||!campaignCanWalk(collisionLayout,position.x,position.z))return false;player.x=position.x;player.z=position.z;player.lift=player.liftSpeed=landTime=0;stopped();placeFriends();dirty=true;return true;},
    move(x,z,{tapStep=false,tapOnly=false}={}){if(room){if(!paused)room.move?.(x,z,tapStep,tapOnly);return;}if(disposed||failed||paused||phase!=='explore')return;input.x=Number.isFinite(x)?clamp(x,-1,1):0;input.z=Number.isFinite(z)?clamp(z,-1,1):0;if(input.x||input.z){destination=null;routeQueue=[];clearNavigation();}
      // A short native tap uses the same bounded collision steps as a held
      // direction, so a press released before the next frame still moves.
      if (tapStep && (input.x || input.z)) {
        const dx = right.x * input.x - forward.x * input.z, dz = right.z * input.x - forward.z * input.z;
        const x0 = player.x, z0 = player.z;
        const space=walkingSpace();
        for (let step = 0; step < 6; step++) campaignStepPlayer(space, player, { x: dx, z: dz, run: input.run }, 1 / 60);
        if (x0 !== player.x || z0 !== player.z) { reachTrailMark(); collectNote(); }
      }
      if(tapOnly)input.x=input.z=0;dirty=true;},
    run(value){input.run=!!value;},
    seekNote: () => seekNote(),
    jump() {
      if(room){ if(!paused)room.jump?.();return false;}
      if (disposed || failed || paused || phase !== 'explore') return false;
      if (!requestCampaignJump(player)) {
        if (navigation && !navigationSnapshot()?.arrived) return false;
        if (player.liftSpeed >= 0 && !spin && player.lift > .1) {
          if (reduced) return false;
          spin=.001;
          song.burst({...player,top:campaignWalkHeight(collisionLayout,player.x,player.z)+player.lift},reduced);
          callbacks.spring?.();
          return true;
        }
        if (player.liftSpeed >= 0) return false;
        jumpBuffer = .16;
        return true;
      }
      if (navigation?.kind !== 'mission' || !navigationSnapshot()?.arrived) {
        destination = null; routeQueue = []; clearNavigation();
      }
      startCall();
      callbacks.spring?.();
      dirty = true;
      return true;
    },
    cancelJump() {
      if (disposed || failed) return;
      player.lift = player.liftSpeed = landTime = jumpBuffer = spin = 0;
      duet = null;
      dirty = true;
    },
    walkToMission(id){
      canvas.dataset.lastWalkMission=id;
      if(disposed||failed||paused||phase!=='explore'){canvas.dataset.lastWalk='inactive';return false;}
      if(!available.includes(id)||completed.includes(id)){canvas.dataset.lastWalk='unavailable';return false;}
      const point=layout.missions.find(p=>p.missionId===id);if(!point){canvas.dataset.lastWalk='unknown';return false;}
      const route=campaignGroundRoute(walkingSpace(),player,point);
      if(!route.length){canvas.dataset.lastWalk='unreachable';return false;}
      followRoute(route,{kind:'mission',id,point:{x:point.x,z:point.z}});focusMissionId=id;canvas.dataset.lastWalk='following';return true;
    },
    interact(){if(disposed||failed||paused||phase!=='explore')return false;const result=campaignUseWorldObject(layout,player,discoveryState);if(!result.accepted)return false;discoveryState=result.state;stopped();assets?.discoveries();dirty=true;callbacks.interaction?.({stageId:layout.stageId,...result.interaction,carryingId:discoveryState.carrying});if(result.discovery)callbacks.discovery?.(result.discovery);return result.interaction;},
    walkToDiscovery(id){if(disposed||failed||paused||phase!=='explore')return false;const target=campaignDiscoveryTargets(layout,discoveryState).find(d=>d.id===id);if(!target)return false;const route=campaignGroundRoute(walkingSpace(),player,target.point);if(!route.length)return false;followRoute(route,target);return true;},
    walkToTrail() {
      if (disposed || failed || paused || phase !== 'explore') return false;
      if (reachTrailMark()) return true;
      const target = campaignTrailTarget(trail, trailIndex);
      if (!target) return false;
      const route = campaignGroundRoute(walkingSpace(), player, target.point);
      if (!route.length) return false;
      followRoute(route, target);
      return true;
    },
    walkToRepair(id) {
      if (disposed || failed || paused || phase !== 'explore') return false;
      const point = campaignRepairLookout(collisionLayout, id, completed);
      if (!point) return false;
      const route = campaignGroundRoute(walkingSpace(), player, point);
      if (!route.length) return false;
      followRoute(route, { kind: 'repair', id, point });
      return true;
    },
    stopTravel(){room?.stop?.();room?.move?.(0,0);if(disposed||failed)return;stopped();dirty=true;},
    position(){return {stageId:layout.stageId,x:player.x,z:player.z};},
    dispose:cleanup
  };
  return api;
}
