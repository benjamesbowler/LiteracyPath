// Both trunks remain connected at exactly the saved crossing height. Only
// the foot pose follows the stepped or loaded surface. Words and camera stay
// in the route's unmodified reference frame.
export function springSide(section,stage=0) {
  return (section+stage)%2===0 ? 1 : -1;
}
export function boughHeight(world,section,side,phase,t) {
  if (t<=0 || t>=1) return 0;
  const j=world.journey, c=j.crossing;
  if (side!==springSide(section,j.stageIndex)) return Math.round(3*Math.sin(Math.PI*t))*6;
  if (world.step!==section || c?.side!==side || c.phase!==phase) return 0;
  const u=Math.abs(world.x-500)/j.crossingSpan;
  // Both ends are pinned. A contact moving away unloads the previous slats.
  return -29*Math.sin(Math.PI*u)*Math.sin(Math.PI*t)*(1-.25*Math.abs(u-t));
}
export function boughContact(world) {
  const c=world.journey?.crossing;
  if (!c?.side) return 0;
  return boughHeight(world,world.step,c.side,c.phase,Math.abs(world.x-500)/world.journey.crossingSpan);
}
