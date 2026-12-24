import { createArcadeRenderGate } from '../shared/arcadeFramePolicy.js';
import { arcadePixelRatio } from '../shared/arcadeRenderBudget.js';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createRegisteredPalArtBank } from '../shared/registeredPalArt.js';
import { drawPhysicalPalFallback } from '../shared/physicalPalFallback.js';
import { sentenceExpressConductorAction, sentenceExpressConductorFrame, sentenceExpressCouplingPose } from './sentenceExpressConductorPose.js';
import { conductorPlatform, measureSentenceExpressRail } from './sentenceExpressRailGeometry.js';

const heroes = { meadow: 'bouncy-conductor', dino: 'chompy-conductor', moonwood: 'pip-conductor' };
const stops = { meadow: 'meadow-stops', dino: 'dino-stops', moonwood: 'moonwood-stops' };

// A new foreground layer continues the station below the wheels on tall
// screens. The crossing travels with the same paused, reduced-motion-aware
// journey clock as the stops. No text or interactive elements are painted.
function paintVerge(ctx,world,width,height,railY,journey,crossing) {
  const top = railY + 13;
  if (top >= height) return;
  const [grass,shade,leaf] = world==='moonwood' ? ['#8268af','#433a73','#382957']
    : world==='dino' ? ['#e7c674','#af7542','#704027'] : ['#91d930','#549f3b','#266e3c'];
  ctx.save();
  ctx.translate(0,top);
  const h=height-top;
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,grass); gradient.addColorStop(1,shade);
  ctx.fillStyle=gradient; ctx.fillRect(0,0,width,h);
  const offset=journey*width*1.24;
  for(let i=-16;i<22;i++) {
    const x=i*104+offset,y=(.18+((i+18)*7%12)/16)*h;
    ctx.strokeStyle=leaf;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x-11,y-6);ctx.quadraticCurveTo(x-2,y-6,x,y);
    ctx.quadraticCurveTo(x,y-12,x+5,y-12);ctx.moveTo(x+5,y);ctx.quadraticCurveTo(x+9,y-7,x+16,y-7);ctx.stroke();
    if(i%3===0){
      for(let j=0;j<5;j++){ctx.fillStyle=i%2?'#ffdae0':'#fff8cf';ctx.beginPath();ctx.arc(x+Math.cos(j*1.257)*5,y-13+Math.sin(j*1.257)*5,4,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle='#ffa53a';ctx.beginPath();ctx.arc(x,y-13,3,0,Math.PI*2);ctx.fill();
    }
  }
  if(crossing){
    ctx.translate(width*(.5+(journey-.5)*1.3),0);
    const span=width*.21;
    ctx.lineJoin='round';
    ctx.fillStyle='#51bedc';ctx.strokeStyle='#257c9b';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(-span,0);ctx.quadraticCurveTo(-span*.85,h*.48,-span*1.55,h+10);
    ctx.lineTo(span*1.3,h+10);ctx.quadraticCurveTo(span*1.45,h*.45,span,0);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#ccf4fa';ctx.lineWidth=4;ctx.lineCap='round';
    for(let i=0;i<12;i++){const x=span*(-.91+(i*5%14)/8),y=h*(.27+i*.06);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+span*.23,y);ctx.stroke();}
    ctx.strokeStyle='#5f3524';ctx.lineWidth=4;ctx.fillStyle='#c9894c';
    ctx.beginPath();ctx.moveTo(-span*1.22,-7);ctx.lineTo(span*1.22,-7);ctx.lineTo(span*1.22,36);
    ctx.lineTo(span*1.1,36);ctx.lineTo(span*1.1,74);ctx.lineTo(span*.92,74);
    ctx.bezierCurveTo(span*.68,7,-span*.68,7,-span*.92,74);
    ctx.lineTo(-span*1.1,74);ctx.lineTo(-span*1.1,36);ctx.lineTo(-span*1.22,36);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.restore();
}

