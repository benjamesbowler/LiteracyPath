import { SceneDirector } from './games/RiverStage.jsx';
import { useEffect, useMemo, useRef, useState } from "react";
import { elCodeThroughCycle } from "../../../policy/literacyExperiencePolicy.js";
import { loadBurrowSavedWorlds } from "../../../utils/burrowBuildersSession.js";
import { completedArcadeChapters } from "../../../utils/arcadeJourneys.js";
import { effectiveBurrowTerrain, millState } from "../../../utils/burrowBuildersRules.js";
import { phonemeAudioCandidates } from "../../../data/phonemeAudioBank.js";
import { playCueAudio, stopCueAudio } from "../../../utils/audio/cuePlayer.js";
import { newGameSeed, replayShuffle } from "../../../utils/gameReplay.js";
import { adventureSessionKey,loadAdventureSession } from './games/adventureWorldModel.js';
import { phonicsSessionKey,loadPhonicsSession } from './games/phonicsSession.js';
import { isLanternSavedSessionValid } from '../../../utils/lanternLagoonModel.js';
import { readPlayerCheckpoint } from "./arcadeLearningContext.js";
import { picnicPlaces, resolvePicnic, returnPair, revisitCard } from "./picnicTrip.js";
import "./picnicTrip.css";

const basket = "/game-assets/sound-seekers/question-art/props/basket.webp";
const actors = "/images/arcade/lantern-lagoon/";
const things = { map: "/images/child-mode/cvc/map.webp", basket, hat: "/images/child-mode/initial-sounds/hat.webp", ball: "/images/child-mode/initial-sounds/ball.webp" };
const colours = {bridge:"#e39a50",wood:"#92592f",stone:"#576574",garden:"#fdde45",channel:"#73ceee",roof:"#bf4949",bed:"#dd6884",dam:"#654123",gate:"#d37c47",window:"#e9f9ff"};

function Island({world}) {
  if (!world) return null;
  return <svg aria-label="Your saved island" role="img" viewBox="-1 -1 112 112">
    {Array.from({length:121}, (_,i) => {
      const x = i%11, z = Math.floor(i/11), tile = effectiveBurrowTerrain(world,x,z);
      if (!tile) return null;
      const part = world.blocks.findLast(b => b.x === x && b.z === z);
      const fill = tile.water ? "#52beea" : tile.dryBed ? "#b3966e" : tile.scenery ? "#337857" : tile.height > 0 ? "#9cb951" : "#acd864";
      return <g key={i} transform={`translate(${x*10},${z*10})`}>
        <rect width="10.2" height="10.2" fill={fill}/>
        {part && <rect x=".5" y=".5" width="9" height="9" rx="1.3" fill={colours[part.type]} stroke="#423628" />}
      </g>;
    })}
  </svg>;
}

