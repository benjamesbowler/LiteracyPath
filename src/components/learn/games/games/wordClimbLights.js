// There are two parallel opportunities in the middle of a section. Only
// the travelled side belongs on the lantern string. No word data is needed.
export function climbLights(world) {
  const {journey, step} = world;
  const side=journey.routeChoices[step];
  const stops=journey.lights.filter(light=>light.section===step);
  const taken=id=>journey.collected.includes(id);
  const lamps=[stops[0],stops[side===1?2:1],stops[3]];
  const atTrunk=light=>light===stops[0] || light===stops[3];
  const beacons=stops.flatMap((light,index)=>{
    const obstacle=journey.obstacles.find(o=>o.id==='branch-'+step+'-'+index);
    if(!obstacle || (!atTrunk(light) && side && side!==obstacle.routeSide))return [];
    // The obstacle belongs to the opposite side of this same tree.
    const x=obstacle.x-obstacle.side*104;
    return [{light,taken:taken(light.id),x,y:obstacle.y,side:-obstacle.side}];
  });
  return {lamps:lamps.map(light=>Boolean(light && taken(light.id))),beacons};
}
