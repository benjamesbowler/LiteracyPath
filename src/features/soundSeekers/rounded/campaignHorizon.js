import * as THREE from 'three';
import { CAMPAIGN_WORLD_THEMES, campaignTerrainHeight } from './campaignWorldLayouts.js';

// Sight lines from the entrance. Left of the existing central windmill,
// fossil arch or observatory, each place has its own view, valley profile,
// and grouping of wild flowers. All large forms stand beyond the play area.
// [skyline X, Z, scale, lift, waterfall X, hill height, bloom index]
export const SKYLINES = Object.freeze({
  grove:            [-40, -22, 1.11, 0, null,  .81, 1],
  'fern-steps':     [ 11, -43,  .82, 0,  -34, 1.08, 0],
  'stone-ring':     [-41,  -7,  .83, 0, null,  .71, 2],
  ford:             [-44, -27, 1.24, 0,  -13,  .95, 0],
  'bramble-gate':   [  7, -46,  .94, 0, null, 1.03, 3],
  bluff:            [-44,  -8,  .74, 0, null, 1.21, 2],
  ferry:            [-42, -14,   .9, 0,  -19,  .73, 3],
  picnic:           [-39, -18, 1.23, 0,  -21,  .62, 0],
  mill:             [  3, -42, 1.05, 0,  -38,  .86, 1],
  weir:             [-39, -15,  .82, 0,   -8, 1.07, 2],
  ridge:            [-41, -17, 1.46, 0,    2, 1.05, 0],
  'stone-shelter':  [-18, -46, 1.24, 0, null,  .83, 2],
  'split-flats':    [-40, -12, 1.32, 0, null,  .53, 1],
  canyon:           [-42, -26, 1.55, 0,  -12, 1.22, 0],
  pass:             [ 10, -42, 1.14, 0,  -31, 1.32, 2],
  signal:           [-40,   4,  .96, 0, null, 1.09, 1],
  store:            [-44,  -8, 1.47, 0, null,  .84, 0],
  workshop:         [-12, -42, 1.15, 0,   11,  .91, 1],
  yard:             [-42, -29, 1.26, 0, null,  .67, 2],
  'valley-crossing':[-42, -17, 1.36, 0,    2, 1.04, 0],
  reeds:            [-44, -13,  .79, 6,   -9,  .63, 1],
  'mica-stairs':    [-17, -45,  .84, 7,  -35,  .69, 2],
  'mirror-fen':     [ -2, -43,  .95, 5, null,  .74, 0],
  'shore-workshop': [-38, -20,  .74, 8,   -9,  .82, 2],
  harbour:          [-47, -31, 1.16, 4,  -19,  .55, 0],
  'root-garden':    [-42, -14,  .89, 6, null,  .94, 1],
  'wide-turn':      [  2, -39,  .76, 9,  -41,  .72, 2],
  observatory:      [-31, -42, 1.15, 5, null,  .54, 1],
  archive:          [-41, -11, 1.17, 6,  -20,  .84, 2],
  gathering:        [-39, -30, 1.02, 7,    1,  .62, 0],
});

const tau = Math.PI * 2;
const color = value => new THREE.Color(value);
const cap = [[0,.83,.65],[.35,1,.8],[.7,.88,.96],[.92,.54,1.11],[1,0,1.19]];
const crown = [[0,.11,.54],[.22,.78,.67],[.58,1,.94],[.85,.79,1.04],[1,.01,1.21]];
const post = [[0,1,.62],[.82,1,1],[.94,.97,1.12],[1,.05,1.21]];
const crag = [[0,1,.48],[.36,.72,.63],[.41,.74,.84],[.54,.6,.74],[.94,.51,1],[1,.42,1.22],[1,0,1.1]];
const crystal = [[0,.67,.37],[.73,1,.79],[1,.04,1.67]];

