import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { compactScenery } from './burrowPartMeshes.js';

// The mill spans the western channel. Its axle sits above the water line
// and the tips of the paddles dip below it. Positive z faces the builder.
export function buildMill(T, resources, flow) {
  const base = new T.Group(), wheel = new T.Group(), blade = new T.Group();
  const material = (id,color) => resources.get('mill:'+id,()=>new T.MeshStandardMaterial({color,roughness:.73}));
  const oak=material('oak','#a15a27'), sun=material('pine','#efa943'), iron=material('iron','#254153');
  const cream=material('rim','#ffe4a3');
  function part(node, geo, mat, x,y,z,rot=0) {
    const m=new T.Mesh(geo,mat);
    m.position.set(x,y,z); m.rotation.z=rot; node.add(m);
    return m;
  }
  const timber=(w,h,d)=>resources.get(['mill',w,h,d].join(':'),()=>new RoundedBoxGeometry(w,h,d,1,.022));
  // Rounded timbers are non-indexed. Match their vertex layout once per
  // cached part so the wheel and cradle can each batch by material.
  const hoop=(r,t)=>resources.get('mill:hoop:'+r+':'+t,()=>new T.TorusGeometry(r,t,6,32).toNonIndexed());
  const axle=resources.get('mill:axle',()=>new T.CylinderGeometry(.11,.11,1.05,12).toNonIndexed());
  for(const z of [-.43,.43]) {
    for(const side of [-1,1]) part(base,timber(.115,.96,.11),oak,-1+side*.23,.13,z,-side*.45);
    part(base,timber(.48,.105,.13),sun,-1,.53,z);
  }
  part(base,axle,iron,-1,.42,0).rotation.x=Math.PI/2;
  for(const sign of [-1,1]){
    const z=sign*.285;
    part(wheel,hoop(.56,.066),oak,0,0,z);
    part(wheel,hoop(.492,.024),sun,0,0,z);
    for(let i=0;i<4;i++)part(wheel,timber(1.07,.075,.065),sun,0,0,z,i*Math.PI/4);
    part(wheel,hoop(.125,.045),iron,0,0,z);
    part(base,hoop(.09,.022),cream,-1,.42,sign*.535);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    part(wheel,timber(.17,.085,.73),i%2?sun:oak,.625*Math.cos(a),.625*Math.sin(a),0,a+Math.PI/2);
    part(wheel,timber(.06,.06,.035),cream,.559*Math.cos(a),.559*Math.sin(a),.352,a);
  }
  part(base,axle,oak,0,.12,0);
  part(base,hoop(.11,.03),sun,0,.55,0).rotation.x=Math.PI/2;
  part(base,timber(.17,.095,.17),cream,0,.65,0);
  for(const y of [-.16,.045,.25])part(blade,timber(.72,.19,.115),sun,.34,y,0);
  part(blade,timber(.1,.66,.13),oak,.66,.04,0);
  part(blade,timber(.66,.074,.145),oak,.35,.04,0,.62);
  const spray=new T.Group(),drop=resources.get('mill:drop',()=>new T.SphereGeometry(.046,6,5));
  for(let i=0;i<8;i++)part(spray,drop,material('foam','#e2ffff'),0,0,0);
  for (const [key,obj] of [['cradle',base],['wheel',wheel],['gate',blade]]) compactScenery(T,obj,resources,'mill-'+key);
  base.position.z=flow.z-5;
  wheel.position.set(-1,.42,0);
  base.add(wheel,blade,spray);
  blade.rotation.y=flow.turns%2?Math.PI:0;
  function animate(at) {
    wheel.rotation.z=flow.mill ? -at*1.4 : 0;
    spray.children.forEach((m,i)=>{
      const dir=i%2?1:-1, t=(at*1.2+i*.213)%1;
      m.visible=dir>0?flow.garden:flow.mill;
      m.position.set(dir*(.26+t*1.08),-.226+.055*Math.sin(Math.PI*t),.23*Math.sin(i*9));
      m.scale.x=1.5+Math.sin(i);
    });
  }
  return {base,animate};
}

// Same projection and branch state when the tablet falls back to Canvas.
export function paintMill(ctx,p,flow,time) {
  const at=(x,y,z=0)=>p.project(x,y,flow.z-5+z);
  ctx.save();ctx.lineCap='round';
  const line=(a,b,w,colour)=>{
    ctx.strokeStyle=colour;ctx.lineWidth=Math.max(1,w*p.scale);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  };
  const oak='#774221',sun='#f2ae4b';
  for(const side of [-1,1]){
    line(at(-1+side*.38,-.19,.4),at(-1,.47,.4),.12,oak);
    if(side>0?flow.garden:flow.mill) for(let i=0;i<4;i++){
      const x=side*(.25+(time*1.2+i*.25)%1);
      line(at(x,-.21,i*.12-.2),at(x+side*.1,-.21,i*.12-.2),.04,'#edffff');
    }
  }
  const spoke=(a,r,z)=>at(-1+r*Math.cos(a),.42+r*Math.sin(a),z);
  for(const z of [-.27,.27]){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6-(flow.mill?time*1.4:0);
      line(spoke(a,.6,-.29),spoke(a,.6,.29),.13,i%2?sun:oak);
      line(at(-1,.42,z),spoke(a,.56,z),.065,'#ce7729');
      line(spoke(a,.56,z),spoke(a+Math.PI/6,.56,z),.105,oak);
    }
  }
  line(at(-1,.42,.27),at(-1,.42,.55),.18,'#30384a');
  const x=flow.turns%2?-.65:.65;
  line(at(0,.035),at(x,.035),.49,oak);line(at(0,.035),at(x,.035),.35,sun);
  line(at(0,-.2),at(0,.6),.22,oak);line(at(0,.56),at(0,.64),.19,'#ffe3a3');
  ctx.restore();
}
