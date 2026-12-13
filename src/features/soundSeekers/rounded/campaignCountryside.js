import * as THREE from 'three';
import { campaignTerrainHeight, segmentDistance } from './campaignWorldLayouts.js';
import { CAMPAIGN_GARDENS } from '../visual/visualTokens.js';

const tau = Math.PI * 2;

// Author each plant as a folded ribbon with colour from root to tip. Keep
// fine detail in a second draw so the simple scene retains whole flowers.
function patch() {
  const positions = [], colors = [], indices = [];
  function vertex(x, y, z, color, value = 1) {
    positions.push(x, y, z);
    colors.push(color.r * value, color.g * value, color.b * value);
  }
  function blade(x, y, z, angle, radius, width, height, color, value, cup = .5) {
    const i = positions.length / 3;
    const u = Math.cos(angle), v = Math.sin(angle);
    const mid = radius * .49;
    vertex(x, y, z, color, value * .43);
    vertex(x + mid*u - v*width, y + height*cup, z + mid*v + u*width, color, value);
    vertex(x + mid*u + v*width, y + height*cup, z + mid*v - u*width, color, value * .78);
    vertex(x + radius*u, y + height, z + radius*v, color, value * 1.32);
    indices.push(i,i+1,i+2,i+2,i+1,i+3);
  }
  function petal(x, y, z, angle, length, width, height, color) {
    const i=positions.length/3, u=Math.cos(angle), v=Math.sin(angle);
    vertex(x,y,z,color,.78);
    for (const [r,w,h] of [[.4,.8,.42],[.84,1,.8],[1,.52,1],[1,-.52,1],[.84,-1,.8],[.4,-.8,.42]]) {
      vertex(x+r*length*u-w*width*v,y+h*height,z+r*length*v+w*width*u,color,1.1+.16*r);
    }
    for(let j=1;j<6;j++) indices.push(i,i+j,i+j+1);
  }
  function flower(x, y, z, height, color, stem, pollen, rotation, petals) {
    blade(x, y, z, rotation, .025, .021, height, stem, .8);
    for (let j=0;j<petals;j++) {
      const angle = rotation + j*tau/petals;
      const h = .09 + .07*Math.cos(angle+1.2);
      petal(x,y+height,z,angle,.18,.058,h*.61,color);
    }
    for (let j=0;j<5;j++) blade(x,y+height+.035,z,j*tau/5,.073,.046,.035,pollen,1.32);
  }
  function build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }
  return {blade,flower,build};
}