// Single, vertex-painted mesh for the perimeter. Pigment and baked shading
// follow the shape, keeping the same treatment in both shadow settings.
function brush() {
  const positions=[],colors=[],indices=[];
  function stamp(x,y,z,w,h,d,profile,sides,c,noise=.08) {
    for(let i=0;i<profile.length;i++){
      const [height,radius,tone]=profile[i];
      for(let j=0;j<sides;j++) {
        const a=j*tau/sides+Math.PI/sides;
        const r=radius*(1+noise*Math.sin(a*3+y+x)+noise*.7*Math.sin(5*a-z));
        const k=positions.length/3;
        const tint=tone*(1+noise*Math.sin(i*.31+a*3));
        positions.push(x+Math.cos(a)*r*w,y+height*h,z+Math.sin(a)*r*d);
        colors.push(c.r*tint,c.g*tint,c.b*tint);
        if(i) {
          const next=j===sides-1?k+1-sides:k+1;
          indices.push(k-sides,k,next,next,next-sides,k-sides);
        }
      }
    }
  }
  function mesh(){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const material=new THREE.MeshLambertMaterial({vertexColors:true});
    return new THREE.Mesh(geometry,material);
  }
  return {stamp,mesh};
}

function edge(layout,paint,garden,random) {
  const {minX,minZ,maxX,maxZ}=layout.bounds;
  const farm=layout.worldId==='meadow',valley=layout.worldId==='dino';
  const pale=color(garden.cream);
  const stone=color(valley?garden.ridge:garden.rock);
  const leaf=color(garden.blades[0]);
  for(const fixed of [minX,maxX,minZ,maxZ]){
    const vertical=fixed===minX || fixed===maxX;
    const [from,to]=vertical?[minZ,maxZ]:[minX,maxX];
    const count=Math.ceil((to-from)/(farm?2.7:1.94));
    const spacing=(to-from)/count;
    for(let i=0;i<=count;i++){
      const t=from+i*spacing;
      const x=vertical?fixed:t, z=vertical?t:fixed;
      const y=campaignTerrainHeight(layout,x,z);
      const push=Math.sign(fixed);
      if(farm){
        // Cream rails and blue-green hedges surround the entire pasture.
        const white=pale.clone().lerp(color(garden.wood),random()*.35);
        paint.stamp(x,y-.18,z,.176,1.43,.176,post,5,white,0);
        if(i<count) for(const lift of [.44,.89]){
          const midX=vertical?x:t+spacing/2, midZ=vertical?t+spacing/2:z;
          paint.stamp(midX,y+lift,midZ,vertical?.13:spacing*.74,.185,vertical?spacing*.74:.13,
            [[0,1,.69],[1,1,1.1],[1,0,1.13]],4,white,0);
        }
        const h=.72+1.08*random();
        paint.stamp(vertical?x+1.2*push:x,y-.25,vertical?z:z+1.2*push,vertical?1.1:1.84,h,vertical?1.86:1.09,
          crown,9,leaf.clone().lerp(color(garden.grass),random()*.52));
      }else{
        const h=.73+random()*.6;
        const w=.96+random()*.35;
        const xx=vertical?x+1.09*push:x,zz=vertical?z:z+1.09*push;
        paint.stamp(xx,y-.35,zz,w,h+.35,w+.27,cap,8,stone.clone().lerp(leaf,random()*.33));
        if(!valley && i%4===2){
          for(let j=0;j<3;j++)paint.stamp(xx+j*.34-.3,y+.19,zz,.267,h+j*.38,.29,crystal,6,color(garden.petals[j]));
        }else if(i%3===0){
          paint.stamp(xx,y+.41,zz,.97,h,.96,crown,9,leaf);
        }
      }
    }
  }
}

