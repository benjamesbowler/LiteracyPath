// The cut prompt and cut action share the same physical target selection.
export const GROVE_CUT_REACH = 4.2;
export function nearestCuttableTree(player, tokens) {
  let nearest = null;
  let distance = GROVE_CUT_REACH;
  for (const token of tokens) {
    if (token.smashed || token.cooldown > 0) continue;
    const position = token.group?.position || token.position;
    if (!position) continue;
    const next = Math.hypot(player.x - position.x, player.z - position.z);
    if (next < distance) { nearest = token; distance = next; }
  }
  return nearest;
}

// The authored bonnet points along local -Z; movement uses heading +Z.
export const groveVehicleYaw = heading => heading + Math.PI;

// Keep the bonnet clear of the trunk while the tool remains in reach.
// A tree in cooldown stays solid. Heading and the selected answer are independent.
export const GROVE_ROVER_CLEARANCE = 3.05;
export function moveGroveRover(player,tokens,dt) {
  const advance=player.speed*dt;
  const steps=Math.max(1,Math.ceil(Math.abs(advance)/.45));
  const dx=Math.sin(player.yaw)*advance/steps,dz=Math.cos(player.yaw)*advance/steps;
  for(let i=0;i<steps;i++){
    player.x+=dx;player.z+=dz;
    for(const token of tokens){
      if(token.smashed)continue;
      const tree=token.group?.position??token.position;
      if(!tree)continue;
      const x=player.x-tree.x,z=player.z-tree.z, gap=Math.hypot(x,z);
      if(gap>=GROVE_ROVER_CLEARANCE)continue;
      const nx=gap?x/gap:-Math.sin(player.yaw),nz=gap?z/gap:-Math.cos(player.yaw);
      player.x=tree.x+nx*GROVE_ROVER_CLEARANCE;
      player.z=tree.z+nz*GROVE_ROVER_CLEARANCE;
      // Slide on oblique contact. A head-on arrival gently stops the rover.
      if(i===steps-1 && dx*nx+dz*nz<0)
        player.speed*=Math.abs(Math.cos(player.yaw)*nx-Math.sin(player.yaw)*nz);
    }
  }
}
