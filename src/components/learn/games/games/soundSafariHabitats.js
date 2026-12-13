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

export function drawPerch(ctx,c,habitat) {
  const r=c.r;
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

export function drawInsect(ctx,c,habitat,x,y,r,time) {
  if(!Number.isFinite(r)||r<=0) return false;
  const kind=speciesOf(c,habitat);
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
    ctx.beginPath();ctx.moveTo(5,-12);ctx.quadraticCurveTo(7,-27,16,-31);ctx.stroke();
    oval(16,-31,2,2,0,'#ffb73a');
    if(kind===1) {
      for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(12,k*9-8);ctx.lineTo(24,11*k-10);ctx.lineTo(27,11*k-5);ctx.stroke();}
    } else {
      ctx.rotate(c.perched?.08:Math.sin(time*17)*.13);
      oval(22,7,19,kind===0?6:12,.4,glaze('#fdfcd7',kind===0?'#6ce9ef':'#e87a97'));
      oval(25,-9,24,kind===0?8:15,-.48,glaze('#fff7d6',kind===0?'#82d7eb':'#ae76d0'));
      oval(34,-14,kind===0?6:5,kind===0?1.8:5,-.5,'#fff8ca',null);
      if(kind===2)oval(23,9,5,5,0,'#703368');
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
    oval(s*7,-13,6,7,0,'white'); oval(s*7,-12,3.6,4.5,0,'#281944',null);
    oval(s*7+1,-14,1.5,1.5,0,'white',null);
  }
  ctx.strokeStyle='#2c2239';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,-7,3,.25,2.9);ctx.stroke();
  ctx.restore();return true;
}