// Behind the far bank only. A curved sheet with broken ribbons, foot foam and
// cliff walls gives the current a source without cutting a new traversable path.
function cascade(layout, paint, garden, x, z, height, clock) {
  const y=campaignTerrainHeight(layout,x,z)-.3;
  const cliff=color(garden.ridge);
  for(let j=-3;j<=3;j++){
    const k=Math.abs(j),wall=y+height*(1.03-.025*k*k);
    paint.stamp(x+j*3.77,y-3,z-3.2,5.73,wall-y+2.1,4.41,crag,12,cliff);
    if(k>=1)paint.stamp(x+j*3.94,y-2,z+1.47,3.63,wall-y+1.61,3.14,crag,12,
      cliff.clone().lerp(color(garden.wood),.24));
    paint.stamp(x+j*3.82,wall-1.41,z-1.82,3.43,2.03,3.36,cap,10,color(garden.blades[0]));
  }
  for(let j=0;j<24;j++)paint.stamp(x+Math.cos(j*2.4)*4.46,y+.8*Math.sin(j),z+3.3+Math.sin(j*3)*1.8,
    1.48,1.66,1.77,crown,8,color(garden.fill));
  const geometry=new THREE.PlaneGeometry(1,1,16,20);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5;
    p.setXYZ(i,x+p.getX(i)*(6.92-2.46*t),y+height*t,z+1.32+3.13*Math.sqrt(1-t));
  }
  const material=new THREE.ShaderMaterial({
    uniforms:{
      flow:clock,
      pool:{value:color(garden.water)},white:{value:color(garden.fill)},fog:{value:color(garden.fog)},
    },
    vertexShader:`
      varying vec2 st;
      varying float depth;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        st=uv;depth=-view.z;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float depth;
      uniform float flow;
      uniform vec3 pool,white,fog;
      void main(){
        float y=st.y*5.6+flow*2.4;
        float x=st.x*17.+.1*sin(y+st.x*6.);
        float strands=sin(x*2.6+sin(x*3.17)*1.2);
        float stripe=smoothstep(.18,.58,strands+.43*sin(y*3.)+.47*sin(2.2*x+y));
        vec3 river=mix(pool*.85,white,.17+stripe*.72);
        river=mix(river,white,smoothstep(.3,.5,abs(st.x-.5)));
        gl_FragColor=vec4(mix(river,fog,smoothstep(14.,105.,depth)*.81),1.);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(geometry,material);
}

export function makeHorizon(layout,group,random) {
  const garden=CAMPAIGN_WORLD_THEMES[layout.worldId];
  const [x,z,scale,lift,waterfall,profile]=SKYLINES[layout.kind];
  const farm=layout.worldId==='meadow',dino=layout.worldId==='dino';
  const clock={value:0};
  const paint=brush();
  edge(layout,paint,garden,random);
  if(waterfall!==null)group.add(cascade(layout,paint,garden,waterfall,-43,12.5*profile,clock));
  const ridge=color(garden.ridge),sky=color(garden.sky),soil=color(garden.soil);
  for(let i=0;i<41;i++){
    const a=i*tau/41;
    const d=57+random()*12;
    const h=profile*((farm?6:dino?10:13)+random()*(farm?12:dino?17:22));
    const tint=ridge.clone().lerp(sky,.03+random()*.17);
    const w=8+random()*(farm?9:6);
    const px=d*Math.cos(a),pz=d*Math.sin(a);
    paint.stamp(px,-2,pz,w,h,w,farm?cap:dino?crag:crystal,dino?12:16,tint,.11);
    if(!dino && i%3===1){
      const thick=farm?2:1;
      for(let k=-2;k<=2;k++){
        paint.stamp(px+2.74*k,h+1.1-.54*Math.abs(k),pz+2.22,4.1,thick+1.57*random(),1.8,crown,10,
          color(farm?garden.fill:garden.sky));
      }
    }
  }
  // Cluster middle distance canopies, leaving windows on the authored kits.
  for(let j=0;j<39;j++){
    const px=-39+78*j/39,pz=-39-4*random();
    if(Math.abs(px-x)<10 || (waterfall!==null && Math.abs(px-waterfall)<11)) continue;
    const tint=soil.clone().lerp(ridge.clone(),.23+random()*.36);
    const y=campaignTerrainHeight(layout,px,pz)-.7;
    const h=(1.97+random()*3.84)*profile;
    if(dino)paint.stamp(px,y,pz,3.4,h,3.88,crag,10,tint);
    else paint.stamp(px,y,pz,3.16,h,3.5,cap,10,tint);
  }
  const landscape=paint.mesh();
  landscape.receiveShadow=true;
  group.add(landscape);
  return {
    install(skyline) {
      if(!skyline)return;
      const kit=skyline.clone();
      const y=campaignTerrainHeight(layout,x,z);
      kit.position.set(x,y+lift-.13,z);
      kit.scale.setScalar(scale);
      kit.rotation.y=x< -33?1.11:.31;
      group.add(kit);
      if(!farm && !dino){
        for(const [u,v,size,dy] of [[18,-42,.49,5],[-52,5,.48,7]]){
          const reef=kit.clone();
          reef.position.set(u,dy,v);
          reef.rotation.y+=dy;
          reef.scale.setScalar(size);
          group.add(reef);
        }
      }
    },
    update(time,low,reduced) {clock.value=low||reduced?0:time;},
  };
}
