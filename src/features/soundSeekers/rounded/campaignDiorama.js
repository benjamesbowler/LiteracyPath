import { campaignTerrainHeight } from './campaignWorldLayouts.js';
import { createCampaignActor } from './campaignActing.js';
import { campaignRelief } from './campaignRelief.js';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SOUND_SEEKERS_ROUNDED_PALETTE as colors } from '../visual/visualTokens.js';

// Render the actual place once per change of size or scenery. The learning
// camera is orthographic so a child's tap never needs a guessed raycast.
// World and activity share one renderer. No pixels leave the GPU.
function capturePlace(renderer, world, target, width, height, mission) {
  const ratio = Math.min(1, 1200 / width, 900 / height);
  target.setSize(Math.ceil(width * ratio), Math.ceil(height * ratio));
  const camera = world.camera.clone();
  camera.aspect = width / height;
  // Direct access from Places and resumed lessons can precede the first
  // exploration frame. Establish the view at the actual mission in that case.
  const point = world.layout.missions.find(p=>p.missionId===mission) || world.player;
  const altitude = campaignTerrainHeight(world.layout,point.x,point.z);
  if(camera.position.y-altitude>12 || Math.hypot(point.x-world.player.x,point.z-world.player.z)>4) {
    camera.position.set(point.x+3.75,altitude+4.25,point.z+8.3);
    camera.lookAt(point.x,altitude+1.87,point.z);
  }
  camera.updateProjectionMatrix();
  const visibility = new Map(world.hiddenForStage.map(node => [node, node.visible]));
  const previous = renderer.getRenderTarget();
  try {
    for (const node of visibility.keys()) node.visible = false;
    renderer.setRenderTarget(target);
    renderer.render(world.scene, camera);
  } finally {
    renderer.setRenderTarget(previous);
    for (const [node, visible] of visibility) node.visible = visible;
  }
}

