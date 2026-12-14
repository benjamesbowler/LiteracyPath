import * as THREE from 'three';
import { campaignTerrainHeight } from './campaignWorldLayouts.js';

// A single instanced pass grounds the whole cast. The near shadow follows
// contact while the softer lobe falls along the sun vector, including in
// simple scenery. Sample the local tangent plane away from raised surfaces.
export function actorShadows(count, resources, sun) {
  const plane = new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  // A body and up to four animated sole contacts still cost one draw.
  const capacity=count*5;
  const contact = new THREE.InstancedBufferAttribute(new Float32Array(capacity*2),2);
  plane.setAttribute('contactData',contact);
  const material = new THREE.ShaderMaterial({
    depthWrite:false, transparent:true,
    uniforms:{ sunDirection:{value:new THREE.Vector2(-sun.position.x,-sun.position.z).normalize()} },
    vertexShader:`
      attribute vec2 contactData;
      varying vec2 path;
      varying float air;
      varying float sole;
      void main(){
        path=position.xz;
        air=contactData.x;
        sole=contactData.y;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec2 sunDirection;
      varying vec2 path;
      varying float air;
      varying float sole;
      void main(){
        vec2 along=vec2(dot(path,sunDirection),dot(path,vec2(-sunDirection.y,sunDirection.x)));
        vec2 contact=path*vec2(1.42,1.66);
        float footprint=1.-smoothstep(.075,.63,length(contact));
        vec2 sunward=(along-vec2(.258+.094*air,0.))*vec2(1.,1.47);
        float penumbra=1.-smoothstep(.16-.13*air,.54+.13*air,length(sunward));
        float shade=.32*footprint*(1.-air)+.36*penumbra*(1.-.48*air);
        float heel=1.-smoothstep(.11,.88,length(path));
        shade=mix(shade,.58*heel*(1.-air),sole);
        gl_FragColor=vec4(.067,.093,.162,shade);
      }`,
  });
  const field = new THREE.InstancedMesh(plane,material,capacity);
  field.frustumCulled=false;
  resources.geometries.add(plane);
  resources.materials.add(material);
  const pose = new THREE.Matrix4();
  const foot = new THREE.Vector3();
  field.placeActors = (layout,player,residents,groundHeight,heroActor) => {
    let index=0;
    for(let i=0;i<count;i++){
      const resident = i ? residents[i-1] : null;
      const {x,z} = resident ? resident.home : player;
      const y = groundHeight(layout,x,z);
      const air = resident ? 0 : Math.max(0,player.lift || 0);
      const r = resident ? Math.min(1.24,resident.radius) : .71;
      const span = r*2.18+air*.1;
      const raised = y>campaignTerrainHeight(layout,x,z)+.02;
      // The root deck is arched. Use the slope of its individual boards
      // while keeping level surfaces (including spring stones) flat.
      const root = raised && layout.rootBridge;
      const dx = root
        ? (groundHeight(layout,x+.12,z)-groundHeight(layout,x-.12,z))/.24
        : raised ? 0 : (campaignTerrainHeight(layout,x+.42,z)-campaignTerrainHeight(layout,x-.42,z))/.84;
      const dz = raised ? 0 : (campaignTerrainHeight(layout,x,z+.42)-campaignTerrainHeight(layout,x,z-.42))/.84;
      const offset=raised?.015:.054;
      pose.set(span,0,0,x, span*dx,1,span*dz,y+offset, 0,0,span,z, 0,0,0,1);
      field.setMatrixAt(index,pose);
      contact.setXY(index++,Math.min(1,air/1.55),0);
      const actor=resident?resident.actor:heroActor;
      for(const marker of actor?.feet ?? []){
        marker.getWorldPosition(foot);
        const surface=groundHeight(layout,foot.x,foot.z);
        const clearance=Math.max(air,foot.y-surface-.08);
        if(clearance>=.52) continue;
        const size=.16+r*.44+clearance*.19;
        pose.set(size,0,0,foot.x, size*dx,1,size*dz,surface+offset, 0,0,size,foot.z, 0,0,0,1);
        field.setMatrixAt(index,pose);
        contact.setXY(index++,Math.max(0,clearance/.52),1);
      }
    }
    field.count=index;
    field.instanceMatrix.needsUpdate=true;
    contact.needsUpdate=true;
  };
  return field;
}

// A single soft-shadow batch supports the actual installed props on both
// graphics tiers. Each repair replaces it alongside the furniture geometry.
export function groundRepairs(group,layout,props,material,resources) {
  const {landmark}=layout;
  const base=campaignTerrainHeight(layout,landmark.x,landmark.z);
  const positions=[],uv=[],indices=[];
  function spot(x,z,r,d) {
    const start=positions.length/3;
    for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]) {
      const px=x+u*r, pz=z+v*d;
      const floor=campaignTerrainHeight(layout,px+landmark.x,pz+landmark.z);
      positions.push(px,floor-base+.036,pz);
      uv.push(.5+.5*u,.5+.5*v);
    }
    indices.push(start,start+1,start+2,start+2,start+3,start);
  }
  for(const {kind,x,z,size:s,lift} of props) {
    if(['pond','path','bridge','raft','dock','stair','mat','blanket'].includes(kind)) continue;
    if(lift>.22&&kind!=='ledge') continue;
    if(kind==='bench'||kind==='seat'||kind==='bed'){
      for(const dx of [-.6,.6])for(const dz of [-.3,.3])spot(x+dx*s,z+dz*s,s*.34,s*.34);
      spot(x,z,s*1.3,s*.85);
    }else if(kind==='rail'||kind==='shelf'){
      for(const dx of [-.8,.8])spot(x+dx*s,z,s*.32,s*.32);
    }else if(kind==='sign'||kind==='post'||kind==='lantern'){
      spot(x,z,s*.43,s*.43);
    }else if(kind==='boat')spot(x,z,s*1.55,s*.66);
    else spot(x,z,s*1.12,s*.93);
  }
  if(!indices.length)return;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  resources.geometries.add(geometry);
  group.add(new THREE.Mesh(geometry,material));
}
