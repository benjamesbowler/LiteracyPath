import { interpolateArcadeMotion } from '../components/learn/games/shared/arcadeMotion.js';

// Sound Racer uses metres on one closed, arc-length sampled circuit. Rendering,
// gate positions and kart projection all consume these exact points.
export const RACER_ROAD_WIDTH = 9.6;
export const angleDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const wrap = (n, length) => ((n % length) + length) % length;
export function sampleCircuitPath(path, distance) {
  const length = path.at(-1).distance;
  const target = wrap(distance, length);
  let low = 0;
  let high = path.length - 1;
  while (low + 1 < high) {
    const mid = (low + high) >> 1;
    if (path[mid].distance <= target) low = mid; else high = mid;
  }
  const a = path[low], b = path[high];
  const t = (target - a.distance) / (b.distance - a.distance);
  return { x: a.x + (b.x-a.x)*t, y: a.y + (b.y-a.y)*t, z: a.z + (b.z-a.z)*t,
    heading: a.heading + angleDelta(a.heading,b.heading)*t, bank:(a.bank||0)+((b.bank||0)-(a.bank||0))*t, distance: target };
}
export function offsetCircuitPoint(point, lateral) {
  return { x: point.x + Math.cos(point.heading)*lateral, y: point.y + Math.tan(point.bank||0)*lateral,
    z: point.z + Math.sin(point.heading)*lateral };
}
export function projectKart(path, kart) {
  const length = path.at(-1).distance;
  let best = null;
  for (let i=0;i<path.length-1;i++) {
    const a=path[i],b=path[i+1];
    const dx=b.x-a.x,dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((kart.x-a.x)*dx+(kart.z-a.z)*dz)/(dx*dx+dz*dz)));
    const distance=a.distance+(b.distance-a.distance)*t;
    // Local projection prevents teleporting between adjacent hairpin arms or
    // skipping checkpoints by cutting across the infield.
    const delta=wrap(distance-wrap(kart.progress,length)+length/2,length)-length/2;
    if(Math.abs(delta)>12) continue;
    const x=a.x+dx*t,z=a.z+dz*t;
    const error=(kart.x-x)**2+(kart.z-z)**2;
    if(!best || error<best.error) {
      const point=sampleCircuitPath(path,distance);
      best={...point,error,progress:kart.progress+delta,
        lateral:(kart.x-x)*Math.cos(point.heading)+(kart.z-z)*Math.sin(point.heading)};
    }
  }
  return best;
}
export function createKart(path, progress=0) {
  return {...sampleCircuitPath(path,progress),progress,lateral:0,steering:0,speed:0,safeProgress:progress,recoveries:0};
}
export function stepKart(path, kart, input, dt) {
  dt=Math.max(0,Math.min(0.05,Number(dt)||0));
  const next={...kart};
  const steer=Math.max(-1,Math.min(1,input.steer || 0));
  next.steering+=(steer-next.steering)*Math.min(1,dt*9);
  const wanted=input.brake ? Math.min(3.2,input.speed ?? 9) : (input.speed ?? 9);
  next.speed+=(wanted-next.speed)*Math.min(1,dt*3);
  if (input.roadAssist) {
    // A released wheel follows the bend while preserving the player's lateral
    // position. Steering still turns a physical heading; it never selects words.
    next.aimLateral = Math.max(-RACER_ROAD_WIDTH / 2 + .8, Math.min(RACER_ROAD_WIDTH / 2 - .8,
      input.aim ?? ((next.aimLateral ?? next.lateral) + steer * 6.2 * dt)));
    const road = sampleCircuitPath(path, next.progress + 5.5);
    const aim = offsetCircuitPoint(road, next.aimLateral);
    const heading = Math.atan2(aim.x - next.x, -(aim.z - next.z));
    const turn = angleDelta(next.heading, heading);
    next.heading += Math.max(-1.7 * dt, Math.min(1.7 * dt, turn * Math.min(1, dt * 9)));
  } else next.heading+=next.steering*Math.min(1.05,next.speed*0.1)*dt;
  next.x+=Math.sin(next.heading)*next.speed*dt;
  next.z-=Math.cos(next.heading)*next.speed*dt;
  const projection=projectKart(path,next);
  if(projection) {
    next.lateral=projection.lateral;
    next.y=projection.y+Math.tan(projection.bank||0)*next.lateral;
    next.bank=projection.bank;
    // This is measured motion, never an automatic race clock.
    next.progress=projection.progress;
    if(Math.abs(next.lateral)<RACER_ROAD_WIDTH/2-1.1 && Math.abs(angleDelta(next.heading,projection.heading))<0.8)
      next.safeProgress=next.progress;
  }
  if (input.roadAssist && projection && Math.abs(next.lateral) > RACER_ROAD_WIDTH / 2 - .65) {
    // Soft guardrails keep a held turn from repeatedly teleporting the kart.
    // Motor recovery does not change sound accuracy or the caught-word ledger.
    next.lateral = Math.sign(next.lateral) * (RACER_ROAD_WIDTH / 2 - .65);
    const edge = offsetCircuitPoint(projection, next.lateral);
    next.x = edge.x; next.y = edge.y; next.z = edge.z;
    next.heading = projection.heading;
    next.speed *= .97;
    next.recovered = false;
    return next;
  }
  next.recovered=!projection || projection.error>(RACER_ROAD_WIDTH/2-0.48)**2;
  if(next.recovered) {
    const safe=createKart(path,next.safeProgress);
    return {...safe,speed:3.2,recoveries:kart.recoveries+1,recovered:true};
  }
  return next;
}
export function chasePose(kart) {
  return { x:kart.x-Math.sin(kart.heading)*5.4,y:kart.y+3.0,z:kart.z+Math.cos(kart.heading)*5.4,
    lookX:kart.x+Math.sin(kart.heading)*8.5,lookY:kart.y+0.85,lookZ:kart.z-Math.cos(kart.heading)*8.5 };
}

