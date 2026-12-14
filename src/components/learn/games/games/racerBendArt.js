import {racerTerrainHeight} from './soundRacerScenery.js';
import {sampleCircuitPath, offsetCircuitPoint} from '../../../../utils/soundRacerPhysics.js';
import {racerGhostPosition, racerLineOffset} from '../../../../utils/soundRacerLines.js';
import {disposeOwnedSportsPrimaryGroup} from './sportsOwnedGltfResources.js';

// Shared geometry for the primary and Canvas drivers. These are scenery
// groups, deliberately kept out of the physical gates and their checkpoints.
export function createRacerBendArt(THREE,scene,track,bends) {
  const root = new THREE.Group();
  scene.add(root);
  const objects = [];
  function group() {
    const mesh = new THREE.Group();
    root.add(mesh); objects.push({mesh});
    return mesh;
  }
  function shape(parent,geometry,color,x,y,z,opacity=1) {
    const material = new THREE.MeshStandardMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,roughness:.78});
    const mesh = new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const box = (node,c,x,y,z,w,h,d,a)=>shape(node,new THREE.BoxGeometry(w,h,d),c,x,y,z,a);
  function place(node,distance,side,lift=0) {
    const road=sampleCircuitPath(track.path,distance), p=offsetCircuitPoint(road,side);
    node.position.set(p.x,p.y+lift,p.z);
    node.rotation.order='YXZ';
    node.rotation.y=-road.heading;
    node.rotation.z=road.bank||0;
    node.rotation.x=Math.atan2(sampleCircuitPath(track.path,distance+1).y-road.y,1);
  }
  const length=track.totalLength;
  const mill=group(), sails=new THREE.Group();
  place(mill,.18*length,10);
  mill.scale.set(1.12,1.38,1.12);
  mill.rotation.x=mill.rotation.z=0;
  const ground=node=>racerTerrainHeight(track.path,node.position.x,node.position.z);
  const shade=node=>shape(node,new THREE.CylinderGeometry(1,1,.04,12),0x234128,0,.095,0,.32);
  mill.position.y=ground(mill);
  shade(mill).scale.set(4.1,1,4.1);
  shape(mill,new THREE.CylinderGeometry(2,3.4,10,10),0xffedc3,0,5,0);
  shape(mill,new THREE.CylinderGeometry(3.5,3.5,.75,10),0x875734,0,.375,0);
  shape(mill,new THREE.CylinderGeometry(2.7,2.7,.3,10),0xa55532,0,5.7,0);
  shape(mill,new THREE.CylinderGeometry(3.06,3.06,.3,10),0x653521,0,10,0);
  box(mill,0x653521,0,1.5,3.34,1.95,3,.23);
  box(mill,0xc16a36,0,1.35,3.48,1.48,2.7,.16);
  box(mill,0x3a4455,0,4.5,2.92,1.65,1.6,.18);
  box(mill,0x72cae5,0,4.5,3.04,1.3,1.24,.1);
  box(mill,0x643c28,0,4.5,3.12,.1,1.35,.1);
  box(mill,0x643c28,0,4.5,3.12,1.45,.1,.1);
  shape(mill,new THREE.ConeGeometry(3,4,9),0xb84635,0,12,0);
  mill.add(sails);sails.position.set(0,8,4);
  shape(sails,new THREE.DodecahedronGeometry(.62),0xa74e29,0,0,.45);
  for (let i=0;i<4;i++) {
    const arm=new THREE.Group();sails.add(arm);arm.rotation.z=i*Math.PI/2;
    box(arm,0x784027,0,3,0,.26,6,.25);
    box(arm,0xffe4a6,.56,3.9,0,1,4,.2);
    box(arm,0x9d5028,1.04,3.9,.1,.09,4,.1);
    box(arm,0xde4935,.53,5.8,.02,1.2,.45,.28);
  }
  const viaduct=group();
  place(viaduct,.51*length,0);
  viaduct.rotation.x=viaduct.rotation.z=0;
  box(viaduct,0xb9744c,0,11.5,0,51,2.1,4);
  box(viaduct,0xffdb9a,0,12.8,0,51,.55,4.5);
  for (const x of [-16,0,16]) {
    for (const sign of [-1,1]) {
      box(viaduct,0xda9967,x+sign*6,9.75,0,4,1.25,3.8).rotation.z=-sign*.48;
    }
  }
  for (const x of [-24,-8,8,24]) {
    const position=offsetCircuitPoint(sampleCircuitPath(track.path,.51*length),x);
    const base=racerTerrainHeight(track.path,position.x,position.z)-viaduct.position.y;
    box(viaduct,0xe3aa76,x,(10.5+base)/2,0,2.5,10.5-base,3.6);
    box(viaduct,0x945836,x,base+.6,0,3,1.2,4);
  }
  const express=new THREE.Group(); viaduct.add(express);
  for(let i=0;i<3;i++) {
    box(express,0xc83639,i*4,14,0,3.7,2,2.2);
    box(express,0x22495f,i*4,14.25,1.2,3,.74,.2);
    box(express,0xffd084,i*4,15.1,0,3.9,.3,2.3);
  }
  const orchard=[];
  for(let i=0;i<6;i++) {
    const tree=group();
    place(tree,.82*length+i*4,(i%2?1:-1)*9);
    tree.position.y=ground(tree);
    tree.rotation.x=0;
    shade(tree).scale.set(2.1,1,1.8);
    box(tree,0x7a4425,0,2.6,0,1,5.2,1);
    shape(tree,new THREE.DodecahedronGeometry(3),i%2?0x72ac48:0x438450,0,5,0);
    for (const x of [-1.2,.3,1.42])
      shape(tree,new THREE.IcosahedronGeometry(.54),x<0?0xffb331:0xe34732,x,x+4.85,2.23);
    orchard.push(tree);
  }
  const markers=Array.from({length:28},(_,i)=>{
    const m=group();
    box(m,i%2?0xffb733:0x54f7e8,0,0,0,.55,.055,1.55);
    m.visible=false;
    return m;
  });
  const hoops=Array.from({length:4},(_,i)=>{
    const arch=group();
    const rim=shape(arch,new THREE.TorusGeometry(1.68,.094,6,28,Math.PI),i%2?0xffbe28:0x22b9f6,0,.75,0);
    rim.material.emissive.setHex(i%2?0xa94b00:0x006d77);
    for(const side of [-1,1]) box(arch,0xfff0bf,side*1.68,.39,0,.17,.78,.17);
    arch.visible=false;
    return arch;
  });
  const ghost=group();
  const shell=shape(ghost,new THREE.SphereGeometry(1,10,6),0x5adceb,0,.52,0,.57);
  shell.scale.set(1.04,.43,1.55);
  const seat=shape(ghost,new THREE.SphereGeometry(1,8,5),0x93f6ff,0,1.06,-.15,.52);
  seat.scale.set(.52,.55,.55);
  const helmet=shape(ghost,new THREE.SphereGeometry(.43,9,6),0xa4faff,0,1.53,-.12,.58);
  helmet.scale.y=1.05;
  box(ghost,0xe6fbff,0,.98,1.22,1.76,.12,.4,.67);
  for(const x of [-1,1]) {
    box(ghost,0xc7fcff,x*.6,.83,1.23,.09,.38,.15,.62);
    const lamp=shape(ghost,new THREE.SphereGeometry(.11,6,4),0xffdc79,x*.66,.6,1.2,.84);
    lamp.scale.x=1.6;
    for(const z of [-.88,.88]){
      const wheel=shape(ghost,new THREE.CylinderGeometry(.38,.38,.32,10),0x275b7c,x*.95,.38,z,.54);
      wheel.rotation.z=Math.PI/2;
    }
  }
  ghost.visible=false;
  let clock=0;
  function update(dt,progress,line,samples,clear,reduced) {
    if (!reduced) clock+=dt;
    const inRange=(point,far=105,behind=7)=>{
      const distance=(point-progress%length+length+behind)%length-behind;
      return distance<=far;
    };
    mill.visible=inRange(.18*length);
    viaduct.visible=inRange(.51*length,126,2);
    sails.rotation.z=clock*.68+.55;
    express.position.x=17*Math.sin(clock*.39)-5;
    orchard.forEach((tree,i)=>{
      tree.visible=inRange(.82*length+i*4,82);
      tree.rotation.z=.025*Math.sin(clock*2+i);
    });
    const bend=clear && bends.find(b=>progress>=b.start-5 && progress<=b.end);
    markers.forEach((m,i)=>{
      const direction=i%2?1:-1;
      const z=(bend?.start||0)+Math.floor(i/2)*((bend?.end||0)-(bend?.start||0))/13;
      m.visible=Boolean(bend && z>=progress+1.25 && (!line||line.direction===direction));
      if (m.visible) place(m,z,racerLineOffset(bend,direction,z),.12);
    });
    hoops.forEach((arch,i)=>{
      const z=line?.targets?.[i];
      arch.visible=Boolean(clear && bend && line?.bend===bend && z>progress+.55);
      if(arch.visible){
        place(arch,z,racerLineOffset(bend,line.direction,z),.04);
        arch.scale.setScalar(reduced?1:1+.021*Math.sin(clock*4+i));
      }
    });
    ghost.visible=Boolean(clear && samples && progress+5<track.raceLength);
    if (ghost.visible) place(ghost,progress+5,racerGhostPosition(samples,progress+5));
  }
  return {objects,update,dispose(){scene.remove(root);disposeOwnedSportsPrimaryGroup(root);}};
}
