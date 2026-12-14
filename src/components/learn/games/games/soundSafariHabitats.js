import { PHYSICAL_ARCADE_THEMES as worlds } from '../shared/physicalArcadeThemes.js';

// A field visit changes the environment around the same moving sound slots.
// Everything here is painted behind the creatures, their labels and the rim.
export function drawFieldTrip(ctx,state,w,h,still) {
  const {habitat,net}=state,night=state.level?.world==='moonwood';
  const time=still?0:state.time;
  const scale=Math.min(w,h)/640;
  const count=(state.renderProfile?.effectScale??1)<.7?6:11;
  ctx.save();
  const grade=ctx.createLinearGradient(0,0,0,h);
  grade.addColorStop(0,habitat===1?'#102d4180':habitat===2?'#25305755':'#ffb63324');
  grade.addColorStop(.53,'#91bdec00');
  grade.addColorStop(1,night?'#111944aa':'#0f324487');
  ctx.fillStyle=grade;ctx.fillRect(0,0,w,h);
  ctx.lineCap='round';
  if(habitat===2){
    const water=ctx.createLinearGradient(0,.58*h,0,h);
    water.addColorStop(0,night?'#7dd7dc':'#a4e6ff');water.addColorStop(.25,night?'#2b6186':'#209aa9');water.addColorStop(1,'#11384b');
    ctx.fillStyle=water;ctx.strokeStyle='#caefff';ctx.lineWidth=scale*2;
    ctx.beginPath();ctx.moveTo(-4,h*.7);ctx.bezierCurveTo(w*.23,h*.5,w*.61,h*.7,w+5,h*.53);
    ctx.lineTo(w+5,h+5);ctx.lineTo(-4,h+5);ctx.closePath();ctx.fill();
    ctx.save();ctx.clip();
    ctx.strokeStyle='#c5faff87';ctx.lineWidth=1.5*scale;
    for(let n=0;n<count*3;n++){
      const x=w*((n*.618)%1)+scale*7*Math.cos(time+n),y=h*(.62+.33*((n*.2767)%1));
      ctx.beginPath();ctx.ellipse(x,y,scale*(12+7*Math.sin(time*1.2+n)),scale*2,0,.3,2.8);ctx.stroke();
    }
    if(net.y>h*.58)for(let i=0;i<2;i++){
      const t=(time*.7+i*.5)%1;
      ctx.globalAlpha=1-t;ctx.beginPath();ctx.ellipse(net.x,net.y+8,scale*(27+74*t),scale*(12+19*t),0,0,7);ctx.stroke();
    }
    ctx.restore();
    // Leave a real bank beneath the net operator and field camp.
    for(const side of [-1,1]){
      const x=side<0?0:w, y=h*(side<0?.964:1);
      ctx.fillStyle='#453a26';ctx.beginPath();ctx.ellipse(x,y+11,w*.25,h*.118,0,0,7);ctx.fill();
      ctx.fillStyle=night?'#255153':worlds.meadow.foliage;ctx.beginPath();ctx.ellipse(x,y,w*.25,h*.118,0,0,7);ctx.fill();
      ctx.strokeStyle=night?'#5ca3c6':worlds.meadow.ground;ctx.lineWidth=4;ctx.stroke();
    }
  }
  for(const side of [-1,1]){
    ctx.save();ctx.translate(side<0?0:w,habitat===1?0:h);ctx.scale(-side*scale,scale);
    const colour=night?'#1e5366':worlds.dino.foliage;
    if(habitat===1){
      ctx.rotate(-.18);
      for(const [ink,width] of [['#482827',27],['#a96e38',21],['#cf9853',4]]){
        ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(-12,165);
        ctx.quadraticCurveTo(48,53,232,19);ctx.stroke();
      }
      for(let n=0;n<count;n++){
        const x=210*n/count,y=139-Math.sqrt(x)*8.1;
        ctx.save();ctx.translate(x,y);ctx.rotate(.36+Math.sin(n*1.8)*.9+.1*Math.sin(time+n));
        ctx.fillStyle=n%3?colour:worlds.meadow.foliage;ctx.strokeStyle=worlds.moonwood.foliage;ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-34,24,0,72);ctx.quadraticCurveTo(36,21,0,0);ctx.fill();ctx.stroke();
        ctx.strokeStyle='#ffea9d8c';ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(0,56);ctx.stroke();ctx.restore();
      }
    }else{
      for(let n=0;n<count;n++){
        const x=112*n/count,y=-(.36+.64*Math.abs(Math.sin(n*2+side)))*(habitat===0?178:83);
        const near=still?0:Math.max(0,1-Math.hypot((side<0?net.x:w-net.x)/scale-x,(net.y-h)/scale-y)/100);
        const tip=x+17*Math.sin(2*n+side)+6*Math.sin(time*1.5+n)-20*near;
        ctx.fillStyle=n%3?colour:worlds.meadow.foliage;ctx.strokeStyle=worlds.moonwood.foliage;ctx.lineWidth=1.4;
        ctx.beginPath();ctx.moveTo(x-9,5);ctx.quadraticCurveTo(x-7,y*.55,tip,y);
        ctx.quadraticCurveTo(x+8,y*.45,x+8,5);ctx.fill();ctx.stroke();
        if(n%3===0){
          ctx.strokeStyle='#593227';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(tip,y);ctx.lineTo(tip-1,y-24);ctx.stroke();
          ctx.strokeStyle='#d68a47';ctx.lineWidth=3;ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function safariGaze(x,y,time,phase,net) {
  if(!net)return {dx:0,dy:0,blink:false};
  const gap=Math.max(70,Math.hypot(net.x-x,net.y-y));
  return {dx:1.58*(net.x-x)/gap,dy:1.56*(net.y-y)/gap,blink:(time+phase)%3.8<.104};
}

export const habitats=['Reed bed','Treetop','Pond'];
export const insectNames=['Dragonfly','Beetle','Moth'];

// Species comes from the same shuffled physical slot on both flight and catch.
export function speciesOf(critter, habitat) {
  return (critter.type+habitat+critter.spriteFrame)%3;
}

export function flySafariInsect(critter, habitat, time, still) {
  const kind=speciesOf(critter,habitat);
  const phase=((time*critter.speedScale+critter.phase)%5)/5;
  const t=still?0:Math.max(0,(phase-.24)/.76);
  // Return to the exact foot of the perch before resting. All paths remain
  // in their own home cell, even at a narrow viewport.
  const arc=Math.sin(Math.PI*t);
  const dart=Math.tanh(Math.sin(2*Math.PI*t)*3);
  const hop=Math.abs(Math.sin(3*Math.PI*t));
  critter.x=critter.homeX+critter.travelX*(kind===0?.8*dart:Math.sin(t*Math.PI*2)*(kind===1?.54:.78));
  critter.y=critter.homeY-critter.travelY*(kind===0?.84*Math.tanh(arc*5):kind===1?.65*hop:.96*arc);
  critter.perched=!t;
}

export function drawPerch(ctx,c,habitat,w,h) {
  const r=c.r;
  // Upper insects rest on overhanging twigs. Pads appear only at pond level.
  if(habitat===2 && c.homeY+r*.67<h*.67)habitat=1;
  if(habitat===1 && w){
    const root=c.homeX<w*.5?0:w;
    ctx.save();ctx.lineCap='round';
    for(const [ink,width] of [['#5a3725',.39],['#ac6b3b',.24]]){
      ctx.strokeStyle=ink;ctx.lineWidth=r*width;
      ctx.beginPath();ctx.moveTo(root,c.homeY+r*2.1);
      ctx.quadraticCurveTo((root+c.homeX)/2,c.homeY+r*.46,c.homeX,c.homeY+r*.67);ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();ctx.translate(c.homeX,c.homeY+r*.67);ctx.scale(r/30,r/30);
  ctx.lineCap='round';ctx.lineJoin='round';
  function leaf(x,y,angle,colour) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=colour;
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(12,-13,32,-11,45,0);
    ctx.quadraticCurveTo(21,14,0,0);ctx.fill();ctx.strokeStyle='#35673c';ctx.lineWidth=1.7;ctx.stroke();
    ctx.beginPath();ctx.moveTo(3,0);ctx.lineTo(35,0);ctx.stroke();ctx.restore();
  }
  if(habitat===2){
    ctx.scale(1,.43);ctx.lineWidth=5;ctx.strokeStyle='#b7ffff';
    ctx.beginPath();ctx.ellipse(0,6,69,31,0,0,7);ctx.stroke();
    ctx.fillStyle='#68ab43';ctx.beginPath();ctx.ellipse(0,0,54,28,0,.5,6.2);ctx.lineTo(0,0);ctx.fill();
    leaf(24,0,-1.4,'#f39abd');leaf(24,0,-.8,'#fff1ec');
  } else if (habitat===1) {
    for(const [colour,width] of [['#653821',15],['#bd743d',10],['#e7af63',3]]) {
      ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(-59,13);ctx.lineTo(-33,-2);ctx.lineTo(26,2);ctx.lineTo(46,-6);ctx.stroke();
    }
    leaf(39,-4,-.68,'#89c751');leaf(-40,2,-2.48,'#56b069');
  } else {
    leaf(-16,4,-.32,'#9ec846');leaf(0,6,-2.93,'#74b72a');
    for(const [x,y] of [[-42,-42],[47,-24]]) {
      ctx.lineWidth=4;ctx.strokeStyle='#48642c';ctx.beginPath();ctx.moveTo(x*.7,40);ctx.lineTo(x,y);ctx.stroke();
      ctx.lineWidth=9;ctx.strokeStyle='#954d26';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+16);ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawInsect(ctx,c,habitat,x,y,r,time,net=null) {
  if(!Number.isFinite(r)||r<=0) return false;
  const kind=speciesOf(c,habitat);
  const gaze=safariGaze(x,y,time,c.phase||0,net);
  ctx.save();ctx.translate(x,y);ctx.scale(r/30,r/30);
  function glaze(top,bottom) {
    const g=ctx.createLinearGradient(0,-27,0,24);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
  }
  function oval(a,b,rx,ry,rot,fill,outline='#302441') {
    ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(a,b,rx,ry,rot,0,7);ctx.fill();
    if(outline){ctx.strokeStyle=outline;ctx.lineWidth=1.6;ctx.stroke();}
  }
  for(const sign of [-1,1]){
    ctx.save();ctx.scale(sign,1);
    ctx.strokeStyle='#302441';ctx.lineCap='round';ctx.lineWidth=2;
    const tip=16+(net?2.5*Math.sin(time*4+(c.phase||0)+sign):0);
    ctx.beginPath();ctx.moveTo(5,-12);ctx.quadraticCurveTo(7,-27,tip,-31);ctx.stroke();
    oval(tip,-31,2,2,0,'#ffb73a');
    if(kind===1) {
      for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(12,k*9-8);ctx.lineTo(24,11*k-10);ctx.lineTo(27,11*k-5);ctx.stroke();}
    } else {
      ctx.rotate(c.perched?.08+(net ? .032*Math.sin(time*3):0):Math.sin(time*(kind===0?21:12))*.19);
      oval(22,7,19,kind===0?6:12,.4,glaze('#fdfcd7',kind===0?'#6ce9ef':'#e87a97'));
      oval(25,-9,24,kind===0?8:15,-.48,glaze('#fff7d6',kind===0?'#82d7eb':'#ae76d0'));
      oval(34,-14,kind===0?6:5,kind===0?1.8:5,-.5,'#fff8ca',null);
      ctx.strokeStyle='#78335a77';ctx.lineWidth=.9;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(8,-5);ctx.quadraticCurveTo(20,-9+i*3,37-i*5,-17+i*3);ctx.stroke();}
      if(kind===2){oval(23,9,5,5,0,'#703368');oval(23,9,2,2,0,'#ffdd6b',null);}
    }
    ctx.restore();
  }
  oval(0,4,kind===1?20:7,18,0,glaze('#ee925a','#412865'));
  if(kind===1) for(const s of [-1,1]) {
    oval(s*10,5,10,15,-s*.14,glaze('#ffeb6a','#e54124'));
    for(const dy of [0,10])oval(s*11,dy,3,3,0,'#33193d',null);
  }
  oval(0,-11,15,13,0,glaze(kind===0?'#8eeadf':'#ffd097',kind===0?'#086684':'#813665'));
  for(const s of [-1,1]) {
    if(gaze.blink){
      ctx.beginPath();ctx.arc(s*7,-13,4,0,Math.PI);ctx.strokeStyle='#302441';ctx.lineWidth=2;ctx.stroke();
    }else{
      const px=s*7+gaze.dx,py=-13+gaze.dy;
      oval(s*7,-13,6,7,0,'white');oval(px,py,3.6,4.5,0,'#281944',null);
      oval(px+1,py-2,1.5,1.5,0,'white',null);
    }
  }
  ctx.strokeStyle='#2c2239';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,-7,3,.25,2.9);ctx.stroke();
  ctx.restore();return true;
}
