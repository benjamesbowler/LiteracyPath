// Side journeys are player-controlled play. A saved step remembers where to
// resume the physical task. No answer key or literacy attempt is involved.
const courses = [
  ['Root Run','bridge','LRCLR','bucket','Fetch the pail','Fit a plank','Fill the pail','Bring the soap','Ring the bath bell'],
  ['Under the Ferns','burrow','RLLCR','pillow','Look under the fern','Find the feather','Lift the pillow','Follow the hole','Tuck it in'],
  ['Nest Rescue','rescue','CLRL','egg','Collect the egg','Raise the ramp','Line the nest','Set the egg down'],
  ['Far Bank Ferry','boat','RLRLC','basket','Load the hamper','Untie the ferry','Raise the flag','Drop the anchor','Unload the basket'],
  ['Bramble Patch','garden','CLCRL','apple','Plant the pip','Water the soil','Open the gate','Pick the apple','Pack the picnic'],
  ['The Honey Lift','climb','LLRRC','basket','Take the basket','Climb the bluff','Pull the rope','Collect the honey','Lower the basket'],
  ['Lily Post','boat','LRLCR','flower','Pick the lily','Push off','Take the bend','Lift the sail','Deliver the lily'],
  ['The Missing Lunch','burrow','RCLRL','cup','Open the tunnel','Find the cup','Rinse the cup','Follow the tracks','Set the table'],
  ['Wheel Garden','garden','CRLR','flower','Plant a seed','Turn the wheel','Water the shoots','Pick a flower'],
  ['The Great Picnic','rescue','RLLRCRL','flag','Find the flag','Open the pen','Raise the gate','Guide the duckling','Cross the bridge','Lead it home','Start the picnic'],
  ['Amber Express','rail','RLLR','sign','Turn the sign','Switch tracks','Load the amber','Deliver the crate'],
  ['Fossil Find','dig','LCRRL','stone','Brush the sand','Uncover a rib','Lift the fossil','Match the stones','Finish the skeleton'],
  ['Parcel Run','rail','LRRLL','parcel','Collect the parcel','Turn the points','Load the wagon','Cross the flats','Deliver the parcel'],
  ['High Pass','climb','CLLRRC','plank','Lift the plank','Fix the first ledge','Climb the bluff','Fit the beam','Cross the gap','Raise the flag'],
  ['Tracks in Stone','dig','RRLC','stone','Brush away dust','Find the print','Follow the trail','Lift the fossil'],
  ['Signal Box','gear','RLCLR','wheel','Find the axle','Fit the wheel','Connect the gears','Pull the lever','Raise the signal'],
  ['Ore Line','rail','CLRRL','crate','Open the hopper','Catch a load','Pull the brake','Change tracks','Tip the load'],
  ['The Sign Press','gear','LRCL','sign','Load the board','Turn the handle','Set the stamp','Press the sign'],
  ['Night Mail','rail','RCLLRC','letter','Find the letter','Hook the wagon','Take the bend','Collect the bag','Pass the signal','Post the letter'],
  ['Valley Engine','gear','LRRLCLR','wheel','Collect a cog','Fit the axle','Add a wheel','Turn the crank','Release the brake','Move the beam','Lift the bridge'],
  ['Reed Boat','boat','LRRCL','lantern','Light the lantern','Cast off','Guide the boat','Turn the light','Light the dock'],
  ['Crystal Ascent','sky','RLRCCL','gem','Lift the crystal','Catch the breeze','Light the step','Jump to the island','Light the steps','Wake the arch'],
  ['The Mirror Maze','mirror','RLRR','reflector','Catch the ray','Turn the mirror','Link the light','Light the shore'],
  ['Pearl Dive','boat','LCRLR','shell','Find a shell','Lift the net','Collect a pearl','Polish the shell','Share the pearl'],
  ['The Harbour Watch','mirror','LRCLR','lantern','Find the lens','Fit the mirror','Turn the light','Signal the boat','Light the tower'],
  ['Moth Garden','garden','RLLCR','flower','Plant the bulb','Catch the mist','Water the roots','Open the petals','Light the way'],
  ['The Cloud Path','sky','LLRRLC','basket','Pick up the basket','Jump to the ledge','Catch the wind','Open the way','Land on the island','Set it down'],
  ['Stargazer','mirror','CLRRLC','gem','Find the lens','Catch a star','Turn the mirror','Aim the beam','Open the dome','Join the stars'],
  ['Moonlit Library','sky','RCRLL','book','Pick up the book','Ride the cloud','Jump the gap','Open the archive','Shelve the book'],
  ['A Sky Full of Stories','mirror','LRRCLLRR','lantern','Light the first lamp','Turn the lens','Light the farm','Aim the beam','Light the valley','Open the dome','Find the star','Light the sky']
];
const lane = { L:-1, C:0, R:1 };
export function courseFor(stage) {
  const [name,kind,path,cargo,...actions]=courses[stage.number-1];
  const stations=actions.map((action,i)=>({index:i,lane:lane[path[i]],distance:(i+1)*8,action}));
  return {name,kind,cargo,stations,stageId:stage.id,seed:stage.number,finale:stage.number%10===0};
}

