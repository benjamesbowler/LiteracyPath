import { PHYSICAL_ARCADE_THEMES as worlds } from '../shared/physicalArcadeThemes.js';

// A small illustrated plate per route. Build it once, then draw it in the
// station layer shared by the Three and Canvas flights. No per-frame textures.
const palettes = [
  ['#fffae7','#5de4fd','#227ac4','#253074'], // Cloud Islands
  ['#fff3cc','#ffc96b','#d8655f','#643579'], // Ringed Moon
  ['#e8fcff','#a094ff','#7144b6','#3d236b'], // Crystal Belt
  ['#fff2be','#ff967a','#d43363','#3c2866'], // Comet Coast
  ['#fffdc4',worlds.meadow.ground,worlds.dino.foliage,'#1e4176'], // Star Garden
  ['#e5f5ff','#54e6ff','#338fc5','#353487']  // Aurora Run
];

const turn = Math.PI * 2;
function paint(ctx, colour, width = 0) {
  if (width) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  } else {
    ctx.fillStyle = colour;
    ctx.fill();
  }
}
function oval(ctx, x, y, a, b, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, 0, 0, turn);
  paint(ctx,fill);
}
function path(ctx, shape, fill) {
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(shape));
}
function star(ctx,x,y,size,colour) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  path(ctx,'M0 -1.4 Q.1 -.1 1 0 Q.1 .1 0 1.4 Q-.1 .1 -1 0 Q-.1 -.1 0 -1.4',colour);
  ctx.restore();
}

