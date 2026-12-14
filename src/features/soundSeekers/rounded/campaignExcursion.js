import { makeFestival, makeStation } from './campaignStations.js';
import { createBath } from './campaignBath.js';
import { stream } from './campaignLandscapeLight.js';
import * as THREE from 'three';
import { craft, paint as c, releaseCraft } from './campaignCraft.js';
import { campaignWalkRate } from './campaignActing.js';
import { courseFor, tripStart, tripStep, tripAction, gate } from './campaignTrips.js';

const half=Math.PI/2;
const laneWidth=2.42;
function vehicle(kind){
  const {box,ring,disc,thread,turned,star,finish}=craft();
  if(kind==='rail'){
    for(const side of [-1,1]){
      for(const end of [-1,1]){
        const x=side*.73,z=end*.66;
        disc(c.denim,x,.275,z,.275,.17,.275,0,0,half);
        disc(c.honey,x+side*.1,.275,z,.106,.07,.1,0,0,half);
      }
      for(let i=0;i<3;i++)box(i===2?c.copper:c.wood,side*(.65+i*.054),.56+i*.18,0,.135,.176,2,.04,0,0,-side*.22);
      box(c.wood,.0,.69,side*.97,1.51,.63,.14);
      box(c['wood-light'],0,1,side*.97,1.62,.1,.15);
      for(const end of [-1,1])box(c.denim,side*.76,.7,end*.85,.12,.68,.17,.02,0,0,-side*.22);
    }
    star(c.gold,0,.7,1.05,.215);
    box(c.cocoa,0,.39,0,1.42,.18,1.9);
  }else{
    turned(c.teal,0,0,0,[[0,.02],[.45,.02],[.77,.26],[.87,.56],[.83,.6],[.765,.55],[.6,.22],[0,.2]],1.85);
    turned(c.honey,0,.53,0,[[.83,0],[.9,.045],[.89,.12],[.79,.12],[.78,.05]],1.85);
    box(c.wood,0,.3,0,1.18,.07,1.6);
    for(const side of [-1,1]){
      const x=side*.81;
      thread(c.cocoa,.042,[[x,.6,.42],[x*1.35,.45,.22],[x*1.73,.22,-.1],[x*2,.01,-.23]]);
      box(c.wood,x*2,.059,-.23,.57,.09,.34,.04,.07,.47*side,-side*.35);
    }
    ring(c.cream,0,.47,1.55,.21,.062);
  }
  return finish(kind+' carriage');
}

function makeDuckling(){
  const {oval,finish}=craft();
  oval(c.gold,0,.36,0,.37,.33,.44);
  oval(c.gold,0,.76,.12,.359,.33,.34);
  for(const s of [-1,1]){
    oval(c.honey,s*.331,.4,-.092,.11,.17,.29,-.24);
    oval(c.cocoa,s*.151,.808,.419,.052,.073,.046);
    oval(c.cream,s*.155,.828,.459,.019,.027,.015);
    oval(c.copper,s*.146,.074,.126,.13,.066,.19);
  }
  oval(c.copper,0,.694,.46,.186,.076,.153);
  oval(c.honey,0,1.063,.1,.063,.11,.083,-.69);
  return finish('Lost duckling');
}

function device(kind,theme){
  const {box,ring,oval,disc,star,finish}=craft();
  if(kind==='mirror'){
    ring(c.honey,0,0,0,.72,.083);
    disc(c.cloud,0,0,0,.68,.11,.68,half);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      oval(i%2?c.gold:c.cream,Math.sin(a)*.81,Math.cos(a)*.81,0,.084,.084,.074);
    }
    box(c.gold,0,.47,.09,.09,1.08,.07);
    star(c.cream,0,.03,.16,.18);
  }else{
    ring(c.copper,0,0,0,.55,.18);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      box(i===0?c.gold:c.honey,Math.sin(a)*.69,Math.cos(a)*.69,0,.21,.32,.22,.04,0,0,-a);
    }
    for(let i=0;i<3;i++)box(theme.wood,0,0,0,.12,1.07,.14,.02,0,0,i*Math.PI/3);
    disc(c.denim,0,0,.12,.21,.18,.21,half);
  }
  return finish(kind+' driver',.37,.21);
}

