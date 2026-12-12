// The simulator supplies positions and the exact leading carrier on both
// renderers. This view does not know which words are correct.
const skyFor = { easy:'meadow', medium:'dino', hard:'moonwood' };
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));

export function flightLayout(w,h) {
  const narrow = w < 520;
  const laneWidth = Math.min(w*.28,h*.27);
  const ringY = h * (narrow ? .65 : .605);
  const approachY = Math.min(ringY-58,Math.max(h*.31, h<=420 ? 97 : 202));
  const plateWidth = Math.min(.37*w,clamp(h*.25,124,196));
  const plateHeight = clamp(h*.097,w>=768&&h>420?72:56,78);
  return { cx:w/2, laneWidth, ringY, approachY, plateWidth, plateHeight };
}

export function leadingRocketWord(bubbles,noseZ) {
  let leader = null;
  for (const bubble of bubbles) {
    if (!bubble.userData.word || !bubble.userData.alive || bubble.userData.passed) continue;
    if (noseZ - bubble.position.z > 38 || bubble.position.z > noseZ) continue;
    if (!leader || bubble.position.z > leader.position.z) leader = bubble;
  }
  return leader;
}

function ellipse(ctx,x,y,rx,ry,colour) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle = colour;
  ctx.fill();
}

function drawCourier(ctx,x,y,size,bank,pulse) {
  ctx.save();
  ctx.translate(x,y); ctx.rotate(-bank*.35);
  ctx.scale(size/100,size/100);
  const hull = ctx.createLinearGradient(-34,0,32,0);
  hull.addColorStop(0,'#3589b8'); hull.addColorStop(.38,'#fff');
  hull.addColorStop(.68,'#c3edff'); hull.addColorStop(1,'#2862aa');
  const glass = ctx.createRadialGradient(-5,-5,1,0,0,20);
  glass.addColorStop(0,'#ecf7ff'); glass.addColorStop(.4,'#52d8fc'); glass.addColorStop(1,'#112e62');
  function panel(path,fill) {
    const shape = new Path2D(path);
    ctx.lineWidth = 2; ctx.strokeStyle='#172747'; ctx.fillStyle=fill;
    ctx.fill(shape); ctx.stroke(shape);
  }
  for (const sign of [-1,1]) {
    ctx.save(); ctx.scale(sign,1);
    ellipse(ctx,35,26,7,19+pulse*4,'#66edff90');
    ellipse(ctx,35,20,4,15+pulse*3,'#ffebad');
    panel('M12 -25 Q53 0 54 30 L17 16 Z','#e85b40');
    panel('M31 -9 L39 -9 L42 15 L28 15 Z',hull);
    ellipse(ctx,35,14,7,3,'#46e8ff');
    ctx.restore();
  }
  ellipse(ctx,0,55,12,29+pulse*6,'#42e2ffc0');
  ellipse(ctx,0,54,7,19+pulse*4,'#fffaca');
  panel('M-15 30 H15 L19 48 H-19 Z','#375c8a');
  panel('M0 -55 Q32 -36 23 27 Q21 45 0 45 Q-21 45 -23 27 Q-32 -36 0 -55',hull);
  panel('M0 -55 Q10 -49 15 -37 Q0 -41 -15 -37 Q-10 -49 0 -55','#ff6642');
  ellipse(ctx,0,-6,18,21,'#173860'); ellipse(ctx,0,-6,15,18,glass);
  ellipse(ctx,-5,-14,5,3,'#fff'); ellipse(ctx,0,44,19,8,'#182449');
  ellipse(ctx,0,44,14,5,'#5feeff'); ellipse(ctx,0,44,9,3,'#fffee2');
  ctx.restore();
}

