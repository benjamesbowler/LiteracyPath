import { PHYSICAL_ARCADE_THEMES as worlds } from '../shared/physicalArcadeThemes.js';

// Shelf coins keep their checkpoint coordinates. Resolve both contact and
// paint through the shelf's live position, including on a restored course.
export function leapGarden(level) {
  const sockets = new Map();
  for (const shelf of level.plats) {
    if (!shelf.trailShelf) continue;
    const x=(shelf.baseX ?? shelf.x)+shelf.w/2;
    const y=(shelf.baseY ?? shelf.y)-26;
    const coin=level.coins.find(c=>Math.abs(c.x-x)<.001 && Math.abs(c.y-y)<.001);
    if (coin) sockets.set(coin,shelf);
  }
  return {
    position(coin, sample) {
      const shelf=sockets.get(coin);
      if (!shelf) return coin;
      const ledge=sample ? sample(shelf) : shelf;
      return {x:ledge.x+ledge.w/2,y:ledge.y-26};
    },
    buds:sockets,
    count:()=>Array.from(sockets.keys()).filter(coin=>coin.taken).length
  };
}

function oval(ctx,x,y,rx,ry,fill,stroke,angle=0) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=1.6;ctx.stroke();}
}

const colours={
  meadow:['#e44567','#fff7d8','#ffcc49'],
  dino:['#fe6623','#fff196','#99edff'],
  moonwood:['#914cea','#e5bcff','#82ebff']
};

// Landing on the optional canopy path changes it into a garden. Undiscovered
// flowers stay folded. Flowers and visitors follow their real ledge.
export function leapBloom(ctx,x,y,world,opened,t) {
  const [petal,tip,core]=colours[world];
  ctx.save();ctx.translate(x,y);
  const sway=Math.sin(t*2+x)*.09;
  ctx.rotate(sway);
  oval(ctx,0,0,13,3,'#1c334955');
  for(const side of [-1,1]) {
    oval(ctx,side*7,-6,10,4,worlds.meadow.foliage,worlds.moonwood.foliage,side*-.58);
    oval(ctx,side*8,-7,7,1,worlds.meadow.ground,null,side*-.58);
  }
  if(opened) {
    ctx.fillStyle=worlds.dino.foliage;ctx.fillRect(-2,-24,4,22);
    ctx.translate(0,-26);
    for(let i=0;i<7;i++) {
      ctx.rotate(Math.PI*2/7);
      oval(ctx,0,-9,6,8,petal,'#4a263b');
      oval(ctx,0,-12,4,3,tip);
    }
    oval(ctx,0,0,7,7,core,'#5b333b');
    oval(ctx,-2,-2,3,2,'#fff8ba');
  }
  ctx.restore();
}

export function leapButterfly(ctx,x,y,world,t) {
  const [rim,tip,body]=colours[world];
  const wing=.74+.24*Math.cos(t*13);
  ctx.save();ctx.translate(x,y);
  for(const side of [-1,1]) {
    ctx.save();ctx.scale(side*wing,1);
    oval(ctx,9,4,9,6,rim,'#34223b',.53);
    oval(ctx,12,-6,13,8,body,'#34223b',-.69);
    oval(ctx,15,-9,7,5,rim,null,-.69);
    oval(ctx,17,-11,3,2,tip);
    ctx.restore();
  }
  oval(ctx,0,0,3,9,'#34223b');
  ctx.restore();
}
