import { createExcursion } from './campaignExcursion.js';
import { useState } from 'react';
import { Compass, TreeStructure, Users, SneakerMove, CheckCircle, MusicNotes, Star } from '@phosphor-icons/react';
import { CAST } from '../v3/content/cast.js';
import { OUTFITS } from './campaignOutfits.js';
import { createTreehouse,FURNISHINGS } from './campaignTreehouse.js';


function Wardrobe({visit,settings,updateSettings,rewards}) {
  const [cabinet,setCabinet]=useState('Outfits');
  const dressing=cabinet==='Outfits';
  const list=dressing?OUTFITS:visit.items;
  const choose=id=>{
    if (dressing)updateSettings({outfit:id});
    else updateSettings({furniture:settings.furniture.includes(id)?settings.furniture.filter(f=>f!==id):[...settings.furniture,id]});
  };
  return <aside className="rc-home">
    <h1 data-child-title="">My treehouse</h1>
    <p data-child-instruction="">Choose what to {dressing?'wear':'put in your room'}.</p>
    <div className="rc-home-tabs">{['Outfits','Furniture'].map(name=><button key={name} aria-pressed={cabinet===name} onClick={()=>setCabinet(name)}>{name}</button>)}</div>
    <div className="rc-home-stock" role="group" data-child-choices="" aria-label={cabinet}>
      {list.map(({id,name,cost},index)=>{
        const tile=index+(dressing?0:OUTFITS.length);
        const active=dressing?settings.outfit===id:settings.furniture.includes(id);
        return <button key={id} aria-pressed={active} onClick={()=>choose(id)} disabled={cost>rewards}>
          <span className="rc-item-art" aria-hidden="true" style={{ backgroundPosition:(tile%5)*25+'% '+Math.floor(tile/5)*50+'%' }}/>
          <span>{name}</span>
          {cost>rewards?<small>{cost} {cost===1?'star':'stars'}</small>:active?<CheckCircle weight="fill" aria-hidden="true"/>:null}</button>;
      })}
    </div>
    <strong data-child-progress=""><Star weight="fill"/> {rewards} {rewards===1?'star':'stars'} · Help a Pal, find a coin or finish a trip.</strong>
  </aside>;
}

export function PersonalView({Modal,stage,settings,updateSettings,friend,localPals,course,rewards,outdoor,restored,visit,startVisit,leaveVisit,journey,movementButtons,blocked,saveState,onClose,onAct,onJump}){
  if(!visit)return <Modal title="Explore" onClose={onClose}>
    <div className="rc-expedition-options">
      <button className="rc-primary" disabled={blocked} onClick={()=>startVisit('trip',createExcursion)}>
        <Compass weight="duotone"/><span>{course.name}<small>{outdoor===course.stations.length?'Play again':outdoor?'Carry on · '+outdoor+' stops saved':'Take a side trip'}</small></span>
      </button>
      {restored && (course.seed===1 || course.finale) && <button disabled={blocked} onClick={()=>startVisit('trip',createExcursion,[],true)}>
        <Star weight="fill"/><span>{course.seed===1?'Splash with Muddy':'Visit the festival'}<small>Celebrate your repairs</small></span>
      </button>}
      <button disabled={blocked} onClick={()=>startVisit('home',createTreehouse,FURNISHINGS)}>
        <TreeStructure weight="duotone"/><span>My treehouse<small>Get dressed and decorate · {rewards} {rewards===1?'star':'stars'}</small></span>
      </button>
      <button aria-pressed={settings.music} onClick={()=>updateSettings({music:!settings.music})}><MusicNotes weight="duotone"/> Music {settings.music?'on':'off'}</button>
    </div>
    <h3><Users weight="fill" aria-hidden="true"/> Walk together</h3>
    <div className="rc-expedition-pals">{localPals.map(id=><button key={id} disabled={blocked} aria-pressed={friend===id}
      onClick={()=>{updateSettings({friends:{...settings.friends,[stage.id]:friend===id?null:id}});onClose();}}>
      <img src={CAST[id].sprite} alt="" />{friend===id?'Stop walking with ':''}{CAST[id].name}
    </button>)}</div>
  </Modal>;
  return <>
    {visit.kind==='home' ? <Wardrobe {...{visit,settings,updateSettings,rewards}}/> : <>
      <section className="rc-expedition">
        <h1 data-child-title="">{course.name}</h1>
        <strong data-child-progress="">{journey?.index??0} / {course.stations.length} {journey?.secret?' · Secret found':''}</strong>
        <p role="status" data-child-instruction="">{journey?.hint || 'Follow the trail.'}</p>
      </section>
      <footer className="rc-explore-footer rc-expedition-controls">
        {!journey?.done && movementButtons}
        {!journey?.done && !['boat','rail'].includes(course.kind) && <button className="rc-jump" onClick={onJump}><SneakerMove aria-hidden="true" weight="fill"/> Jump</button>}
        <button className="rc-primary" data-child-primary="" onClick={journey?.done?leaveVisit:onAct}>{journey?.done?'Back to '+stage.name:journey?.action||'Guide me'}</button>
      </footer>
    </>}
    {!saveState.ok && <p className="rc-expedition-error" role="alert">Could not save. Return to try again.</p>}
  </>;
}
