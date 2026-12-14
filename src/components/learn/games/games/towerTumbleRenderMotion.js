import { createArcadeMotionTrack } from '../shared/arcadeMotion.js';
const stageKey = state => `${state.index}:${state.lives}:${state.phase}`;
export function createTowerTumbleRenderMotion() {
  const actor=createArcadeMotionTrack(['x','y']),time=createArcadeMotionTrack(['elapsed','smash','impactAge','rescueProgress','lift']);
  let previous=null,barrelTracks=new Map();
  return {
    capture(data) {
      actor.capture(data.state.actor);time.capture(data);
      const next=new Map();for(const barrel of data.barrels){const track=barrelTracks.get(barrel)?.track||createArcadeMotionTrack(['x','y','spin']);track.capture(barrel);next.set(barrel,{track,y:barrel.y,dir:barrel.dir});}barrelTracks=next;
      previous={key:stageKey(data.state),x:data.state.actor.x,y:data.state.actor.y,smash:data.smash,impactAge:data.impactAge};
    },
    reset() { previous=null;barrelTracks.clear();actor.reset();time.reset(); },
    sample(data,alpha,paused=false) {
      const snap=paused||!previous||previous.key!==stageKey(data.state);
      const timing=time.sample(data,alpha,snap);
      const actorSnap=snap||data.state.actor.fell||Math.hypot(data.state.actor.x-previous.x,data.state.actor.y-previous.y)>2;
      return {...data,...timing,state:{...data.state,actor:actor.sample(data.state.actor,alpha,actorSnap)},
        smash:data.smash>previous?.smash?data.smash:timing.smash,
        impactAge:data.impactAge<previous?.impactAge?data.impactAge:timing.impactAge,
        lift:timing.lift??3+Math.sin(timing.elapsed*.7)*3,
        barrels:data.barrels.map(barrel=>{const old=barrelTracks.get(barrel);return old?old.track.sample(barrel,alpha,snap||Math.abs(old.y-barrel.y)>1||old.dir!==barrel.dir):barrel;})};
    }
  };
}

/** Drive the rescue lift from accepted graphemes. A repeated impact, motor
 * fall or ordinary climb cannot earn an extra floor. Only the final fraction
 * uses the rescue clock. Resumed play starts at the last banked floor. */
export function towerCargoProgress({unitIndex, phase}, count, impactAge, rescueTime, reduced = false) {
  if (!unitIndex || count < 1) return 0;
  const duration = phase === 'rescue' ? 2 : .48;
  const elapsed = phase === 'rescue' ? rescueTime : impactAge;
  const t = reduced ? 1 : Math.max(0, Math.min(1, elapsed / duration));
  return Math.min(1, (unitIndex - 1 + t * t * (3 - 2 * t)) / count);
}
