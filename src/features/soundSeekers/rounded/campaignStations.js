import { craft, paint as c } from './campaignCraft.js';

// The stage uses the same unit and origin as the stop ring. Turn the actual
// gear teeth or mirror, grow a plant, or uncover the fossil in the dig bed.
export function makeStation(course,theme,add) {
  const {kind}=course;
  if(kind==='mirror'||kind==='gear'){
    const mirror=kind==='mirror',stand=craft(),ray=craft(),spark=craft();
    stand.box(c.cocoa,0,.16,0,1.84,.28,.61,.08);
    stand.box(c.wood,0,1.08,0,.21,1.94,.18);
    stand.disc(c.honey,0,1.24,.11,.18,.31,.18,Math.PI/2);
    stand.ring(c.copper,0,1.24,0,1.03,.044);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      stand.oval(i?c.cream:c.gold,Math.sin(a)*1.03,1.24+Math.cos(a)*1.03,.05,.072,.072,.071);
    }
    if(mirror){
      stand.star(c.cream,0,2.78,.2,.26);
      stand.thread(c.gold,.022,[[-1.31,2.53,.59],[-.8,2,.59],[0,1.24,.59]]);
      ray.thread(c.gold,.049,[[0,0,0],[0,.74,0],[0,1.52,0]]);
      ray.oval(c.cream,0,1.5,0,.11,.11,.08);
    }else{
      stand.box(c.denim,0,2.56,.25,.68,.21,.19,.04);
      for(const j of [-1,1])stand.box(c.honey,j*.241,2.34,.26,.14,.31,.14);
      ray.box(c.copper,0,.91,0,.2,.53,.166);
    }
    spark.star(c.gold,0,0,0,.43);
    spark.ring(c.cream,0,0,0,.47,.04);
    const housing=add(stand.finish('Index dial')), needle=add(ray.finish(mirror?'Reflected light':'Drive tooth'));
    const lit=add(spark.finish('Lock'));
    needle.material.emissive.set(mirror?c.honey:c.copper);
    needle.material.emissiveIntensity=mirror?.57:.24;
    let angle=null,previous;
    return ({task,anim,dt,gentle,machine})=>{
      housing.visible=needle.visible=!task.done;
      lit.visible=!task.done && task.aligned;
      if(task.done)return;
      const target=(task.turns-task.tune)*Math.PI/4;
      if(previous!==task.target || gentle)angle=target;
      else angle+=(target-angle)*(1-Math.exp(-dt*18));
      previous=task.target;
      const {x,y,z}=machine.position;
      housing.position.set(x,y-1.18,z-.12);
      needle.position.set(x,y,z+.31);
      needle.rotation.z=machine.rotation.z=angle;
      lit.position.set(x,y+1.47,z+.34);
      lit.rotation.z=.16*Math.sin(anim*2);
    };
  }
  if(kind==='garden'||kind==='dig'){
    const dig=kind==='dig',base=craft(),item=craft();
    base.oval(theme.soil,0,.04,0,1.35,.23,1.09);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      base.oval(dig?theme.rock:theme.leaf,Math.sin(a)*1.3,.12,Math.cos(a)*1.02,.29,.19,.28);
    }
    if(dig){
      item.thread(c.cream,.088,[[-1.08,.23,0],[-.56,.4,0],[.24,.37,0],[.84,.73,0]]);
      for(let i=0;i<5;i++){
        const x=-.53+i*.206;
        for(const s of [-1,1])item.thread(c.cream,.047,[[x,.38,0],[x,.31,s*.25],[x-.09,.06,s*(.56-i*.043)]]);
      }
      item.oval(c.cream,.84,.68,0,.34,.22,.22);
      item.oval(c.cocoa,.79,.76,.19,.08,.08,.036);
      item.oval(c.honey,.98,.57,0,.24,.07,.17);
    }else{
      item.thread(theme.leaf,.052,[[0,0,0],[-.05,.45,0],[0,1.26,0]]);
      for(const i of [-1,1])item.oval(theme.leaf,i*.23,i*.09+.63,0,.29,.145,.15,0,0,i*.63);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        item.oval(theme.petals[course.seed%theme.petals.length],Math.cos(a)*.32,1.31+Math.sin(a)*.32,0,.19,.22,.096,0,0,a);
      }
      item.oval(c.gold,0,1.31,.11,.231,.231,.11);
    }
    const bed=add(base.finish(dig?'Excavation':'Garden bed'));
    const prize=add(item.finish(dig?'Valley fossil':'Moonflower'));
    return ({point,index,dt,gentle})=>{
      bed.position.copy(point);
      prize.position.copy(point);prize.position.y+=.17;
      const size=Math.min(1,(index+1)/course.stations.length);
      prize.scale.setScalar(gentle?size:prize.scale.x+(size-prize.scale.x)*(1-Math.exp(-dt*11)));
    };
  }
  return null;
}

// Each world has a unique arrival arch. Each stop fills one lamp on the
// arch. The end of the main place lights a second, inner row of five gems.
export function makeFestival(course,theme,add,end,x,y) {
  if(!course.finale)return;
  const arch=craft(),lit=craft();
  const color=course.seed===10?theme.leaf:course.seed===20?c.copper:c.lilac;
  for(const side of [-1,1]){
    arch.disc(c.cocoa,side*3.65,.92,0,.165,2.16,.14);
    arch.disc(c.honey,side*3.65,.12,0,.38,.28,.31);
    arch.ring(c.honey,side*3.65,1.81,0,.19,.085,1,Math.PI/2);
  }
  const curve=Array.from({length:23},(_,i)=>[3.65*Math.cos(i*Math.PI/22),1.84+3.65*Math.sin(i*Math.PI/22),0]);
  arch.thread(color,.23,curve);
  for(let i=0;i<5;i++)lit.star(c.cream,curve[7+2*i][0]*.83,curve[7+2*i][1]-.8,.15,.235);
  const pendants=course.stations.map(({index})=>{
    const lamp=craft(),a=.18+index*(Math.PI-.36)/(course.stations.length-1);
    lamp.oval(c.gold,0,0,0,.22,.29,.22);
    lamp.ring(c.copper,0,.02,0,.2,.043,1,Math.PI/2);
    const part=add(lamp.finish('Festival lantern'),x+3.65*Math.cos(a),y+1.84+3.65*Math.sin(a),-end-4.42);
    part.material.emissive.set(c.gold);part.material.emissiveIntensity=.48;
    return part;
  });
  if(course.seed===10){
    for(let i=0;i<14;i++){
      const [u,v]=curve[3+Math.floor(i*1.24)];
      arch.oval(theme.grass,u,v+.16,0,.19,.39,.19,0,0,i*.72);
    }
  }else if(course.seed===20){
    for(let i=0;i<22;i++){
      const a=i*Math.PI/21;
      arch.box(c.honey,3.87*Math.cos(a),1.84+3.87*Math.sin(a),0,.3,.44,.32,.04,0,0,a-Math.PI/2);
    }
  }else{
    for(let i=0;i<11;i++){
      const [u,v]=curve[i*2+1];
      arch.star(c.cream,u,v+.48,0,.12+i%3*.06);
    }
  }
  add(arch.finish('Festival arch'),x,y,-end-4.55);
  const stars=add(lit.finish('All five repairs'),x,y,-end-4.55);
  return (index,restored,anim)=>{
    pendants.forEach((item,i)=>{item.visible=i<index;});
    stars.visible=restored;
    stars.rotation.z=.016*Math.sin(anim*2);
  };
}
