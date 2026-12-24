import * as THREE from 'three';

// Preserve the normal + UV layout and indexed geometry expected by the
// furniture batcher, with a continuous highlight round the edge of each board.
export function softBoxGeometry() {
  const box = new THREE.BoxGeometry(1,1,1,4,4,4);
  const {position,normal} = box.attributes;
  const point = new THREE.Vector3(), centre = new THREE.Vector3();
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i);
    centre.copy(point).clampScalar(-.37,.37);
    point.sub(centre).normalize();
    normal.setXYZ(i,point.x,point.y,point.z);
    centre.addScaledVector(point,.13);
    position.setXYZ(i,centre.x,centre.y,centre.z);
  }
  return box;
}

export function finishMaterials(mats) {
  // Seamless growth lines run along the boards. All the wood in a scene
  // samples one small, locally made linear albedo texture.
  const n = 96, bytes = new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x = i/n*Math.PI*2, y = j/n*Math.PI*2;
    const grain = y*8+1.22*Math.sin(x+y*2)+.42*Math.cos(3*x-y);
    const light = 234+10*Math.sin(grain)-16*Math.pow(.5+.5*Math.sin(grain*2),6)+5*Math.sin(5*y+x);
    bytes.set([light,light-5,light-8,255],(j*n+i)*4);
  }
  const wood = new THREE.DataTexture(bytes,n,n);
  wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
  wood.generateMipmaps=true;
  wood.minFilter=THREE.LinearMipmapLinearFilter;
  wood.magFilter=THREE.LinearFilter;
  wood.needsUpdate=true;
  Object.assign(mats.wood,{map:wood,roughness:.72});
  Object.assign(mats.gold,{metalness:.27,roughness:.34});
  Object.assign(mats.water,{roughness:.19,emissive:mats.water.color.clone(),emissiveIntensity:.14});
  mats.rose.roughness=.68;
}

