import {
  BufferAttribute, Color, DoubleSide, DynamicDrawUsage, Euler, Group, InstancedMesh, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, Quaternion, RingGeometry, SphereGeometry, Vector3
} from 'three';
import { craft, paint as c, releaseCraft } from './campaignCraft.js';

const tau = Math.PI * 2;
const unit = x => Math.min(1,Math.max(0,x));
const smooth = x => x*x*(3-2*x);
const level = .718;

// Copper hoops, a rolled rim, side grips and a little duck tucked into the
// suds. Keep the barrel hollow so the waterline meets Muddy's coat.
function washTub() {
  const {turned,ring,thread,oval,star,finish} = craft();
  turned(c.wood,0,0,0,[[0,.01],[.966,.01],[1.02,.045],[1.208,.788],
    [1.185,.82],[1.116,.82],[.937,.13],[0,.13]]);
  for(let i=0;i<18;i++){
    const a=i*tau/18,x=Math.sin(a),z=Math.cos(a);
    thread(c['wood-deep'],.013,[[1.01*x,.038,1.01*z],[1.11*x,.38,1.11*z],[1.216*x,.81,1.216*z]]);
    if(!(i%3))oval(c.gold,1.167*x,.593,1.167*z,.046,.046,.046);
  }
  for(const y of [.145,.593]) ring(c.cocoa,0,y,0,1.02+y*.254,.044,1,Math.PI/2);
  ring(c.honey,0,.811,0,1.168,.076,1,Math.PI/2);
  for (const s of [-1,1]){
    thread(c.copper,.052,[[1.09*s,.63,-.26],[1.352*s,.84,-.29],[1.4*s,.88,0],[1.352*s,.84,.29],[1.09*s,.63,.26]]);
  }
  oval(c.teal,0,.37,1.123,.262,.242,.069);
  star(c['lantern-lit'],0,.37,1.181,.159);
  return finish('Muddy’s wash tub',.57);
}

function floorShade() {
  const disk=new RingGeometry(.001,1.52,40,12).rotateX(-Math.PI/2);
  const points=disk.attributes.position;
  const tint=new Color(c.ink);
  const shaded=new BufferAttribute(new Float32Array(points.count*4),4);
  for(let i=0;i<points.count;i++){
    const r=Math.hypot(points.getX(i),points.getZ(i));
    shaded.setXYZW(i,tint.r,tint.g,tint.b,.65*smooth(unit((1.52-r)/.67)));
  }
  disk.setAttribute('color',shaded);
  const shade=new Mesh(disk,new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  shade.position.set(.043,.002,-.061);
  return shade;
}

function suds() {
  const {oval,finish}=craft();
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    if(i>24 && i<30)continue;
    const x=Math.sin(a),z=Math.cos(a),r=.112+.047*Math.sin(i*7.6);
    oval(i%3?c.white:c['room-sky-top'],x*.967,.02,z*.967,r*1.4,r*1.12,r*1.25);
    if(i%3)oval(c.white,x*.951,r,z*.951,r*.54,r*.54,r*.54);
  }
  return finish('Soap bubbles',.2);
}

function duck() {
  const {oval,finish}=craft();
  oval(c.gold,0,.056,0,.182,.144,.213);
  oval(c['lantern-lit'],0,.188,.116,.135,.132,.14);
  oval(c.copper,0,.177,.249,.092,.041,.085);
  for(const side of [-1,1]){
    oval(c.ink,side*.071,.22,.224,.021,.021,.021);
    oval(c['lantern-lit'],side*.156,.081,-.029,.046,.067,.125,.28);
  }
  return finish('Floating duck',.26);
}

