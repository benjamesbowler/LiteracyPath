import { cycleShortLearningWords } from '../../content/cycle-shorts/passages.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { requestBrowserFullscreen, exitBrowserFullscreen, getBrowserFullscreenElement } from '../../utils/browserFullscreen.js';
import ComprehensionLesson, {StoryPicture} from './ComprehensionLesson.jsx';
import { passageSentences, COMPREHENSION_PASSAGES, COMPREHENSION_FAMILIES, passageById } from '../../content/comprehension/passages.js';
import { COMPREHENSION_EXPANSION_IDS } from '../../content/comprehension/expansionPassages.js';
import { getPassagePhonicsWords } from '../../content/comprehension/phonics.js';
import { resolveComprehensionPassageAudio, resolveComprehensionQuestionAudio } from '../../content/comprehension/audio.js';
import { createComprehensionPlayer } from '../../content/comprehension/playback.js';
import { STOP_CHILD_AUDIO_EVENT, stopAllChildAudio } from '../../utils/audio/childAudioLifecycle.js';
import { groupCompletionPrefix, readGroupCompletion, saveGroupCompletion } from '../../content/comprehension/groupCompletion.js';
import { rereadInvitation } from '../../content/comprehension/rereads.js';
import { currentPracticeChoice, priorReadingCount, readPractice, reducePractice, savePractice, practiceQuestion } from '../../content/comprehension/practice.js';
import { buildComprehensionDocument, openComprehensionPrint, teachingPrompts, worksheetQuestion } from '../../content/comprehension/print.js';
import { TeacherPageShell, TeacherPageHeader } from '../teacher/ui/TeacherPrimitives.jsx';
import { WorksheetPreview } from '../WorksheetPreview.jsx';
import ChildPageControls from '../ChildPageControls.jsx';
import { useChildPages } from '../../hooks/useChildPages.js';
import { usePassageCatalogueSize } from './usePassageCatalogueSize.js';
import './comprehension.css';

function useComprehensionAudio(ownerKey){
 const [audioNote,setAudioNote]=useState('');
 const [player]=useState(()=>createComprehensionPlayer({onNote:setAudioNote,stopOtherAudio:()=>stopAllChildAudio('comprehension-play')}));
 useEffect(()=>{
  const active=player;
  const stop=()=>active.stop('Audio stopped.');
  const hidden=()=>{if(document.hidden)stop();};
  window.addEventListener(STOP_CHILD_AUDIO_EVENT,stop);window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',hidden);
  return()=>{active.cancel();window.removeEventListener(STOP_CHILD_AUDIO_EVENT,stop);window.removeEventListener('pagehide',stop);document.removeEventListener('visibilitychange',hidden);};
 },[ownerKey,player]);
 return {audioNote,playAudio:player.play,stopAudio:player.stop};
}

function storage() { try { return window.sessionStorage; } catch { return null; } }
function groupStorage() { try { return window.localStorage; } catch { return null; } }
const passageIds = COMPREHENSION_PASSAGES.map(p=>p.id);
const titleCase = text => text[0].toUpperCase()+text.slice(1);
const selectionKey = scope => `lp-comprehension-selection:${encodeURIComponent(scope)}`;
function rememberedSelection(scope) { try { const id=storage()?.getItem(selectionKey(scope));return passageById(id)?id:''; } catch{return '';} }