export function craftProps({mesh,oval,plank,pole,ring,curve,resources}) {
  function transient(geometry) {
    geometry.userData.transient=true;
    resources.geometries.add(geometry);
    return geometry;
  }
  function lathe(points,count=24) {
    return transient(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),count));
  }
  function vessel(g,kind,filled) {
    const cup=kind==='cup', pot=kind==='pot', paint=kind==='paint';
    const body=lathe(pot
      ? [[0,0],[.29,0],[.33,.04],[.45,.46],[.51,.49],[.51,.56],[.48,.59],[.43,.59],[.39,.44],[.32,.09],[0,.09]]
      : [[0,0],[.31,0],[.37,.034],[.42,.29],[.47,.63],[.47,.67],[.45,.69],[.42,.67],[.39,.35],[.32,.1],[0,.1]]);
    const size=cup?.68:1;
    mesh(g,body,cup?'cream':pot?'soil':paint?'rose':'sage',0,0,0,size,1,size);
    ring(g,0,pot?.53:.66,0,.465*size,pot?'cream':'gold');
    ring(g,0,.072,0,(pot?.326:.374)*size,cup?'sage':'cream');
    if(cup) {
      curve(g,[[.26,.55,0],[.53,.55,0],[.53,.29,0],[.25,.23,0]],.047);
    } else if(!pot) {
      curve(g,[[-.46,.55,0],[-.43,.86,0],[0,1.12,0],[.43,.86,0],[.46,.55,0]],.027,'dark');
      plank(g,0,1.106,0,.175,.049,.052);
      for(const sign of [-1,1]) oval(g,sign*.46,.55,0,.055,.075,.075,'gold');
      ring(g,0,.23,0,.41,'cream');
      // A stamped daisy makes this pail recognisable from either approach.
      for(const sign of [-1,1]){
        for(let i=0;i<5;i++){
          const a=i*2*Math.PI/5;
          oval(g,.077*Math.sin(a),.434+.077*Math.cos(a),sign*.44,.051,.051,.028,'cream');
        }
        oval(g,0,.435,sign*.45,.045,.045,.032,'gold');
      }
    }
    if(filled||paint){
      oval(g,0,.619,0,.43,.037,.43,paint?'rose':'water');
      if(!paint){
        for(const [x,z,r] of [[-.24,-.08,.074],[-.29,.06,.09],[-.15,.066,.06],[.21,.19,.062],[.15,.11,.041],[.27,.14,.047]]) {
          oval(g,x,.65,z,r,r,r,'cream');
          oval(g,x-.24*r,.65+.75*r,z+.49*r,.25*r,.22*r,.2*r,'white');
        }
        ring(g,.069,.658,-.134,.114,'white').scale.y=.055;
      }
    }
  }
  function basket(g) {
    const body=lathe([[0,0],[.36,.01],[.49,.13],[.555,.54],[.55,.62],[.497,.62],[.427,.16],[0,.123]]);
    mesh(g,body,'wood');
    for(let i=0;i<5;i++)ring(g,0,.17+i*.11,0,.49+.016*i,i%2?'gold':'cream');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const stave=plank(g,Math.sin(a)*.511,.368,Math.cos(a)*.511,.034,.245,.027);
      stave.rotation.set(.16,a,0,'YXZ');
    }
    curve(g,[[-.52,.55,0],[-.46,.92,0],[0,1.16,0],[.46,.92,0],[.52,.55,0]],.052,'gold');
  }
  function dish(g,tray) {
    const dish=lathe([[0,0],[.3,0],[.39,.025],[.49,.08],[.54,.152],[.52,.17],[.44,.11],[.32,.08],[0,.08]]);
    mesh(g,dish,'cream',0,0,0,1,1,tray?.72:1);
    mesh(g,lathe([[0,.025],[.38,.025],[.45,.09],[0,.096]]),'cream',0,0,0,1,1,tray?.72:1);
    ring(g,0,.145,0,.513,'gold').scale.y=tray?.37:.513;
    if(tray)for(const sign of [-1,1])
      curve(g,[[sign*.48,.15,-.109],[sign*.584,.203,0],[sign*.48,.15,.109]],.034,'wood');
  }
  function textile(g,kind,installed) {
    // The towel fits the top rail of the installed drying rack. The towelling
    // bends continuously from the shorter rear panel over the rail to its hem.
    if(kind==='towel'&&installed){
      const panel=(from,to,material,offset=0)=>{
        const plane=transient(new THREE.PlaneGeometry(1,1,22,24));
        const {uv,position}=plane.attributes;
        for(let i=0;i<position.count;i++){
          const s=uv.getX(i), t=from+(1-uv.getY(i))*(to-from);
          const arc=THREE.MathUtils.clamp((t-.31)*Math.PI/.29,0,Math.PI);
          const hem=.023*Math.cos(17*s)+.022*Math.sin(25*s);
          const r=.283+offset+(.014+.04*Math.abs(t-.46))*Math.sin(23*s);
          const drop=2.52*Math.max(0,.31-t,t-.60);
          position.setXYZ(i,(s-.5)*1.37,1.27+.294*Math.sin(arc)-drop+hem*drop,-r*Math.cos(arc));
        }
        plane.computeVertexNormals();
        mesh(g,plane,material);
      };
      panel(0,1,'cream');
      panel(.883,.946,'sage',.007);
      panel(.963,.981,'gold',.007);
      return;
    }
    const towel=kind==='towel',base=towel?'cream':'rose';
    plank(g,0,.053,0,.63,.052,.47,base);
    for(const sign of [-1,1]){
      plank(g,sign*.49,.107,0,.04,.007,.448,towel?'sage':'cream');
      plank(g,sign*.412,.107,0,.012,.007,.448,'gold');
      for(let i=0;i<9;i++)plank(g,sign*.632,.057,(i-4)*.095,.052,.016,.017,'cream');
    }
    for(let i=-1;i<=1;i++)plank(g,0,.109,i*.196,.053,.007,.053,'cream').rotation.y=Math.PI/4;
  }
  function boat(g) {
    const profile=[[0,0],[.44,.002],[.58,.03],[.78,.115],[.96,.312],[1,.37],[.96,.404],[.90,.383],[.79,.206],[.53,.073],[0,.073]];
    const hull=lathe(profile,36);
    function taper(geometry){
      const {position}=geometry.attributes;
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),q=x*x;
        position.setXYZ(i,.97*x,position.getY(i)+q*q*.169,position.getZ(i)*.398*(1-.68*q));
      }
      geometry.computeVertexNormals();
    }
    taper(hull);
    mesh(g,hull,'wood');
    const rail=lathe([[.93,.352],[1,.342],[1.02,.39],[.99,.426],[.886,.426],[.873,.36],[.93,.352]],36);
    taper(rail);
    mesh(g,rail,'cream');
    for(const sign of [-1,1]) {
      plank(g,sign*.364,.337,0,.098,.035,.327,'gold');
      for(let i=-1;i<=1;i++)oval(g,i*.324,.244,sign*(i?.286:.36),.028,.028,.022,'gold');
    }
    curve(g,[[-.94,.52,0],[-.8,.46,.063],[-.68,.36,.22],[-.82,.234,.18],[-.915,.433,.10]],.022);
  }
  function wheel(g,turned) {
    // Waterwheel, with its axle exposed between the two braced supports.
    for(const side of [-1,1]){
      plank(g,.24*side,.342,0,.059,.355,.062);
      plank(g,.24*side,.054,0,.121,.052,.258);
    }
    const rotor=new THREE.Group();
    rotor.position.y=.674;
    rotor.rotation.x=turned?.44:0;
    g.add(rotor);
    for(const side of [-1,1]){
      const rim=ring(rotor,.117*side,0,0,.509,'wood',true);
      rim.rotation.y=Math.PI/2;
      oval(rotor,.306*side,0,0,.057,.104,.104,'gold');
      oval(rotor,.354*side,0,0,.022,.047,.047,'dark');
    }
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, c=Math.cos(a), s=Math.sin(a);
      plank(rotor,0,.268*c,.268*s,.078,.23,.024,'cream').rotation.x=a;
      plank(rotor,0,.559*c,.559*s,.177,.046,.072,i%2?'gold':'wood').rotation.x=a;
    }
    oval(rotor,0,0,0,.273,.144,.144,'wood');
    oval(rotor,.166,.455,0,.046,.073,.073,'rose');
  }
  function lantern(g,lit) {
    pole(g,0,0,0,.63,.062);
    pole(g,0,.46,0,.07,.263,'gold');
    pole(g,0,1.059,0,.061,.264,'gold');
    oval(g,0,.793,0,.25,.312,.25,lit?'glow':'cream');
    for(const x of [-.177,.177])for(const z of [-.177,.177])pole(g,x,.5,z,.572,.017);
    mesh(g,lathe([[.27,1.106],[.296,1.141],[.167,1.21],[.087,1.284],[0,1.297]],12),'wood');
    ring(g,0,1.31,0,.087,'gold',true);
  }

  // One curved, tapering blade shared by the entire verge, including smaller
  // side leaves. It retains volume from the low camera and from above.
  const leaf=new THREE.SphereGeometry(1,7,8);
  resources.geometries.add(leaf);
  const {position}=leaf.attributes;
  for(let i=0;i<position.count;i++){
    const t=.5+.5*position.getY(i), form=1.39-.96*t;
    position.setXYZ(i,.13*position.getX(i)*form,t*1.57-.83*t*t+.049*position.getZ(i),.68*t*t);
  }
  leaf.computeVertexNormals();
  function shrubs(g,kind) {
    if(kind==='hedge'){
      for(let i=-1;i<=1;i++)oval(g,i*.45,.45,0,.52,.45,.42,'sage');
      for(let i=0;i<17;i++){
        const a=i*2.4;
        mesh(g,leaf,'sage',Math.sin(a)*.734,.54,Math.cos(a)*.23,.68,.62,.48).rotation.y=a;
      }
      return;
    }
    const reed=kind==='reed';
    for(let i=0;i<11;i++) {
      const a=i*2.4, x=Math.sin(a), z=Math.cos(a), h=.65+.44*Math.sin(i*5.6+.18)+.21;
      const frond=mesh(g,leaf,'sage',x*.043,0,z*.043,reed?.492:.86,reed?1.25*h:h,reed?.55:.83);
      frond.rotation.set(i*.071,a,0,'YXZ');
      if(reed&&i<4){
        const stem=1.09+.246*Math.sin(4*i);
        pole(g,.189*x,0,.189*z,stem,.016,'sage');
        oval(g,.189*x,stem,.189*z,.056,.162,.056,'wood');
      }
    }
  }
  return {vessel,basket,dish,textile,boat,wheel,lantern,shrubs};
}
