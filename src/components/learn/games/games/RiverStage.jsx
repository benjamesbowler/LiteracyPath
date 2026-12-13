import { useId, useState } from 'react';
import { LANTERN_ANIMAL_ASSETS } from '../../../../data/lanternLagoonAssets.js';
import { getChildWordAsset } from '../../../../data/childAssets.js';
import './RiverStage.css';

// The ground, landing points and faces share this coordinate system. All
// instructional language remains live text, including when an image fails.
export function RiverStage({animal, object='log', relation, progress=1, children, night=false}) {
  const id=useId().replaceAll(':','');
  const [failed,fail]=useState('');
  const beside=relation==='beside', behind=relation==='behind';
  const toX=beside?74:191;
  const floor=object==='mat'?137:109;
  const toY=beside?145:behind?132:floor;
  const t=Math.max(0,Math.min(1,progress));
  const x=48+(toX-48)*t, y=145+(toY-145)*t-4*t*(1-t)*49;
  const pal=<g transform={'translate('+x+' '+y+')'}>
    <ellipse cy="-1" rx="33" ry="5" fill="#43331c" opacity=".24"/>
    {failed===animal?<text y="-20" textAnchor="middle" fontSize="20" fontWeight="bold">{animal}</text>:
      <image href={LANTERN_ANIMAL_ASSETS[animal]} onError={()=>fail(animal)} x="-43" y="-88" width="86" height="88" preserveAspectRatio="xMidYMax meet"/>}
  </g>;
  return <div className="river-stage">
    <svg viewBox="0 0 320 174" aria-hidden="true">
      <defs>
        <linearGradient id={id+'sky'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={night?'#44699e':'#90dafa'}/><stop offset="1" stopColor={night?'#ffd092':'#fff5c8'}/>
        </linearGradient>
        <linearGradient id={id+'wood'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffc263"/><stop offset=".5" stopColor="#bb6429"/><stop offset="1" stopColor="#80401f"/>
        </linearGradient>
      </defs>
      <rect width="320" height="174" rx="17" fill={'url(#'+id+'sky)'}/>
      <circle fill="#fff5b3" cx="268" cy="32" r="18"/>
      <path d="M0 85Q55 23 135 91Q250 32 320 73V123H0Z" fill={night?'#40646c':'#66b197'}/>
      <path d="M0 95Q88 63 165 105Q264 77 320 97V144H0Z" fill={night?'#284f55':'#49895b'}/>
      <path d="M0 120Q76 83 162 108Q258 102 320 118V158H0Z" fill="#acd254"/>
      <path d="M0 143Q110 165 320 140V157Q320 174 303 174H17Q0 174 0 157Z" fill="#389ab7"/>
      <path d="M11 155Q34 159 53 157M218 157L266 154M284 153L308 150" stroke="#bef6ec" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <g fill="#fff5bb">{[15,28,110,284,301].map((v,i)=><circle key={i} cx={v} cy={122+i%2*8} r={3+i%3}/>)}</g>
      {relation && behind && pal}
      <ellipse fill="#29442e" opacity=".28" cx="194" cy="142" rx="75" ry="7"/>
      {object==='mat'?<g stroke="#993f3a" strokeWidth="2.5">
        <path d="M130 119L241 119L269 145H108Z" fill="#e96955"/>
        <path d="M120 137H257M126 129H250M143 120L129 144M219 120L232 145" stroke="#ffe4ac" strokeWidth="4"/>
      </g>:object==='box'?<g stroke="#884620" strokeWidth="3">
        <path d="M140 107H246V143H140Z" fill="#de8735"/>
        <path d="M140 108L153 96H257L246 108Z" fill="#ffda7f"/>
        <path d="M246 108L257 96V131L246 143Z" fill="#b56228"/>
        <path d="M146 113L239 138M146 138L239 113" stroke="#ffce74" strokeWidth="5"/>
      </g>:<g stroke="#71371c" strokeWidth="3">
        <path d="M137 108H249Q271 126 249 144H137Z" fill={'url(#'+id+'wood)'}/>
        <path d="M162 116H197M208 119H247M185 134H218" stroke="#ffcd7c" strokeLinecap="round"/>
        <ellipse cx="137" cy="126" rx="15" ry="18" fill="#ffcf87"/>
        <ellipse cx="137" cy="126" rx="8" ry="10" fill="none" stroke="#b9763f"/>
      </g>}
      {relation && !behind && pal}
      {relation && <path d={'M'+(x-27)+' 159h54m-44 6h32'} stroke="#ffde98" strokeWidth="3" opacity=".55" strokeLinecap="round"/>}
    </svg>
    {children}
  </div>;
}

// Prefer the exact spatial instruction. For non-spatial trains illustrate
// a word actually carried by this train. Never invent an extra actor.
export function StationArrival({words, journey, reduced}) {
  const line=words.join(' ').toLowerCase();
  const spatial=/^the (dog|cat|pig) is (on|beside|behind) the (log|mat|box)$/.exec(line);
  const motif=[...line.split(' ')].reverse().find(w=>!['can','a','the','i','my','is','we','in','on','go','like','at','see','and','up','it','to','that','do','will','has','had','big','hot','six','ten','little','red'].includes(w)&&getChildWordAsset(w)?.image);
  if((!spatial&&!motif)||journey<.49)return null;
  const t=reduced?1:Math.min(1,(journey-.49)*5);
  return <div className="sx-landing" data-arrival={spatial?spatial[2]:motif} style={{opacity:Math.min(1,t*4),transform:'translateX('+((t-1)*55)+'%)'}} aria-hidden="true">
    {spatial?<RiverStage animal={spatial[1]} relation={spatial[2]} object={spatial[3]} progress={t}/>:
      <div className="sx-postcard"><img src={getChildWordAsset(motif).image} alt="" onError={e=>{e.currentTarget.hidden=true;}}/><b>{motif}</b></div>}
  </div>;
}

const scenePairs=[
  ['dog','log','on','beside'],['cat','mat','on','beside'],['pig','box','on','behind']
];

// Placement is supported rehearsal. It never calls Lagoon's answer writer,
// requests an assessment stimulus, or changes the child's saved deck.
export function SceneDirector({seed=0,initiallyOpen=false}) {
  const [open,setOpen]=useState(initiallyOpen);
  const [turn,next]=useState(0);
  const [steps,update]=useState({});
  const [staged,setStaged]=useState(0);
  const alternate=turn%2===1;
  const [actor,object,first,second]=scenePairs[(Math.floor(turn/2)+seed)%scenePairs.length];
  // Return to a familiar pair with just the relation changed.
  const relation=(Math.floor(turn/6)%2===1)?second:first;
  const pal=steps.pal;
  const sentence=r=>'The '+(alternate?pal:actor)+' is '+r+' the '+object+'.';
  const target=alternate?steps.place:relation;
  const correct=Boolean(target && (alternate?steps.line===target:steps.place===target && pal===actor));
  const reverse=Boolean((Math.floor(turn/2)+seed)%2);
  const candidates=[actor,actor==='dog'?'cat':'dog'];
  if(Boolean(seed%2)!==Boolean(Math.floor(turn/2)%2))candidates.reverse();
  const place=r=>{if(pal && !correct)update({pal,place:r});};
  if(!open)return <button type="button" className="river-open" onClick={()=>setOpen(true)}>Direct a scene</button>;
  return <section className="river-director" aria-label="Direct a scene" data-practice="supported-placement">
    <small>Read together · {staged} scenes made</small>
    <p className="river-clue">{alternate?'Choose a friend. Make your own scene.':sentence(relation)}</p>
    <div className="river-friends" role="group" aria-label="Choose a friend">
      {candidates.map(name=><button key={name} type="button" aria-pressed={name===pal} disabled={correct}
        onClick={()=>update({pal:name})}><img src={LANTERN_ANIMAL_ASSETS[name]} alt={name}/></button>)}
    </div>
    <RiverStage night animal={pal} object={object} relation={steps.place}>
      {pal && !correct && (!alternate || !steps.place) && [first,second].filter(r=>steps.place!==r).map(r=>
        <button type="button" key={r} className={'river-point point-'+r} aria-label={'Put the '+pal+' '+r+' the '+object}
          onClick={()=>place(r)}><span aria-hidden="true">＋</span></button>)}
    </RiverStage>
    {alternate && steps.place && <div className="river-lines" role="group" aria-label="Which sentence matches?">
      {(reverse?[second,first]:[first,second]).map(r=><button type="button" key={r} disabled={correct}
        onClick={()=>update({...steps,line:r})}>{sentence(r)}</button>)}</div>}
    <p role="status">{correct?'That matches! '+sentence(target):!pal?'Read together. Pick a friend.':
      !alternate && pal!==actor?'You picked the '+pal+'. Check the animal.':
      !steps.place?'Choose a spot for the '+pal+'.':alternate?steps.line?'Check where the '+pal+' is.':'Which sentence matches?':
      'The '+pal+' is '+steps.place+' the '+object+'. Try the other spot.'}</p>
    <div className="river-friends">
      {!initiallyOpen && <button type="button" onClick={()=>setOpen(false)}>Back</button>}
      {correct && <button type="button" onClick={()=>{if(alternate)setStaged(n=>n+1);update({});next(t=>t+1);}}>{alternate?'New scene':'Swap roles'}</button>}
      {!correct && alternate && steps.place && <button type="button" onClick={()=>update({pal})}>Move again</button>}
    </div>
  </section>;
}