export default function ComprehensionPage({ teacher=false, scope='', groupScope=scope, onBack }) {
 // The router keys this workspace by account/learner, so state cannot migrate
 // between learners even when the same device keeps the route mounted.
 const [selectedId,setSelectedId]=useState(()=>rememberedSelection(scope));
 const [family,setFamily]=useState('all');
 const [focus,setFocus]=useState('all');
 const [length,setLength]=useState('all');
 const [search,setSearch]=useState('');
 const filtersDialog=useRef(null);
 const pageSize=usePassageCatalogueSize();
 const [batch,setBatch]=useState([]);
 const [completionFilter,setCompletionFilter]=useState('all');
 const [collection,setCollection]=useState('all');
 const [groupChecks,setGroupChecks]=useState(()=>teacher?readGroupCompletion(groupStorage(),groupScope,passageIds):{completed:[],status:'ready'});
 useEffect(()=>{
  if(!teacher)return;
  const prefix=groupCompletionPrefix(groupScope);
  function refresh(event){if(event.key===null||(prefix&&event.key?.startsWith(prefix)))setGroupChecks(readGroupCompletion(groupStorage(),groupScope,passageIds));}
  window.addEventListener('storage',refresh);return()=>window.removeEventListener('storage',refresh);
 },[teacher,groupScope]);
 function setGroupCompleted(id,completed){
  if(!teacher||!groupCompletionPrefix(groupScope))return;
  const saved=saveGroupCompletion(groupStorage(),groupScope,id,completed);
  setGroupChecks(previous=>({completed:completed?[...new Set([...previous.completed,id])]:previous.completed.filter(value=>value!==id),status:!saved||previous.status==='unavailable'?'unavailable':previous.status==='invalid'?'invalid':'ready'}));
  if(completionFilter!=='all'&&!p)requestAnimationFrame(()=>{const next=document.querySelector('.rc-catalogue .rc-group-check input');(next||catalogueHeading.current)?.focus();});
 }
 const [note,setNote]=useState('');
 const [busy,setBusy]=useState(false);
 const p=passageById(selectedId);
 const catalogueHeading=useRef(null);
 const visible=useMemo(()=>COMPREHENSION_PASSAGES.filter(p=>(!teacher||collection==='all'||COMPREHENSION_EXPANSION_IDS.includes(p.id))&&(!teacher||completionFilter==='all'||(completionFilter==='completed'?groupChecks.completed.includes(p.id):!groupChecks.completed.includes(p.id)))&&(family==='all'||p.family===family)&&(focus==='all'||p.focus===focus)&&(length==='all'||(length==='short'?p.wordCount<=45:p.wordCount>45))&&`${p.title} ${p.focus} ${p.character}`.toLowerCase().includes(search.trim().toLowerCase())),[family,focus,length,search,teacher,completionFilter,groupChecks.completed,collection]);
 const {visibleItems,pageIndex,pageCount,setPageIndex}=useChildPages(visible,pageSize,JSON.stringify([family,focus,length,search]));
 const countLabel=`${visible.length} ${visible.length===1?'passage':'passages'}`;
 function resetFilters(){setFamily('all');setFocus('all');setLength('all');setSearch('');setCompletionFilter('all');setCollection('all');}
 function choose(id){setSelectedId(id);setNote('');try{storage()?.setItem(selectionKey(scope),id);}catch{/* in-memory access remains available */}}
 function backToList(){choose('');requestAnimationFrame(()=>catalogueHeading.current?.focus());}
 async function print(ids,variant){
  setNote('Preparing the print pages…');setBusy(true);
  try {await openComprehensionPrint({passageIds:ids,variant});setNote('Print pages opened. Choose your printer or Save as PDF.');}
  catch(error){setNote(error.message||'The print pages could not open. Check your connection, then try again.');}
  finally{setBusy(false);}
 }
 const filterFields=<>
  <label>Find a story<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Title or character"/></label>
  <label>Phonics<select value={family} onChange={e=>{setFamily(e.target.value);setFocus('all');}}><option value="all">All patterns</option>{COMPREHENSION_FAMILIES.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
  <label>Focus<select value={focus} onChange={e=>setFocus(e.target.value)}><option value="all">All focuses</option>{[...new Set(COMPREHENSION_PASSAGES.filter(p=>family==='all'||p.family===family).map(p=>p.focus))].map(f=><option key={f}>{f}</option>)}</select></label>
  <label>Length<select value={length} onChange={e=>setLength(e.target.value)}><option value="all">All lengths</option><option value="short">Shorter · up to 45 words</option><option value="more">More reading · 46+ words</option></select></label>
 </>;
 const Shell=teacher?TeacherPageShell:'section';
 return <Shell {...(teacher?{product:'comprehension',intent:'resources'}:{'data-child-surface':'reading-comprehension','data-learning-lane':'language_and_meaning'})} className={`rc-page${!teacher&&!p?" rc-child-catalogue":""}`}>
  <nav aria-label="Reading comprehension navigation"><button className="rc-back" onClick={p?backToList:onBack}>← {p?'All passages':teacher?'Back to Teach':'Back to Books'}</button></nav>
  {teacher?<TeacherPageHeader eyebrow="Teaching resources" title="Reading Comprehension" description="One passage for reading together, group work and practice."/>:<header className="rc-heading">{!p?<h1 ref={catalogueHeading} tabIndex={-1} data-child-title="">Reading Comprehension</h1>:<p>Reading Comprehension</p>}<p data-child-instruction="">{p?'Read the story. Choose an answer and check it.':'Pick a story. Read it and find the answers.'}</p></header>}
  {teacher&&<h1 className="rc-sr-only" ref={catalogueHeading} tabIndex={-1}>Reading Comprehension passages</h1>}
  {teacher&&<p className="rc-group-status" role="status">{groupChecks.status==='needs-class'?'Select a class to keep whole-group completion checks.':groupChecks.status==='unavailable'?'Whole-group checks stay on this page. This browser could not save or load them for your next visit.':groupChecks.status==='invalid'?'Some saved whole-group checks could not be read. Check those passages again.':'Tick the sheets your whole group has done. Checks are saved for this class on this browser.'}</p>}
  {p?<PassageWorkspace key={`${scope}:${p.id}`} passage={p} teacher={teacher} scope={scope||'temporary'} print={print} busy={busy} printNote={note} onBackToPassages={teacher?undefined:backToList} groupCompleted={groupChecks.completed.includes(p.id)} onGroupCompleted={completed=>setGroupCompleted(p.id,completed)} groupCompletionDisabled={!groupCompletionPrefix(groupScope)} groupCompletionSaved={groupChecks.status!=='unavailable'}/>:<>
   {teacher?<section className="rc-filters" aria-label="Find a passage">
    {filterFields}
    <label>Collection<select value={collection} onChange={e=>setCollection(e.target.value)}><option value="all">All passages</option><option value="expansion">New 100</option></select></label>
    <label>Whole group<select value={completionFilter} onChange={e=>setCompletionFilter(e.target.value)}><option value="all">All sheets</option><option value="todo">To do</option><option value="completed">Completed</option></select></label>
   </section>:<>
    <button className="rc-find-toggle" type="button" aria-haspopup="dialog" onClick={()=>filtersDialog.current.showModal()}>Find a story</button>
    <dialog className="rc-search-dialog" ref={filtersDialog} aria-label="Find a passage">
     <header className="rc-search-heading">
      <p className="rc-search-count" role="status">{countLabel}</p>
      <button type="button" className="rc-primary" onClick={()=>filtersDialog.current.close()}>Show stories</button>
      <button type="button" onClick={resetFilters}>Show all passages</button>
     </header>
     <div className="rc-filters">{filterFields}</div>
    </dialog>
   </>}
   {teacher&&<p className="rc-note">Choose a pattern your readers have learned. Preview each passage’s support words before independent reading.</p>}
   <p className="rc-count" role="status" data-child-progress="">{countLabel}</p>
   {!visible.length&&<div className="rc-panel rc-catalogue-empty" data-child-choices={teacher?undefined:""}><p>No passages match these choices.</p><button className="rc-primary" data-child-primary="" onClick={resetFilters}>Show all passages</button></div>}
   {teacher&&<section className="rc-panel rc-batch" aria-label="Print selected passages"><h2>Print pack · {batch.length} selected</h2><p>Selections stay in your pack when you change filters.</p><div className="rc-actions"><button disabled={!visible.length||visible.every(p=>batch.includes(p.id))} onClick={()=>setBatch(ids=>[...new Set([...ids,...visible.map(p=>p.id)])])}>Select shown</button><button disabled={!batch.length||busy} onClick={()=>print(batch,'choice')}>Print multiple-choice sheets</button><button disabled={!batch.length||busy} onClick={()=>print(batch,'worksheet')}>Print written-answer sheets</button><button disabled={!batch.length||busy} onClick={()=>print(batch,'pair')}>Print with drawing pages</button><button disabled={!batch.length||busy} onClick={()=>print(batch,'picture')}>Print picture stories</button><button disabled={!batch.length||busy} onClick={()=>print(batch,'teacher')}>Print teacher guides</button><button disabled={!batch.length} onClick={()=>setBatch([])}>Clear selection</button></div></section>}
   {(teacher||visible.length>0)&&<div className="rc-catalogue" role="group" aria-label="Choose a passage" data-child-choices="">{(teacher?visible:visibleItems).map((p,index)=><article className="rc-card" key={p.id} data-group-completed={teacher&&groupChecks.completed.includes(p.id)?'true':undefined}>
    <button className="rc-card-open" data-child-primary={!teacher&&index===0?"":undefined} data-child-emphasis={!teacher&&index===0?"primary":undefined} onClick={()=>choose(p.id)} aria-label={`Read ${p.title}`}><img src={`/images/worksheets/${p.character}-colouring.webp`} alt=""/><span className="rc-card-copy"><span className="rc-focus">{p.focus}</span><strong data-child-emphasis-cue={!teacher&&index===0?"":undefined}>{p.title}</strong><span>{p.wordCount} words · {titleCase(p.character)}</span></span></button>
    {teacher&&<label className="rc-group-check"><input type="checkbox" aria-label={`Whole group completed: ${p.title}`} checked={groupChecks.completed.includes(p.id)} disabled={!groupCompletionPrefix(groupScope)} onChange={e=>setGroupCompleted(p.id,e.target.checked)}/> Whole group completed</label>}
    {teacher&&<label className="rc-batch-choice"><input type="checkbox" checked={batch.includes(p.id)} onChange={e=>setBatch(ids=>e.target.checked?[...ids,p.id]:ids.filter(id=>id!==p.id))}/> Add to print pack</label>}
   </article>)}</div>}
   {!teacher&&<ChildPageControls pageIndex={pageIndex} pageCount={pageCount} onPageChange={setPageIndex} label="Passage pages"/>}

  </>}
  <p className="rc-status" role="status" aria-live="polite">{note}</p>
 </Shell>;
}

export function PassageWorkspace({passage:p,teacher,scope,print,busy,printNote,printable=true,onBackToPassages,backLabel,groupCompleted,onGroupCompleted,groupCompletionDisabled,groupCompletionSaved=true}){
 const [mode,setMode]=useState(teacher?'whole':'student');
 const [lessonOpen,setLessonOpen]=useState(false);
 const [picturesShown,setPicturesShown]=useState(true);
 const [highlight,setHighlight]=useState(Boolean(p.cycleNumber));
 const [notes,setNotes]=useState(false);
 const [questionIndex,setQuestionIndex]=useState(0);
 const [reveal,setReveal]=useState(false);
 const [selection,setSelection]=useState('');
 const [checked,setChecked]=useState(false);
 const [showComplete,setShowComplete]=useState(false);
 const [printVariant,setPrintVariant]=useState('choice');
 const [preview,setPreview]=useState(false);
 const practiceScope=teacher?`${scope}:teacher-preview`:scope;
 const [practice,setPractice]=useState(()=>readPractice(storage(),practiceScope,p));
 const [visits,setVisits]=useState(()=>priorReadingCount(storage(),practiceScope,p,practice));
 const invitation = visits ? rereadInvitation(p,visits-1) : null;
 const discussion = invitation?.prompt || p.discussion || 'Tell the story in your own words.';
 const [saved,setSaved]=useState(true);
 const [supportOpen,setSupportOpen]=useState(false);
 const fullscreenEntry=useRef(null);
 const heading=useRef(null);const questionHeading=useRef(null);const completeHeading=useRef(null);
 const q=mode==='whole'&&printable
  ? worksheetQuestion(p.questions[questionIndex])
  : practiceQuestion(p,practice,questionIndex);
 const response=practice.responses[q.id];
 const prompts=teachingPrompts(p);
 const {audioNote,playAudio,stopAudio}=useComprehensionAudio(`${p.id}:${mode}:${questionIndex}`);
 useEffect(()=>{heading.current?.focus();},[]);
 useEffect(()=>{if(showComplete)completeHeading.current?.focus();},[showComplete]);
 function update(action){const next=reducePractice(p,practice,action);setPractice(next);setSaved(savePractice(storage(),practiceScope,p,next));}
 function nextQuestion(index){stopAudio();setQuestionIndex(index);setSelection('');setChecked(false);setReveal(false);if(!lessonOpen&&!onBackToPassages)requestAnimationFrame(()=>questionHeading.current?.focus());}
 function changeMode(value){stopAudio();setMode(value);setNotes(false);setReveal(false);setQuestionIndex(0);setSelection('');setChecked(false);setShowComplete(false);}
 function finishQuestions(){stopAudio();setShowComplete(true);}
 function leaveDiscussion(){
  if(mode==='student'){ update({type:'reset'}); setVisits(n=>n+1); }
  setShowComplete(false);
  nextQuestion(mode==='student'?0:questionIndex);
 }
 const exactWords=new Set(p.cycleNumber?cycleShortLearningWords(p):getPassagePhonicsWords(p));
 const sentenceText=(sentence,index)=><span key={index} className={reveal&&teacher&&mode!=='student'&&q.evidence.includes(sentence)?'rc-evidence':''}>{sentence.split(/(\b[a-zA-Z]+\b)/).map((word,i)=>highlight&&exactWords.has(word.toLowerCase())?p.cycleNumber?<strong key={i} data-phonics-word={word.toLowerCase()}>{word}</strong>:<mark key={i} data-phonics-word={word.toLowerCase()}>{word}</mark>:word)}{' '}</span>;
 async function enterLesson(){flushSync(()=>setLessonOpen(true));await requestBrowserFullscreen(document.getElementById('rc-lesson-stage'));}
 function exitLesson(){stopAudio('Audio stopped.');if(getBrowserFullscreenElement(document)===document.getElementById('rc-lesson-stage'))void exitBrowserFullscreen(document);if(onBackToPassages)onBackToPassages();else{setLessonOpen(false);requestAnimationFrame(()=>fullscreenEntry.current?.focus());}}
 const childVariant=printVariant==='pair'?'choice':printVariant;
 const previewDoc=preview?buildComprehensionDocument({passageIds:[p.id],variant:childVariant}):null;
 const printPanel=printable&&<section className="rc-print rc-panel" aria-label="Printable worksheets"><h2>Read, write and colour</h2>{!onBackToPassages&&<p>Black-and-white pages with character outlines, handwriting lines and space to draw.</p>}<div className="rc-actions"><label>Page<select value={printVariant} onChange={e=>setPrintVariant(e.target.value)}><option value="choice">Read and choose · multiple choice</option><option value="picture">Picture story</option><option value="worksheet">Read and write answers</option><option value="extension">Draw, retell and find words</option><option value="pair">Multiple choice and drawing pages</option>{teacher&&<option value="teacher">Teacher guide and answers</option>}</select></label><button disabled={busy} onClick={()=>print([p.id],printVariant)}>Print / Save as PDF</button><button aria-expanded={preview} onClick={()=>setPreview(!preview)}>{preview?'Hide preview':'Preview page'}</button></div>{previewDoc&&<div className="rc-preview">{printVariant==='pair'&&<p>Showing the reading sheet. Choose the drawing page above to preview it.</p>}<WorksheetPreview html={previewDoc.html} title={previewDoc.title}/></div>}</section>;
 return <>{!onBackToPassages&&<div className={`rc-workspace rc-mode-${mode}`} hidden={lessonOpen}>
  <header className="rc-story-heading"><div><p className="rc-focus">{invitation ? "Reread · Talk it over · " : ""}{p.focus} · {p.wordCount} words</p><h1 ref={heading} tabIndex={-1} data-child-title={teacher?undefined:""}>{p.title}</h1></div><img src={`/images/worksheets/${p.character}-colouring.webp`} alt={`${titleCase(p.character)}, the character in this story`}/></header>
  <div className="rc-workspace-actions"><button ref={fullscreenEntry} className="rc-fullscreen-entry" onClick={enterLesson}>Full screen</button>{teacher&&onGroupCompleted&&<label className="rc-group-check"><input type="checkbox" aria-label={`Whole group completed: ${p.title}`} checked={groupCompleted} disabled={groupCompletionDisabled} onChange={e=>onGroupCompleted(e.target.checked)}/> Whole group completed</label>}</div>
  {teacher&&<div className="rc-modes" role="group" aria-label="Teaching mode">{[['whole','Whole group'],['small','Small group'],['student','Student practice']].map(([id,label])=><button key={id} aria-pressed={mode===id} onClick={()=>changeMode(id)}>{label}</button>)}</div>}
  {teacher&&<p className="rc-note">{mode==='student'?'Teacher preview. Responses stay on this device and do not become student results.':mode==='small'?'Read with your group, discuss the story, then find the evidence together.':printable?'Choices match the printed sheet. Reveal each answer when you are ready.':'Read on the class screen. Reveal each answer when you are ready.'}</p>}
  <section className="rc-support rc-panel"><button aria-expanded={supportOpen} onClick={()=>setSupportOpen(!supportOpen)}>Words to read together</button>{supportOpen&&<div><p><strong>{p.cycleNumber?'Learning words:':'Pattern words:'}</strong> {[...exactWords].map(w=>p.cycleNumber&&w==='i'?'I':w).join(', ')}</p><p><strong>Support words:</strong> {p.supportWords.join(', ')||'No additional words.'}</p>{teacher&&<p><strong>Before reading:</strong> {p.prerequisites.join('; ')}.</p>}<div className="rc-word-help"><strong>Word help</strong>{p.wordHelp.map(([word,meaning])=><p key={word}><strong>{word}:</strong> {meaning}</p>)}</div><p>Read new words together first. You can listen to the story for help.</p></div>}</section>
  {teacher&&mode==='small'&&<section className="rc-private rc-panel"><button aria-expanded={notes} onClick={()=>setNotes(!notes)}>Teacher notes · show privately</button>{notes&&<div><h2>Before</h2><p>{prompts.before}</p><h2>During</h2><p>{prompts.during}</p><h2>After</h2><p>{prompts.after}</p><details><summary>Answer guidance</summary>{p.questions.map(q=><p key={q.id}><strong>{q.prompt}</strong> {q.answer}. Listen for: {q.evidence.join(' ')}</p>)}</details><p>Hide these notes before showing the screen to the group.</p></div>}</section>}
  <div className="rc-reading-layout">
   <section className="rc-reading rc-panel" aria-label="Story passage"><div className="rc-actions"><button aria-pressed={highlight} onClick={()=>setHighlight(!highlight)}>{highlight?'Hide word marks':'Mark phonics words'}</button><button onClick={()=>playAudio(resolveComprehensionPassageAudio(p))}>Hear with Leda</button><button onClick={()=>stopAudio('Audio stopped.')}>Stop voice</button></div><p className="rc-mark-note">Word marks: {p.focus}</p><p className="rc-passage">{p.sentences.map(sentenceText)}</p><StoryPicture passage={p} shown={picturesShown} onToggle={()=>setPicturesShown(!picturesShown)}/>
    <fieldset className="rc-reread"><legend>Read again</legend>{practice.reads.map((read,i)=><label key={i}><input type="checkbox" checked={read} onChange={()=>update({type:'read',index:i})}/> Read {i+1}</label>)}</fieldset>
    <p className="rc-speech-note" role="status">{audioNote}</p>
   </section>
   <section className="rc-question rc-panel" aria-label="Comprehension questions">
    {showComplete?<div className="rc-complete" data-child-choices=""><h2 data-child-progress="" ref={completeHeading} tabIndex={-1}>{mode==='student'?'You finished this practice!':'Talk about the story'}</h2><p>{discussion}</p>{invitation&&teacher&&<p>{invitation.evidence.join(' ')}</p>}<p>{p.draw}</p>{printable&&<button data-child-primary="" className="rc-primary" onClick={()=>print([p.id],'extension')} disabled={busy}>Print a drawing page</button>}<button onClick={leaveDiscussion}>{mode==='student'?'Start again':'Back to questions'}</button></div>:<>
     <p className="rc-focus" data-child-progress="">Question {questionIndex+1} of {p.questions.length}</p><h2 ref={questionHeading} tabIndex={-1}>{q.prompt}</h2>
     <button className="rc-audio-question" onClick={()=>playAudio(resolveComprehensionQuestionAudio(q))}>Hear question and choices</button>
     {mode!=='student'&&<p>Choose together. Then reveal the answer.</p>}
     <div className="rc-options" data-child-choices={mode==='student'?"":undefined} role="group" aria-label="Answer choices">{q.options.map((option,index)=><button key={option} aria-label={option} aria-pressed={(selection||(mode==='student'?currentPracticeChoice(q,response?.last):''))===option} disabled={mode==='student'&&Boolean(response?.correct)} data-correct={mode!=='student'&&reveal&&option===q.answer?true:undefined} onClick={()=>{setSelection(option);setChecked(false);}}><span className="rc-option-letter" aria-hidden="true">{'ABCD'[index]}</span><span>{option}</span></button>)}</div>
     {mode==='student'?<>
      {(!response?.correct)&&<button className="rc-primary" data-child-primary="" disabled={!selection||checked} onClick={()=>{stopAudio();update({type:'answer',questionId:q.id,value:selection});setChecked(true);}}>Check answer</button>}
      {(checked||response?.correct||(!selection&&response))&&<div className="rc-feedback" role="status"><strong>{response?.correct?'That fits the story.':'Look back at this part. Try another answer.'}</strong><p>{q.evidence.join(' ')}</p></div>}
     </>:<><p>Point to the part of the story that helps.</p><button className="rc-primary" aria-expanded={reveal} onClick={()=>{stopAudio();setReveal(!reveal);}}>{reveal?'Hide answer and evidence':'Reveal answer and evidence'}</button>{reveal&&<div className="rc-feedback"><p><strong>Answer: {q.answerLabel??q.answer}</strong></p><p>{q.evidence.join(' ')}</p><p>Accept answers in the reader’s own words when they match the story.</p></div>}</>}
     <div className="rc-question-nav">{mode!=='student' && p.discussion && questionIndex===0
       ? <button onClick={finishQuestions}>Discuss first</button>
       : <button disabled={questionIndex===0} onClick={()=>nextQuestion(questionIndex-1)}>Previous question</button>}{questionIndex<2?<button data-child-primary={mode==='student'&&response?.correct?"":undefined} className={mode==='student'&&response?.correct?"rc-primary":undefined} disabled={mode==='student'&&!response?.correct} onClick={()=>nextQuestion(questionIndex+1)}>Next question</button>:mode==='student'?<button data-child-primary={response?.correct?"":undefined} className={response?.correct?"rc-primary":undefined} disabled={!practice.completed} onClick={finishQuestions}>Finish practice</button>:p.discussion&&<button onClick={finishQuestions}>Discuss the story</button>}</div>
     {mode==='student'&&<button className="rc-reset" onClick={()=>{update({type:'reset'});nextQuestion(0);}}>Start again</button>}
    </>}
   </section>
  </div>
  {!saved&&<p role="status">Progress is available while this page stays open. This browser could not keep it for reload.</p>}
  {printPanel}
 </div>}{(lessonOpen||onBackToPassages)&&<ComprehensionLesson invitation={invitation} discussion={discussion} passage={p} teacher={teacher} mode={mode} groupCompleted={groupCompleted} onGroupCompleted={onGroupCompleted} groupCompletionDisabled={groupCompletionDisabled} groupCompletionSaved={groupCompletionSaved} q={q} questionIndex={questionIndex} selection={selection} response={response} checked={checked} reveal={reveal} showComplete={showComplete} practice={practice} highlight={highlight} audioNote={audioNote} saved={saved} pictures={picturesShown} onPictureToggle={()=>setPicturesShown(!picturesShown)} onExit={exitLesson} backToPassages={Boolean(onBackToPassages)} backLabel={backLabel} printPanel={onBackToPassages?printPanel:null} onPrintDrawing={onBackToPassages&&printable?()=>print([p.id],'extension'):null} printBusy={busy} printNote={onBackToPassages?printNote:undefined} onStoryAudio={()=>playAudio(resolveComprehensionPassageAudio(p))} onQuestionAudio={()=>playAudio(resolveComprehensionQuestionAudio(q))} onStop={()=>stopAudio('Audio stopped.')} onHighlight={()=>setHighlight(!highlight)} onRead={index=>update({type:'read',index})} onSelect={option=>{setSelection(option);setChecked(false);}} onCheck={()=>{stopAudio();update({type:'answer',questionId:q.id,value:selection});setChecked(true);}} onReveal={()=>{stopAudio();setReveal(!reveal);}} onNext={nextQuestion} onFinish={finishQuestions} onReset={leaveDiscussion} learningWords={[...exactWords].map(w=>p.cycleNumber&&w==='i'?'I':w)} renderText={value=>passageSentences(value).map(sentenceText)}/>}</>;
}
