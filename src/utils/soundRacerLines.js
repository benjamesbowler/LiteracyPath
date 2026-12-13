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
    return [{start,end,next,outside:Math.sin(turn) >= 0 ? -1 : 1}];
  });
}

export function racerLineOffset(bend, direction, progress) {
  const t = Math.max(0, Math.min(1, (progress-bend.start)/(bend.end-bend.start)));
  const smooth = direction === bend.outside;
  return direction * (smooth ? 2.3 + .65*Math.sin(Math.PI*t) : 1.2 + 1.85*Math.cos(Math.PI*2*t));
}

export function chooseRacerLine(bends,progress,direction,impacts) {
  const bend = bends.find(b=>progress>=b.start && progress<=b.start + (b.end-b.start)*.48);
  if (!bend) return null;
  return {bend,direction,kind:direction===bend.outside?'Smooth':'Switchback',impacts,samples:0,hits:0};
}

export function checkRacerExit(line,kart,impacts) {
  if (!line) return null;
  const {bend,direction} = line;
  if (kart.progress < bend.start + (bend.end-bend.start)*.55) return null;
  line.samples++;
  if (Math.abs(kart.lateral-racerLineOffset(bend,direction,kart.progress))<1.6) line.hits++;
  if (kart.progress < bend.end) return null;
  return {kind:line.kind,clean:line.impacts===impacts && !kart.recovered && line.hits>=.65*line.samples};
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
