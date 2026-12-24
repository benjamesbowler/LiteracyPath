const paints={
  meadow:['#21858c','#a5e0ff','#ffac3a'],
  dino:['#c54932','#ffd873','#316e96'],
  moonwood:['#65447e','#dfc1ff','#53d7ff']
};

// No glyph, target or correctness information enters the rig. A marker follows
// the actual physical piece or socket the player chose, even during a pan.
export function bridgeAim(intent,tiles,slots) {
  if(!intent) return null;
  if(intent.type==='tile') {
    const tile=tiles[intent.index];
    return tile && !tile.placed && !tile.lost ? {x:tile.x,y:tile.y,w:tile.w,h:tile.h} : null;
  }
  const slot=slots[intent.index];
  return slot && !slot.filled ? {x:slot.x+slot.w/2,y:slot.y+slot.h/2,w:slot.w,h:slot.h} : null;
}

export function paintBridgeAim(ctx,aim) {
  if (!aim) return;
  const x=aim.w/2+5,y=aim.h/2+4;
  ctx.save();ctx.translate(aim.x,aim.y);ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();
  for(const sx of [-1,1])for(const sy of [-1,1]){
    ctx.moveTo((x-12)*sx,y*sy);ctx.lineTo(x*sx,y*sy);ctx.lineTo(x*sx,(y-11)*sy);
  }
  ctx.lineWidth=6;ctx.strokeStyle='#18314d';ctx.stroke();
  ctx.lineWidth=3;ctx.strokeStyle='#fff1b8';ctx.stroke();
  ctx.restore();
}

export function dressBridge(ctx,{gap,slots,world,ropeAt,time,reverse}) {
  const [paint,rim,trim]=paints[world];
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  const plate=(x,y,w,h,colour,r=3)=>{
    ctx.fillStyle=colour;ctx.strokeStyle='#392538';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();
  };
  const brass=(x,y,r,colour)=>{
    ctx.fillStyle=colour;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  };
  const complete=slots.every(s=>s.filled);
  const progress=slots.filter(s=>s.filled).length/slots.length;
  const wind=reverse ? -1 : 1;
  for(const side of [-1,1]){
    const x=gap.x+(side>0?gap.w:0);
    const y=ropeAt(x);
    ctx.save();ctx.translate(x,y);
    // A counterweight rises as planks latch. The lamps illuminate when the
    // crossing is safe, before the first waiting animal steps onto the deck.
    const drop=20+(1-progress)*41;
    ctx.fillStyle='#714527';ctx.fillRect(side*15-1,-9,2,drop+8);
    plate(side*15-5,drop-5,10,16,trim);
    plate(-17,-11,34,18,paint);
    plate(-13,9,26,5,rim);
    plate(-10,-34,20,23,complete?'#fffab5':'#4e6073',6);
    plate(-14,-37,28,6,paint);
    brass(0,-39,4,trim);
    if(complete){
      const glow=ctx.createRadialGradient(0,-22,3,0,-22,36);
      glow.addColorStop(0,'#fff581dc');glow.addColorStop(1,'#ffbb1500');
      brass(0,-22,36,glow);
    }
    brass(0,-2,12,'#392538');brass(0,-2,10,'#ffc851');
    ctx.translate(0,-2);ctx.rotate(progress*Math.PI*3*side);
    for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);brass(7,0,1.6,'#84503b');}
    brass(0,0,4,'#683127');brass(0,-1,2.5,'#edf1fe');
    ctx.restore();
  }
  for(const [i,slot] of slots.entries()){
    const x=slot.x+slot.w/2;
    const y=ropeAt(x);
    const w=Math.min(18,slot.w*.32);
    ctx.save();ctx.translate(x,y);
    if(slot.filled){
      ctx.rotate(wind*(.08+Math.sin(time*2.1+i)*.08));
      const lift=Math.max(0,slot.snap||0);
      ctx.beginPath();ctx.moveTo(-w,0);ctx.lineTo(w,0);ctx.lineTo(w,19-lift*10);
      ctx.lineTo(0,28-lift*10);ctx.lineTo(-w,19-lift*10);ctx.closePath();
      ctx.fillStyle=i%2 ? paint:trim;ctx.fill();
      ctx.strokeStyle='#392538';ctx.lineWidth=1.7;ctx.stroke();
      ctx.beginPath();ctx.moveTo(-6,12);ctx.lineTo(-1,17);ctx.lineTo(7,8);
      ctx.lineWidth=5;ctx.stroke();ctx.lineWidth=2.6;ctx.strokeStyle='#fff8d6';ctx.stroke();
    }
    plate(-w,-4,w*2,7,slot.filled ? '#fff2a7':rim);
    ctx.restore();
  }
  ctx.restore();
}
