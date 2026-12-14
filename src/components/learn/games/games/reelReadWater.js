// Motor-only projections. Never inspect labels, accepted words or the answer key.
export function reelLineControl(hook,tip,fight) {
  const slack = 1 - Math.max(0,Math.min(1,fight?.tension || 0));
  return {x:(tip.x+hook.x)/2+(fight?.sway || 0)*8,
    y:(tip.y+hook.y)/2 + Math.min(29,Math.abs(tip.y-hook.y)*.28)*slack};
}

export function reelSurfaceContact(hook,tip,waterTop,planeDepth,fight) {
  if(!hook||!tip||hook.y<waterTop||tip.y>=waterTop)return null;
  // Solve the same quadratic used for the painted line. The rationalised
  // root also handles a taut straight line without a division by zero.
  const control=reelLineControl(hook,tip,fight);
  const dy=waterTop-tip.y,b=control.y-tip.y,a=hook.y-2*control.y+tip.y;
  const t=dy/(b+Math.sqrt(Math.max(0,b*b+a*dy)));
  return {x:(1-t)**2*tip.x+2*(1-t)*t*control.x+t*t*hook.x,y:waterTop,
    depth:Math.min(1,(hook.y-waterTop)/Math.max(1,planeDepth))};
}

export function paintReelWater(ctx,{layout,hull,rod},state,world,reduced) {
  const {width,height,waterTop}=layout;
  const depth=height-waterTop;
  if(!(depth>0))return;
  const t=reduced?0:state.elapsed;
  ctx.save();
  // Refracted light fans out from the moving surface, fading before the bed.
  const rays=ctx.createLinearGradient(0,waterTop,0,height);
  rays.addColorStop(0,world==='moonwood'?'#b0eaff32':'#fffcca2b');
  rays.addColorStop(1,'#feffff00');
  ctx.fillStyle=rays;
  for(let j=-1;j<9;j++){
    const x=(j+.25)*width/8+12*Math.sin(t*.58+j);
    const angle=(j/8-.65)*depth*.5;
    ctx.beginPath();ctx.moveTo(x,waterTop);ctx.lineTo(x+width*.033,waterTop);
    ctx.lineTo(x+angle+width*.08,height);ctx.lineTo(x+angle,height);ctx.closePath();ctx.fill();
  }
  const bed=ctx.createLinearGradient(0,waterTop,0,height);
  bed.addColorStop(0,'#134e6000');bed.addColorStop(1,world==='moonwood'?'#15143894':'#07345480');
  ctx.fillStyle=bed;ctx.fillRect(0,waterTop,width,depth);
  // Plants in the foreground are behind every selectable fish and native plaque.
  for(let j=0;j<34;j++){
    const x=width*(j+.4)/34;
    const h=depth*(.04+.19*Math.pow(Math.cos(j*2.25),4))*(j%7<3?1:.58);
    const sway=Math.sin(j+.82*t)*h*.15;
    ctx.fillStyle=j%2?'#173f568c':'#145a5f9c';
    ctx.beginPath();ctx.moveTo(x-8,height);
    ctx.quadraticCurveTo(x-15,height-h*.56,x+sway,height-h);
    ctx.quadraticCurveTo(x+10+sway,height-h*.45,x+8,height);ctx.fill();
  }
  for(let j=0;j<29;j++){
    const a=(j*.618+t*.087)%1;
    const x=(j*.373%1)*width+Math.sin(j+t*1.2)*7;
    ctx.strokeStyle='#c0f8fc55';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(x,height-a*depth,1+j%4,1.25+j%4,0,0,Math.PI*2);ctx.stroke();
  }
  // A broad shadow stays under the hull. Stern waves open opposite to travel.
  const speed=Math.min(1,Math.abs(state.boatVelocity||0)/170);
  const centre=hull.x+hull.width/2;
  const y=hull.y+hull.height-3;
  for(const r of [1,.83,.62]){
    ctx.fillStyle='#04385430';ctx.beginPath();ctx.ellipse(centre,y,hull.width*.51*r,14*r,0,0,Math.PI*2);ctx.fill();
  }
  if(!reduced&&speed>.035){
    const direction=state.boatVelocity>0?-1:1;
    ctx.strokeStyle='#cff6ffcf';ctx.lineWidth=2;
    for(let j=0;j<7;j++){
      const phase=(t*1.15+j/7)%1,x=centre+direction*(hull.width*.32+phase*100*speed);
      ctx.globalAlpha=(1-phase)*speed;
      ctx.beginPath();ctx.ellipse(x,y+9*phase,8+phase*54,3+phase*8,0,.05,Math.PI);ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
  const hit=reelSurfaceContact(state.hook,rod?.tip,waterTop,depth,state.fight);
  if(hit){
    ctx.strokeStyle='#c9fcff';ctx.lineWidth=2;
    for(let j=0;j<3;j++){
      const r=(j/3+(reduced?0:t*1.3))%1;
      ctx.globalAlpha=1-r;ctx.beginPath();
      ctx.ellipse(hit.x,hit.y,7+43*r,3+9*r,0,0,Math.PI*2);ctx.stroke();
    }
  }
  ctx.restore();
}

// Put the gauge on the open side of the catch. The word plaque and the fish
// stay readable even at the edges of the narrow portrait fishing channel.
export function tensionGauge(hook,layout) {
  const side=hook.x<layout.width/2?1:-1;
  const clearance=Math.max(layout.fishFaceWidth/2,layout.fishBodyRadiusX)+36;
  return {x:Math.min(layout.width-30,Math.max(30,hook.x+side*clearance)),
    y:Math.max(30,Math.min(layout.controlsTop-30,hook.y))};
}

export function drawLineTension(ctx,catchPoint,fight,reduced,layout) {
  const hook=tensionGauge(catchPoint,layout);
  const strain=Math.max(0,Math.min(1,fight.tension));
  ctx.save();ctx.lineWidth=4;
  const radius=22,start=-Math.PI*.5;
  ctx.strokeStyle='#0a3345bf';
  ctx.beginPath();ctx.ellipse(hook.x,hook.y,radius,radius,0,start,start+Math.PI*2);ctx.stroke();
  ctx.strokeStyle=strain>.76?'#ffc475':'#97eaff';
  ctx.beginPath();ctx.ellipse(hook.x,hook.y,radius,radius,0,start,start+Math.PI*2*strain);ctx.stroke();
  if(strain>.76&&!reduced){
    ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(hook.x,hook.y,27,27,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}
