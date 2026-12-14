import {sampleCircuitPath} from './soundRacerPhysics.js';

// A line ends well before the 26 m word display. Each has its own curvature,
// but rejoins the same neutral straight whatever the player's speed.
export const RACER_COOL_DOWN = 37;
export function racerBends(track) {
  const signs = track.gates.filter(g => g.kind === 'word' && g.correct).map(g => g.z);
  return signs.flatMap((z,i) => {
    const start = z + 6, next = signs[i+1];
    if (!(next - start >= 82)) return [];
    const end = Math.min(next-52,start+74);
    const turn = sampleCircuitPath(track.path,end).heading - sampleCircuitPath(track.path,start).heading;
    const lap=Math.min(2,Math.floor(start/track.totalLength))||0;
    return [{start,end,next,lap,outside:Math.sin(turn) >= 0 ? -1 : 1}];
  });
}

export function racerLineOffset(bend, direction, progress) {
  const t = Math.max(0, Math.min(1, (progress-bend.start)/(bend.end-bend.start)));
  const smooth = direction === bend.outside;
  const arc=t+(bend.lap===1?.09:bend.lap===2?-.09:0)*Math.sin(Math.PI*t);
  return direction * (smooth ? 2.3 + .65*Math.sin(Math.PI*arc) : 1.2 + 1.85*Math.cos(Math.PI*2*arc));
}

export function chooseRacerLine(bends,progress,direction,impacts) {
  const bend = bends.find(b=>progress>=b.start && progress<=b.start + (b.end-b.start)*.48);
  if (!bend) return null;
  const count=2+(bend.lap||0);
  const targets=Array.from({length:count},(_,i)=>bend.start+(bend.end-bend.start)*(.6+.36*i/(count-1)));
  return {bend,direction,targets,rings:0,passed:0,kind:direction===bend.outside?'Smooth':'Switchback',impacts,samples:0,hits:0};
}

export function checkRacerExit(line,kart,impacts) {
  if (!line) return null;
  const {bend,direction} = line;
  if (kart.progress < bend.start + (bend.end-bend.start)*.55) return null;
  // Count only physical crossings in this word-free section. Rings are
  // independent of literacy evidence, speed, assistance and journey saves.
  while(line.passed<line.targets.length && kart.progress>=line.targets[line.passed]){
    const z=line.targets[line.passed++];
    if(!kart.recovered && Math.abs(kart.lateral-racerLineOffset(bend,direction,z))<1.38)line.rings++;
  }
  line.samples++;
  if (Math.abs(kart.lateral-racerLineOffset(bend,direction,kart.progress))<1.6) line.hits++;
  if (kart.progress < bend.end) return null;
  return {kind:line.kind,rings:line.rings,total:line.targets.length,clean:line.impacts===impacts && !kart.recovered && line.hits>=.65*line.samples};
}

// Only lateral position and distance survive. There is no word identifier,
// result, target lane or timestamp in a ghost. Sample once per two metres.
export function cleanRacerGhost(samples,length) {
  return Array.isArray(samples) && samples.length===Math.ceil(length/2) &&
    Array.from(samples).every(n=>Number.isInteger(n) && Math.abs(n)<=60) ? samples : null;
}

export function racerGhostPosition(samples,distance) {
  const index=Math.floor(distance/2), a=samples[index], b=samples[index+1]??a;
  return (a+(b-a)*(distance/2-index))/10;
}