function drawFlight(ctx,sky,layout,frame) {
  const { w,h,noseZ,bubbles,elapsed,bank,reducedMotion,shipX,theme } = frame;
  const { cx,laneWidth,ringY,approachY } = layout;
  const time = reducedMotion ? 0 : elapsed;
  ctx.save();
  ctx.setTransform(ctx.canvas.width/w,0,0,ctx.canvas.height/h,0,0);
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#081330');
  gradient.addColorStop(.45,'#383677');
  gradient.addColorStop(1,'#061538');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  if (sky.complete && sky.naturalWidth>0) {
    const scale=Math.max(w/sky.naturalWidth,h/sky.naturalHeight);
    ctx.globalAlpha=.72;
    ctx.drawImage(sky,(w-sky.naturalWidth*scale)/2,(h-sky.naturalHeight*scale)/2,sky.naturalWidth*scale,sky.naturalHeight*scale);
    ctx.globalAlpha=1;
  }
  for (let i=0;i<65;i++){
    ctx.fillStyle= i%4 ? '#ffe9bcaa' : '#b8fcff';
    ctx.fillRect(((i*277+i*i*117)%997)/997*w,(((i*379+i*i*29)%941)/941*h+time*(3+i%8))%h,1+i%2,1+i%2);
  }
  const rail = '#'+theme.rail.toString(16).padStart(6,'0');
  const horizon=approachY+h*.06;
  const scale = y => (y-horizon)/Math.max(1,ringY-horizon);
  ctx.fillStyle='#111d49d9';
  ctx.beginPath();ctx.moveTo(cx,horizon);ctx.lineTo(cx-laneWidth*1.6*scale(h),h);ctx.lineTo(cx+laneWidth*1.6*scale(h),h);ctx.fill();
  for (const i of [-1.5,-.5,.5,1.5]){
    ctx.beginPath();ctx.moveTo(cx,horizon);ctx.lineTo(cx+i*laneWidth*scale(h),h);
    ctx.lineWidth=Math.abs(i)>1 ? 4 : 2;ctx.strokeStyle=Math.abs(i)>1 ? rail : '#aadfff80';ctx.stroke();
  }
  for(let i=0;i<10;i++){
    const fraction=((i+time*1.65)%10)/10;
    const y=horizon+(h-horizon)*fraction**2;
    const half=1.5*laneWidth*scale(y);
    ctx.fillStyle='#dceaff45';ctx.fillRect(cx-half,y,half*2,1.5);
  }
  for(const bubble of bubbles){
    const data=bubble.userData, lead=noseZ-bubble.position.z;
    if(data.word || !data.alive || lead<0) continue;
    const t=clamp(1-lead/49,0,1), y=approachY+t*(ringY-approachY);
    const x=cx + (data.lane-1)*laneWidth*(.45+.55*t);
    const r=clamp(h*.044,13,32)*(.35+.65*t);
    if(data.meteor) {
      ellipse(ctx,x,y,r,r,'#ff9462');ellipse(ctx,x-2,y-2,r*.85,r*.85,'#ae4f37');
      ellipse(ctx,x+r*.2,y-r*.3,r*.32,r*.34,'#552942');
      ellipse(ctx,x-r*.4,y+r*.18,r*.2,r*.21,'#593343');
    } else if(data.ring) {
      ctx.strokeStyle='#6ffee6';ctx.lineWidth=Math.max(3,r*.22);
      ctx.beginPath();ctx.arc(x,y,r,Math.PI*.68,Math.PI*2.32);ctx.stroke();
      ctx.fillStyle='#ffde75';ctx.beginPath();ctx.moveTo(x+r*.12,y-r*.66);
      ctx.lineTo(x-r*.42,y+r*.06);ctx.lineTo(x-r*.04,y+r*.06);
      ctx.lineTo(x-r*.18,y+r*.63);ctx.lineTo(x+r*.43,y-r*.12);
      ctx.lineTo(x+.03*r,y-r*.12);ctx.fill();
    } else {
      ctx.font='bold '+(r*2.45)+'px sans-serif';ctx.textAlign='center';
      ctx.fillStyle='#ff6393';ctx.fillText('♥',x,y+r*.74);
    }
  }
  const size=clamp(Math.min(h*.192,w*.29),56,169);
  const docking = reducedMotion ? 0 : frame.dock||0;
  drawCourier(ctx,cx+shipX*laneWidth,ringY+size*(.75-1.35*docking),size*(1-.57*docking),reducedMotion ? 0 : bank,Math.sin(time*17));
  ctx.restore();
}

export function createRocketFlightView(hud,renderer,difficulty,choose) {
  let sky=null;
  function loadSky() {
    sky=new Image();
    sky.decoding='async';
    sky.src='/game-assets/rocket-run/space-venues/'+(skyFor[difficulty]||'meadow')+'-distant-sky-primary-v1.webp';
  }
  const ring=document.createElement('div');
  ring.dataset.rr='capture-ring';
  ring.setAttribute('aria-hidden','true');
  const button=document.createElement('button');
  button.type='button';button.dataset.rr='carrier';button.hidden=true;
  hud.append(ring,button);
  let current=null, pressed=null;
  button.onkeydown=event=>{
    if((event.key==='Enter'||event.key===' ')&&event.repeat) event.preventDefault();
  };
  button.onpointerdown=()=>{pressed=current;};
  button.onpointercancel=()=>{pressed=null;};
  button.onclick=event=>{
    if (current && (!event.detail || pressed === current)) choose(current);
    pressed=null;
  };
  const reset=()=>{
    current=null; pressed=null; button.hidden=true; ring.hidden=true;
  };
  return {
    reset,
    dispose(){reset();sky?.removeAttribute('src');button.remove();ring.remove();},
    render(frame) {
      const {w,h,shipX,word,selected,noseZ,active} = frame;
      const layout=flightLayout(w,h);
      const {cx,laneWidth,ringY,approachY,plateWidth,plateHeight} = layout;
      const ctx=renderer.context;
      if(ctx) {
        if (!sky) loadSky();
        drawFlight(ctx,sky,layout,frame);
      }
      if(!active){reset();return;}
      ring.hidden=false;
      ring.style.transform='translate3d('+(cx+shipX*laneWidth)+'px,'+ringY+'px,0) translate(-50%,-50%)';
      ring.dataset.armed=String(Boolean(word && word===selected));
      if(!word){button.hidden=true;current=null;return;}
      const t=clamp(1-(noseZ-word.position.z)/38,0,1);
      const x=cx + (word.userData.lane-1)*laneWidth*(.62+.38*t*t);
      const y=approachY+t*t*(ringY-approachY);
      if(current!==word){
        current=word;
        button.textContent=word.userData.word;
        button.setAttribute('aria-label','Steer to '+word.userData.word);
      }
      button.hidden=false;
      button.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
      button.style.width=plateWidth+'px';button.style.height=plateHeight+'px';
      button.style.fontSize=Math.min(plateHeight*.6,plateWidth*.22)+'px';
      button.setAttribute('aria-pressed',String(word===selected));
    }
  };
}