/** Advance low-frame-rate devices at wall-clock pace using small collision steps. */
export function racerFrameSteps(seconds) {
  const elapsed = Math.max(0, Math.min(.15, Number(seconds) || 0));
  if (!elapsed) return [];
  const count = Math.ceil(elapsed / .025);
  return Array.from({ length: count }, () => elapsed / count);
}

/** Fixed collision clock: rendering may skip a step or perform bounded catchup. */
export function createRacerFixedStepper() {
  const step = 1 / 60;
  let remainder = 0;
  return {
    advance(seconds) {
      const elapsed = Math.max(0, Math.min(.15, Number(seconds) || 0));
      remainder = Math.min(.15, remainder + elapsed);
      const count = Math.min(9, Math.floor((remainder + 1e-10) / step));
      remainder = Math.max(0, remainder - count * step);
      return { elapsed, steps: Array(count).fill(step), remainder };
    },
    reset() { remainder = 0; },
  };
}

/** Cruise has energy; an approaching word gets a stable reading window. */
export function racerDriveSpeed({ difficulty = 'easy', wordDistance = Infinity, boosted = false, slowed = false } = {}) {
  const band = ['hard', 'high'].includes(difficulty) ? 2 : ['medium', 'mid'].includes(difficulty) ? 1 : 0;
  const reading = wordDistance >= 0 && wordDistance < 16;
  const cruise = reading ? 10.5 + band : 15 + band * 1.4;
  return Math.max(7, cruise + (boosted && !reading ? 3 : 0) - (slowed ? 2 : 0));
}
// Automatic road following never expresses a literacy choice. A deliberate
// steering action must still own the exact readable gate on this pass.
export function classifyRacerContact({ hit, correct, kind, hasLaneIntent }) {
  if (kind === 'obstacle') return hit ? 'obstacle' : 'none';
  if (kind !== 'word') return 'none';
  if (correct && (!hit || !hasLaneIntent)) return 'missed';
  if (!hit || !hasLaneIntent) return 'none';
  return correct ? 'correct' : 'wrong';
}

/** Presentation only: the previous/current collision states remain untouched. */
export function interpolateRacerKart(previous, current, alpha) {
  if (!previous || !current || current.recovered || previous.recoveries !== current.recoveries) return current;
  return interpolateArcadeMotion(previous, current, alpha, { ...current },
    ['x', 'y', 'z', 'progress', 'lateral', 'bank', 'steering', 'speed', 'heading'], ['heading']);
}