// Continue the camera angle and real horizon over the foreground. A gently
// curving bank flows into water for crossings. A sheltered clearing keeps the
// other activities on the same ground as their encounter.
function backdrop(theme, river, texture, evening) {
  return new THREE.ShaderMaterial({
    uniforms: {
      place: {value:texture}, clock:{value:0}, haze:{value:new THREE.Color(theme.fog)},
      bank:{value:new THREE.Color(river ? theme.water : theme.grass)},
      deep:{value:new THREE.Color(river || evening ? colors['234b73'] : theme.soil)},
      river:{value:river}, evening:{value:evening},
    },
    vertexShader:`
      varying vec2 tex;
      void main() {
        tex=uv;
        gl_Position=vec4(position.xy*2.,.9999,1.);
      }`,
    fragmentShader:`
      varying vec2 tex;
      uniform vec3 haze, bank, deep;
      uniform sampler2D place;
      uniform float clock;
      uniform bool river, evening;
      void main() {
        float u=tex.x, v=tex.y;
        vec3 landscape=texture2D(place,vec2(u,.18+.82*v)).rgb;
        float shore=.626+.018*cos(8.*u)+.006*sin(15.*u);
        float daylight=smoothstep(.0,.9,v);
        vec3 color=mix(landscape,mix(bank,deep,.28),.31*(1.-daylight));
        if(river){
          vec2 p=vec2(26.*u,71.*v)/(1.28-.68*v);
          float wave=sin(p.y+clock+1.6*sin(p.x+.73*clock))+sin(1.29*p.y-clock*.55+sin(p.x*1.73+.43*clock));
          float shine=smoothstep(1.7,1.97,wave);
          vec3 water=mix(deep,bank,.32+.86*v+.09*sin(p.x*.47+v*8.));
          water+=vec3(.10,.26,.32)*(.18+.15*wave);
          water+=shine*vec3(.56,.74,.84);
          vec2 uv=vec2(u+wave*.007,clamp(2.*shore-v,.0,1.));
          water=mix(water,texture2D(place,uv).rgb,.22*smoothstep(.32,shore,v));
          float edge=shore+.003*wave;
          color=mix(water,landscape,smoothstep(edge-.013,edge+.009,v));
          color+=vec3(.31,.38,.34)*smoothstep(edge-.009,edge-.003,v)*(1.-smoothstep(edge-.003,edge+.003,v));
        }
        if(evening) color=mix(color*.48,deep,.38);
        color=mix(color,haze,.012+.009*daylight);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function actor(asset, id) {
  const model=cloneSkeleton(asset.scene);
  const mixer=new THREE.AnimationMixer(model);
  const height=new THREE.Box3().setFromObject(model,true).getSize(new THREE.Vector3()).y;
  const clips=Object.fromEntries(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
  clips.Idle?.play();
  if(clips.Celebrate) clips.Celebrate.setLoop(THREE.LoopOnce,1);
  return { model, height, mixer, clips, acting:createCampaignActor(model,id) };
}

export function createCampaignDiorama(view, renderer, assets, theme, shadeMap, resident, action, world) {
  const root=view.parentElement;
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(0,1,1,0,1,6000);
  camera.position.z=3000;
  const hero=actor(assets.cast.bouncy,'bouncy');
  const pal=resident!=='bouncy' && assets.cast[resident] ? actor(assets.cast[resident],resident) : null;
  const geometries=new Set(), materials=new Set();
  const own=(set,value)=>{set.add(value);return value;};
  const sphere=own(geometries,new THREE.SphereGeometry(1,20,14));
  const slab=own(geometries,new RoundedBoxGeometry(2,2,2,3,.26));
  const cylinder=own(geometries,new THREE.CylinderGeometry(.97,1,2,32));
  const wheel=own(geometries,new THREE.TorusGeometry(.94,.062,8,36));
  const fleck=own(geometries,new THREE.OctahedronGeometry(1));
  const tint = (color, options={}) => own(materials,new THREE.MeshStandardMaterial({color,roughness:.76,...options}));
  const cream=tint(colors.fff8e2), gold=tint(colors['note-gold'],{metalness:.16,roughness:.32});
  const wood=tint(theme.wood), earth=tint(theme.soil), moss=tint(theme.grass), leaf=tint(theme.leaf);
  const rock=tint(theme.rock), rose=tint(theme.flower), ink=tint(colors['234b73']);
  const glass=tint(theme.sky,{metalness:.11,roughness:.07,transparent:true,opacity:.78,depthWrite:false});
  const shade=own(materials,new THREE.MeshBasicMaterial({map:shadeMap,color:colors['234b73'],transparent:true,opacity:.72,depthWrite:false}));
  const plane=own(geometries,new THREE.PlaneGeometry(1,1));
  const river=['hop','sail','build'].includes(action);
  const place=new THREE.WebGLRenderTarget(1,1);
  const sky=own(materials,backdrop(theme,river,place.texture,action==='search'));
  const horizon=new THREE.Mesh(plane,sky);
  horizon.frustumCulled=false;
  const sun=new THREE.DirectionalLight(theme.light,2.32);
  sun.position.set(-5,9,6);
  const rim=new THREE.DirectionalLight(theme.rim,1.61);
  rim.position.set(4,6,-5);
  scene.add(horizon,sun,rim,new THREE.HemisphereLight(theme.fill,theme.ambient,2.04),hero.model);
  if(pal) scene.add(pal.model);
  function part(parent, geometry, material, x,y,z, w,h,d) {
    const node=new THREE.Mesh(geometry,material);
    node.position.set(x,y,z);
    node.scale.set(w,h,d);
    parent.add(node);
    return node;
  }
  const ellipse=(parent,mat,...pose)=>part(parent,sphere,mat,...pose);
  const box=(parent,mat,...pose)=>part(parent,slab,mat,...pose);
  function group(parent,x,y,z) {
    const node=new THREE.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  const set=group(scene,0,0,-980);
  const shadow=part(scene,plane,shade,0,0,0,1,1,1);
  const friendShadow=part(scene,plane,shade,0,0,0,1,1,1);
  friendShadow.visible=Boolean(pal);
  const raft=group(scene,0,0,232);
  if(action==='sail') {
    for(let i=-2;i<=2;i++) {
      ellipse(raft,wood,i*.205,-.073,0,.135,.104,.37).rotation.x=.21;
      ellipse(raft,gold,i*.205,-.128,.342,.09,.069,.036);
    }
    box(raft,cream,0,-.049,.053,.46,.041,.067);
  }
  const sparks=Array.from({length:14},(_,i)=>part(scene,fleck,i%3?gold:cream,0,0,0,1,1,1));
  const parcel=group(scene,0,0,0);
  box(parcel,wood,0,0,0,20,17,15);
  box(parcel,gold,0,0,0,4,18,16);
  box(parcel,gold,0,0,0,21,4,16);
  let width=0,height=0,base=0,unit=0,age=0,time=0,measure=true,lastMotion='',buttons=[];
  const surfaces=group(scene,0,0,0);
  const lights = [];
  let slots=[],start=0,stageHeight=0,sceneryKey='';
  // Batch stationary details by material. Even the river, with more than a
  // hundred individual stones, leaves and petals, takes just seven draws.
  function clearScenery() {
    for(const child of set.children) if(child.isInstancedMesh) child.dispose();
    set.clear();
    lights.length=0;
  }
  function scenery() {
    const key=[width,height,unit,base].join('/');
    if(key===sceneryKey) return;
    sceneryKey=key;
    clearScenery();
    // Mossy rocks follow the curve of the bank, tying the interactive stones
    // and the restored crossing to the distant waterline.
    if (river) {
      for (let i=0;i<21;i++) {
        const u=(i+Math.sin(i)*.23)/20, x=u*width;
        const y=height*(.626+.018*Math.cos(8*u)+.006*Math.sin(15*u));
        const r=Math.min(width*.048,height*.071)*(.6+.32*Math.cos(i*4));
        ellipse(set,i%3?rock:earth,x,y+r*.24,54,r,r*.45,r*.54);
        if(i%3===0) {
          ellipse(set,moss,x,y+r*.49,58,r*.935,r*.29,r*.49);
          for (const d of [-1,0,1]) ellipse(set,leaf,x+d*r*.18,y+r*.89,66,r*.18,r*(d?.44:.61),r*.12).rotation.z=-d*.64;
        }
      }
    }
    // The two near banks frame the whole working area. They stay clear of
    // the target outlines and never depend on a correct option's position.
    for(const side of [-1,1]) {
      const x=side<0?0:width;
      const edge=Math.min(width*.22,unit*1.51);
      if(action!=='sail' || side>0) {
        if (river) {
          ellipse(set,rock,x,base-unit*.48,304,edge*.98,unit*.54,92);
          ellipse(set,leaf,x,base-unit*.253,354,edge,unit*.277,110);
          ellipse(set,moss,x,base-unit*.14,409,edge,unit*.225,113);
          for(let j=0;j<5;j++) {
            const t=.14+j*.168, depth=Math.sqrt(1-t*t);
            ellipse(set,rock,x-side*edge*t,base-unit*(.53+.28*depth),358,unit*.23,unit*.193,41);
          }
        }
        for(let i=0;i<6;i++) {
          const px=x-side*(.022+.024*i)*edge, py=base+unit*(.051+i%3*.036);
          ellipse(set,i%2?leaf:moss,px,py,421,unit*.047,unit*.139,unit*.036).rotation.z=side*(i-.5)*.29;
          if(i%3===0){
            for(let j=0;j<6;j++) ellipse(set,i?cream:rose,px+Math.cos(j*1.047)*unit*.044,py+unit*(.13+Math.sin(j*1.047)*.044),440,unit*.038,unit*.038,unit*.02);
            ellipse(set,gold,px,py+unit*.13,445,unit*.034,unit*.034,unit*.022);
          }
        }
      }
      if(river) for(let i=0;i<3;i++){
        const px=x-side*width*(.04+i*.132);
        const py=height*(.046+.038*(i%2));
        const r=unit*(.22-i*.026);
        ellipse(set,leaf,px,py,41,r,r*.27,r*.75).rotation.z=side*.091;
        if(i===1){
          for(let j=0;j<6;j++) ellipse(set,rose,px+Math.cos(j*1.047)*r*.29,py+r*(.235+.16*Math.sin(j*1.047)),49,r*.15,r*.31,r*.11).rotation.z=-Math.cos(j*1.047)*.87;
          ellipse(set,gold,px,py+r*.27,57,r*.141,r*.171,r*.115);
        }
      }
      if(action==='search') for(let i=0;i<8;i++) {
        const px=x-side*width*(.03+.026*i), py=height*(.48+.21*Math.sin(i*2));
        const light=ellipse(set,gold,px,py,401,2,2,2);
        lights.push({light,px,py});
      }
    }
    const moving=new Set(lights.map(({light})=>light));
    const batches=new Map();
    for(const mesh of set.children) {
      if(moving.has(mesh)) continue;
      if(!batches.has(mesh.material)) batches.set(mesh.material,[]);
      batches.get(mesh.material).push(mesh);
    }
    for(const [material, meshes] of batches) {
      const batch=new THREE.InstancedMesh(sphere,material,meshes.length);
      meshes.forEach((mesh,index)=>{
        mesh.updateMatrix();
        batch.setMatrixAt(index,mesh.matrix);
        set.remove(mesh);
      });
      set.add(batch);
    }
  }

  // Build the joining parts in the exact measured spaces between the native
  // controls. A plank, carriage or gear appears only at a settled public slot.
  function rigStage(bounds) {
    const point = node => {
      const rect=node.getBoundingClientRect();
      return {x:rect.left-bounds.left+rect.width/2, y:bounds.bottom-rect.top-rect.height/2,
        w:rect.width/2,h:rect.height/2};
    };
    const slots=[...root.querySelectorAll('[data-slot-index]')].map(node=>({...point(node),settled:node.dataset.settled==='true',tile:node.dataset.placedTile}));
    const first=slots[0], end=slots.at(-1);
    if(first && action==='build') {
      const span=(end.x+end.w-first.x+first.w)*.5;
      const center=(first.x-first.w+end.x+end.w)*.5;
      const height=Math.max(10,first.h*.39);
      for(const side of [-1,1]) {
        const y=first.y+side*(first.h+2);
        box(surfaces,earth,center,y,-70,span+height*1.9,height*.41,9);
        box(surfaces,wood,center,y+2,-65,span+height*1.9,height*.19,5);
        const x=center+side*(span+height*.88);
        box(surfaces,wood,x,first.y-4,-50,height*.59,first.h+14,7);
        for (const sign of [-1,1]) box(surfaces,gold,x,first.y+sign*(first.h+2),-35,height*.62,3,8);
      }
      for(const slot of slots) {
        if(!slot.settled)continue;
        box(surfaces,wood,slot.x,slot.y-4,-29,slot.w,slot.h,11);
        box(surfaces,cream,slot.x,slot.y,-19,slot.w*.966,slot.h*.89,7);
        for(const sign of [-1,1]) ellipse(surfaces,gold,slot.x+slot.w*.8*sign,slot.y+slot.h*.69,-9,2.8,2.8,2.8);
      }
    }
    if(first && action==='couple') {
      for(const y of new Set(slots.map(slot=>slot.y-slot.h))) {
        const row=slots.filter(slot=>slot.y-slot.h===y);
        const left=row[0].x-row[0].w, right=row.at(-1).x+row.at(-1).w;
        box(surfaces,ink,(left+right)*.5,y-2,-38,(right-left)/2,3,6);
        for(const slot of row) {
          if(!slot.settled)continue;
          box(surfaces,rose,slot.x,slot.y,-29,slot.w,slot.h,8);
          for(const sign of [-1,1]) ellipse(surfaces,ink,slot.x+slot.w*.65*sign,y+5,-14,6,6,6);
        }
      }
    }
    return slots;
  }
  function buildTarget(node,w,h) {
    const picture=node.querySelector('[data-question-art]') && action!=='route';
    const teaching=node.hasAttribute('data-teaching-target');
    const body=group(surfaces,0,0,0);
    const floor=part(body,plane,shade,0,-h*.78,-125,w*2.56,h*1.39,1);
    if(action==='hop' && !teaching && !picture) {
      // Bevelled stone with pitched top, a moss seam and ripple at its foot.
      const island=group(body,0,-h*.31,0);
      island.rotation.x=.59;
      part(island,cylinder,rock,0,0,0,w*.977,h*.383,h*1.27);
      part(island,cylinder,leaf,0,h*.255,0,w,h*.127,h*1.35);
      part(island,cylinder,cream,0,h*.396,0,w*.963,h*.124,h*1.313);
      const ripple=part(body,wheel,cream,0,-h*.619,-66,w*1.13,h*.56,3);
      ripple.rotation.x=.39;
      return {body,ripple};
    }
    if(action==='aim' && !teaching) {
      ellipse(body,glass,0,0,0,w,h,16);
      part(body,wheel,cream,0,0,1,w,h,10);
      ellipse(body,cream,-w*.49,h*.58,w*.418,w*.209,h*.097,3).rotation.z=.69;
      ellipse(body,cream,-w*.716,h*.245,w*.387,w*.068,h*.065,3);
      floor.visible=false;
      return {body};
    }
    if(action==='route' && !teaching) {
      for(let j=0;j<5;j++) part(body,cylinder,j%2?wood:gold,0,(j-2)*h*.326,0,w*(.6+j*.064),h*.194,.33*w);
      part(body,wheel,wood,0,h*.332,0,w*.74,h*.927,10);
      box(body,cream,0,0,w*.37,w*.59,h*.469,6);
      return {body};
    }
    const train=action==='couple' && !teaching;
    const lantern=action==='search' && !teaching;
    const closed=lantern && !node.closest('.is-open');
    if(picture && !teaching && !train && !lantern && !node.querySelector('figcaption')) {
      // A free-standing sculpt on a low plinth. Keep the shared framing of
      // the question art, including intentional differences in object size.
      const pedestal=group(body,0,-h*.768,-23);
      pedestal.rotation.x=.283;
      if (action==='sail') {
        for (const slot of [-2,-1,0,1,2]) box(pedestal,slot%2?wood:cream,w*slot*.36,0,0,w*.174,h*.09,h*.79);
        for (const side of [-1,1]) {
          part(pedestal,cylinder,earth,side*w*.78,0,h*.54,w*.065,h*.251,w*.065);
          part(pedestal,cylinder,gold,side*w*.78,h*.19,h*.54,w*.071,h*.044,w*.071);
        }
      } else if(action==='climb') {
        box(pedestal,wood,0,0,0,w*.96,h*.114,h*.62);
        for(const side of [-1,1]) {
          box(pedestal,earth,side*w*.71,-h*.167,0,w*.048,h*.22,8).rotation.z=side*.68;
          ellipse(pedestal,gold,side*w*.798,0,h*.65,4,4,4);
        }
      } else if(action==='deliver') {
        box(pedestal,ink,0,-h*.037,0,w*.88,h*.18,h*.59);
        box(pedestal,cream,0,h*.115,0,w*.93,h*.082,h*.72);
        box(pedestal,gold,0,-h*.06,h*.596,w*.47,h*.039,4);
      } else if(action==='place') {
        part(pedestal,cylinder,earth,0,0,0,w*.75,h*.147,h*.63);
        part(pedestal,cylinder,wood,0,h*.139,0,w*.9,h*.07,h*.746);
        for (const side of [-1,1]) ellipse(pedestal,leaf,side*w*.74,h*.22,0,w*.105,h*.184,w*.135).rotation.z=-side*.94;
      } else {
        part(pedestal,cylinder,wood,0,-h*.077,0,w*.89,h*.126,h*.774);
        part(pedestal,cylinder,gold,0,h*.037,0,w*.918,h*.054,h*.801);
        part(pedestal,cylinder,cream,0,h*.122,0,w*.945,h*.072,h*.817);
      }
      const contact=part(body,plane,shade,0,0,-2,w*1.51,h*.408,1);
      return {body,contact};
    }
    const stand=teaching || picture || ['climb','deliver','place','resolve','sail','search'].includes(action);
    if(stand || train) {
      for(const d of [-1,1]){
        if(train){
          ellipse(body,ink,d*w*.54,-h*.958,0,h*.341,h*.341,h*.23);
          ellipse(body,gold,d*w*.54,-h*.958,h*.216,h*.157,h*.157,h*.086);
        } else box(body,wood,d*w*.654,-h*.693,-16,w*.066,h*.759,10);
      }
    }
    if(lantern) part(body,wheel,wood,0,h*.783,0,w*.29,h*.416,9);
    box(body,lantern?ink:train?rose:wood,0,-4,-6,w,h,13);
    box(body,closed?gold:node.classList.contains('is-used')?rock:cream,0,2,8,w*.955,h*.919,9);
    if(closed) {
      for (const side of [-1,1]) box(body,wood,side*w*.46,0,20,w*.022,h*.97,4);
      part(body, fleck, cream,0,0,25,w*.192,h*.49,22);
    }
    if(!train && !lantern) for(const d of [-1,1]) {
      if(action==='change') {
        box(body,ink,w*.79*d,h*.66,20,4.8,4.8,2.7).rotation.z=Math.PI*.25;
        ellipse(body,gold,w*.79*d,h*.66,23,2,2,1);
      } else ellipse(body,gold,d*w*.867,h*.724,16,3.2,3.2,3.2);
    }
    return {body};
  }

  let cargo=null;
  function releaseClues() {
    for(const item of buttons) item.clue?.dispose();
    if(cargo) {
      scene.remove(cargo.model);
      cargo.dispose();
      cargo=null;
    }
  }
  const area = root.closest('.rc-activity') || root;
  let needsCapture=true;
  function layout(){
    const bounds=area.getBoundingClientRect(), field=root.getBoundingClientRect();
    if(!bounds.width || !bounds.height) return;
    const changed=width!==bounds.width || height!==bounds.height;
    width=bounds.width;
    height=bounds.height;
    stageHeight=field.height;
    view.style.inset=[bounds.top-field.top,field.right-bounds.right,field.bottom-bounds.bottom,bounds.left-field.left]
      .map(v=>v+'px').join(' ');
    if(changed) {
      renderer.setSize(width,height);
      camera.right=width;
      camera.top=height;
      camera.updateProjectionMatrix();
      needsCapture=true;
    }
    const narrow=width<768, compact=height<=500;
    unit=Math.min(width*(narrow?.175:.17),stageHeight*(compact?.41:.396));
    start=Math.min(width*(narrow?.122:.11),unit*.87);
    // Leave the short landscape strip entirely to the literacy targets.
    // The cast stands beside the support buttons on those screens.
    base=compact ? Math.min(height*.089,35)
      : Math.max(21, Math.min(height*.27,bounds.bottom-field.bottom+stageHeight*.049+(narrow ? 18:0)));
    scenery();
    releaseClues();
    if(root.dataset.motion==='accepted' && ['place','deliver','route'].includes(action)) {
      // The item under discussion goes to its destination. Use the actual,
      // already displayed art, never a guess based on the destination.
      const image=root.querySelector('.rounded-current-object img');
      if(image) cargo=campaignRelief(image);
      if(cargo) scene.add(cargo.model);
    }
    surfaces.clear();
    slots=rigStage(bounds);
    buttons=[...root.querySelectorAll('[data-choice-id],[data-teaching-target]')].map((node,index)=>{
      const rect=node.getBoundingClientRect();
      const x=rect.left-bounds.left+rect.width/2,y=bounds.bottom-rect.top-rect.height/2;
      const shape=buildTarget(node,rect.width*.5,rect.height*.5);
      shape.body.position.set(x,y,index*7);
      const image=node.querySelector('[data-question-art],.rounded-teaching-card img');
      const closed=action==='search' && !node.closest('.is-open') && !node.hasAttribute('data-teaching-target');
      let clue;
      if(image && !closed && action!=='route' && image.naturalWidth && image.style.visibility!=='hidden') {
        const box=image.getBoundingClientRect();
        const scale=Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight);
        if(scale>0){
          clue=campaignRelief(image);
          if(clue){
            clue.model.position.set(box.left+box.width/2-bounds.left-x,bounds.bottom-box.top-box.height/2-y,21);
            const w=image.naturalWidth*scale;
            const h=image.naturalHeight*scale;
            clue.model.scale.set(w,h,w);
            clue.model.position.z+=w*.18;
            if(shape.contact) {
              const lift=Math.min(rect.height*.06,rect.height*.31-h*clue.foot);
              clue.model.position.y=-lift;
              shape.contact.position.y=-lift-h*clue.foot;
            }
            shape.body.add(clue.model);
          }
        }
      }
      return {...shape,node,x,y,index,clue,width:rect.width,height:rect.height};
    });
    view.dataset.solids=buttons.length;
    view.dataset.placedParts=slots.filter(s=>s.settled).length;
    measure=false;
  }
  const resize=new ResizeObserver(()=>{measure=true;});
  const scan=()=>{
    resize.disconnect();
    resize.observe(area);
    resize.observe(root);
    for(const node of root.querySelectorAll('[data-choice-id],[data-teaching-target],.campaign-stage-content')) resize.observe(node);
    measure=true;
  };
  const changes=new MutationObserver(scan);
  const onMedia=()=>{measure=true;};
  root.addEventListener('load',onMedia,true);
  root.addEventListener('error',onMedia,true);
  changes.observe(root.querySelector('.campaign-stage-content'),{attributes:true,childList:true,subtree:true,attributeFilter:['class','data-choice-id','aria-current','data-settled']});
  changes.observe(root,{attributes:true,attributeFilter:['data-motion-key','data-paused','data-reduced-motion','data-chosen']});
  scan();
  let last=0;
  function render(now, paused, reduced, dirty) {
    if(!measure && !dirty && (paused || reduced || now-last<1000/40)) { if(paused || reduced) last=now; return; }
    const dt=paused||reduced||!last ? 0 : Math.min(.09,(now-last)/1000);
    last=now;
    if(measure) layout();
    if(!width||!height) return;
    if(needsCapture || dirty && renderer.shadowMap.needsUpdate) {
      capturePlace(renderer,world,place,width,height,root.dataset.missionId);
      view.dataset.place=world.layout.stageId;
      needsCapture=false;
    }
    const motion=root.dataset.motion;
    const key=root.dataset.motionKey;
    const chosen=buttons.find(b=>b.node.dataset.choiceId===root.dataset.chosen);
    const accepted=motion==='accepted' && chosen;
    if(key!==lastMotion) {
      lastMotion=key;
      age=0;
      if(pal && accepted && !reduced) {
        pal.cheering=true;
        pal.clips.Idle?.fadeOut(.14);
        pal.clips.Celebrate?.reset().fadeIn(.12).play();
      }
    }
    age+=dt;
    time+=dt;
    sky.uniforms.clock.value=time;
    lights.forEach(({light,px,py},i)=>{
      light.position.x=px+Math.sin(time*.66+i)*16;
      light.position.y=py+Math.cos(time*.82+2*i)*14;
      light.scale.setScalar(1.8+.9*Math.cos(time*1.35+i));
    });
    const fraction=accepted ? reduced?1:Math.max(0,Math.min(1,(age-.065)/.52)) : 0;
    const smooth=fraction*fraction*(3-2*fraction);
    const leap=4*fraction*(1-fraction);
    const cross=['hop','climb','sail'].includes(action);
    const carry=accepted && ['route','deliver','place'].includes(action);
    const destX=chosen ? chosen.x-(chosen.width*.268) : start;
    const destY=chosen ? chosen.y+chosen.height*(chosen.clue?.377:.06) : base;
    const reach=cross && accepted ? smooth : 0;
    const x=start+(destX-start)*reach;
    const y=base+(destY-base)*reach;
    const jump=action==='sail'?0:Math.min(unit*(cross?.96:.29),stageHeight*.245)*leap;
    const landingSize=Math.max(.39,Math.min(.79,(height-destY)/unit*.9));
    const scale=unit*(1-(1-landingSize)*reach)/hero.height;
    const compress=reduced||!accepted?0:age<.065?Math.sin(age*Math.PI/.065)*.108:
      age>.585&&age<.79? Math.sin((age-.585)*Math.PI/.205)*.126 : -leap*.073;
    hero.model.position.set(x,y+jump,450);
    raft.position.set(x,y,232);
    raft.scale.setScalar(unit);
    raft.rotation.z=reduced ? 0 : Math.sin(time*3.2)*.055;
    hero.model.rotation.set(.095,.54+leap*.73,action==='sail'?raft.rotation.z:-.142*leap);
    hero.model.scale.set(scale*(1+compress*.5),scale*(1-compress),scale);
    shadow.position.set(x,y,196);
    shadow.scale.set(unit*(.96-.45*leap),unit*.182,1);
    hero.mixer.update(dt);
    const retreat=root.dataset.retry==='true';
    hero.acting.update(dt,{gaze:retreat?-.47:.32, lift:jump/Math.max(unit,1),verticalSpeed:jump?(1-fraction*2)*4:0,celebrate:Boolean(accepted),paused,reduced});
    if(pal) {
      pal.model.position.set(width-start,base,435);
      pal.model.scale.setScalar(unit*.968/pal.height);
      pal.model.rotation.set(.094,-.586,0);
      friendShadow.position.set(width-start,base,186);
      friendShadow.scale.set(unit,unit*.198,1);
      if (pal.cheering && (!accepted || age>1.42)) {
        pal.cheering=false;
        pal.clips.Celebrate?.fadeOut(.17);
        pal.clips.Idle?.reset().fadeIn(.15).play();
      }
      pal.mixer.update(dt);
      pal.acting.update(dt,{gaze:retreat?.53:-.46+.35*reach,celebrate:pal.cheering,paused,reduced});
    }
    const piece=accepted && slots.find(slot=>slot.tile===root.dataset.chosen);
    const originX=start+unit*.26, originY=base+unit*.44;
    const targetX=piece?.x??chosen?.x??destX, targetY=piece?.y??chosen?.y??destY;
    parcel.visible=false;
    const item=cargo?.model || parcel;
    item.visible=Boolean(carry && fraction<1 && !reduced);
    if(item.visible) {
      item.position.set(originX+(targetX-originX)*smooth,originY+(targetY-originY)*smooth+unit*leap,650);
      item.rotation.z=-.47*leap;
      const size=unit*(.85-.35*smooth);
      if(cargo) {
        const image=item.material.map.image;
        item.scale.set(size,size*image.naturalHeight/image.naturalWidth,size);
      } else item.scale.setScalar(size/93);
    }
    sparks.forEach((star,i)=>{
      const t=(age-.51)/.59;
      star.visible=Boolean(accepted && !reduced && t>0 && t<1);
      if(!star.visible) return;
      const a=i*Math.PI/7;
      star.position.set(targetX+Math.cos(a)*unit*t,targetY+unit*(Math.sin(a)*t+.692*t-.624*t*t),760);
      const r=Math.sin(t*Math.PI)*unit*.039;
      star.scale.set(r,r*1.66,r);
      star.rotation.z=a+t*4;
    });
    for(const button of buttons){
      const {node,body,ripple,index}=button;
      const hot=!node.disabled && (node.matches(':hover,:focus-visible') || node.dataset.choiceId===root.dataset.aimedChoice);
      const bump=button===accepted && !reduced && age>.51 && age<.89 ? Math.sin((age-.51)*Math.PI/.38):0;
      body.position.y=button.y-(bump*4);
      body.rotation.y=reduced?0:hot ? .148 : 0;
      if(button.clue) {
        const angle=button.contact ? .22 : .088;
        button.clue.model.rotation.y=reduced?0:angle*Math.sin(time*1.27+index);
      }
      if(button.clue && action==='aim') button.clue.model.visible=!(button===accepted && fraction===1);
      body.scale.setScalar(button===accepted && action==='aim' && fraction===1 ? .01 : 1+(hot?.039:0)+bump*.036);
      if(ripple) ripple.scale.x=button.width*(.572+.029*Math.sin(time*2.8+index)+bump*.09);
    }
    renderer.render(scene,camera);
  }
  return {render,dispose(){
    resize.disconnect();
    changes.disconnect();
    root.removeEventListener('load',onMedia,true);
    root.removeEventListener('error',onMedia,true);
    releaseClues();
    for(const a of [hero,pal].filter(Boolean)) {
      a.acting.dispose();
      a.mixer.stopAllAction();
      a.model.traverse(o=>o.skeleton?.dispose());
    }
    clearScenery();
    place.dispose();
    materials.forEach(m=>m.dispose());
    geometries.forEach(g=>g.dispose());
    scene.clear();
  }};
}
