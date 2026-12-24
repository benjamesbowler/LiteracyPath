import { racerWordLabelFrame } from '../../../../utils/soundRacerReadability.js';

// Keep the native hit target and legible letter face together. At distance the
// two signs expand away from one another. Close up, they follow the road until
// just before clipping. Neither word receives a hint from its size or colour.
export function racerSignFrame(gate, camera, width, height, paired) {
  const frame = racerWordLabelFrame(gate.mesh.userData.sprite, camera, width, height);
  if (!frame || !gate.mesh.visible) return null;
  const compact = height <= 450;
  const w = Math.min(width * .39, Math.max(Math.min(152,width*.26),frame.width*.84));
  const h = Math.max(width>=768 && !compact ? 72 : 56, Math.min(compact ? 62 : 84, w*.47));
  const low = paired && gate.lane === 2 ? width/2 + 7 : 12;
  const high = paired && gate.lane === 0 ? width/2 - 7 - w : width - 12 - w;
  const x = Math.min(high, Math.max(low,frame.x + frame.width/2 - w/2));
  const ceiling = height <= 420 && width >= 520 ? 79 : 177;
  const y = Math.max(ceiling, Math.min(height * .43 - h/2, frame.y + frame.height/2 - h/2));
  return { x, y, width:w, height:h, textEmHeight:Math.min(42, w*.238), depth:frame.depth };
}

export function createRacerSigns(hud, choose) {
  const buttons = [0,1].map(() => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sr-road-sign';
    button.hidden = true;
    // If the kart passes a sign between down and up, do not claim the next one.
    let pressed = null;
    button.onkeydown = event => {
      if ((event.key==='Enter'||event.key===' ') && event.repeat) event.preventDefault();
    };
    button.onpointerdown = () => { pressed = button.gate; };
    button.onpointercancel = () => { pressed = null; };
    button.forgetPress = () => { pressed = null; };
    button.onclick = event => {
      if (!event.detail || pressed === button.gate) choose(button.gate);
      pressed = null;
    };
    hud.appendChild(button);
    return button;
  });
  const clear = () => {
    for (const button of buttons) {
      button.forgetPress();
      button.hidden = true;
      button.gate = null;
    }
  };
  return {
    clear,
    update(gates, intent, camera, width, height) {
      const frames = gates.map(gate=>racerSignFrame(gate,camera,width,height,gates.length === 2));
      if (frames.some(frame=>!frame)) { clear(); return []; }
      buttons.forEach((button,i)=>{
        const gate = gates[i], frame = frames[i];
        if (!gate) { button.hidden=true; button.gate=null; return; }
        if (button.gate !== gate) {
          button.gate = gate;
          button.textContent = gate.word;
          button.setAttribute('aria-label','Steer to '+gate.word);
        }
        button.hidden=false;
        button.style.transform = `translate3d(${frame.x}px,${frame.y}px,0)`;
        button.style.width=frame.width+'px';
        button.style.height=frame.height+'px';
        button.style.fontSize=frame.textEmHeight+'px';
        const value=String(intent?.gate===gate);
        if(button.getAttribute('aria-pressed')!==value) button.setAttribute('aria-pressed',value);
      });
      return gates;
    }
  };
}
