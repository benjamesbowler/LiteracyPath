import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function ActionTools({ host, engine }) {
  const [groups, setGroups] = useState([]);
  useEffect(() => {
    if (!host) return;
    const frame=requestAnimationFrame(()=>setGroups(engine.current?.actionTools?.() || []));
    return ()=>cancelAnimationFrame(frame);
  }, [host, engine]);
  if (!host || !groups.length) return null;
  return createPortal(<div style={{display:'grid',gap:10,color:'#203451'}}>
    {groups.map(({title, options, note}) => <div key={title} role="group" aria-label={title}>
      <strong>{title}</strong>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:6}}>
        {options.map(({label, selected, choose, disabled}) => <button type="button" key={label}
          aria-pressed={selected} disabled={disabled} style={{flex:'1 1 auto',minHeight:56,padding:'6px 12px',
            color:selected?'white':'#203451',background:selected?'#3454c8':'#eef2ff',borderRadius:14}}
          onClick={()=>{choose();setGroups(engine.current?.actionTools?.() || []);}}>{label}</button>)}
      </div>
      {note && <div style={{marginTop:6,fontSize:15}}>{note}</div>}
    </div>)}
  </div>,host);
}
