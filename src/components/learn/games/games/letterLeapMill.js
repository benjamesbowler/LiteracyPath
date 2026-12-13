// Painted timber mill and a connected wheel train for the meadow. Static
// joinery is cached once. Moving water, paddles and foreground beams are
// separate layers with a shared (pausable) clock and real platform anchors.
function brush(ctx) {
  const path=(pts,fill,stroke='#54311d',width=2)=>{
    ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  };
  const box=(x,y,w,h,fill,stroke='#53301f',line=1.6,r=3)=>{
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
  };
  const oval=(x,y,w,h,fill,stroke=null,line=1.4)=>{
    ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
  };
  const grad=(x,y,dx,dy,...colours)=>{
    const g=ctx.createLinearGradient(x,y,x+dx,y+dy);
    colours.forEach((colour,i)=>g.addColorStop(i/(colours.length-1),colour));return g;
  };
  ctx.lineJoin='round';ctx.lineCap='round';
  return {path,box,oval,grad};
}
function panel(width,height,paint) {
  const canvas=document.createElement('canvas');canvas.width=3*width;canvas.height=3*height;
  const ctx=canvas.getContext('2d');ctx.scale(3,3);paint(ctx,brush(ctx));return canvas;
}
function building(ctx,{path,box,oval,grad}) {
  // Three-quarter view with light from the upper right.
  const wall=grad(12,72,144,82,'#eed9a5','#ffefd0','#fffbdb');
  const wood=grad(0,48,0,100,'#e0883f','#90502c','#683b25');
  path([[15,67],[113,67],[159,17],[214,71],[214,154],[108,168],[15,141]],wall);
  path([[15,69],[108,79],[108,165],[15,141]],'#d3aa79');
  path([[15,72],[108,79],[158,25],[214,74],[214,87],[158,36],[108,94],[15,84]],'#8a50294d',null);
  for(const [x,y,h] of [[15,66,73],[104,72,89],[207,71,80]])box(x,y,8,h,wood);
  path([[16,121],[108,136],[212,125],[212,158],[108,171],[16,144]],'#635447');
  for(let row=0;row<3;row++)for(let i=0;i<8;i++){
    const x=15+i*25,y=120+row*10+(i<4?i*4:14-(i-4)*3);
    box(x,y,24,11,['#aa987d','#cbb899','#a1907c'][(row*5+i)%3],'#5b4835',1.15,4);
    box(x+3,y+1,13,2,'#eee4c9',null);
  }
  for (const [x,y,r] of [[47,89,12],[143,52,12]]) {
    ctx.save();ctx.translate(x,y);
    box(-5,-6,2*r+10,2*r+15,'#a65a31','#58341c',1.7,[r+5,r+5,2,2]);
    box(0,0,r*2,r*2+5,grad(0,0,0,r*2,'#224765','#6bbee0'),'#4c3025',1,[r,r,1,1]);
    box(r-1,-1,3,2*r+7,'#c37b3c','#53301f',1);box(0,r,2*r,3,'#d98c44','#53301f',1);
    box(-7,2*r+6,r*2+14,5,'#dc8941');ctx.restore();
  }
  path([[6,73],[48,20],[157,8],[222,72],[211,79],[158,23],[111,86],[7,79]],wood);
  const tile=grad(0,7,0,73,'#ff9a52','#df5032','#a23320');
  path([[3,72],[47,15],[157,5],[106,78]],tile);
  for(let row=0;row<5;row++){
    const x=47-row*8.8,y=15+row*11.4;
    for(let i=0;i<6;i++){
      const px=x+i*(110-row*1.4)/6,py=y+i*(-10+3.2*row)/6;
      path([[px,py],[px+18,py-1],[px+9,py+14],[px-8.5,py+12]],row%2?'#d84c2a':'#ed6032','#882f1e',.9);
      path([[px,py],[px+16,py],[px+14,py+2],[px-2,py+2]],'#ff954d',null);
    }
  }
  path([[103,75],[156,4],[225,70],[218,75],[158,19],[111,82]],'#f7763f');
  path([[110,71],[156,6],[217,63],[157,13]],'#ffc37c',null);
  box(60,6,21,30,'#ffedc9');box(56,3,29,8,'#d65731');box(60,12,21,5,'#7143324a',null);
  for(let i=0;i<8;i++){
    const x=197+i*9,y=157+Math.abs(3-i)*2;
    oval(x,y,11,8,'#357435','#295029');oval(x+1,y-5,8,6,'#83b930');oval(x+3,y-8,5,3,'#c6e747');
  }
}
function gear(ctx,{box,oval,grad}) {
  ctx.translate(80,80);
  for(const back of [true,false]) {
    ctx.save();ctx.translate(back?-8:0,back?3:0);
    for(let i=0;i<12;i++) {
      ctx.rotate(Math.PI/6);
      if(i%2===0)box(-6,0,12,59,back?'#673317':'#dc7a29','#59351e',2);
      box(-8,52,16,20,back?'#6c391a':'#df8128','#52311b',2);
      if(!back)box(-6,67,12,4,'#ffc766',null);
    }
    for(const [width,stroke] of [[18,'#542c17'],[14,back?'#784220':grad(-42,-60,70,90,'#ffda83','#f29839','#a95a1d')],[1,'#713710']]) {
      ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,56,0,7);ctx.stroke();
    }
    if(!back)for(let i=0;i<6;i++){
      ctx.rotate(Math.PI/3);oval(0,56,3.6,3.6,'#8292a0','#4e3926',1.4);oval(1,55,1.8,1.4,'#f3faff');
    }
    oval(0,0,18,18,'#b76123','#532c14',2.4);oval(2,-2,13,13,'#ffaf43','#532c14',2);
    oval(3,-3,6,6,'#81919d','#532c14',2);oval(4,-5,3,2,'#e2f2ff');ctx.restore();
  }
}
export function createLeapMill() {
  const mill=panel(270,180,building),wheel=panel(160,160,gear);
  function turn(ctx,x,y,r,t,scale=1) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,1);ctx.rotate(t*.5);
    ctx.drawImage(wheel,-r,-r,r*2,r*2);ctx.restore();
  }
  return {
    landscape(ctx,width,height,ground,camera,time) {
      const scale=Math.min(1.18,width/(height>700?440:720),Math.max(.43,height/580));
      // A mill at each new bend, behind the foreground trail and in front
      // of the existing far meadow. Avoid camera-dependent landmark resets.
      const stride=Math.max(1040,width*1.55);
      const offset=width*.035-(camera*.36)%stride;
      for(const x of [offset,offset+stride]) {
        if(x>width || x<-400*scale)continue;
        ctx.save();ctx.translate(x,ground-292*scale);ctx.scale(scale,scale);
        const {grad,path,box,oval}=brush(ctx);
        const hill=grad(0,126,0,120,'#bddf47','#72ba27','#2b8639');
        ctx.fillStyle=hill;ctx.beginPath();ctx.moveTo(-200,145);
        ctx.bezierCurveTo(-45,67,165,136,324,188);ctx.quadraticCurveTo(420,301,528,310);ctx.lineTo(-200,310);ctx.fill();
        for(let i=0;i<8;i++){
          const x=212+i*20,y=144+i*5;
          if(i)path([[x-22,y-4],[x,y+1],[x,y+6],[x-22,y+1]],'#c67930','#6f4023',1.2);
          box(x-3,y-8,7,22,'#c9863b','#603b1a',1.2);
        }
        ctx.drawImage(mill,0,0,270,180);
        oval(166,170,87,12,'#12372566');
        turn(ctx,165,131,55,time,.83);
        const water=grad(155,142,0,169,'#31dcff','#148ddd','#2ecdf2','#087bbc');
        ctx.fillStyle=water;ctx.beginPath();ctx.moveTo(148,173);
        ctx.bezierCurveTo(301,189,104,239,57,320);ctx.lineTo(427,320);
        ctx.bezierCurveTo(263,268,399,182,228,176);ctx.fill();
        for(let i=0;i<11;i++){
          const x=130+Math.sin(i*.51)*30-i*5+Math.cos(i*3.8)*8,y=183+i*13;
          oval(x,y,22+3*Math.sin(i),13,'#666967','#434040');oval(x-3,y-5,16+3*Math.sin(i),8,'#adad9b');
          oval(x-6,y-10,9,2.4,'#d4d0bc');
          const right=275+i*11+Math.cos(i*.86)*18;
          oval(right,y+6,22,13,'#737572','#494546');oval(right-1,y+1,16,9,'#bcb9a3');
        }
        for(const [sx,sy,w,h] of [[170,139,32,42],[219,190,53,33],[192,232,69,32]]){
          ctx.save();ctx.translate(sx,sy);
          ctx.fillStyle=grad(0,0,0,h,'#58d5ff','#0886cb','#40ccff');
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w*.64,0);ctx.quadraticCurveTo(w+5,-2,w+16,h);
          ctx.lineTo(14,h);ctx.quadraticCurveTo(13,5,0,0);ctx.fill();
          ctx.lineWidth=1.7;ctx.strokeStyle='#e8ffff';ctx.stroke();
          for(let j=0;j<5;j++) {
            const t=(time*1.5+j*.22)%1;
            box(w*(.22+j*.15)+t*13,t*h,2,6,'#b9faff',null);
          }
          for(let j=0;j<9;j++)oval(j*w/7+3,h+Math.sin(j+time*4)*2,7,4,'#ecffff');
          ctx.restore();
        }
        for(let i=0;i<17;i++) {
          const x=180+Math.cos(i*1.8)*34+(time*22+i*11)%64,y=180+i*7;
          oval(x,y,13,1.3,'#dcffffb5');
        }
        for(let i=0;i<6;i++){
          const x=318+i*18,y=198+i*16;
          oval(x,y,26,15,'#4c913b');oval(x-3,y-5,24,12,'#75ba35');
          for(let a=0;a<5;a++)oval(x+4*Math.sin(a*1.257),y+4*Math.cos(a*1.257),3,3,'#fffbe7');
          oval(x,y,2.7,2.7,'#ffbf32');
        }
        for(let j=0;j<7;j++){
          const x=-82+j*31,y=159+Math.sin(j*1.38)*13;
          oval(x,y+5,34,24,'#337830','#245734');oval(x,y-7,30,21,'#73bb2c');oval(x+2,y-18,21,11,'#aad92a');
        }
        ctx.restore();
      }
    },
    deck(ctx,ledge,ground,time) {
      const rise=ground-ledge.y;
      if(rise<34)return;
      const {box,grad,path,oval}=brush(ctx);
      const x=ledge.x+ledge.w/2,y=ledge.y;
      ctx.save();ctx.translate(x,y);
      const timber=grad(-8,0,16,0,'#7b3c1a','#db7d31','#eda345','#914922');
      const span=ledge.w*.36;
      for(const side of [-1,1]){
        ctx.save();ctx.translate(span*side,0);
        box(-8,12,16,rise+10,timber,'#4c2916',2);
        box(-11,27,22,14,'#dd8e38','#5d2d11',2,4);
        oval(0,34,4.3,4.3,'#a4aeac','#472b23',1.5);oval(1,33,2,1,'white');
        path([[0,47],[-side*41,14],[-side*30,13],[0,36]],'#a85420','#52321c',2);
        box(-12,rise-7,24,18,'#575755','#303c34',1.5);
        ctx.restore();
      }
      const r=Math.min(58,rise*.74);
      box(-span,rise-23,span*2,14,'#743712');
      turn(ctx,0,rise-13,r,time);
      box(-5,rise-12,10,24,timber);
      oval(0,rise-13,5,5,'#97abbc','#372416',1.6);
      ctx.restore();
    },
    channel(ctx,ledge,ground,time) {
      // Keep the continuous turf top visible. This is a timber viaduct,
      // not a new pit in front of an existing answer.
      const x=ledge.x+ledge.w/2-170;
      const {grad,box,oval}=brush(ctx);
      ctx.save();ctx.translate(x,ground);
      ctx.beginPath();ctx.roundRect(-108,22,218,140,9);ctx.clip();
      box(-110,22,220,140,grad(0,22,0,80,'#0e638b','#1fb9eb','#98eaff'),null);
      for(let i=0;i<18;i++){
        const center=((i*65+time*29)%260)-130;
        oval(center,45+(i*29)%62,12+i%9,1.3,'#dcffffbf');
      }
      for(const side of [-1,1]){
        box(side*88-11,23,22,85,'#a45824','#52331c',2);
        box(side*88-7,23,6,85,'#ed9d41',null);
      }
      box(-110,21,220,18,grad(0,24,0,16,'#ffbf58','#c7762b','#a35a22'),'#573417',2);
      for(let i=-1;i<=1;i+=2)oval(88*i,31,4,4,'#e0cfaf','#593720');
      turn(ctx,0,96,68,-time);
      for(let i=-4;i<5;i++)oval(16*i,91+Math.sin(i+time*3)*2,12,4,'#d5fbff');
      ctx.restore();
    }
  };
}