export const tripStamp = index=>'outdoor-'+(index+1);
export function tripProgress(course,ids) {
  let i=0;
  while(i<course.stations.length && ids.includes(tripStamp(i)))i++;
  return i;
}
export function tripReward(stage,ids) {
  const course=courseFor(stage);
  return tripProgress(course,ids)===course.stations.length;
}
export function tripStart(course,ids) {
  const count=tripProgress(course,ids);
  const index=count===course.stations.length?0:count;
  return { index, lateral:course.stations[index-1]?.lane || 0, distance:index*8, vx:0, velocity:0,
    assist:false, tilt:0, lift:0, airborne:0, secret:ids.includes('hideaway'), tune:0 };
}
export function gate(state,course) {
  const target=course.stations[state.index];
  if(!target)return {done:true};
  const dx=target.lane-state.lateral,dz=target.distance-state.distance;
  const control=course.kind==='mirror'||course.kind==='gear';
  const ready=Math.abs(dx)<.4 && Math.abs(dz)<1.65;
  const turns=control ? 1+((course.seed+state.index)%3) : 0;
  return {ready,target,turns,aligned:state.tune===turns,done:false,
    hint:ready ? turns && state.tune!==turns ? course.kind==='mirror'?'Turn until the beams meet.':'Line up the brass teeth.' : target.action
      : dz>1.65 ? 'Follow the golden trail.' : dx>0?'Go right.':'Go left.'};
}
export function tripAction(state,course) {
  const task=gate(state,course);
  if(task.done)return;
  if(!task.ready){
    if(state.assist){state.assist=false;state.vx=state.velocity=0;return 'stop';}
    state.assist=true;return 'guide';
  }
  if(!task.aligned){state.tune++;return 'turn';}
  const id=tripStamp(state.index++);
  state.tune=0;state.assist=false;
  state.minDistance=state.distance;state.vx=state.velocity=0;
  if(state.index===course.stations.length)state.airborne=state.lift=0;
  return id;
}

export function tripStep(state,course,move,dt){
  const task=gate(state,course);
  if(task.done)return;
  const {target}=task;
  const rail=course.kind==='rail', boat=course.kind==='boat';
  const jump=course.kind==='climb'||course.kind==='sky';
  const speed=rail?7.6:boat?5.8:4.8;
  if(move.x||move.z)state.assist=false;
  const dx=target.lane-state.lateral, dz=target.distance-state.distance;
  const steer=state.assist?Math.sign(dx)*Math.min(1,Math.abs(dx)*3):move.x;
  const drive=state.assist?Math.min(1,dz*.9):-move.z;
  const inertia=1-Math.exp(-(boat?5:rail?8:16)*dt);
  state.vx+=(steer*1.85-state.vx)*inertia;
  state.velocity+=(drive*speed-state.velocity)*inertia;
  state.lateral=Math.max(-1.24,Math.min(1.24,state.lateral+state.vx*dt));
  const before=state.distance;
  const inGap=jump && before>target.distance-6 && before<target.distance-2;
  if(inGap && !drive)state.velocity=speed;
  const d=Math.max(state.minDistance??state.index*8,Math.min(target.distance,before+state.velocity*dt));
  // On a rising path the two springs clear the gap, automatically for assisted
  // travel. A manual jump is never judged as a literacy response.
  // Use distance along the gap for the automatic spring, including reverse
  // travel. Releasing input mid-jump carries the explorer onto solid ground.
  const gap=d-(target.distance-6);
  if(jump && gap>0 && gap<4){
    state.airborne=(1-gap/4)*.76+dt;
  }
  state.airborne=Math.max(0,state.airborne-dt);
  state.distance=d;
  state.lift=state.airborne?Math.sin(state.airborne/.76*Math.PI)*1.28:0;
  if(d===before)state.velocity=0;
  if(state.assist && Math.abs(dx)<.05 && dz<.09){state.assist=false;state.velocity=state.vx=0;}
  const hidden=course.stations[1].lane>0?-1:1;
  if(!state.secret && state.index===1 && Math.abs(d-12)<1.3 && Math.abs(state.lateral-hidden)<.29) {
    state.secret=true;return 'hideaway';
  }
}
