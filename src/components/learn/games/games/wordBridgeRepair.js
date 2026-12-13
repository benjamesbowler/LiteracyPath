import { wordBridgeUnits } from '../../../../utils/wordBridgeLevels.js';

// Reviewed short-vowel contrasts use one substitution. Never try to sound
// out an irregular spelling or a sentence by iterating over its characters.
const partners = {
  bat:'cat',bun:'sun',dig:'dog',fun:'run',hot:'hat',leg:'log',mop:'map',pig:'wig',red:'bed',ten:'pen',
  net:'wet',dot:'hot',bed:'red',cup:'pup',map:'mat',lip:'sip',run:'sun',can:'fan',mat:'cat',fan:'man',
  mud:'mug',box:'fox',hen:'pen',ran:'van',bus:'bug',pen:'ten',dog:'dig',bug:'hug',hat:'bat',kit:'sit',
  wig:'pig',pan:'can',sit:'sat',sat:'mat',man:'pan',rat:'bat',hug:'bug',top:'pop',hit:'sit',hop:'top',
  van:'fan',pot:'hot',pop:'hop',wet:'net',jet:'wet',fox:'box',sun:'fun',big:'dig',cat:'hat',jam:'ham',
  ship:'shop',chin:'chip',kick:'pick',ring:'king',shut:'shot',chop:'shop',fish:'dish',rock:'sock',
  sing:'ring',thin:'chin',duck:'luck',moth:'mop',shed:'red',sock:'rock',king:'sing'
};
export function bridgeRepair(word,seed=0) {
  const key=String(word).toLowerCase(),partner=partners[key];
  if (typeof partner!=='string') return null;
  const current=wordBridgeUnits(key),next=wordBridgeUnits(partner);
  const index=current.findIndex((s,i)=>next[i]!==s);
  if (current.length!==next.length || index<0 || current.some((s,i)=>i!==index && next[i]!==s)) return null;
  const bank=['B','D','T','P','N','SH','I','A','O'].filter(s=>s!==next[index] && s!==current[index]);
  const choices=[bank[seed%bank.length],bank[(seed+1)%bank.length]];
  choices.splice((key.charCodeAt(0)+seed)%3,0,next[index]);
  return {current,next,index,choices,partner};
}

export function bridgeSag(x,gap,pals) {
  if(x<gap.x || x>gap.x+gap.w) return 0;
  const tension=Math.sin(Math.PI*(x-gap.x)/gap.w);
  let load=0;
  for (const pal of pals) if(pal.state==='walking') load=Math.max(load,Math.max(0,1-Math.abs(pal.x-x)/95));
  return 10*tension*load;
}
