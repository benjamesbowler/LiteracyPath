import * as THREE from 'three';
import { CAMPAIGN_WORLD_THEMES, campaignRoadSamples, segmentDistance } from './campaignWorldLayouts.js';

// Paint shadows from the actual scene, once per arrival. Channels separate
// permanent banks/rocks from the two tree sets so the simple scene never
// inherits the shade of a tree that is absent. Both road and ground sample
// this texture in world coordinates, including at every junction.
export function bakeGroveShade(layout) {
  const size = 256, scale = size/80;
  const pixels = new Uint8Array(size*size*4);
  function spot(x, z, radius, strength, channel) {
    const cx=(x+40)*scale, cy=(z+40)*scale, width=scale*radius;
    for(let row=Math.max(0, Math.floor(cy-width));row<Math.min(cy+width,size);row++) {
      for(let col=Math.max(0, Math.floor(cx-width));col<Math.min(cx+width,size);col++){
        const d=((col+.5-cx)**2+(row+.5-cy)**2)/(width*width);
        if(d>1) continue;
        const offset=4*(row*size+col)+channel;
        const coverage=(1-d)**3*strength;
        pixels[offset]=Math.round(pixels[offset]+(255-pixels[offset])*coverage);
      }
    }
  }
  layout.trees.forEach(({x,z,scale:r},i)=>{
    const band=i%3 ? 2 : 1;
    spot(x,z,r*2.43,.78,band);
    spot(x+.77*r,z-.64*r,r*5.75,.57,band);
  });
  for(const o of layout.obstacles) if(o.kind!=='tree') spot(o.x,o.z,o.r*2.54,.76,0);
  for(const o of layout.features) if(['fern','mushrooms','flower','reed'].includes(o.kind)) spot(o.x,o.z,o.scale*1.2,.54,0);
  for(const o of layout.discoveries) spot(o.source.x,o.source.z,1.22,.44,0);
  // Store the union of all road ribbons, including their rounded joins, in
  // the spare channel. A crossing no longer has a rectangular seam through it.
  for(const road of layout.roads){
    const points=campaignRoadSamples(road);
    const radius=road.width*.5;
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],half=Math.ceil((radius+.65)*scale);
      const cx=Math.floor((a[0]+40)*scale),cy=Math.floor((a[1]+40)*scale);
      for(let y=cy-half;y<=cy+half;y++)for(let x=cx-half;x<=cx+half;x++){
        if(x<0||x>=size||y<0||y>=size)continue;
        const offset=4*(y*size+x)+3;
        const ratio=segmentDistance((x+.5)/scale-40,(y+.5)/scale-40,a,b)/radius;
        if(ratio<1)pixels[offset]=Math.max(pixels[offset],Math.round(255*(1-ratio)));
      }
    }
  }
  const map=new THREE.DataTexture(pixels,size,size);
  map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return map;
}