export function drawRocketLandmark(canvas, route) {
  canvas.width = 640;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.translate(320,256);
  ctx.scale(2,2);
  const [light,mid,deep,night] = palettes[route];
  const glow = ctx.createRadialGradient(0,0,49,0,0,128);
  glow.addColorStop(0,mid+'aa');
  glow.addColorStop(.28,deep+'82');
  glow.addColorStop(1,night+'00');
  oval(ctx,0,0,128,128,glow);
  // The rear orbit disappears behind the sphere. Its front half occludes it.
  const orbit = front => {
    ctx.save();
    ctx.rotate(-.32);
    for (const [r,weight,colour] of [[134,2,mid],[123,11,deep],[126,4,light],[117,3,mid],[105,1,light]]) {
      ctx.beginPath();
      ctx.ellipse(0,0,r,r*.215,0,front ? 0 : Math.PI,front ? Math.PI : turn);
      paint(ctx,colour,weight);
    }
    ctx.restore();
  };
  if (route === 1) orbit(false);
  if (route === 3) {
    for (let i=0;i<3;i++) {
      ctx.save();
      ctx.translate(-102+i*21,25-i*43);
      ctx.rotate(-.47);
      const tail = ctx.createLinearGradient(0,0,116,0);
      tail.addColorStop(0,light);
      tail.addColorStop(.2,mid);
      tail.addColorStop(1,deep+'00');
      path(ctx,'M0 -5 L128 -2 L98 2 L0 5Z',tail);
      oval(ctx,0,0,6,6,light);
      star(ctx,0,0,11,light);
      ctx.restore();
    }
  }
  if (route === 2) {
    for (const [x,y,angle,size] of [[-79,-13,-.78,.73],[-44,-45,-.37,1],[45,-44,.5,.8],[68,-34,.87,.62],[94,14,1.18,.55],[-107,48,-1,.3]]) {
      ctx.save();
      ctx.translate(x,y); ctx.rotate(angle); ctx.scale(size,size);
      path(ctx,'M-16 12L-16 -39L0 -71L22 -42L17 19Z',mid);
      path(ctx,'M0 -71L-4 -29L-16 -39Z',light);
      path(ctx,'M-4 -29L22 -42L17 19L-4 22Z',deep);
      path(ctx,'M0 -71L22 -42L-4 -29Z','#84f3ff');
      ctx.restore();
    }
  }
  ctx.save();
  ctx.rotate(route===1 ? -.32 : .19);
  const globe = ctx.createLinearGradient(-38,-65,24,65);
  for(const [i,colour] of [light,mid,deep,night].entries()) globe.addColorStop([0,.22,.6,1][i],colour);
  oval(ctx,0,0,68,68,globe);
  ctx.clip();
  for(let i=0;i<9;i++) {
    const y=-61+i*15;
    ctx.beginPath();
    ctx.moveTo(-80,y);
    ctx.bezierCurveTo(-10,y+21,26,y-8,80,y-4);
    paint(ctx,i%2 ? light+'32' : night+'24',3+(i*7)%13);
  }
  if (route === 0 || route === 4) {
    for (const [x,y,k] of [[-20,-42,.6],[23,-19,1],[-50,5,1.25],[48,36,.7],[-10,44,.5]]) {
      ctx.save();
      ctx.translate(x,y); ctx.scale(k,k);
      path(ctx,'M-34 1Q-37 -9 -23 -9Q-17 -26 0 -17Q17 -23 22 -9Q40 -10 38 4Q20 14 -14 10Z',deep);
      path(ctx,'M-34 1Q-37 -9 -23 -9Q-17 -26 0 -17Q17 -23 22 -9Q40 -10 38 4Q8 -2 -14 5Z',route ? worlds.meadow.ground : '#fff7df');
      ctx.restore();
    }
  }
  if (route===2 || route===1 || route===3) {
    for (const [x,y,r] of [[-33,-25,12],[33,-12,8],[46,-26,4],[-16,32,13],[-36,22,5],[25,44,7]]) {
      oval(ctx,x,y,r,r*.84,light+'5c');
      oval(ctx,x,y-2,r,r*.75,night+'77');
    }
  }
  const shade = ctx.createRadialGradient(-27,-34,15,-6,-6,75);
  shade.addColorStop(0,'#fff4ca18');
  shade.addColorStop(.61,'#16235f00');
  shade.addColorStop(.85,'#1a0c5088');
  shade.addColorStop(.96,mid+'73');
  shade.addColorStop(1,light);
  oval(ctx,0,0,69,69,shade);
  ctx.restore();
  if (route===1) orbit(true);
  if (route===4) {
    for(let i=0;i<10;i++) {
      ctx.save();
      ctx.rotate(-1.06+i*.24); ctx.translate(0,-61);
      ctx.scale(.73+(i%3)*.12,.66+(i%4)*.14);
      path(ctx,'M0 0Q-30 -8 -12 -32Q11 -25 0 0M0 0Q-7 -30 19 -39Q28 -11 0 0',worlds.meadow.foliage);
      path(ctx,'M0 0Q-30 -8 -12 -32ZM0 0Q-7 -30 19 -39Z',worlds.meadow.ground);
      star(ctx,5,-31,10,'#ffdb58');
      ctx.restore();
    }
  }
  if (route===0) {
    for (const [x,y,k] of [[-79,23,.89],[68,-33,.69],[43,59,.48]]) {
      ctx.save();ctx.translate(x,y);ctx.scale(k,k);
      path(ctx,'M-38 -2Q-41 -14 -21 -16Q-10 -42 9 -26Q28 -31 28 -15Q45 -14 40 0Q16 7 -38 -2','#e4faff');
      path(ctx,'M-43 2Q-12 -7 14 -3L46 3Q11 10 -43 2Z','#81c6ff');
      ctx.restore();
    }
  }
  if (route===5) {
    ctx.save();ctx.rotate(-.29);
    for(let i=0;i<4;i++) {
      ctx.translate(0,13);
      const ray = ctx.createLinearGradient(0,-92,0,5);
      ray.addColorStop(0,'#ab79fa00');
      ray.addColorStop(.6,i%2 ? '#79e2ff66' : '#a686fc66');
      ray.addColorStop(1,'#aaeaff');
      path(ctx,'M-110 -89L102 -86L102 -11C25 -71 -59 36 -110 -14Z',ray);
    }
    ctx.restore();
  }
  for(const [x,y,r] of [[85,-74,8],[-68,-65,4],[-90,68,7],[65,55,6],[-104,-31,4]]) star(ctx,x,y,r,light);
}

// A fuel pickup calls a scout into formation. The scouts follow the ship's
// physical x motion. Docking pulls them onto the station's outer berths.
export function drawRocketScouts(ctx, count, x, y, size, time, dock, berthX, berthY, span) {
  for(let i=0;i<Math.min(4,count);i++) {
    const side=i%2 ? 1 : -1;
    const rear=i>1;
    const homeX=x+size*side*(rear ? 2.1 : 3.5);
    const homeY=y+size*(rear ? 1.7 : 0)+Math.sin(time*4+i)*size*.09;
    ctx.save();
    ctx.translate(homeX*(1-dock)+(berthX+side*span*(rear ? 68 : 95))*dock,homeY*(1-dock)+(berthY-18*span)*dock);
    ctx.scale(size/20,size/20);
    path(ctx,'M-5 6 Q-4 23 0 33 Q5 21 5 6','#5befff99');
    path(ctx,'M-13 9 Q-10 -1 -5 -5 L5 -5 Q10 -1 13 9 L4 6H-4Z','#ff9654');
    path(ctx,'M0 -16 Q9 -11 6 7 Q0 12 -6 7 Q-9 -11 0 -16','#fff5c8');
    oval(ctx,0,-4,5,6,'#194a78');
    oval(ctx,-1,-6,2,2,'#9ffcff');
    ctx.restore();
  }
}
