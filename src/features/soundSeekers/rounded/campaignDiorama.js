import { campaignRelief } from './campaignRelief.js';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SOUND_SEEKERS_ROUNDED_PALETTE as colors } from '../visual/visualTokens.js';

// The ortho camera uses CSS pixels as world units. Native controls own all
// responses, layout and text. Their measured bounds drive the solid scenery.
function backdrop(theme, river) {
  return new THREE.ShaderMaterial({
    uniforms: {
      clock:{value:0}, sky:{value:new THREE.Color(theme.sky)}, haze:{value:new THREE.Color(theme.fog)},
      bank:{value:new THREE.Color(river ? theme.water : theme.grass)},
      deep:{value:new THREE.Color(river ? colors['234b73'] : theme.soil)},
      river:{value:river},
    },
    vertexShader:`
      varying vec2 tex;
      void main() {
        tex=uv;
        gl_Position=vec4(position.xy*2.,.9999,1.);
      }`,
    fragmentShader:`
      varying vec2 tex;
      uniform vec3 sky, haze, bank, deep;
      uniform float clock;
      uniform bool river;
      void main() {
        float u=tex.x, v=tex.y;
        float shore=.76+.009*sin(19.*u+clock*.65);
        vec3 air=mix(haze,sky,smoothstep(.76,1.,v));
        vec3 floorColor=mix(deep,bank,.26+.71*v+.07*sin(14.*u+v*16.));
        if(river){
          vec2 p=vec2(15.*u,61.*v)/(1.22-.55*v);
          float wave=sin(p.y+clock+2.*sin(p.x+.8*clock))+sin(1.31*p.y-clock*.5+sin(1.5*p.x+clock*.48));
          float sheen=.18+.15*wave;
          floorColor+=vec3(.1,.34,.35)*sheen;
          floorColor+=smoothstep(1.81,2.,wave)*vec3(.61,.76,.83);
        }
        gl_FragColor=vec4(mix(floorColor,air,smoothstep(shore-.012,shore,v)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function actor(asset) {
  const model=cloneSkeleton(asset.scene);
  const mixer=new THREE.AnimationMixer(model);
  const height=new THREE.Box3().setFromObject(model,true).getSize(new THREE.Vector3()).y;
  const clips=Object.fromEntries(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
  clips.Idle?.play();
  if(clips.Celebrate) clips.Celebrate.setLoop(THREE.LoopOnce,1);
  return { model, height, mixer, clips };
}

export function createCampaignDiorama(view, renderer, assets, theme, shadeMap, resident, action) {
  const root=view.parentElement;
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(0,1,1,0,1,6000);
  camera.position.z=3000;
  const hero=actor(assets.cast.bouncy);
  const pal=resident!=='bouncy' && assets.cast[resident] ? actor(assets.cast[resident]) : null;
  const geometries=new Set(), materials=new Set();
  const own=(set,value)=>{set.add(value);return value;};
  const sphere=own(geometries,new THREE.SphereGeometry(1,20,14));
  const hill=own(geometries,new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2));
  const slab=own(geometries,new RoundedBoxGeometry(2,2,2,3,.26));
  const cylinder=own(geometries,new THREE.CylinderGeometry(.97,1,2,32));
  const wheel=own(geometries,new THREE.TorusGeometry(.94,.062,8,36));
  const fleck=own(geometries,new THREE.OctahedronGeometry(1));
  const tint = (color, options={}) => own(materials,new THREE.MeshStandardMaterial({color,roughness:.76,...options}));
  const cream=tint(colors.fff8e2), gold=tint(colors['note-gold'],{metalness:.16,roughness:.32});
  const mist=tint(theme.fog,{emissive:theme.fog, emissiveIntensity:.27});
  const wood=tint(theme.wood), earth=tint(theme.soil), moss=tint(theme.grass), leaf=tint(theme.leaf);
  const rock=tint(theme.rock), rose=tint(theme.flower), ink=tint(colors['234b73']);
  const glass=tint(theme.sky,{metalness:.11,roughness:.07,transparent:true,opacity:.78,depthWrite:false});
  const shade=own(materials,new THREE.MeshBasicMaterial({map:shadeMap,color:colors['234b73'],transparent:true,opacity:.72,depthWrite:false}));
  const plane=own(geometries,new THREE.PlaneGeometry(1,1));
  const river=['hop','sail','build','aim'].includes(action);
  const sky=own(materials,backdrop(theme,river));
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
  const clouds=[];
  let rotor;
  function groveModel(source,x,y,z,height,angle) {
    const view=source.clone(true);
    const bounds=new THREE.Box3().setFromObject(view);
    view.scale.setScalar(height/(bounds.max.y-bounds.min.y));
    view.position.set(x,y,z);
    view.rotation.y=angle;
    set.add(view);
    return view;
  }
  function scenery() {
    set.clear();
    clouds.length=0;
    for(let i=0;i<4;i++){
      const cloud=group(set,width*(.11+.29*i),height*(.948-.036*(i%2)),-347);
      clouds.push(cloud);
      for(let j=0;j<3;j++) ellipse(cloud,mist,(j-1)*.08*height,0,0,.101*height,(j===1?.052:.028)*height,.04*height);
    }
    for(let i=0;i<8;i++){
      const x=(i-.13)/7*width;
      const radius=width*.16;
      part(set,hill,i%2?leaf:earth,x,height*.79,-210,radius,height*(.109+.055*Math.cos(i*2.63)),76);
    }
    ellipse(set,wood,width*.5,height*.759,-98,width*.696,height*.043,123);
    ellipse(set,moss,width*.5,height*.789,-76,width*.69,height*.041,128);
    for(const side of [-1,1]){
      const x=side<0?0:width;
      for(let j=0;j<3;j++){
        const r=(.041+.021*(j%2))*height;
        const px=x-side*(.135+.137*j)*width;
        const py=height*(.713-.035*(j%2));
        ellipse(set,rock,px,py,-3,r,r*.504,r*.539);
        ellipse(set,moss,px,py+r*.266,4,r*.925,r*.347,r*.554);
        for(let k=0;k<4;k++){
          ellipse(set,leaf,px+(k-2)*r*.208,py+r*.739,27,r*.112,r*(.64-.087*k),r*.156).rotation.z=(2-k)*.373;
        }
      }
      if(river) for(let j=1;j<4;j++) {
        const px=x-side*width*(.056+.142*j), py=height*(.083+.049*(j%2));
        const r=Math.min(height*.069,width*.065);
        ellipse(set,leaf,px,py,86,r,r*.256,r*.685);
        if(j%2) for(let k=0;k<7;k++){
          const a=k*Math.PI/3.5;
          ellipse(set,rose,px+Math.cos(a)*r*.28,py+r*.201+Math.sin(a)*r*.075,90+Math.sin(a)*r*.134,r*.15,r*.25,r*.116).rotation.z=-Math.cos(a)*.91;
        }
      }
      groveModel(assets.vistas[1] || assets.tree.scene,x-side*width*.057,height*.74,65,height*.29,-2.85+side*.43);
      if(side===1 && assets.vistas[0]){
        const tower=groveModel(assets.vistas[0],width*.77,height*.785,96,Math.min(width*.181,height*.205),-2.87);
        rotor=tower.getObjectByName('WindmillRotor');
      }
      for(let i=0;i<5;i++) {
        const r=height*(.043+.035*Math.cos(i*1.68)**2);
        ellipse(set,i%3?leaf:moss,x-side*i*width*.044,height*.81,i*4+82,r,r*.86,r*.7);
      }
      // Flowering grass banks under the performers.
      const edge=Math.min(width*.192,height*.47);
      ellipse(set,earth,x,base-.168*height,300,edge,height*.24,108);
      ellipse(set,moss,x,base-.036*height,324,edge,height*.11,109);
      for(let i=0;i<6;i++){
        const px=x-side*(.018+.034*i)*edge, py=base+.055*height+i%3*.023*height;
        ellipse(set,i%2?leaf:moss,px,py,421,unit*.042,unit*.136,unit*.036).rotation.z=side*(i-.5)*.29;
        if(i%3===0){
          for(let j=0;j<6;j++) ellipse(set,i?cream:rose,px+Math.cos(j*1.047)*unit*.048,py+unit*(.13+Math.sin(j*1.047)*.048),440,unit*.04,unit*.04,unit*.02);
          ellipse(set,gold,px,py+unit*.13,445,unit*.034,unit*.034,unit*.022);
        }
      }
    }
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
      part(pedestal,cylinder,wood,0,-h*.077,0,w*.89,h*.126,h*.774);
      part(pedestal,cylinder,gold,0,h*.037,0,w*.918,h*.054,h*.801);
      part(pedestal,cylinder,cream,0,h*.122,0,w*.945,h*.072,h*.817);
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
    if(!train && !lantern) for(const d of [-1,1]) ellipse(body,gold,d*w*.867,h*.724,16,3.2,3.2,3.2);
    return {body};
  }

  function releaseClues() {
    for(const item of buttons) item.clue?.dispose();
  }
  function layout(){
    const bounds=view.getBoundingClientRect();
    if(!bounds.width || !bounds.height) return;
    width=bounds.width;
    height=bounds.height;
    renderer.setSize(width,height);
    camera.right=width;
    camera.top=height;
    camera.updateProjectionMatrix();
    unit=Math.min(width*.157,height*.355);
    base=Math.max(25,height*.129);
    scenery();
    releaseClues();
    surfaces.clear();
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
    measure=false;
  }
  const resize=new ResizeObserver(()=>{measure=true;});
  resize.observe(view);
  const scan=()=>{
    resize.disconnect();
    resize.observe(view);
    for(const node of root.querySelectorAll('[data-choice-id],[data-teaching-target],.campaign-stage-content')) resize.observe(node);
    measure=true;
  };
  const changes=new MutationObserver(scan);
  const onMedia=()=>{measure=true;};
  root.addEventListener('load',onMedia,true);
  root.addEventListener('error',onMedia,true);
  changes.observe(root.querySelector('.campaign-stage-content'),{attributes:true,childList:true,subtree:true,attributeFilter:['class','data-choice-id','aria-current']});
  changes.observe(root,{attributes:true,attributeFilter:['data-motion-key','data-paused','data-reduced-motion','data-chosen']});
  scan();
  let last=0;
  function render(now, paused, reduced, dirty) {
    if(!measure && !dirty && (paused || reduced || now-last<1000/40)) { if(paused || reduced) last=now; return; }
    const dt=paused||reduced||!last ? 0 : Math.min(.09,(now-last)/1000);
    last=now;
    if(measure) layout();
    if(!width||!height) return;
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
    if(rotor) rotor.rotation.z=-.53*time;
    clouds.forEach((cloud,i)=>{cloud.position.x=width*(.11+.29*i)+Math.sin(time*.23+i)*width*.043;});
    const fraction=accepted ? reduced?1:Math.min(1,age/.63) : 0;
    const smooth=fraction*fraction*(3-2*fraction);
    const leap=4*fraction*(1-fraction);
    const cross=['hop','climb','sail','deliver'].includes(action);
    const start=Math.min(.093*width,.223*height);
    const carry=accepted && ['route','deliver','place','build','couple','change'].includes(action);
    const destX=chosen ? chosen.x-(chosen.width*.268) : start;
    const destY=chosen ? chosen.y+chosen.height*(chosen.clue?.377:.06) : base;
    const reach=cross && accepted ? smooth : 0;
    const x=start+(destX-start)*reach;
    const y=base+(destY-base)*reach;
    const jump=action==='sail'?0:unit*(cross?1.04:.37)*leap;
    const landingSize=Math.max(.39,Math.min(.79,(height-destY)/unit*.9));
    const scale=unit*(1-(1-landingSize)*reach)/hero.height;
    const compress=reduced?0:accepted&&age>.63&&age<.88 ? Math.sin((age-.63)*Math.PI/.25)*.124 : -leap*.083;
    hero.model.position.set(x,y+jump,450);
    raft.position.set(x,y,232);
    raft.scale.setScalar(unit);
    raft.rotation.z=reduced ? 0 : Math.sin(time*3.2)*.055;
    hero.model.rotation.set(.095,.54+leap*.73,action==='sail'?raft.rotation.z:-.142*leap);
    hero.model.scale.set(scale*(1+compress*.5),scale*(1-compress),scale);
    shadow.position.set(x,y,196);
    shadow.scale.set(unit*(.96-.45*leap),unit*.182,1);
    hero.mixer.update(dt);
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
    }
    parcel.visible=Boolean(carry && fraction<1 && !reduced);
    parcel.position.set(start+(destX-start)*smooth,base+unit*.44+(destY-base-unit*.44)*smooth+unit*leap,650);
    parcel.rotation.z=-smooth*Math.PI*2;
    parcel.scale.setScalar(unit/136);
    sparks.forEach((star,i)=>{
      const t=(age-.51)/.59;
      star.visible=Boolean(accepted && !reduced && t>0 && t<1);
      if(!star.visible) return;
      const a=i*Math.PI/7;
      star.position.set(destX+Math.cos(a)*unit*t,destY+unit*(Math.sin(a)*t+.692*t-.624*t*t),760);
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
      a.mixer.stopAllAction();
      a.model.traverse(o=>o.skeleton?.dispose());
    }
    materials.forEach(m=>m.dispose());
    geometries.forEach(g=>g.dispose());
    scene.clear();
  }};
}
