import { useState } from 'react';
import { starGalleryPicture } from '../../../../utils/starGalleryRounds.js';

export function GroveReader({levels,names}) {
  const [index,select]=useState(-1);
  if(index<0)return <button type="button" className="sg-book-open" onClick={()=>select(0)}>Read my stories</button>;
  const level=levels[index];
  return <section className="sg-reader">
    <h3>{names[level.level]}</h3>
    {level.items.map(({repairs:[line]})=><p key={line.id}><img src={starGalleryPicture(line).src} alt=""/>{line.completedSentence}</p>)}
    <footer>
      <button type="button" onClick={()=>select(-1)}>Close book</button>
      {levels.length>1 && <button type="button" onClick={()=>select((index+1)%levels.length)}>Next story</button>}
    </footer>
  </section>;
}
