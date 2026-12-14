// Barrels stay in the ordinary fixed-step simulation. Platform bounds come
// from the current word route, including its narrower and offset ledges.
const SPEED=2.2, GRAVITY=20, RADIUS=.46;
const edge=(platform,dir)=>platform.x+dir*(platform.width/2-.14);
export function launchBarrel(platform,side) {
  return {x:edge(platform,side),y:platform.y,dir:-side,spin:0};
}

export function rollBarrel(barrel,platforms,dt) {
  const fall=barrel.fall;
  barrel.spin-=barrel.dir*dt*SPEED/RADIUS;
  if(fall){
    fall.time+=dt;
    const t=Math.min(1,fall.time/fall.duration);
    // Swing out of the upper ledge then bank in towards the next one.
    barrel.x=fall.x+(fall.landX-fall.x)*t*t+barrel.dir*SPEED*fall.duration*t*(1-t);
    barrel.y=fall.y-(fall.y-fall.floor)*t*t;
    if(t===1){
      barrel.y=fall.floor;
      barrel.dir*=-1;
      barrel.landed=.24;
      barrel.fall=null;
    }
    return;
  }
  if(barrel.landed)barrel.landed=Math.max(0,barrel.landed-dt);
  barrel.x+=barrel.dir*SPEED*dt;
  const floor=platforms.find(p=>p.y===barrel.y);
  if(!floor || (barrel.x-edge(floor,barrel.dir))*barrel.dir<0)return;
  const below=platforms.find(p=>p.y===floor.y-3);
  const landX=below?barrel.dir*Math.min(barrel.dir*edge(below,barrel.dir)-.24,barrel.dir*barrel.x):barrel.x;
  barrel.fall={x:barrel.x,y:floor.y,floor:floor.y-3,time:0,landX,duration:Math.sqrt(6/GRAVITY)};
}

// Deform the padding at the point of contact while keeping its sole down.
export function barrelSquash(barrel,reduced) {
  if(!barrel.landed || reduced)return 0;
  const t=1-barrel.landed/.24;
  return .22*(1-t)*Math.sin(t*2*Math.PI);
}