function TripView({stops}) {
  const [flower, bridge, train, visitor] = stops.map(s => s.done);
  return <div className="pt-view" aria-hidden="true" data-crossing={bridge}>
    <svg viewBox="0 0 700 220" preserveAspectRatio="none">
      <path d="M0 143Q120 106 284 135L397 133Q546 98 700 139V220H0Z" fill="#99ce54" />
      <path d="M328 132Q270 151 302 173L253 220H455L385 169Q349 144 378 128Z" fill="#4dbbe3" stroke="#337491" strokeWidth="4"/>
      <path d="M306 204h33m-9-10h65m-15 16h26m-87-61h21" fill="none" stroke="#bbf5ff" strokeWidth="4" strokeLinecap="round" />
      <path d={bridge?"M0 147H700":"M0 147H272M411 147H700"} stroke="#8e532f" strokeWidth="13"/>
      <path d={bridge?"M0 145H700":"M0 145H272M411 145H700"} stroke="#562f24" strokeWidth="18" strokeDasharray="5 18" />
      <path d={bridge?"M0 138H700":"M0 138H272M411 138H700"} stroke="#40302b" strokeWidth="4" />
      {bridge && <path d="M261 151H425V169H414V188H397Q357 142 288 188H274V169H261Z" fill="#b97844" stroke="#683d24" strokeWidth="4" />}
      {flower && [0,1,2,3,4].map(i=><g key={i} transform={`translate(${35+i*38},${204-(i%2)*11})`}>
        <ellipse rx="17" ry="4" fill="#538c40"/>
        <path d="M0 0V-23M0-3Q-16-3-15-14Q-3-15 0-3M0-8Q5-22 15-19Q12-7 0-8" stroke="#23673b" strokeWidth="3" fill="#73b54a"/>
        <g transform="translate(0,-28)">
          {[0,72,144,216,288].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-8" rx="6" ry="7" fill={i%2?"#ffecef":"#ff808c"}/>)}
          <circle r="6" fill="#ffbf33" stroke="#be671d" strokeWidth="1.5"/>
        </g>
      </g>)}
    </svg>
    <div className="pt-train" data-running={bridge && train}>
      {["wagon","engine"].map(k=><span key={k}><img src={`/game-assets/arcade-worlds/trains/${k}.webp`} alt="" /></span>)}
    </div>
    {visitor && <img className="pt-guest" src={actors+"dog.webp"} alt="" />}
  </div>;
}

function PicnicObject({name}) {
  const [missing,setMissing] = useState(false);
  return missing ? <span>{name}</span> : <img src={things[name]} alt={name} onError={()=>setMissing(true)} />;
}

// This application task is untimed supported reading. It cannot alter a
// Lagoon attempt, repair a failed save or award another set of game points.
function PlaceThePicnic({onBack}) {
  const [seed] = useState(newGameSeed);
  const [round,next] = useState(0);
  const [choice,place] = useState(null);
  const {prop,target,choices} = picnicPlaces(round);
  const done = target === choice;
  return <div className="pt-set">
    <div className="pt-question"><PicnicObject key={prop} name={prop} /><h3>Put the {prop} {target}.</h3></div>
    <div className="pt-spots">
      {replayShuffle(choices,seed+":"+round).map(location => {
        const on = location.startsWith("on"), log = location.endsWith("log");
        return <button type="button" key={round+location} aria-pressed={choice===location} disabled={done}
          aria-label={"Put the "+prop+" "+location} onClick={()=>place(location)}>
          <span className="pt-scene" data-on={on}>
            <span className={log?"pt-log":"pt-rug"} />
            <span className="pt-spot">{choice===location?<PicnicObject name={prop}/>:null}</span>
          </span>
        </button>;
      })}
    </div>
    <p role="status">{choice ? "The "+prop+" is "+choice+". "+(done?"That matches!":"Look again.") : "Choose a spot for the "+prop+"."}</p>
    <div className="pt-foot"><button type="button" onClick={onBack}>My trip</button>
      {done && <button type="button" className="pt-next" onClick={()=>{next(v=>v+1); place(null);}}>Next message</button>}</div>
  </div>;
}

function RememberCard({progress,seed}) {
  const [turn,setTurn]=useState(0);
  const [hidden,hide]=useState(false);
  const [answer,pick]=useState("");
  const card=useMemo(()=>revisitCard(progress,seed,turn),[progress,seed,turn]);
  if (!card) return null;
  const {word,options}=card;
  return <section className="pt-practice pt-recall">
    <h3>{hidden ? "Which word did you see?" : "Remember a card from Word Match"}</h3>
    {!hidden ? <>
      <strong>{word}</strong>
      <button type="button" onClick={()=>hide(true)}>Hide the card</button>
    </> : <>
      <div className="pt-recall-options">
        {options.map(w=><button type="button" className="pt-choice" key={w} aria-pressed={answer===w}
          onClick={()=>pick(w)}>{w}</button>)}
      </div>
      <p role="status">{!answer ? "Pick one word." : answer===word ? "Yes, you saw "+word+"!" : "You picked "+answer+". Try again."}</p>
      <button type="button" onClick={()=>{if(answer===word)setTurn(t=>t+1);hide(false);pick("");}}>
        {answer===word?"Another card":"Look again"}</button>
    </>}
  </section>;
}

function MorePlay({progress, games, taughtCycle, onPlay, island, close, recent}) {
  const checkpoint = games.filter(g=>readPlayerCheckpoint(progress.games,g.id,progress.difficulty))
    .sort((a,b) => {
      if (a.id===recent || b.id===recent) return Number(b.id===recent)-Number(a.id===recent);
      const time = g => g && (progress.games[g.id]?.practiceSession?.[progress.difficulty]?.savedAt || Date.parse(progress.games[g.id]?.lastPlayedAt) || 0);
      return time(b)-time(a);
    })[0];
  const [unheard,setUnheard] = useState(false);
  const [building,setBuilding] = useState(false);
  const [swap, setSwap] = useState(0);
  const [seed] = useState(newGameSeed);
  const [response, setResponse] = useState("");
  const code = elCodeThroughCycle(taughtCycle).graphemes;
  const pairs = [["mat","sat"],["map","tap"],["hat","cat"],["pin","fin"],["bat","rat"],["big","pig"],["sun","run"],["dog","log"]]
    .filter(pair => pair.every(w=>[...w].every(letter=>code.has(letter))));
  const revisit = swap===0 ? returnPair(progress,pairs) : null;
  const words = revisit?.words || (pairs.length ? pairs[(swap+seed)%pairs.length] : ["mat","sat"]);
  const target = revisit?.target || words[(Math.floor(swap/Math.max(1,pairs.length))+seed)%2];
  const goal = target[0];
  const reset=()=>{ stopCueAudio();setResponse("");setUnheard(false); };
  const audio = phonemeAudioCandidates(goal)[0];
  const launch = id => () => {const game = games.find(g=>g.id===id); if(game)onPlay(game);};
  return <div className="pt-more">
    {checkpoint && <button type="button" className="pt-continue" onClick={()=>onPlay(checkpoint)}><img src={checkpoint.menuArt} alt=""/>Continue {checkpoint.title}</button>}
    <div className="pt-practice" data-way={building?"build":"read"}>
      <div className="pt-modes" role="group" aria-label="Try the same sound two ways">
        <button type="button" aria-pressed={!building} onClick={()=>{reset();setBuilding(false);}}>Catch a word</button>
        <button type="button" aria-pressed={building} onClick={()=>{reset();setBuilding(true);}}>Build a word</button>
      </div><p>{pairs.length?"Try a sound you have met.":"Try this with a grown-up."}</p>
      <h3>{building ? 'Make '+target+'.' : 'Which word starts with '+goal+'?'}</h3>
      {building && <div className="pt-tiles" aria-label={"Your word "+(response || "missing the first letter")}>
        {[...(response || "·"+target.slice(1))].map((letter,index)=><b key={index}>{letter}</b>)}
      </div>}
      <div className="pt-pair">
        {progress.soundEnabled && audio && <button type="button" onClick={()=>{setUnheard(false);playCueAudio(audio,{onUnavailable:()=>setUnheard(true)});}}>Hear</button>}
        {replayShuffle(words,seed+":"+swap+":"+building).map(w=><button type="button" className="pt-choice" key={swap+w}
          aria-pressed={response===w} onClick={()=>{setUnheard(false);setResponse(w);}}>{building?w[0]:w}</button>)}
      </div>
      <p role="status">{unheard ? "Read together. The sound did not play." : response ? response+" starts with "+response[0]+". "+(response[0]===goal?"You found it!":"Find "+goal+".") : building ? "Pick the first letter." : "Read both words."}</p>
      {response[0]===goal && <button type="button" onClick={()=>{reset();setSwap(s=>s+1);}}>Another pair</button>}
    </div>
    <SceneDirector seed={seed}/>
    <RememberCard progress={progress} seed={seed}/>
    <div className="pt-paths">{[["cvc-word-builder","Word workshop"],["sound-racer","Race for sounds"],["burrow-builders","Build on my island"]].map(([id,action])=>{
      const game = games.find(g=>g.id===id);
      return game && <button type="button" key={id} onClick={launch(id)}>
        {id==="burrow-builders" && island ? <Island world={island}/> : <img src={game.menuArt} alt=""/>}{action}</button>;
    })}</div><button type="button" onClick={close}>All games</button>
  </div>;
}

const valleyStops=[
  ["burrow-builders","Turn the gate","Build the watermill. Send water to both banks."],
  ["letter-leap","Leap past the wheel","Land on a letter and finish a word."],
  ["word-rescue","Mend the bridge","Choose a plank to help a friend cross."]
];

function MillValley({games,progress,worlds,onPlay,onBack,recent}){
  const stations=valleyStops.map(([id,action,goal])=>{
    const game=games.find(g=>g.id===id);
    const record=progress.games[id];
    const checkpoint=readPlayerCheckpoint(progress.games,id,progress.difficulty);
    const done=id==='burrow-builders'?Object.values(worlds||{}).some(world=>{
      const flow=millState(world);return flow?.garden && flow.mill;
    }):checkpoint?.level>0 || completedArcadeChapters(record,progress.difficulty).length>0;
    return {game,id,action,goal,done,when:Date.parse(record?.lastPlayedAt)||0};
  }).filter(s=>s.game);
  const last=stations.find(s=>s.id===recent) || stations.filter(s=>s.when).sort((a,b)=>b.when-a.when)[0];
  return <div className="pt-route">
    <div className="pt-view pt-valley" aria-hidden="true">
      <svg viewBox="0 0 700 220" preserveAspectRatio="xMidYMax slice">
        <path d="M-10 94Q87 25 202 92T471 90Q548 48 710 102V222H-10Z" fill="#76ae54" stroke="#438556" strokeWidth="5"/>
        <path d="M-20 158Q84 84 209 151T479 150Q636 73 730 141" stroke="#fae099" strokeWidth="87" fill="none"/>
        <path d="M-20 158Q84 84 209 151T479 150Q636 73 730 141" stroke="#45bbda" strokeWidth="69" fill="none"/>
        <path d="M-20 158Q84 84 209 151T479 150Q636 73 730 141" stroke="#d2ffff" strokeDasharray="23 21 6 26" strokeWidth="4" fill="none"/>
        <ellipse cx="135" cy="134" rx="108" ry="14" fill="#164554" opacity=".26"/>
        <path d="M151 27V3H173V48" stroke="#633923" strokeWidth="5" fill="#ca8c58"/>
        <path d="M55 124V55L139 20L199 57V125Z" fill="#ffe2a5" stroke="#603e27" strokeWidth="6"/>
        <path d="M57 113H196M58 96H196M58 80H196" stroke="#c98e55" strokeWidth="2"/>
        <path d="M64 69V120M125 69V120M193 69V123" stroke="#764524" strokeWidth="6"/>
        <path d="M36 67L78 13H159L216 67Z" fill="#c34e34" stroke="#833825" strokeWidth="7" strokeLinejoin="round"/>
        <path d="M55 47H193M68 31H177M99 31L96 47M146 31L151 47M73 47L66 65M123 47V65M173 47L182 65M126 14V31" stroke="#9b3320" strokeWidth="3"/>
        <path d="M80 15H155M70 34H174M56 51H194" stroke="#fb9160" strokeWidth="3"/>
        <path d="M77 123V81H113V123" fill="#805532" stroke="#5e3c24" strokeWidth="6"/>
        <path d="M89 84V122M101 84V122" stroke="#502f1e" strokeWidth="2"/>
        <circle cx="105" cy="104" r="4" fill="#ffcf5a"/>
        <g className="pt-wheel" stroke="#67391f" strokeWidth="8">
          <circle cx="168" cy="109" r="44" fill="#df934c"/>
          <circle cx="168" cy="109" r="32" fill="#efc07e"/>
          <path d="M168 65V153M124 109H212M137 78L199 140M137 140L199 78"/>
          <circle cx="168" cy="109" r="9" fill="#ffd873"/>
        </g>
        <path d="M132 148Q137 136 144 148M197 146Q209 134 217 145M150 159h49" fill="none" stroke="#ddffff" strokeWidth="5" strokeLinecap="round"/>
        {[274,350,430].map((x,i)=><g key={x} transform={'translate('+x+' '+(150+(i===1?31:0))+')'}>
          <ellipse cy="10" rx="37" ry="15" fill="#176c81" opacity=".44"/>
          <ellipse cy="7" rx="30" ry="15" fill="#a38466" stroke="#755541" strokeWidth="4"/>
          <ellipse rx="30" ry="15" fill="#e5debf" stroke="#756556" strokeWidth="4"/>
          <path d="M-19 -3Q-11 -10 2 -9" fill="none" stroke="#fff8d8" strokeWidth="5" strokeLinecap="round"/>
        </g>)}
      </svg>
      <img className="pt-valley-bridge" src={actors+"bridge.webp"} alt=""/>
      <img className="pt-valley-dog" src={actors+"dog.webp"} alt=""/>
    </div>
    <div className="pt-mission"><strong>{stations.filter(s=>s.done).length} of {stations.length}</strong>
      <p>{last?'Last stop · '+last.game.title+'. ':''}Choose any stop.</p></div>
    <div className="pt-stops pt-valley-stops">{stations.map(({id,game,action,goal,done},i)=>
      <button key={id} type="button" data-stop={id} onClick={()=>onPlay(game,false,true)}>
        <span>{done?'✓':i+1}</span><img src={game.menuArt} alt=""/><b>{game.title}</b>
        <small>{action}</small><small>{goal}</small>
      </button>)}</div>
    <div className="pt-foot"><button type="button" onClick={onBack}>The picnic train</button></div>
  </div>;
}

export default function PicnicTrip({valley,games,progress,scope,taughtCycle,onClose,onPlay,recent}) {
  const dialog = useRef(null);
  const [screen,setScreen] = useState(valley?"valley":"trip");
  // A child can leave during success before the next index is checkpointed.
  const trip = useMemo(()=>{
    const {difficulty,games:records}=progress;
    const garden=readPlayerCheckpoint(records,'letter-garden',difficulty);
    const lagoon=readPlayerCheckpoint(records,'lantern-lagoon',difficulty);
    const plant=garden && loadAdventureSession(adventureSessionKey(scope,'garden',difficulty),garden.level);
    const scene=lagoon && loadPhonicsSession(phonicsSessionKey(scope,'lantern-lagoon',difficulty),lagoon.level)?.gameState;
    const accepted = {
      flower: plant?.accepted && Array.isArray(plant.grown) && plant.grown.some(p=>p?.id && p.id===plant.roundSet?.[garden.level]?.id),
      friend: scene?.phase==='correct' && isLanternSavedSessionValid(scene,{difficulty,taughtCycle,
        sessionSeed:lagoon.sessionSeed,journey:{index:lagoon.chapter || 0},startLevel:lagoon.level})
    };
    const worlds=loadBurrowSavedWorlds(scope,difficulty);
    return {...resolvePicnic(progress,worlds,accepted),worlds};
  },[progress,scope,taughtCycle]);
  const {stops,count,next,island} = trip;
  const play = id => {const game=games.find(g=>g.id===id); if(game)onPlay(game,stops[1].done);};
  useEffect(()=>{
    const el = dialog.current;
    el.showModal();
    return ()=>{el.close();stopCueAudio();};
  },[]);
  useEffect(()=>{dialog.current?.scrollTo(0,0);dialog.current?.querySelector("h2")?.focus();return ()=>stopCueAudio();},[screen]);
  return <dialog className="picnic-trip" ref={dialog} aria-labelledby="pt-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <header><h2 id="pt-title" tabIndex={-1}>{screen==="valley"?"Mill Valley":screen==="more"?"Choose your game":screen==="place"?"Set up the picnic":"The picnic train"}</h2>
      <button type="button" onClick={onClose} aria-label="Close my trip">✕</button></header>
    {screen==="valley" ? <MillValley {...{games,progress,onPlay,recent}} worlds={trip.worlds} onBack={()=>setScreen("trip")}/> :
      screen==="place" ? <PlaceThePicnic onBack={()=>setScreen("trip")}/> :
      screen==="more" ? <MorePlay {...{progress,games,taughtCycle,island,recent}} onPlay={game=>onPlay(game,stops[1].done)} close={onClose}/> :
      <div className="pt-route">
        <TripView stops={stops}/>
        <div className="pt-mission" role="status">
          <strong>{count} of 4</strong><p>{next? next.goal+" Use × to return." : "Your friend is here! Put the picnic things in place."}</p>
        </div>
        <div className="pt-stops">{stops.map((stop,i)=>{
          const game = games.find(g=>g.id===stop.id);
          return <button type="button" key={stop.id} className={stop===next?"pt-next":""} data-stop={stop.id}
            onClick={()=>play(stop.id)} aria-label={game.title+". "+stop.label+(stop.done?". Done":"")}>
            <span>{stop.done?"✓":i+1}</span>
            {stop.id==="burrow-builders" && island?<Island world={island}/>:<img src={game.menuArt} alt=""/>}
            <b>{stop.label}</b><small>{game.title}</small>
          </button>;
        })}</div>
        <div className="pt-foot"><button type="button" className={next?"":"pt-next"} onClick={()=>setScreen("place")}>Set up the picnic</button>
          {valleyStops.every(([id])=>games.some(g=>g.id===id)) && <button type="button" onClick={()=>setScreen("valley")}>Mill Valley</button>}
          <button type="button" onClick={()=>setScreen("more")}>More ways to play</button></div>
      </div>}
  </dialog>;
}
