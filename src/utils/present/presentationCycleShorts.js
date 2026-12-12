import {rereadInvitation, shortReadingPurpose} from '../../content/comprehension/rereads.js';
import {cycleShortFor,cycleShortLearningWords} from '../../content/cycle-shorts/passages.js';
import {cycleShortPicture} from '../../content/cycle-shorts/pictures.js';
import {resolveComprehensionPassageAudio} from '../../content/comprehension/audio.js';

export function buildPresentCycleShorts({cycle,world,day,slide,esc,audioButton,shuffle,assetUrl}) {
 const p=cycleShortFor(cycle.cycleNumber);
 if(!p)return [];
 const targets=new Set(cycleShortLearningWords(p,day));
 const marked=p.text.split(/(\b[a-zA-Z]+\b)/).map(word=>targets.has(word.toLowerCase())?`<strong>${esc(word)}</strong>`:esc(word)).join('');
 const audio=resolveComprehensionPassageAudio(p).path;
 const picture=cycleShortPicture(p);
 const art=picture?`<img class="p-short-picture" src="${esc(assetUrl(picture.src))}" alt="${esc(picture.alt)}"/>`:'';
 const note=p.targetWords.length ? 'Bold words revisit sounds and sight words we’ve practised.' : 'Bold words are familiar sight words.';
 const readTogether=`Read unfamiliar words together. ${note}`;
 const heading=label=>`<div class="p-short-heading"><p class="p-kicker">${label}</p><h2 class="p-short-title">${esc(p.title)}</h2></div>`;
 const common={passageId:p.id,sourcePassageId:p.sourcePassageId,cycleNumber:p.cycleNumber,world:'Sunny Meadow Farm',codeStatus:'adult-supported',construct:'supported-reading-comprehension',requiredAudio:audio?[{src:audio,type:'audio',role:'cycle-short',transcript:`${p.title}\n\n${p.text}`,required:true}]:[]};
 const story=slide(world,`${heading('Cycle Shorts · Sunny Meadow Farm')}${art}<p class="p-short-story">${marked}</p><div class="p-short-story-tools">${audioButton(audio,'Hear story')}<p class="p-short-note">${esc(readTogether)}</p></div>`,{cls:'p-cycle-short',section:'Reading',teacher:`${shortReadingPurpose(p,day)} ${readTogether} This is supported, unscored participation.`,meta:{...common,target:p.title,storyText:p.text,learningWords:[...targets],responseTurns:2}});
 return [story,...p.questions.map((q,i)=>{
  const invitation = day === 'monday' ? null : rereadInvitation(p,i);
  const options=shuffle(q.options,`${p.id}:${i}`);
  return slide(world,`${heading(`Cycle Shorts · Question ${i+1} of 3`)}${art}<div class="p-short-question-layout"><div><p class="p-short-reread">${marked}</p></div><div><h3 class="p-short-prompt">${esc(q.prompt)}</h3><ol class="p-short-options" type="A">${options.map(value=>`<li>${esc(value)}</li>`).join('')}</ol>${audioButton(audio,'Hear story again')}${'<button class="p-reveal-btn" type="button" data-reveal-toggle><span>Show the answer</span></button>'}<div class="p-answer p-short-evidence is-revealed"><strong>${esc(q.answer)}</strong><p>${esc(q.evidence.join(' '))}</p></div></div></div>`,{cls:'p-cycle-short-question',section:'Reading',reveal:true,teacher:invitation ? `Ask before showing the choices. ${invitation.prompt} Look back together. ${invitation.evidence.join(' ')} Accept an idea backed by the story. No score is recorded.` : 'Read the question and choices aloud. Give everyone time to think. Reveal the answer and find its evidence together. No score is recorded.',meta:{...common,questionId:q.id,target:q.prompt,answer:q.answer,options,evidence:q.evidence,responseTurns:2}});
 })];
}

export const PRESENT_CYCLE_SHORTS_CSS=`
.slide.p-cycle-short,.slide.p-cycle-short-question {padding:56px 104px;gap:12px;justify-content:center;}
.p-short-title {font:700 48px/1.2 Andika,sans-serif;margin:0;}
.p-short-picture {display:block;width:100%;height:320px;object-fit:contain;background:white;border-radius:16px;flex:none;}
.p-cycle-short-question .p-short-picture {height:280px;}
.p-short-story {font:400 54px/1.35 Andika,sans-serif;width:100%;margin:0;}
.p-short-story strong,.p-short-reread strong {font-weight:700;}
.p-short-note {font-size:26px;color:#5C677A;margin:0;}
.p-short-question-layout {display:grid;grid-template-columns:1.05fr 1fr;gap:48px;align-items:start;width:100%;}
.p-short-question-layout>div {min-width:0;}
.p-short-reread {font:400 40px/1.4 Andika,sans-serif;margin:0;}
.p-short-prompt {font:700 42px/1.2 Andika,sans-serif;margin:0 0 12px;}
.p-short-options {font:400 34px/1.25 Andika,sans-serif;margin:8px 0 12px;padding-left:48px;}
.p-short-options li {padding:4px 0;}
.p-short-evidence {color:#18263E;background:#E9EDF9;font:400 28px/1.25 Andika,sans-serif;margin-top:10px;padding:10px 14px;border-radius:12px;}
.p-short-evidence p {margin:6px 0;color:inherit;}
.p-short-heading {width:100%;}
.p-short-story-tools {display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;width:100%;}

/* Reserve room for the full passage and revealed answer. The art takes the
   remaining projector height, without cropping the panels. */
@media (min-width:1101px) and (min-height:521px) {
  .slide.p-cycle-short,.slide.p-cycle-short-question {padding:32px 64px;gap:10px;}
  .slide.p-cycle-short > :not(.p-short-picture),.slide.p-cycle-short-question > :not(.p-short-picture) {flex-shrink:0;}
  .p-short-heading {display:flex;flex-direction:row-reverse;align-items:baseline;justify-content:space-between;gap:24px;}
  .p-short-heading .p-kicker {margin:0;flex:none;}
  .p-short-picture {height:520px;min-height:0;flex:0 1 auto;}
  .p-cycle-short-question .p-short-picture {height:460px;}
  .p-short-options {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:48px;}
}
`;