// Distant scenery only, outside all playable bounds. A mesa has a stepped
// sandstone lip, a crag has a narrow peak, a meadow hill has a rolled crown.
function horizon(world, garden, random) {
  const positions=[], colors=[], indices=[];
  const profile = world === 'dino' ? [[1,0],[.8,.29],[.67,.35],[.52,.77],[.56,.85],[.47,.99],[0,1]]
    : world === 'moonwood' ? [[1,0],[.64,.4],[.52,.46],[.17,.88],[0,1]]
    : [[1,0],[.82,.44],[.59,.78],[.33,.96],[0,1]];
  const sides=16;
  for (let i=0;i<34;i++) {
    const a=i*tau/34, d=57+random()*13, height=7+random()*(world==='meadow'?10:18);
    const c=new THREE.Color(garden.ridge).lerp(new THREE.Color(garden.sky),random()*.26);
    const width=11+random()*7, lean=random()*.37;
    for (const [row,[radius,h]] of profile.entries()) for(let j=0;j<sides;j++) {
      const b=j*tau/sides, k=positions.length/3;
      const r=radius*width*(1+.084*Math.sin(i+3*b)+.03*Math.sin(7*b));
      positions.push(d*Math.cos(a)+r*Math.cos(b)+h*lean*width,h*height-1,d*Math.sin(a)+r*Math.sin(b));
      const tint=(.6+h*.57)*(world==='dino' && row===3 ? .57 : 1);
      colors.push(c.r*tint,c.g*tint,c.b*tint);
      if(row) {
        const next=j===sides-1 ? k+1-sides : k+1;
        indices.push(k-sides,k,next,next,next-sides,k-sides);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createCountryside(scene, resources, layout, stones, shadeMap) {
  const garden=CAMPAIGN_GARDENS[layout.worldId];
  let seed=12539*Number(layout.stageId.slice(-2));
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const group=new THREE.Group();
  const bank=patch(), detail=patch(), shadows=[];
  const petals=garden.petals.map(value=>new THREE.Color(value));
  const greens=garden.blades.map(value=>new THREE.Color(value));
  const pollen=new THREE.Color(garden.pollen);
  const gravel=new THREE.Color(garden.road);
  const segments=layout.roads.flatMap(road=>road.points.slice(1).map((p,i)=>[road.points[i],p,road.width/2]));
  const water=layout.water;
  function clear(x,z) {
    if (stones.some(s=>Math.hypot(x-s.x,z-s.z)<1.08)) return false;
    if (water?.circle) return Math.hypot(x-water.circle[0],z-water.circle[1])>water.circle[2]+.3;
    if (!water?.axis) return true;
    const [across,along]=water.axis==='x' ? [x,z] : [z,x];
    return Math.abs(across-water.at)>water.width/2+.36 || along<water.from-.3 || along>water.to+.3;
  }
  for (let i=0;i<5400;i++) {
    const x=random()*68-34,z=random()*68-37;
    if (!clear(x,z)) continue;
    let verge=Infinity;
    for(const [a,b,w] of segments) verge=Math.min(verge,segmentDistance(x,z,a,b)-w);
    const y=campaignTerrainHeight(layout,x,z);
    const rotation=random()*tau;
    if (verge<-.16) {
      if (random()<.5) continue;
      for(let j=0;j<3;j++) {
        const scale=.04+.12*random();
        bank.blade(x+random()*.31,y+.054,z+random()*.26,rotation+j,scale,scale*.27,.01,gravel,.77+random()*.43);
      }
      continue;
    }
    const patchiness=Math.cos(x*.81+Math.sin(z*.6))+Math.sin(z*1.38+.24*x);
    if (verge>1 && patchiness<-.16 && random()<.8) continue;
    const patch=i%3===0 || verge<.6 ? bank : detail;
    const blade=greens[Math.floor(random()*greens.length)];
    const size=(verge<.15?.12:.24)+random()*.24;
    for(let j=0;j<6;j++) {
      const a=rotation+j*2.4;
      patch.blade(x,y-.035,z,a,size*(.42+random()*.68),size*.16,size*(.42+random()*.56),blade,.85+random()*.23,.78);
    }
    if (patch===bank) shadows.push([x,y+.021,z,size*1.58]);
    if (verge>.36 && (patchiness>.55 || verge<1) && random()<.21) {
      shadows.push([x,y+.026,z,.86]);
      const color=petals[Math.floor(random()*petals.length)];
      for(let j=0;j<3;j++) {
        const px=x+.33*Math.cos(rotation+j*2.1),pz=z+.33*Math.sin(rotation+j*2.1);
        bank.flower(px,campaignTerrainHeight(layout,px,pz),pz,.28+random()*.26,color,blade,pollen,rotation,layout.worldId==='dino'?8:6);
      }
    }
  }
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const wind={value:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind;
    shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.x += .031*sin(wind*1.43+position.x*1.27+position.z*1.6)*smoothstep(.04,.46,position.y);');
  };
  const fine=new THREE.Mesh(detail.build(),mat), core=new THREE.Mesh(bank.build(),mat);
  core.receiveShadow=fine.receiveShadow=true;
  const hills=new THREE.Mesh(horizon(layout.worldId,garden,random),mat.clone());
  group.add(core,fine,hills);
  for(const {x,z,radius} of stones) shadows.push([x,campaignTerrainHeight(layout,x,z)+.03,z,radius*2.1]);
  const shade=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:garden.soil,map:shadeMap,transparent:true,opacity:.48,depthWrite:false}),shadows.length);
  const temp=new THREE.Object3D();
  shadows.forEach(([x,y,z,radius],i)=>{
    temp.position.set(x,y,z);
    temp.scale.set(radius,1,radius*.84);
    temp.rotation.x=(campaignTerrainHeight(layout,x,z-.4)-campaignTerrainHeight(layout,x,z+.4))/.8;
    temp.updateMatrix();
    shade.setMatrixAt(i,temp.matrix);
  });
  group.add(shade);
  const seeds=Array.from({length:184},()=>[random()*60-30,random()*2.7+.35,random()*61-32]);
  const dots=new THREE.BufferGeometry();
  dots.setAttribute('position',new THREE.Float32BufferAttribute(seeds.flat(),3));
  const flecks=new THREE.Points(dots,new THREE.PointsMaterial({color:garden.pollen,size:.112,transparent:true,opacity:.88,depthWrite:false}));
  group.add(flecks);
  resources.remember(group);
  scene.add(group);
  return {dispose:()=>shade.dispose(),update(time,low,reduced) {
    wind.value=low||reduced?0:time;
    fine.visible=!low;
    flecks.visible=!low&&!reduced;
    if (!flecks.visible) return;
    const p=dots.attributes.position;
    for (let i=0;i<seeds.length;i++) {
      const [x,y,z]=seeds[i];
      p.setXYZ(i,x+Math.sin(time*.56+i),y+.31*Math.cos(time*1.27+i),z+.5*Math.sin(i+time*.29));
    }
    p.needsUpdate=true;
  }};
}