// The train and all choices remain native DOM controls. This view paints the
// independently owned railway layers and actual conductor/tool contact around
// that unchanged rail. It never receives an expected sentence or answer.
export default function SentenceExpressAuthoredView({ stageRef, world, atlases, yards, state, inspectRef, onDelivery }) {
  const gateRef = useRef(null);
  const backdropRef = useRef(null), actorRef = useRef(null), stateRef = useRef(state), deliveryRef = useRef(onDelivery);
  useLayoutEffect(() => { stateRef.current = state; deliveryRef.current = onDelivery; gateRef.current?.invalidate(); }, [state, onDelivery]);
  useEffect(() => {
    const stage = stageRef.current, backdrop = backdropRef.current, actor = actorRef.current;
    const yard = yards?.[world], hero = heroes[world], stop = stops[world];
    if (!stage || !backdrop || !actor || !yard || !atlases?.[hero] || !atlases?.[stop]) return undefined;
    const yardKey = `${world}-yard`, yardAtlas = { runtime: yard.runtime, width: yard.width, height: yard.height,
      pixelsPerUnit: 1, nominalHeight: yard.height, frames: [{ cell: [0, 0, yard.width, yard.height], anchor: [0, 0], sockets: {} }] };
    const bank = createRegisteredPalArtBank({ [hero]: atlases[hero], [stop]: atlases[stop], [yardKey]: yardAtlas });
    const backContext = backdrop.getContext('2d'), actorContext = actor.getContext('2d');
    if (!backContext || !actorContext) { bank.dispose(); return undefined; }
    const renderGate=createArcadeRenderGate();gateRef.current=renderGate;
    let alive = true, frame = 0, width = 0, height = 0, previousAt = performance.now(), clock = 0;
    let backgroundKey = '', snapshot = null;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const publication = () => {
      if (!alive) return;
      renderGate.invalidate();
      const delivery = bank.delivery();
      deliveryRef.current?.({ yard: delivery[yardKey], conductor: delivery[hero], stops: delivery[stop] });
    };
    bank.preload().then(publication);
    const resize = (nextWidth, nextHeight) => {
      if (width === nextWidth && height === nextHeight) return;
      width = nextWidth; height = nextHeight;
      const ratio = arcadePixelRatio(2, width, height);
      for (const canvas of [backdrop, actor]) {
        canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio));
        canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
        canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      backgroundKey = '';
    };
    const tick = at => {
      if (!alive) return;
      const current = stateRef.current;
      const paused = Boolean(current?.isPaused?.())||document.hidden, dt = Math.min(.1,Math.max(0, (at - previousAt) / 1000));
      previousAt = at;
      if(!renderGate.shouldRender(paused)){frame=requestAnimationFrame(tick);return;}
      const rail=measureSentenceExpressRail(stage);
      if (!paused) clock += dt;
      if (rail?.width && rail.height) {
        resize(rail.width, rail.height);
        const delivery = bank.delivery(), journey = motion.matches ? 0 : Math.max(0, Math.min(1, current.journey || 0));
        const sceneKey = `${width}:${height}:${rail.railY}:${current.phase}:${journey.toFixed(4)}:${current.stopIndex}:${delivery[yardKey]}:${delivery[stop]}`;
        if (sceneKey !== backgroundKey) {
          backgroundKey = sceneKey; backContext.clearRect(0, 0, width, height);
          const landscapeHeight = Math.max(120, Math.min(height, rail.railY + 30));
          const landscapeWidth = Math.max(width * 1.18, landscapeHeight * yard.width / yard.height);
          const landscapeScale = landscapeWidth / yard.width;
          bank.draw(backContext, yardKey, 0, {
            x: -(landscapeWidth - width) * (.28 + journey * .44), y: rail.railY - landscapeScale * yard.height * .79,
            unitScale: landscapeScale
          });
          if (current.phase === 'depart' && delivery[yardKey] === 'delivered') {
            paintVerge(backContext,world,width,height,rail.railY,journey,current.crossing);
          }
          const stopHeight = Math.max(80, Math.min(210, rail.railY - 70));
          const sourceStop = Math.floor(current.stopIndex || 0) % atlases[stop].frames.length;
          bank.draw(backContext, stop, sourceStop, { x: width * .23 - journey * width * 1.05,
            y: rail.railY - 18, height: stopHeight });
          if (current.phase === 'depart') bank.draw(backContext, stop, (sourceStop + 1) % atlases[stop].frames.length,
            { x: width * 1.22 - journey * width * 1.02, y: rail.railY - 18, height: stopHeight });
        }
        actorContext.clearRect(0, 0, width, height);
        const action = sentenceExpressConductorAction({ departing: current.phase === 'depart',
          recovering: current.recovering, coupling: current.coupling,
          needsEngine: current.needsEngine, canSend: current.canSend });
        const selected = sentenceExpressConductorFrame(atlases, world, action);
        const contact = action === 'couple-low' && rail.visible && rail.contact
          ? sentenceExpressCouplingPose(atlases, world, { coupler: rail.contact.rightCoupler,
            railY: rail.railY, mirror: true }) : null;
        const figureHeight = Math.max(78, Math.min(132, rail.railY - 80));
        const placement = contact?.placement || conductorPlatform(width,rail.railY,figureHeight,rail.front,rail.tail);
        const h=contact?.height||placement.height;
        actorContext.fillStyle='#1d263738';
        actorContext.beginPath();actorContext.ellipse(placement.x,placement.y,h*.31,h*.046,0,0,Math.PI*2);actorContext.fill();
        const delivered = selected && bank.draw(actorContext, selected.key, selected.index, placement);
        if (!delivered && delivery[hero] === 'unavailable') drawPhysicalPalFallback(actorContext,
          { world, x: placement.x, y: placement.y, height:h, direction: placement.mirror?'left':'right', time: clock,
            moving: false, action: action === 'recover' ? 'recover' : 'idle' });
        snapshot = { world, clock, paused, reducedMotion: motion.matches, action,
          art: { yard: delivery[yardKey], conductor: delivery[hero], stops: delivery[stop] },
          rail: structuredClone(rail), conductor: selected ? {
            action, height: h, placement: { ...placement },
            pose: structuredClone(contact?.pose || bank.pose(selected.key, selected.index, placement)),
            representation: delivered ? 'original-registered-art' : delivery[hero] === 'unavailable'
              ? 'procedural-art-unavailable' : 'pending',
            contact: contact && delivered ? structuredClone(contact.contact) : null
          } : null };
      }
      frame = requestAnimationFrame(tick);
    };
    const observer=new ResizeObserver(()=>renderGate.invalidate());observer.observe(stage);
    const motionChange=()=>renderGate.invalidate();motion.addEventListener('change',motionChange);
    document.fonts?.ready.then(()=>{if(alive)renderGate.invalidate();});
    inspectRef.current = () => snapshot ? structuredClone(snapshot) : null;
    frame = requestAnimationFrame(tick);
    return () => {
      alive = false; cancelAnimationFrame(frame); observer.disconnect();motion.removeEventListener('change',motionChange);gateRef.current=null; bank.dispose(); inspectRef.current = () => null;
      for (const canvas of [backdrop, actor]) { canvas.width = 1; canvas.height = 1; }
    };
  }, [atlases, yards, world, stageRef, inspectRef]);
  return <>
    <canvas className="sx-authored-landscape" ref={backdropRef} aria-hidden="true" />
    <canvas className="sx-authored-conductor" ref={actorRef} aria-hidden="true" />
  </>;
}