function gradeGround(material,grove,detail,garden) {
  const canopy=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    canopy(shader);
    shader.uniforms.groveMap={value:grove};
    shader.uniforms.fineFoliage=detail;
    shader.uniforms.roadDye={value:new THREE.Color(garden.road).lerp(new THREE.Color(garden.wood),.13)};
    shader.fragmentShader='uniform sampler2D groveMap; uniform float fineFoliage; uniform vec3 roadDye;\n'+shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',`
        vec4 crown = texture2D(groveMap, gardenXZ/80.0 + 0.5);
        // Give the road a narrow warm rim and shallow wheel ruts. Modulate
        // the dye with the same moving leaf shadow as the nearby turf.
        float grit = sin(gardenXZ.y*7.2+sin(gardenXZ.x*9.)) * sin(gardenXZ.x*3.2+gardenXZ.y*2.1);
        float edge = crown.a + .014*grit;
        float track = smoothstep(.035,.105,abs(edge-.55));
        float lip = smoothstep(.04,.19,edge);
        vec3 sunbeam = mix(vec3(.55,.66,.82),vec3(1.05,1.,.94),lightPool);
        diffuseColor.rgb = mix(diffuseColor.rgb,roadDye*sunbeam*(.84+.055*track+.082*lip+.029*grit),smoothstep(.015,.29,edge));
        diffuseColor.rgb *= mix(vec3(1.),vec3(.78,.75,.67),smoothstep(.11,.17,edge)*(1.-smoothstep(.17,.28,edge)));
        float conceal = (1.0-crown.x)*(1.0-crown.y)*(1.0-crown.z*fineFoliage);
        diffuseColor.rgb *= mix(vec3(.29,.48,.64), vec3(1.),conceal);
        #include <roughnessmap_fragment>
      `);
  };
}

// Surface highlights compress at grazing angles. The paired reflected bands
// slide with the camera, and a crest dissolves where the water meets a bank.
// There is no second scene render and no screen-space dependency on WebGL.
export function stream(material, water, garden, clock, foot) {
  material.roughness=.41;
  material.metalness=.14;
  const halfWidth=water.circle ? water.circle[2] : water.width/2;
  const halfLength=water.circle ? water.circle[2] : (water.to-water.from)/2;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      seconds:clock, foot,
      extent:{value:new THREE.Vector2(halfWidth,halfLength)},
      alignment:{value:new THREE.Vector2(water.circle?1:0,water.axis==='z'?1:0)},
      reflected:{value:new THREE.Color(garden.sky).lerp(new THREE.Color(garden.fill),.48)},
    });
    shader.vertexShader='varying vec2 streamXZ; varying vec2 worldXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      streamXZ=position.xz;
      worldXZ=(modelMatrix*vec4(position,1.)).xz;`);
    shader.fragmentShader=`varying vec2 streamXZ;
      varying vec2 worldXZ;
      uniform float seconds;
      uniform vec2 extent,alignment,foot;
      uniform vec3 reflected;
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uv=mix(streamXZ,streamXZ.yx,alignment.y);
        vec2 side=extent-abs(uv);
        float bank=mix(min(side.x,side.y),extent.x-length(uv),alignment.x);
        vec2 v=uv + vec2(seconds*.19,seconds*-.36);
        float drift=sin(v.x*2.4+sin(v.y*3.9))*.18+cos(v.y*8.+v.x*2.72)*.105;
        float pools=sin((v.y+drift)*7.5+sin(v.x*1.26+v.y*1.75));
        float shimmer=cos(v.x*2.4+v.y*3.67+drift*4.);
        float spec=smoothstep(1.43,1.77,pools+shimmer);
        float foam=1.-smoothstep(.04,.12,abs(bank+.32*drift-.13));
        float wake=length(worldXZ-foot);
        float rings=(1.-smoothstep(.4,1.9,wake))*smoothstep(.85,1.,sin(14.*wake-3.3*seconds));
        float fresnel=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
        diffuseColor.rgb*=mix(vec3(.28,.76,.95),vec3(.72,1.43,1.22),smoothstep(.1,1.75,1.7-bank));
        diffuseColor.rgb=mix(diffuseColor.rgb,reflected,.58*fresnel+.17*smoothstep(.32,.62,pools));
        diffuseColor.rgb+=vec3(.84,1.,1.)*(.84*foam+.91*spec+.64*rings);
      `);
  };
}

function ceiling(garden,night) {
  // Clip-space depth pins the sky behind every landscape regardless of the
  // moving camera position. Direction alone determines the sky gradient.
  const material=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    uniforms:{
      horizon:{value:new THREE.Color(garden.fog)},
      zenith:{value:new THREE.Color(garden.sky)},
      sun:{value:new THREE.Color(garden.light)},
      night:{value:Number(night)},
    },
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 horizon,zenith,sun;
      uniform float night;
      float hash(vec2 cell){return fract(sin(dot(cell,vec2(127.1,311.7)))*4528.72);}
      void main(){
        vec3 dir=normalize(ray);
        float x=smoothstep(-.03,.26,dir.y);
        vec3 sky=mix(horizon,zenith*mix(.74,.38,night),x);
        float d=length(dir-normalize(vec3(-.63,.096,-.77)));
        sky+=sun*(.65*exp(-8.*d)+1.3*(1.-smoothstep(.037,.04,d)));
        if(night>.5){
          vec2 p=dir.xy*62.;
          float star=hash(floor(p));
          float pin=1.-smoothstep(.014,.095,length(fract(p)-.5));
          sky+=sun*pin*step(.85,star)*1.33;
        }
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),material);
  dome.frustumCulled=false;
  dome.renderOrder=50;
  return dome;
}

export function lightLandscape(group, scene, resources, layout, lighting) {
  const garden=CAMPAIGN_WORLD_THEMES[layout.worldId],night=layout.worldId==='moonwood';
  const {sun,rim,bounce,waterMat,terrainMat,roadMat}=lighting;
  const fill=scene.children.find(o=>o.isHemisphereLight);
  const clock={value:0}, foot={value:new THREE.Vector2(100,100)}, detail={value:1};
  const grove=bakeGroveShade(layout);
  resources.rememberTexture(grove);
  gradeGround(terrainMat,grove,detail,garden);
  gradeGround(roadMat,grove,detail,garden);
  if (layout.water) stream(waterMat,layout.water,garden,clock,foot);
  sun.position.set(-20,29,13);
  sun.intensity=night?1.97:2.78;
  sun.shadow.normalBias=.08;
  sun.shadow.radius=2;
  fill.intensity=night?1.24:1.34;
  rim.intensity=night?2.61:1.65;
  bounce.intensity=night?.81:.66;
  scene.fog.near=18;
  scene.fog.far=night?99:107;
  group.add(ceiling(garden,night));
  return function update(time,low,reduced,player) {
    clock.value=low||reduced?0:time;
    detail.value=Number(!low);
    if(player)foot.value.set(player.x,player.z);
  };
}