function trackKit(course,theme,scene,assets,low){
  const {seed,kind,stations}=course;
  const end=stations.length*8;
  const rail=kind==='rail',boat=kind==='boat',sky=kind==='sky',bridge=kind==='bridge';
  const valley=kind==='burrow'||kind==='climb'||kind==='dig';
  const moon=seed>20;
  const bend=d=>1.69*Math.sin(.196*d+seed*1.57)+.97*Math.sin(.35*seed+d*.119);
  const grade=d=>boat?0:sky||kind==='climb'?d*.112:rail?Math.sin(d*.25+seed)*.4:0;
  const xAt=(d,lane=0)=>bend(d)+laneWidth*lane;
  const set=craft(), water=boat||bridge||kind==='rescue';
  const {oval,ring,box,disc,thread}=set;
  const bed=sky?theme.ridge:water?theme.water:theme.grass;
  const back=moon?theme.sky:theme.fog;
  scene.fog=new THREE.Fog(back,14,low?41:60);
  const bg=new THREE.Mesh(new THREE.SphereGeometry(110,36,20),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    uniforms:{sky:{value:new THREE.Color(theme.sky)},horizon:{value:new THREE.Color(back)}},
    vertexShader:'varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 dir;uniform vec3 sky,horizon; void main(){vec3 n=normalize(dir); float rim=pow(max(0.,dot(n,normalize(vec3(.5,.3,-1.)))),48.); gl_FragColor=vec4(mix(horizon,sky,smoothstep(-.03,.68,n.y))+rim*.26,1.);\n#include <colorspace_fragment>\n}'
  }));
  scene.add(bg);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(156,170).rotateX(-half),
    new THREE.MeshStandardMaterial({color:bed,roughness:water?.42:.93}));
  floor.position.set(0,sky?-8:water?-.22:-.52,-end*.5);
  scene.add(floor);
  const clock={value:0},foot={value:new THREE.Vector2()};
  if(water) stream(floor.material,{width:156,from:-85,to:85,axis:'x'},theme,clock,foot);
  // Two banks follow the travelled curve. A continuous ribbon avoids the
  // beaded appearance and erratic contact of a line of intersecting mounds.
  const bankGeometry=new THREE.BufferGeometry(), points=[], tints=[], triangles=[];
  const green=new THREE.Color(theme.grass), leaf=new THREE.Color(theme.leaf), soil=new THREE.Color(theme.soil);
  const edge=(d,s)=>(water?5.24:4.23)+.33*Math.sin(d*.46+seed+s)+.29*Math.sin(d*.9+seed*s);
  for(const side of [-1,1]){
    if(!sky)for(let i=0;i<=(end+24)*2;i++){
      const d=i*.5-8;
      const rise=grade(d),edgeX=edge(d,side),curve=xAt(d),phase=seed+side*d;
      const high=1.75+.59*Math.cos(phase*.49);
      const section=[[0,-1.18,soil],[.09,-.12,soil],[.21,.085,leaf],[.61,.21,green],[1.7,.39,green],[3.8,high,leaf],[8,high+.4,green],[20,1.27,leaf]];
      for(let j=0;j<section.length;j++){
        const [u,h,color]=section[j],k=points.length/3;
        points.push(curve+(edgeX+u)*side,rise+h,-d);
        const value=(.85+.12*Math.sin(.77*phase+j*.73))*(j<3?.69:1);
        tints.push(color.r*value,color.g*value,color.b*value);
        const m=section.length;
        if(i>0 && j>0) triangles.push(...side>0?[k-m-1,k-m,k,k,k-1,k-m-1]:[k,k-m,k-m-1,k-m-1,k-1,k]);
      }
    }
    // Vary depth, massing, slope and palette from one bank to the other.
    for(let i=0;i<Math.ceil((end+30)/5);i++){
      const d=5*i-5+side*1.5,x=xAt(d)+side*(14+2.5*Math.sin(i+side*seed)),y=grade(d);
      oval(i%2?theme.ridge:theme.soil,x+side*7,y-2,-d,9,8+4*Math.sin(i*.8+seed),7);
      if(!sky && i%2===0 && d<end+13){
        const copy=assets.tree.scene.clone(true);
        const h=new THREE.Box3().setFromObject(copy).getSize(new THREE.Vector3()).y;
        copy.scale.multiplyScalar((5.7+1.8*Math.cos(i+side*seed))/Math.max(.001,h));
        const base=new THREE.Box3().setFromObject(copy).min.y;
        copy.position.set(xAt(d)+side*(edge(d,side)+2.12),y+.32-base,-d);
        copy.rotation.y=i*1.22;scene.add(copy);
      }
      if(sky){
        const cloud=moon?c.lilac:c.cloud;
        for(let j=0;j<4;j++)oval(cloud,x+side*j,y-3+Math.cos(d+j)*.72,-d+j*.82,3.7,1.8,2.47);
      }
    }
    if(sky)continue;
    for(let d=-4;d<end+9;d+=1.42){
      const x=xAt(d)+side*(edge(d,side)+.43),y=grade(d),t=d+seed*side;
      if(valley && Math.cos(t)>.08){
        const h=1.45+.88*Math.sin(d*2);
        oval(theme.rock,x+side*.74,y+.21,-d,1.19,h,1.3,0,.5,.21);
        oval(theme.leaf,x+side*.5,y+h*.92,-d,.93,h*.33,1.14);
      }
      if(!low && Math.sin(t*1.82)>.11){
        const color=theme.petals[Math.abs(Math.floor(t))%theme.petals.length];
        for(let b=-1;b<=1;b++){
          const stem=x+.18*b,top=y+.57+.21*Math.cos(t*(b+.5)),z=-d+.26*b;
          disc(theme.leaf,stem,(y+top)/2,z,.019,top-y,.019);
          oval(theme.leaf,stem+.069,y+.31,z,.07,.19,.071,0,0,-.72);
          if(water && Math.sin(t)>.15)oval(c.copper,stem,top+.1,z,.056,.19,.054);
          else{
            for(let j=0;j<5;j++)oval(color,stem+.08*Math.sin(j*1.257),top,z+.08*Math.cos(j*1.257),.067,.059,.072);
            oval(theme.pollen,stem,top+.044,z,.065,.058,.063);
          }
        }
      }
      if(water && Math.sin(t*.71)>.15){
        const u=x-side*(.91+.32*Math.sin(t));
        oval(theme.leaf,u,-.207,-d,.36,.038,.31);
        if(Math.sin(t*3)>.2){
          for(let j=0;j<5;j++)oval(c.cream,u+.08*Math.sin(j*1.257),-.12,-d+.08*Math.cos(j*1.257),.08,.11,.08);
          oval(c.gold,u,-.048,-d,.065,.064,.066);
        }
      }
    }
  }
  if(sky){
    oval(theme.rock,xAt(end)+2,grade(end)-1.94,-end-9,4.6,2.07,4.2);
    oval(theme.leaf,xAt(end)+2,grade(end)-.11,-end-9,4.53,.25,4.14);
  }
  if(!sky){
    const d=end+13;
    oval(theme.leaf,xAt(d),grade(d)-1.25,-d,20,2.56,4.7);
    oval(theme.ridge,xAt(d)-8,grade(d)-3,-d-5,16,10,6.9);
    oval(theme.ridge,xAt(d)+9,grade(d)-2,-d-6,16,8.3,7.8);
    oval(theme.grass,xAt(end)+2,grade(end)-1.14,-end-9,5.25,1.33,4.76);
  }
  let banks;
  if(!sky){
    bankGeometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    bankGeometry.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
    bankGeometry.setIndex(triangles);bankGeometry.computeVertexNormals();
    banks=new THREE.Mesh(bankGeometry,new THREE.MeshStandardMaterial({vertexColors:true}));
    scene.add(banks);
  }
  function sunPatches(mesh){
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 grove;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrove=position;');
      shader.fragmentShader='varying vec3 grove;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=grove.xz+grove.y*.37;
        float leaf=sin(1.1*p.x+sin(p.y*.9)+p.y*.35)+.55*cos(p.y*1.9-p.x*.51)+.37*sin(p.x*3.1+p.y*3.2);
        float opening=smoothstep(-1.4,.8,leaf);
        float grain=sin(p.y*41.+sin(p.x*1.79)+.79*sin(p.y*30.5));
        diffuseColor.rgb*=mix(vec3(.49,.64,.78),vec3(1.09,1.015,.94),opening)*(.98+.043*grain);
      `);
    };
  }
  let ribbon;
  // Follow terrain with a continuous textured ribbon to keep feet grounded.
  if(!boat && !sky){
    const position=[],color=[],index=[];
    const pigment=new THREE.Color(rail?theme.soil:sky?theme.ridge:bridge?theme.wood:theme.road);
    for(let i=0;i<=4*(end+15);i++){
      const d=i*.25-6;
      for(let j=0;j<11;j++){
        const side=j-5;
        const width=bridge?.79:1.07;
        const x=xAt(d)+side*width;
        position.push(x,grade(d)-.015-.058*Math.max(0,Math.abs(side)-4),-d);
        const value=(1-.26*(Math.abs(side)/5)**2)*(.97+.03*Math.sin(d*7+side*2));
        color.push(pigment.r*value,pigment.g*value,pigment.b*value);
        const k=i*11+j;
        if(i>0 && j<10 && !(bridge && d>17.24 && d<21.52))index.push(k-11,k-10,k,k-10,k+1,k);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();
    ribbon=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true}));
    ribbon.receiveShadow=true;scene.add(ribbon);
  }
  if(sky){
    for(let d=0;d<=end;d+=8){
      const x=xAt(d),y=grade(d);
      for(let i=0;i<3;i++){
        const scale=1-i*.22;
        oval(i%2?theme.rock:theme.ridge,x,y-1.2-i*.94,-d,5.39*scale,1.31,3.46*scale,.112);
      }
      oval(theme.leaf,x,y-.17,-d,5.28,.29,3.35,.112);
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const h=.59+.38*Math.sin(i*2+side);
        disc(i===1?c.cream:c.lilac,x+(3.62+.34*i)*side,y+h*.48,-d+i*.38,.28,h,.035,0,0,-side*.25);
      }
    }
  }
  if(rail||bridge){
    for(let d=-3;d<=end+5;d+=rail?.82:.65){
      const x=xAt(d),y=grade(d);
      if(bridge && d>17.2 && d<21.5)continue;
      box(Math.sin(d*10)>.4?theme.wood:c.wood,x,y-.04,-d,8,.15,.61,.035,Math.atan((grade(d+.1)-grade(d))/.1));
      if(bridge && !low)for(const side of [-1,1])disc(c.copper,x+side*3.17,y+.04,-d,.06,.019);
      if(bridge && Math.round(d*4)%5===0){
        for (const side of [-1,1])disc(c.wood,x+side*3.75,y+.27,-d,.11,.9,.118);
      }
    }
    if(rail)for(const l of [-1,0,1])for(const side of [-1,1]){
      const path=Array.from({length:end+7},(_,i)=>[xAt(i-2,l)+side*.71,grade(i-2)+.067,2-i]);
      thread(c['stone-deep'],.062,path);
    }
    if(bridge)for(const side of [-1,1])thread(c.cream,.046,Array.from({length:end+5},(_,i)=>[xAt(i)+3.74*side,.56+.092*Math.sin(i*2),-i]));
  }
  if (kind==='burrow'||kind==='dig'){
    for(let i=0;i<3;i++){
      const d=8+i*10;
      ring(theme.rock,xAt(d),-.42,-d,5.7,1.24,.96);
      for(let j=0;j<8;j++){
        const a=Math.PI*j/7;
        oval(theme.grass,xAt(d)+5.8*Math.cos(a),5.6*Math.sin(a),-d+.83,.96,.86,1.17);
      }
    }
  }
  if(kind==='garden')for(const t of stations){
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const x=xAt(t.distance)+side*4.42,y=.25,z=-t.distance+1.4*j;
      box(theme.soil,x,.09,z,1.3,.4,1.48);
      for(const k of [-1,1])oval(theme.leaf,x+.15*k,y+.32,z,.18,.45,.12,0,0,-k*.66);
    }
  }
  const terrain=set.finish(course.name);
  terrain.receiveShadow=true;scene.add(terrain);
  for(const mesh of [terrain,ribbon,banks])if(mesh)sunPatches(mesh);
  const keeper=assets.vistas[0]?.clone(true);
  if(keeper){
    const h=new THREE.Box3().setFromObject(keeper).getSize(new THREE.Vector3()).y;
    keeper.scale.multiplyScalar(9/h);
    const sole=new THREE.Box3().setFromObject(keeper).min.y;
    keeper.position.set(xAt(end)+2,grade(end)+.03-sole,-end-9);
    scene.add(keeper);
  }
  return {end,xAt,grade,clock,foot,terrain,bg,floor,banks,ribbon};
}

function shadow(texture,w){
  const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,color:c.denim,opacity:.91,depthWrite:false});
  return new THREE.Mesh(new THREE.PlaneGeometry(w,w).rotateX(-half),mat);
}

export function createExcursion({renderer,hero,heroActor,scene,settings,stage,theme,assets,shadeMap,furniture,companion,action,mixer,callbacks}) {
  const course=courseFor(stage), state=tripStart(course,settings.ids);
  if(settings.celebration && settings.completed.every(Boolean) && (course.seed===1||course.finale)){
    state.index=course.stations.length;
    state.lateral=course.stations.at(-1).lane;
    state.distance=course.stations.at(-1).distance;
  }
  const {kind,stations}=course,ride=kind==='boat'||kind==='rail';
  const journey=new THREE.Scene(), camera=new THREE.PerspectiveCamera(44,1,.1,135);
  let simple=settings.low;
  let kit;
  function replaceScenery(){
    if(kit){
      for(const part of [kit.terrain,kit.bg,kit.floor,kit.banks,kit.ribbon])if(part)releaseCraft(part);
      // The tree and vista clones borrow cached meshes from the main world.
      for(const clone of kit.copies)clone.removeFromParent();
    }
    if(disposed)return;
    const prior=new Set(journey.children);
    kit=trackKit(course,theme,journey,assets,simple);
    kit.copies=journey.children.filter(part=>!prior.has(part));
  }
  let disposed=false;
  replaceScenery();
  const {grade,xAt,end}=kit;
  const built=[];
  const add=(mesh,x=0,y=0,z=0)=>{
    mesh.position.set(x,y,z);journey.add(mesh);built.push(mesh);return mesh;
  };
  const light=new THREE.DirectionalLight(theme.light,2.22);
  light.position.set(-6,11,7);
  const rim=new THREE.DirectionalLight(theme.rim,1.53);
  rim.position.set(7,4,-6);
  journey.add(light,rim,new THREE.HemisphereLight(theme.fill,theme.ambient,1.85));
  const input={x:0,z:0};
  const parked=[hero,companion?.model].filter(Boolean).map(model=>({model,at:model.position.clone(),q:model.quaternion.clone()}));
  const twist=hero.children[0].rotation.y;
  hero.children[0].rotation.y=0;
  journey.add(hero);
  const partner=companion?.model;
  let palShade;
  if(partner){
    journey.add(partner);
    partner.rotation.set(0,stations.at(-1).lane<0?-.52:.52,0);
    partner.position.set(xAt(end)-(stations.at(-1).lane<0?-2.27:2.27),grade(end+2.34)+(kind==='rail'?.135:.015),-end-2.34);
    if (kind==='boat'||kind==='sky') {
      const island=craft();
      island.oval(theme.rock,0,-.35,0,2.06,.58,1.58);
      island.oval(theme.grass,0,-.12,0,2.02,.36,1.53);
      add(island.finish('Landing'),partner.position.x,partner.position.y-.25,partner.position.z);
    }
    if(kind==='bridge')partner.position.set(xAt(end)-2.63,grade(end)+.044,-end-.63);
    palShade=add(shadow(shadeMap,3.1),partner.position.x,partner.position.y+.025,partner.position.z);
  }
  const bath=partner && kind==='bridge'?createBath(journey,xAt(end)-.28,grade(end)+.044,-end-.59,partner,settings.reduced,hero):null;
  let focus=settings.celebration?1:0;
  const offsetFor=station=>station.lane===0?1.91:-Math.sign(station.lane)*1.92;
  const targetX=station=>xAt(station.distance,station.lane)+offsetFor(station);
  const buddy=course.seed===10?makeDuckling():null;
  const chick=buddy?add(buddy):null;
  const chickShade=buddy?add(shadow(shadeMap,1.92)):null;
  const castShade=add(shadow(shadeMap,ride?4.62:3.18));
  const tubShade=bath?add(shadow(shadeMap,4.65),xAt(end)-.28,grade(end)+.058,-end-.59):null;
  if(tubShade)tubShade.scale.z=.92;
  const boat=ride?add(vehicle(kind)):null;
  const marker=craft();
  for(let i=0;i<3;i++) {
    const x=(i-1)*.4;
    marker.star(i===1?c.gold:c.cream,x,i===1?.29:.08,0,i===1?.39:.2);
  }
  const crest=add(marker.finish('Follow these stars'));
  const gold=craft();
  gold.disc(c.copper,0,0,0,.39,.09,.39,half);
  gold.disc(c.gold,0,0,.05,.34,.055,.34,half);
  gold.star(c.cream,0,0,.105,.19);
  const secret=add(gold.finish('Hidden coin'),xAt(12,course.stations[1].lane>0?-1:1),grade(12)+1.16,-12);
  const route=craft();
  route.oval(c.gold,0,0,0,.11,.04,.15);
  const dots=route.finish('Footlights');
  const lights=new THREE.InstancedMesh(dots.geometry,dots.material,16),pose=new THREE.Object3D();
  lights.frustumCulled=false;
  add(lights);
  const planks=[];
  for(const point of stations){
    const d=point.distance,x=xAt(d,point.lane),y=grade(d);
    const stamp=craft();
    stamp.ring(c.honey,0,0,0,.91,.071,1,half);
    stamp.ring(c.cream,0,0,0,.77,.035,1,half);
    const dock=add(stamp.finish('Stop '+point.index),x,y+(kind==='boat'?-.165:kind==='sky'?.176:.098),-d);
    dock.rotation.x=kind==='sky'||kind==='climb'?.112:0;
    planks.push(dock);
  }
  const reward=craft();
  reward.star(c.gold,0,0,0,.6);
  reward.ring(c.cream,0,0,.01,.85,.055);
  const prize=add(reward.finish('Journey star'),xAt(end,stations.at(-1).lane),grade(end)+2.94,-end);
  const machine=kind==='mirror'||kind==='gear'? add(device(kind,theme)):null;
  const effects=craft();
  effects.oval(kind==='dig'?c.cream:theme.sky,0,0,0,.09,.105,.085);
  const speck=effects.finish('Droplets');
  const burst=new THREE.InstancedMesh(speck.geometry,speck.material,30);
  burst.frustumCulled=false;add(burst);
  const stationArt=makeStation(course,theme,add);
  const festival=makeFestival(course,theme,add,end,xAt(end),grade(end));
  const stopAt=new THREE.Vector3();
  // Geometry returned by the campaign prop builder shares the world materials.
  // Release only the geometry generated specially for this excursion.
  const cargo=furniture.prop({kind:course.cargo,x:0,z:0,size:.52,lift:0,installed:false},assets);
  const soap=kind==='bridge'?furniture.prop({kind:'soap',x:0,z:0,size:.63,lift:0,installed:false},assets):null;
  const jobs=stations.map((station,i)=>{
    const stationKind=kind==='garden'?['seed','pot','flower','flower','basket'][i%5]
      : kind==='dig'?['rock','stone','shell','rock','gem'][i%5]
      : kind==='rescue'&&i>0?'nest':kind==='bridge'?['bucket','plank','bucket','soap','lantern'][i]:course.cargo;
    const model=furniture.prop({kind:stationKind,x:0,z:0,size:1.25,lift:0,filled:kind==='bridge'&&i===2,installed:false},assets);
    const landing=station.distance+1.29;
    const level=grade(landing)+(kind==='bridge'?.04:kind==='sky'?.055:kind==='rail'?.14:0);
    const at=targetX(station);
    model.position.set(at,level,-landing);
    const base=new THREE.Box3().setFromObject(model).min.y;
    model.position.y+=level-base;
    if(kind==='boat'){
      const raft=craft();
      for(let k=-2;k<=2;k++)raft.box(k%2?c.wood:c.honey,.29*k,-.13,0,.285,.26,1.33);
      model.userData.raft=add(raft.finish('Floating plinth'),at,level,-landing);
    }
    journey.add(model);
    return model;
  });
  const gap=craft();
  for(let i=0;i<7;i++){
    const d=17.44+i*.61;
    gap.box(i%2?c.honey:c.wood,xAt(d),-.04,-d,7.96,.16,.54,.05);
  }
  const crossing=add(gap.finish('Root crossing'));
  const restore=()=>{for(const {model,at,q} of parked){scene.add(model);model.position.copy(at);model.quaternion.copy(q);}};
  let last=0, time=0,dirty=true,lastHint='',splash=0,signature='',paused=false;
  const size=new THREE.Vector2(),sprayFrom=new THREE.Vector3();
  function stamp(id){
    const event={id,kind:'outing',stageId:stage.id};
    callbacks.discovery?.(event);
    callbacks.song?.(id==='hideaway'?[784,1046,1318]:state.index===stations.length?[523,659,784,1046]:[392,523+state.index*24]);
    splash=bath && state.index===stations.length?0:1;
    sprayFrom.copy(hero.position);
  }
  function hud(){
    const task=gate(state,course);
    const cue=task.done?(bath?'Splish, splash, Muddy!':course.finale?'You lit the festival arch!':'Side trip complete!'):task.hint;
    const label=task.done?'Done':!task.ready?(state.assist?'Following the trail':'Guide me'):!task.aligned?
      (kind==='mirror'?'Turn mirror':'Turn cog')+' · '+state.tune+'/'+task.turns:task.target.action;
    const hint=cue+label+state.index+state.secret;
    if(hint!==lastHint){
      callbacks.trip?.({index:state.index,action:label,hint:state.assist&&!task.ready?'Tap again to stop.':cue,secret:state.secret,done:task.done});
      lastHint=hint;
    }
  }
  function act(){
    if (paused || disposed)return;
    const event=tripAction(state,course);
    if (event==='turn')callbacks.song?.([330+state.tune*110]);
    else if (event?.startsWith('outdoor-'))stamp(event);
    hud();
    dirty=true;
  }
  function jump(){
    if (ride || state.airborne || paused || disposed || state.index===stations.length)return;
    state.airborne=.76;callbacks.spring?.();dirty=true;
  }
  function step(dt){
    const event=tripStep(state,course,input,dt);
    if (event)stamp(event);
  }
  function move(x,z,tap,tapOnly){
    input.x=x;input.z=z;
    if(tap && !paused)for(let i=0;i<6;i++)step(1/60);
    if(tapOnly)input.x=input.z=0;
    dirty=true;
  }
  function render(now,frozen,gentle,changed){
    if (disposed)return;
    paused=frozen;
    const elapsed=frozen||!last?0:Math.min(.22,Math.max(0,(now-last)/1000));last=now;
    if(!dirty&&!changed&&(frozen || (gentle && !input.x&&!input.z&&!state.assist&&Math.abs(state.vx)+Math.abs(state.velocity)<.015&&!state.airborne)))return;
    dirty=false;
    const steps=Math.ceil(elapsed*60);
    for(let i=0;i<steps;i++)step(elapsed/steps);
    time+=elapsed;
    const {index,distance:d,lateral:l}=state;
    const task=gate(state,course),anim=gentle?0:time;
    hud();
    const y=grade(d),x=xAt(d,l);
    const bearing=Math.atan2(xAt(d+.05)-xAt(d-.05),-.1);
    const speed=task.done?0:Math.hypot(state.velocity,state.vx*laneWidth);
    if(boat){
      boat.position.set(x,y+(kind==='boat'?-.23+.045*Math.sin(anim*2):.087),-d);
      boat.rotation.set(Math.atan((grade(d+.1)-grade(d))/.1),bearing-Math.PI,kind==='boat'?Math.sin(anim*1.7)*.045:0);
    }
    const raise=ride?(kind==='rail'?.486:.355):kind==='bridge'?.033:kind==='sky'?.104:0;
    if(kind==='boat'){
      boat.rotation.x=.035*Math.sin(anim*2.6);
      const job=jobs[index];
      if(job?.userData.raft){
        const wave=.03*Math.sin(anim*2+1);
        job.userData.raft.position.y=wave;
        if(!('anchor' in job.userData))job.userData.anchor=job.position.y;
        job.position.y=job.userData.anchor+wave;
      }
    }
    hero.position.set(x,(boat?boat.position.y:y)+raise+state.lift+.018,-d);
    const desired=task.done?(bath?-.91:stations.at(-1).lane<0?.46:-.46):ride?bearing:Math.abs(state.vx)>.1||Math.abs(state.velocity)>.2?Math.atan2(state.vx*laneWidth,-state.velocity):Math.PI;
    if(settings.celebration && time<.1)hero.rotation.y=desired;
    hero.rotation.y+=Math.atan2(Math.sin(desired-hero.rotation.y),Math.cos(desired-hero.rotation.y))*(gentle?1:1-Math.exp(-elapsed*13));
    castShade.position.set(x,(kind==='boat'?-.18:kind==='rail'?y+.15:y)+(kind==='boat'||kind==='rail'?0:kind==='sky'?.147:kind==='bridge'?.057:.024),-d);
    castShade.rotation.x=kind==='sky'||kind==='climb'?.112:0;
    if(ride)castShade.position.y=boat.position.y+(kind==='boat'?.348:.48);
    castShade.scale.setScalar((ride?.62:1)+state.lift*.12);
    const walk=!ride && speed>.25 && !state.lift;
    action(task.done?'Celebrate':walk?'Walk':'Idle');
    mixer.timeScale=walk?campaignWalkRate('bouncy',speed,1.1):1;
    if(!gentle)mixer.update(elapsed);
    const loaded=ride && index>0 && !task.done;
    if(loaded && !cargo.parent){
      boat.add(cargo);cargo.position.set(0,kind==='rail'?.96:.6,kind==='rail'?.84:1.04);
    }
    const carry=index>0 && !task.done && !ride && !machine;
    const inHand=soap && index===4?soap:cargo;
    if(carry && !inHand.parent)heroActor.grip.add(inHand);
    if(!loaded && (!carry || inHand!==cargo))cargo.removeFromParent();
    if(!carry)soap?.removeFromParent();
    heroActor.update(elapsed,{splash:bath?.splash,speed:walk?speed:0,carry,celebrate:task.done,lift:state.lift,verticalSpeed:state.airborne?Math.cos(state.airborne/.76*Math.PI)*-5:0,reduced:gentle,paused});
    if(partner){
      if(!gentle)companion.mixer.update(elapsed);
      companion.actor.update(elapsed,{welcome:task.done,celebrate:task.done,reduced:gentle,paused});
    }
    if (bath){
      palShade.visible=!task.done;
      bath(time,elapsed,task.done,gentle);
    }
    if(signature!==String(index)){
      signature=String(index);
      jobs.forEach((job,i)=>{
        job.visible=!stationArt && (i===index || (task.done && i===jobs.length-1 && kind!=='bridge'));
        if(job.userData.raft)job.userData.raft.visible=job.visible;
      });
      planks.forEach((part,i)=>{part.visible=i===index;});
    }
    if(chick){
      const rescued=index>=4;
      const path=rescued?d-1.33:33.56;
      const lane=rescued?Math.min(1.12,Math.max(-1.12,l)):stations[3].lane;
      chick.position.set(xAt(path,lane),.015+Math.abs(Math.sin(anim*(speed>0?9:2)))*.054,-path);
      chick.rotation.y=rescued && !task.done?Math.PI:.35;
      chick.rotation.z=Math.sin(anim*7)*.052;
      if(task.done)chick.position.set(xAt(end)-.18,chick.position.y,-end+.21);
      chickShade.position.set(chick.position.x,.024,chick.position.z);
    }
    secret.visible=!state.secret;
    secret.rotation.y=Math.sin(anim*2)*.9;
    crossing.visible=kind==='bridge' && index>=2;
    prize.visible=task.done && !bath;
    if(prize.visible && partner){
      prize.position.set((x+partner.position.x)/2,grade(d)+2.89,-d-.86);
      prize.scale.setScalar(course.finale?.73:.89);
    }
    prize.rotation.y=.35*Math.sin(anim*2);
    crest.visible=!task.done && !(machine && task.ready);
    if(machine)machine.visible=!task.done;
    if(!task.done){
      const target=task.target, tx=targetX(target);
      crest.position.set(tx,grade(target.distance)+(machine?3.49:2.26)+.16*Math.sin(anim*3),-target.distance-1.59);
      if(machine){
        machine.position.set(tx,grade(target.distance)+1.18,-target.distance-1.71);
        machine.rotation.z=(task.turns-state.tune)*Math.PI/4;
      }
      stopAt.set(tx,grade(target.distance),-target.distance-1.64);
      const dist=Math.max(0,target.distance-d);
      lights.count=dist<1.65?0:Math.round(dist*1.7);
      for(let i=0;i<lights.count;i++){
        const f=(i+.5)/lights.count,s=d+dist*f;
        pose.position.set(xAt(s,l+(target.lane-l)*f),grade(s)+.142,-s);
        pose.scale.setScalar(.72+.24*Math.sin(anim*3-i));pose.updateMatrix();lights.setMatrixAt(i,pose.matrix);
      }
      lights.instanceMatrix.needsUpdate=true;
    }else {
      lights.count=0;
      stopAt.set(targetX(stations.at(-1)),grade(end),-end-1.64);
    }
    stationArt?.({point:stopAt,index,task,anim,dt:elapsed,gentle,machine});
    festival?.(index,settings.completed.every(Boolean),anim);
    splash=gentle?0:Math.max(0,splash-elapsed*1.48);
    burst.count=splash?30:0;
    for(let i=0;i<burst.count;i++){
      const t=1-splash,a=i*2.4,v=t*(1+i%5*.29);
      pose.position.set(sprayFrom.x+Math.cos(a)*v,sprayFrom.y+.75+Math.sin(t*Math.PI)*(1.2+i%4*.3),sprayFrom.z+Math.sin(a)*v);
      pose.scale.setScalar(splash*1.32);pose.updateMatrix();burst.setMatrixAt(i,pose.matrix);
    }
    burst.instanceMatrix.needsUpdate=true;
    kit.clock.value=anim;
    kit.foot.value.set(x,-d);
    renderer.getSize(size);
    camera.aspect=Math.max(.1,size.x/size.y);
    camera.fov=44+Math.max(0,1-camera.aspect)*24;
    camera.updateProjectionMatrix();
    const offset=Math.max(0,.95-camera.aspect)*4;
    camera.position.set(xAt(d)+l*1.7,y+5.7+offset,-d+7.5+offset);
    camera.lookAt(xAt(d+2)+l*.82,y+1.07,-d-3.17);
    focus+=((task.done?1:0)-focus)*(gentle?1:1-Math.exp(-elapsed*3.6));
    if(focus>.001){
      const mid=(hero.position.x+(bath?xAt(end)-.28:partner?.position.x??xAt(end)))*.5;
      const far=Math.max(0,1.14-camera.aspect)*6.5+(course.finale?1.56:0);
      camera.position.lerp(new THREE.Vector3(mid+.48,y+3.24+far*.52,-d+(bath?6.22:8.86)+far),focus);
      camera.lookAt(new THREE.Vector3(xAt(d+2)+l*.82,y+1.07,-d-3.17).lerp(new THREE.Vector3(mid,y+1.37,-d-.74),focus));

    }
    kit.bg.position.copy(camera.position);
    renderer.render(journey,camera);
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    bath?.dispose();
    restore();
    hero.children[0].rotation.y=twist;
    cargo.removeFromParent();soap?.removeFromParent();
    for(const object of [cargo,soap,...jobs].filter(Boolean))furniture.releaseTransient(object);
    replaceScenery();
    for(const part of built)releaseCraft(part);
    lights.dispose();burst.dispose();journey.clear();
  }
  function stop(){
    input.x=input.z=state.vx=state.velocity=0;
    state.assist=false;dirty=true;
  }
  function configure(next){
    if(next.low===simple || disposed)return;
    simple=next.low;
    replaceScenery();
    dirty=true;
  }
  return {render,move,stop,act,jump,dispose,configure};
}
