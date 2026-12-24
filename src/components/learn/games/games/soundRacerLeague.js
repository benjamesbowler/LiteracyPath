import { PHYSICAL_ARCADE_THEMES as worlds } from '../shared/physicalArcadeThemes.js';

import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// One instanced draw for a whole grove, including fruit and branch forks.
// All trees share a 1 m high local frame with the stem socket below ground.
export function groveGeometry(world) {
  const parts=[];
  function part(g,color,x,y,z,roll=0,angle=0) {
    g.rotateZ(roll).rotateY(angle).translate(x,y,z);
    const pos=g.attributes.position, normals=g.attributes.normal;
    const tint=new THREE.Color(color), rgb=new THREE.BufferAttribute(new Float32Array(pos.count*3),3);
    for(let i=0;i<pos.count;i++){
      const ao=.78+.21*normals.getY(i)+.09*pos.getY(i);
      rgb.setXYZ(i,tint.r*ao,tint.g*ao,tint.b*ao);
    }
    g.setAttribute('color',rgb);
    parts.push(g);
  }
  const fruit=(x,y,z,c)=>part(new THREE.SphereGeometry(.032,5,4),c,x,y,z);
  const oval=(w,h,d)=>new THREE.SphereGeometry(1,8,6).scale(w,h,d);
  if(world==='dino'){
    part(new THREE.CylinderGeometry(.05,.103,.78,8),0xc77739,0,.342,0,-.1);
    for(let i=0;i<10;i++){
      const a=i*2.4, upper=i%2;
      part(new THREE.SphereGeometry(1,7,4).scale(.25,.043,.089),[worlds.dino.foliage,worlds.meadow.ground,worlds.meadow.foliage][i%3],
        .03+.182*Math.cos(a),upper?.817:.693,-.182*Math.sin(a),upper?.53:-.31,a);
    }
    for(let i=-1;i<2;i++)fruit(.035+i*.053,.664,.071,0xfda532);
  }else if(world==='moonwood'){
    for(const [x,y,k,tint] of [[0,.76,1,0x9969fa],[.205,.39,.6,0x42c7ef],[-.2,.31,.46,0xfa77ca]]){
      part(new THREE.CylinderGeometry(.055*k,.109*k,y+.06,8),0xa7bbff,x,y/2-.03,0);
      part(oval(.3*k,.195*k,.3*k),tint,x,y+.044*k,0);
      part(oval(.276*k,.056*k,.276*k),0xffffff,x,y-.044*k,0);
    }
    for(let i=0;i<7;i++)fruit(.206*Math.cos(i*.9),.935,.206*Math.sin(i*.9),0xfff6be);
  }else{
    part(new THREE.CylinderGeometry(.044,.103,.67,8),0x935335,0,.282,0);
    for(const side of [-1,1])part(new THREE.CylinderGeometry(.025,.043,.395,6),0xac5b38,side*.105,.455,0,-side*.66);
    for(let i=0;i<5;i++) {
      const a=i*1.256, h=.609+.066*Math.sin(a*2);
      part(oval(.208,.213,.21),[worlds.meadow.ground,worlds.meadow.foliage,worlds.dino.foliage,worlds.dino.ground,worlds.meadow.foliage][i],
        .187*Math.cos(a),h,.187*Math.sin(a),.24,a);
      fruit(.385*Math.cos(a),h-.032,.385*Math.sin(a),i%2?0xf44123:0xffb51f);
    }
    part(oval(.265,.223,.262),worlds.meadow.ground,0,.776,0);
  }
  const geometry=mergeGeometries(parts);
  parts.forEach(g=>g.dispose());
  return geometry;
}

// Distance drives the light, so pausing, braking, restoring a journey and
// reducing motion cannot move the sky ahead of the player.
export function circuitSky(parent,scene,world,key,fill) {
  const night=world==='moonwood', dune=world==='dino';
  const palette=[
    [night?0x11173d:dune?0x40bad4:0x258de6,night?0x6d83c2:0xfff6cd,key.color.getHex(),fill.color.getHex(),scene.fog.color.getHex()],
    [night?0x242165:0x917bca,night?0xfb9cd6:0xffb455,night?0xffa6e0:0xffbd76,0xc7c2ff,night?0x885578:0xf0a172],
    [night?0x13113e:0x355bb4,night?0x67defe:0xffbc9b,night?0xcff6ff:0xffdab5,0x87c7ff,night?0x183855:0x8483ba]
  ].map(set=>set.map(c=>new THREE.Color(c)));
  const top=new THREE.Color(), horizon=new THREE.Color();
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),new THREE.ShaderMaterial({
    uniforms:{zenith:{value:top},haze:{value:horizon},night:{value:night?1:0}},
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`varying vec3 ray;
      uniform vec3 zenith,haze;
      uniform float night;
      void main(){
        vec3 d=normalize(ray);
        float h=clamp(d.y*2.32,0.,1.);
        vec3 col=mix(haze,zenith,sqrt(h));
        float light=max(0.,dot(d,normalize(vec3(-.39,.24,-1.))));
        col+=vec3(1.,.82,.6)*(.57*pow(light,24.)+smoothstep(.997,.998,light));
        vec2 p=d.xz/max(.047,d.y);
        float veil=sin(p.x*.9+sin(p.y))+cos(p.y*1.6)+.52*sin(3.*p.y+1.8*p.x);
        float cover=smoothstep(.63,1.88,veil)*smoothstep(.075,.22,d.y);
        col=mix(col,mix(vec3(1.),vec3(.22,.87,1.),night),cover*(.62-.35*night));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  // The depth test rejects every fragment already covered by opaque geometry.
  sky.frustumCulled=false;sky.renderOrder=10;parent.add(sky);
  const channels=[top,horizon,key.color,fill.color,scene.fog.color];
  return (camera,lap)=>{
    const n=lap<1.5?0:1;
    const t=THREE.MathUtils.smoothstep(lap,n+.69,n+1.08);
    for(let i=0;i<channels.length;i++)channels[i].lerpColors(palette[n][i],palette[n+1][i],t);
    sky.position.copy(camera.position);
  };
}