// The excursion owns the companion and its animation mixer. Pose the arms
// relative to the current clip on every update, with no writes to clip tracks.
export function createBath(scene,x,y,z,partner,gentle,hero) {
  const root=new Group();
  root.name='Bath time';
  root.position.set(x,y,z);
  scene.add(root);
  const bubbles=suds(),toy=duck();
  const water=new Mesh(new RingGeometry(.001,1.125,40,8).rotateX(-Math.PI/2),
    new MeshStandardMaterial({color:c.water,roughness:.25}));
  water.name='Waterline';
  const surface=water.geometry.attributes.position;
  surface.setUsage(DynamicDrawUsage);
  // A falling body pushes up a hollow sheet. Its crests shear into the
  // individual drops below, then collapse outwards onto the surface.
  const crown=new Mesh(new RingGeometry(.1,1,64,4),
    new MeshStandardMaterial({color:c['room-sky-top'],roughness:.22,side:DoubleSide}));
  crown.name='Landing wave';
  crown.frustumCulled=false;
  const sheet=crown.geometry.attributes.position;
  sheet.setUsage(DynamicDrawUsage);
  const spray=new InstancedMesh(new SphereGeometry(1,12,8),
    new MeshStandardMaterial({roughness:.21}),38);
  spray.name='Splash';
  spray.count=0;
  spray.frustumCulled=false;
  spray.instanceMatrix.setUsage(DynamicDrawUsage);
  const blue=new Color(c.water),ice=new Color(c.white);
  for(let i=0;i<38;i++)spray.setColorAt(i,i%3?blue:ice);
  root.add(washTub(),floorShade(),water,bubbles,toy,spray,crown);
  const from=partner.position.clone(),start=partner.rotation.clone(),size=partner.scale.clone();
  const direction=Math.sign(x-from.x)||-1;
  const pose=new Object3D(),angles=new Euler(),q=new Quaternion(),delta=new Quaternion();
  const set=['Left','Right'].map(side=>({
    arm:partner.getObjectByName('Arm'+side),
    ear:partner.getObjectByName('Ear'+side),
    foot:partner.getObjectByName('Foot'+side)
  }));
  function flex(bone,pitch,roll) {
    if (!bone)return;
    angles.set(pitch,0,roll,'ZXY');
    q.copy(bone.quaternion).premultiply(delta.setFromEuler(angles));
    bone.matrix.compose(bone.position,q,bone.scale);
    bone.matrixWorldNeedsUpdate=true;
  }
  function reset() {
    partner.position.copy(from);
    partner.rotation.copy(start);
    partner.scale.copy(size);
    for(const limb of set)for(const bone of Object.values(limb))bone?.updateMatrix();
  }
  const target=new Vector3();
  function drop(px,py,pz,r,stretch=1){
    pose.position.set(px,py,pz);
    pose.scale.set(r,r*stretch,r);
    pose.updateMatrix();
    spray.setMatrixAt(spray.count++,pose.matrix);
  }
  let elapsed=0, playing=false;
  function tick(time,dt,bathing,reduced=gentle) {
    if (!bathing && playing)reset();
    elapsed=bathing && playing ? elapsed+dt : 0;
    playing=bathing;
    if(reduced && bathing)elapsed=Math.max(elapsed,1.11);
    const t=bathing ? (reduced?1.11:elapsed) : 0;
    const anim=reduced?0:time;
    const enter=unit((t-.19)/.72),path=smooth(enter);
    const flight=4*enter*(1-enter);
    const windup=Math.sin(Math.PI*unit(t/.19))**2;
    // First hoof contact with the surface precedes the bottom of the arc.
    const landing=t-.81,play=Math.max(0,landing-.38);
    const beat=reduced ? 0 : tau*play/1.53;
    const settle=landing<0 || reduced ? 0 : Math.sin(landing*17)*Math.exp(-landing*6);
    const rock=Math.sin(beat);
    if(bathing){
      target.set((hero?.position.x??x+1.3)-x,0,(hero?.position.z??z+2.8)-z);
      const facing=Math.atan2(target.x,target.z)*.6;
      partner.position.lerpVectors(from,root.position,path);
      partner.position.y+=1.19*flight+.171*path-.06*settle+.074*rock*rock;
      partner.scale.copy(size).multiplyScalar(1+.045*windup);
      partner.scale.y=size.y*(1-.135*windup+.048*flight-.096*settle);
      partner.rotation.set(.077*windup-.089*flight+.044*settle,
        start.y+(facing-start.y)*path+.77*direction*flight+.16*rock,-.067*rock);
      for(let i=0;i<2;i++){
        const side=i?1:-1, scoop=.5*(1+side*rock)*path;
        flex(set[i].arm,-.2*flight-1.17*scoop,side*(1.12*flight+.22*path));
        flex(set[i].ear,.41*flight+.17*settle,side*(.42*flight-.13*rock));
        flex(set[i].foot,-flight*.56,side*.21*flight);
      }
    }
    const displaced=unit(landing*9);
    const crest=reduced ? 0 : .16*settle;
    const ripple=reduced ? 0 : .044*rock;
    const height=level+.036*displaced;
    for(let i=0;i<surface.count;i++){
      const px=surface.getX(i),pz=surface.getZ(i);
      const depth=Math.hypot(px,pz);
      surface.setY(i,(.017*Math.sin(depth*6-anim*3)+crest*depth+ripple*px)*depth);
    }
    surface.needsUpdate=true;
    water.geometry.computeVertexNormals();
    water.position.y=height;
    bubbles.position.y=height+crest+.01*Math.sin(anim*3);
    bubbles.rotation.z=ripple;
    toy.position.set(-.789,height+crest-ripple+.025*Math.sin(anim*4),.49);
    toy.rotation.set(.12*Math.sin(anim*4),.21+.29*Math.sin(anim*2),.14*Math.sin(anim*3)-ripple);
    const wave=unit(landing/.51);
    crown.visible=!reduced && wave>0 && wave<1;
    if(crown.visible){
      const force=4*wave*(1-wave);
      for(let i=0;i<sheet.count;i++){
        const a=tau*(i%65)/64,f=Math.floor(i/65)/4;
        const crest=.18+.22*Math.sin(4*a)**2+.28*Math.cos(3*a+.5)**6;
        const r=.734+.21*wave+f*f*(.07+.19*wave)+.06*Math.cos(6*a)*f;
        sheet.setXYZ(i,Math.sin(a)*r,height-.079+force*crest*f,Math.cos(a)*r);
      }
      sheet.needsUpdate=true;
      crown.geometry.computeVertexNormals();
    }
    tick.splash=0;
    spray.count=0;
    if (!reduced && landing>0 && landing<.9){
      for(let i=0;i<24;i++){
        const angle=i*2.4,u=unit((landing-(i%3)*.042)/(.51+.061*(i%6)));
        const radial=.845+u*(.41+i%5*.177);
        const rise=4*u*(1-u);
        const dy=rise*(.62+.29*(i%5))-.7*u*u;
        if(u>0 && u<1)drop(radial*Math.sin(angle),height+dy,radial*Math.cos(angle),.057+.033*rise,1.94-rise);
      }
    }
    // Each hoof lifts a small fan of water across the gap to Bouncy.
    if(!reduced && play>0){
      const cycle=play/.765;
      const contact=unit(((cycle%1)*.765-.505)/.247);
      tick.splash=Math.sin(Math.PI*contact)**2;
      const side=Math.floor(cycle)%2?-1:1;
      const angle=partner.rotation.y;
      const ox=.65*side*Math.cos(angle)+.58*Math.sin(angle);
      const oz=.58*Math.cos(angle)-.65*side*Math.sin(angle);
      for(let i=0;i<14;i++){
        const u=unit(((cycle%1)*.765-.013*i)/.59),rise=4*u*(1-u);
        if(u>0 && u<1)drop(ox+(target.x-ox)*u+.37*rise*Math.cos(i*2.4),
          height+(.39+.72*(i%3)/3)*u+rise*(.68+.153*(i%7)),
          oz+(target.z-oz)*u+.46*rise*Math.sin(i*2.4),.048+.038*rise,1.62-.57*rise);
      }
    }
    spray.instanceMatrix.needsUpdate=true;
  }
  tick(0,0,false);
  tick.dispose=()=>{reset();spray.dispose();releaseCraft(root);};
  return tick;
}
