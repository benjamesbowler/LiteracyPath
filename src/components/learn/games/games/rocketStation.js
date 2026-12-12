import {readMotorMemento,saveMotorMemento} from '../../../../utils/arcadeMotorMementos.js';
import {flightLayout} from './rocketFlightView.js';

export const rocketWings=['Solar','Garden','Lab'];
const ports=['Lyra','Vela','Luna','Nova','Ara','Orion','Mira','Leo','Hera','Polaris'];
export function rocketDestination(round,route) {
  return ports[(round+route)%ports.length];
}
export function nextRocketWing(completed,previous) {
  return rocketWings.find(name=>!completed.includes(name)) ||
    rocketWings[(rocketWings.indexOf(previous)+1)%rocketWings.length];
}

// The orbital scene and flight model outlive the WebGL canvas. All craft and
// word positions still belong to the simulator on either renderer.
export function createRocketStation(hud,scope,difficulty,cycleAllowed) {
  const saved=readMotorMemento(scope,'rocket-run',difficulty);
  const restored=rocketWings.filter(name=>Array.isArray(saved?.built)&&saved.built.includes(name));
  let wing=rocketWings.includes(saved?.wing) ? saved.wing : nextRocketWing(restored);
  const canvas=document.createElement('canvas');
  canvas.dataset.rr='station';canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%';
  hud.prepend(canvas);
  const ctx=canvas.getContext('2d');
  const button=document.createElement('button');
  button.type='button';button.dataset.rr='wing';
  hud.insertBefore(button,hud.querySelector('[data-rr="overlay"]'));
  let port='',fuel=0;
  function sync() {
    button.textContent=port+' · '+wing+' ↻';
    button.setAttribute('aria-label','Change station wing. '+wing+' at '+port);
    button.title='Choose Solar, Garden or Lab';
  }
  function persist() {
    saveMotorMemento(scope,'rocket-run',difficulty,{built:restored,wing});
  }
  button.onclick=()=>{
    if (!cycleAllowed()) return;
    wing=rocketWings[(rocketWings.indexOf(wing)+1)%rocketWings.length];
    sync();persist();
  };
  function circle(x,y,r,colour) {
    ctx.fillStyle=colour;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function panel(name,x,y,scale) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.fillStyle='#132346';ctx.fillRect(-10,-15,20,30);
    ctx.fillStyle='#ffcf73';ctx.fillRect(-9,-14,18,28);
    if (name==='Solar') {
      ctx.fillStyle='#2764c8';
      for(let i=-1;i<=0;i++) for(let j=-2;j<2;j++) ctx.fillRect(i*8+.4,j*6+.5,7,5);
    } else if (name==='Garden') {
      ctx.fillStyle='#206677';ctx.fillRect(-8,-12,16,24);
      for(const j of [-7,0,7]) {circle(-2,j,4,'#6ed578');circle(3,j-2,3,'#cbf07d');}
    } else {
      ctx.fillStyle='#edf8ff';ctx.fillRect(-8,-12,16,24);
      for(const j of [-6,6]) {circle(0,j,5,'#23365b');circle(0,j,3,'#74e6ef');}
    }
    ctx.restore();
  }
  function draw({w,h,elapsed,reducedMotion,caught,needed,reading,dock,shipX}) {
    if (!ctx||!needed) return;
    const ratio=Math.min(1.25,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    const time=reducedMotion?0:elapsed;
    const t=caught/needed;
    const {cx,approachY,ringY,laneWidth}=flightLayout(w,h);
    const compact=h<425;
    const scale=Math.min(1.75,w/420,h/350);
    const x=cx + (compact?w*.19:0) + Math.sin(time*.32)*12*(1-dock);
    const y=compact?Math.max(48,approachY-57):Math.max(96,approachY*.6);
    const moonX=w*(.86-.16*t) + Math.sin(time*.08)*w*.03;
    const moonY=h*(.30+.26*t);
    const r=Math.min(w,h)*(.12+.16*Math.sin(Math.PI*t));
    ctx.save();
    ctx.globalAlpha=reading ? .20 : .7;
    const glow=ctx.createRadialGradient(moonX-r*.36,moonY-r*.47,r*.05,moonX,moonY,r);
    glow.addColorStop(0,'#fff8d2');glow.addColorStop(.67,'#c6b8c9');glow.addColorStop(.95,'#415679');glow.addColorStop(1,'#96edff');
    circle(moonX,moonY,r,glow);
    for(const [a,b,c] of [[-.44,-.24,.22],[.28,-.36,.15],[-.1,.37,.19],[.43,.23,.09]]) {
      circle(moonX+a*r,moonY+b*r,r*c,'#655e874f');
      circle(moonX+a*r,moonY+(b-.035)*r,r*c*.84,'#ffffff30');
    }
    for (let i=0;i<8;i++) {
      const depth=((i*.131+time*.35)%1);
      const dx=w*(.25+depth*.27)*(i%2?1:-1);
      const size=2+depth*depth*9;
      circle(cx+dx,h*(.34+depth*depth*.57),size,'#7e80a3');
      circle(cx+dx-size*.32,h*(.34+depth*depth*.57)-size*.45,size*.48,'#c4bdd1');
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x+(cx-x)*dock,y+(ringY-y)*dock*.68);
    const span=scale*(.76+.28*t+.72*dock);
    ctx.scale(span,span);
    ctx.globalAlpha=reading ? .78 : 1;
    ctx.strokeStyle='#8bccdb';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(-88,0);ctx.lineTo(88,0);ctx.stroke();
    ctx.fillStyle='#2d4a66';ctx.fillRect(-87,-1,174,3);
    const step=66/Math.ceil(needed/2);
    for(let i=0;i<needed;i++) {
      const px=(i%2?-1:1)*(22+(Math.floor(i/2)+.5)*step);
      if(i<caught)panel(wing,px,0,Math.min(1,step/22));
      else {ctx.strokeStyle='#8de7ff82';ctx.lineWidth=1.3;ctx.strokeRect(px-step*.39,-12,step*.78,24);}
    }
    restored.forEach((name,i)=>panel(name,(i-1)*20,-25,.74));
    circle(0,0,21,'#152845');circle(0,0,18,'#e6faff');circle(0,0,14,'#539db4');
    circle(0,0,11,'#12304e');circle(-2,-2,6,dock?'#ffdc6b':'#82fbff');
    for(let i=0;i<Math.min(6,fuel);i++)circle(-20+i*8,25,2.8,'#ffda6b');
    ctx.restore();
    if (dock) {
      const tx=cx+shipX*laneWidth;
      ctx.strokeStyle='#7cfcff';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.ellipse(tx,ringY+(h*.078)*(1-dock),scale*(19+12*dock),scale*(6+5*dock),0,0,Math.PI*2);ctx.stroke();
    }
  }
  return {
    draw,
    start(round,route){port=rocketDestination(round,route);fuel=0;button.hidden=false;sync();},
    fuel(){fuel++;},
    dock(){
      button.hidden=true;
      if(!restored.includes(wing)) restored.push(wing);
      persist();
    },
    next(){wing=nextRocketWing(restored,wing);persist();},
    snapshot:()=>({wing,port,partsBuilt:[...restored],fuel}),
    dispose(){button.remove();canvas.remove();}
  };
}
