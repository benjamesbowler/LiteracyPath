import { rallyContactWindow, RALLY_PALS_COURTS } from '../../../../utils/rallyPalsRules.js';

export function courtSurface(world,court) {
  if(court==='rooftop')return world==='moonwood'?'#6567bc':'#2575bc';
  if(court==='moonwood'||world==='moonwood')return '#337784';
  return world==='dino'?'#c77142':'#'+RALLY_PALS_COURTS[0].court.toString(16).padStart(6,'0');
}

// A shrinking outline marks the approach, with a solid double ring only
// when an ordinary return can be played from the current position.
export function returnCue(engine,reduced) {
  const b=engine.ball;
  if(!b||engine.soft||b.direction!=='near')return null;
  const ready=rallyContactWindow(b,engine.player,engine.assisted);
  const lead=Math.max(0,Math.min(1,(b.duration-b.time)/b.duration));
  return {ready,x:b.to.x,z:b.to.z,size:ready?1:reduced?1.3:1+lead};
}

// One dynamic ribbon draw for the whole line of flags. Upper corners stay
// tied to the sagging cable. Only the tips respond to wind and rallies.
export function courtFlags(THREE,scene,points,night) {
  const count=points.length-1,vertices=new THREE.BufferAttribute(new Float32Array(count*9),3);
  const colors=new THREE.BufferAttribute(new Float32Array(count*9),3);
  const palette=night?[0xffcb67,0xff82aa,0x77e6ef]:[0xffb835,0xc04035,0x317ad4,0xffefb0];
  for(let i=0;i<count;i++){
    const a=points[i],b=points[i+1],c=new THREE.Color(palette[i%palette.length]);
    vertices.setXYZ(i*3,a.x+.14,a.y,a.z);
    vertices.setXYZ(i*3+1,b.x-.14,b.y,b.z);
    for(let k=0;k<3;k++)colors.setXYZ(i*3+k,c.r,c.g,c.b);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',vertices);geometry.setAttribute('color',colors);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false}));
  scene.add(mesh);
  const animate=(time,cheer)=>{
    for(let i=0;i<count;i++){
      const a=points[i],wind=.27+.22*Math.sin(time*2.8-i*.4)+cheer*.56;
      vertices.setXYZ(i*3+2,a.x+.5+wind*.25,a.y-.61*Math.cos(wind),a.z+.61*Math.sin(wind));
    }
    vertices.needsUpdate=true;
  };
  animate(0,0);
  return animate;
}
