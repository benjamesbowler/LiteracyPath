import * as THREE from 'three';
import { makeHorizon, SKYLINES } from './campaignHorizon.js';
import { lightLandscape } from './campaignLandscapeLight.js';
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
  function frond(x,y,z,angle,radius,width,height,color,value) {
    // A bowed profile and a pale tip give the blades a soft silhouette.
    const u=Math.cos(angle),v=Math.sin(angle);
    const start=positions.length/3;
    for (const [reach,h,w,gain] of [[0,0,.17,.54],[.26,.67,.69,.87],[.65,1,1,1.07],[1,.94,.07,1.29]]) {
      vertex(x+u*radius*reach-v*width*w,y+h*height,z+v*radius*reach+u*width*w,color,value*gain);
      vertex(x+u*radius*reach+v*width*w,y+h*height,z+v*radius*reach-u*width*w,color,value*gain*.95);
    }
    for(let i=start;i<start+6;i+=2)indices.push(i,i+2,i+3,i,i+3,i+1);
  }
  function bead(x,y,z,w,h,d,color) {
    const i=positions.length/3;
    vertex(x,y+h,z,color,1.25);
    for(let j=0;j<7;j++) {
      const a=j*tau/7;
      vertex(x+Math.cos(a)*w,y,z+Math.sin(a)*d,color,.87+.12*Math.cos(a));
      indices.push(i,i+1+(j+1)%7,i+1+j);
    }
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
    blade(x, y-.025, z, rotation, .001, .033, height+.07, stem, 1);
    blade(x, y-.025, z, rotation+1.57, .001, .031, height+.07, stem, 1);
    frond(x,y+.08,z,rotation+.18,.17,.056,.14,stem,.98);
    frond(x,y+.11,z,rotation+3.02,.21,.05,.14,stem,1.19);
    for (let j=0;j<petals;j++) {
      const angle = rotation + j*tau/petals;
      const h = (petals===5?.15:petals===8?.05:.086)-.074*Math.cos(angle-1.03);
      petal(x,y+height,z,angle,petals===8?.215:.16,petals===5?.081:.06,h,color);
    }
    bead(x,y+height+.024,z,.071,.064,.071,pollen);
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
  return {bead,frond,flower,build};
}

export function createCountryside(scene, resources, layout, stones, shadeMap, lighting) {
  const garden=CAMPAIGN_GARDENS[layout.worldId];
  let seed=12539*Number(layout.stageId.slice(-2));
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const group=new THREE.Group();
  const light=lighting && lightLandscape(group,scene,resources,layout,lighting);
  const distance=makeHorizon(layout,group,random);
  const bank=patch(), detail=patch(), shadows=[];
  const petals=garden.petals.map(value=>new THREE.Color(value));
  const greens=garden.blades.map(value=>new THREE.Color(value));
  const pollen=new THREE.Color(garden.pollen);
  const gravel=new THREE.Color(garden.road);
  const loam=gravel.clone().lerp(new THREE.Color(garden.soil),.4);
  const segments=layout.roads.flatMap(road=>road.points.slice(1).map((p,i)=>[road.points[i],p,road.width/2]));
  const water=layout.water;
  function clear(x,z) {
    if (stones.some(s=>Math.hypot(x-s.x,z-s.z)<1.08)) return false;
    if (water?.circle) return Math.hypot(x-water.circle[0],z-water.circle[1])>water.circle[2]+.3;
    if (!water?.axis) return true;
    const [across,along]=water.axis==='x' ? [x,z] : [z,x];
    return Math.abs(across-water.at)>water.width/2+.36 || along<water.from-.3 || along>water.to+.3;
  }
  for (let i=0;i<4180;i++) {
    const x=random()*68-34,z=random()*68-37;
    if (!clear(x,z)) continue;
    let verge=Infinity;
    for(const [a,b,w] of segments) verge=Math.min(verge,segmentDistance(x,z,a,b)-w);
    const y=campaignTerrainHeight(layout,x,z);
    const rotation=random()*tau;
    if (verge<-.16) {
      if(verge<-.64 || random()<.45) continue;
      for(let j=0;j<3;j++) {
        const scale=.036+.084*random();
        const px=x+random()*.41,pz=z+random()*.3;
        bank.bead(px,campaignTerrainHeight(layout,px,pz)+.048,pz,scale,scale*.26,scale*.55,j?gravel:loam);
      }
      continue;
    }
    const patchiness=Math.cos(x*.81+Math.sin(z*.6))+Math.sin(z*1.38+.24*x);
    if (verge>.62 && patchiness<.11 && random()<.92) continue;
    const patch=i%3===0 || verge<.6 ? bank : detail;
    const blade=greens[Math.floor(random()*greens.length)];
    const size=(verge<.15?.1:.19)+random()*.27;
    for(let j=0;j<5;j++) {
      const a=rotation+j*2.4;
      patch.frond(x,y-.042,z,a,size*(.56+random()*.59),size*(layout.worldId==='dino'?.245:.14),
        size*(.5+random()*.54),blade,.81+random()*.34);
    }
    if (patch===bank) shadows.push([x,y+.024,z,size*1.4]);
    if (verge>.35 && (patchiness>.72 || verge<1) && random()<.24) {
      shadows.push([x,y+.026,z,.86]);
      const color=petals[random()<.63?SKYLINES[layout.kind][6]:Math.floor(random()*petals.length)];
      for(let j=0;j<3;j++) {
        const px=x+.33*Math.cos(rotation+j*2.1),pz=z+.33*Math.sin(rotation+j*2.1);
        bank.flower(px,campaignTerrainHeight(layout,px,pz),pz,.32+random()*.26,color,blade,pollen,rotation,
          layout.worldId==='dino'?8:layout.worldId==='meadow'?6:5);
      }
    }
  }
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const wind={value:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind;
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight += diffuseColor.rgb*.23;\n#include <opaque_fragment>');
    shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.x += .031*sin(wind*1.43+position.x*1.27+position.z*1.6)*smoothstep(.04,.46,position.y);');
  };
  const fine=new THREE.Mesh(detail.build(),mat), core=new THREE.Mesh(bank.build(),mat);
  core.receiveShadow=fine.receiveShadow=true;
  group.add(core,fine);
  for(const {x,z,radius} of stones) shadows.push([x,campaignTerrainHeight(layout,x,z)+.03,z,radius*2.1]);
  const shade=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:garden.soil,map:shadeMap,transparent:true,opacity:.67,depthWrite:false}),shadows.length);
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
  const flecks=new THREE.Points(dots,new THREE.PointsMaterial({color:garden.pollen,size:layout.worldId==='moonwood'?.32:.16,transparent:true,map:shadeMap,opacity:.93,depthWrite:false,blending:THREE.AdditiveBlending}));
  group.add(flecks);
  resources.remember(group);
  scene.add(group);
  return {
    install(stage) {
      distance.install(stage?.getObjectByName('Skyline'));
      const canopy = stage?.getObjectByName('Canopy');
      if (canopy) this.tree = { scene: canopy };
    },
    dispose:()=>shade.dispose(),
    update(time,low,reduced,player) {
      distance.update(time,low,reduced);
      light?.(time,low,reduced,player);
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
    },
  };
}
