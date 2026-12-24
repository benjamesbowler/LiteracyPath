import { campaignCanWalk, campaignRoute, campaignSegmentWalkable } from './campaignWorldLayouts.js';

// Walkable XZ surface. Actor bodies are vertical cylinders including the space
// taken by their torsos. Limbs, wool tips and hats do not snag on a bystander.
// Ground jumps are shorter than a Pal, so a jump never disables this test.
export const HERO_RADIUS = .66;
const clearance = .075;
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const valid = p => p && Number.isFinite(p.x) && Number.isFinite(p.z);
const contact = (p,r) => ({ x:p.x, z:p.z, r, kind:'actor' });

export function occupiedGround(layout, residents, skip = null, player = null) {
  if (!residents.length && !player) return layout;
  const radius = skip?.radius || HERO_RADIUS;
  const adjustment = radius - .48;
  // campaignCanWalk already inflates by .48 for navigation and stepping.
  const obstacles = layout.obstacles.slice();
  for (const other of residents) {
    if (other !== skip && valid(other.home)) obstacles.push(contact(other.home, other.radius+adjustment+clearance));
  }
  if (player) obstacles.push(contact(player,HERO_RADIUS+adjustment+clearance));
  return {...layout,obstacles};
}

function openSpot(layout, point) {
  return campaignCanWalk(layout, point.x, point.z)
    && !(layout.springSteps || []).some(s=>distance(s,point)<s.radius+.52);
}

// Try the near side of the path first, leaving a clear stopping point for
// assisted travel. A restored player or a new prop may occupy that position.
export function meetingPoint(layout, job, radius, reserved = []) {
  for (const ring of [Math.max(1.83, radius+HERO_RADIUS+.32),2.35,3.1,3.9,5.4]) {
    for (const i of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]) {
      const angle=.17+i*Math.PI/8;
      const p={x:job.x-ring*Math.cos(angle), z:job.z+ring*Math.sin(angle)};
      if (openSpot(layout,p) && reserved.every(s=>distance(s,p)>radius+HERO_RADIUS+.18)) return p;
    }
  }
  return null;
}

function safeRoute(layout,from,to) {
  const obstacles=layout.obstacles.slice();
  for (const s of layout.springSteps || []) {
    if(distance(s,from)>s.radius+.5) obstacles.push({x:s.x,z:s.z,r:s.radius});
  }
  const ground={...layout,obstacles};
  if (campaignSegmentWalkable(ground,from,to)) return [to];
  const route=campaignRoute(ground,from,to);
  const length=route.reduce((sum,p,i)=>sum+distance(i?route[i-1]:from,p),0);
  // An occupied junction can send a Pal around an entire valley. In that
  // case use the ground grid to find a shorter way around the obstruction.
  if(length>distance(from,to)*1.65+3){
    const alternative=campaignRoute({...ground,roads:[]},from,to);
    if(alternative.length && alternative.reduce((sum,p,i)=>sum+distance(i?alternative[i-1]:from,p),0)<length)return alternative;
  }
  return route;
}

// The simulation moves one body at a time against the others' latest positions.
// A passing child has priority. Re-plan around them instead of interpolating
// through their body or bouncing over intervening rocks and water.
export function walkResident(layout, residents, actor, player, job, dt, reserved = [], follow = false) {
  const changed = actor.job !== job || actor.following !== follow;
  actor.job = job;
  actor.following = follow;
  actor.speed=0;
  const ready = valid(actor.home);
  if (!ready || changed) {
    actor.route=[];
    actor.goal=null;
    actor.wait=0;
  }
  if (ready && !dt) return;
  if (follow && ready && distance(player,actor.home) < 2.8) {
    actor.route=[]; actor.goal=null; return;
  }
  if (ready && actor.goal && !follow && distance(actor.home,actor.goal)<.015) return;
  if (actor.wait > 0) { actor.wait-=dt; return; }
  if (follow && actor.goal && distance(actor.goal,player)>4.7) actor.route=[];
  const space=occupiedGround(layout,residents,actor,player);
  if (!actor.route.length) {
    const target=meetingPoint(space,follow?player:job,actor.radius,reserved);
    if (!target) { actor.wait=.27;return; }
    actor.goal=target;
    if (!ready) { actor.home={...target};return; }
    actor.route=safeRoute(space,actor.home,target);
    if (!actor.route.length) {actor.wait=.33;return;}
  }
  const start={...actor.home};
  let remaining=Math.min(dt,.25)*(follow ? 5.55 : 5.2);
  while (remaining>0 && actor.route.length) {
    const next=actor.route[0], length=distance(next,actor.home);
    if (length<.001) {actor.route.shift();continue;}
    const travel=Math.min(.095,length,remaining);
    const point={x:actor.home.x+(next.x-actor.home.x)*travel/length,z:actor.home.z+(next.z-actor.home.z)*travel/length};
    if (!openSpot(space,point)) {
      actor.route=[];actor.wait=.15;break;
    }
    actor.home=point;remaining-=travel;
    if (travel===length) actor.route.shift();
  }
  actor.speed=distance(start,actor.home)/Math.max(.001,dt);
  if (actor.speed>.01) actor.bearing=Math.atan2(actor.home.x-start.x,actor.home.z-start.z);
}

// Loading or restoring a position can introduce an overlap without a movement
// step. Only re-seat the affected Pal. Never adjust a saved learner position.
export function settleResident(layout,residents,actor,player,reserved) {
  const space=occupiedGround(layout,residents,actor,player);
  if(valid(actor.home) && openSpot(space,actor.home)) return;
  if(!actor.job)return;
  const point=meetingPoint(space,actor.job,actor.radius,reserved);
  if(point){actor.home=point;actor.goal=point;actor.route=[];actor.speed=0;}
}
