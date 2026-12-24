import {currentPracticeChoice} from '../../content/comprehension/practice.js';
import {cycleShortPicture} from '../../content/cycle-shorts/pictures.js';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {TeacherDialog} from '../teacher/ui/TeacherDialog.jsx';
import {addBrowserFullscreenListener,exitBrowserFullscreen,getBrowserFullscreenElement} from '../../utils/browserFullscreen.js';
import {passagePicture} from '../../content/comprehension/pictures.js';
import {getPassagePhonicsWords} from '../../content/comprehension/phonics.js';
import {paginateLessonText,refineRenderedLessonPage} from './lessonPaging.js';

function PagedText({text,renderText,kind='story',unpaged=false}){
 const box=useRef(null),measure=useRef(null),visible=useRef(null);
 const [layout,setLayout]=useState({pages:[text],index:0});
 useLayoutEffect(()=>{
  const region=box.current,probe=measure.current;
  if(!region||!probe||unpaged)return;
  let resetPage=true;
  function size(){
   const bounds=region.getBoundingClientRect();
   if(bounds.width<=0||bounds.height<=0)return;
   probe.style.width=`${bounds.width}px`;
   const pages=paginateLessonText(text,value=>{probe.textContent=value;return probe.getBoundingClientRect().height<=region.clientHeight+.5;});
   const reset=resetPage;resetPage=false;
   setLayout(old=>({pages,index:reset?0:Math.min(old.index,pages.length-1)}));
  }
  const observer=new ResizeObserver(size);observer.observe(region);size();document.fonts.ready.then(size);
  return()=>observer.disconnect();
 },[text,unpaged,kind]);
 const pages=useMemo(()=>unpaged?[text]:layout.pages,[unpaged,text,layout.pages]);
 const index=unpaged?0:Math.min(layout.index,pages.length-1),value=pages[index];
 // React's separate text nodes and phonics marks can wrap differently from a
 // plain string, even at identical font/width. Check the real rendered page
 // before paint, preserving those exact DOM runs when measuring shorter chunks.
 useLayoutEffect(()=>{
  const region=box.current,paragraph=visible.current,probe=measure.current;
  if(unpaged||!region||!paragraph||!probe)return;
  const bounds=region.getBoundingClientRect();
  if(bounds.width<=0||bounds.height<=0||paragraph.getBoundingClientRect().height<=bounds.height+.5)return;
  const template=[...paragraph.childNodes].map(node=>node.cloneNode(true));
  probe.style.width=`${paragraph.getBoundingClientRect().width}px`;
  function fits(candidate){
   probe.replaceChildren(...template.map(node=>node.cloneNode(true)));
   const walker=document.createTreeWalker(probe,NodeFilter.SHOW_TEXT);
   let remaining=candidate.length,node;
   while((node=walker.nextNode())){const length=Math.min(remaining,node.textContent.length);node.textContent=node.textContent.slice(0,length);remaining-=length;}
   return probe.getBoundingClientRect().height<=bounds.height+.5;
  }
  const refined=refineRenderedLessonPage(pages,index,fits);
  if(refined!==pages)setLayout(old=>old.pages[old.index]===value?{pages:refined,index}:old);
 },[unpaged,pages,index,value,renderText]);
 return <div className={`rc-paged rc-paged-${kind}`}>
  <div ref={box} className="rc-text-box"><p ref={visible} className="rc-lesson-text" data-lesson-text={kind} data-page-index={index}>{renderText?renderText(value):value}</p><p className="rc-lesson-text rc-text-measure" ref={measure} aria-hidden="true"/></div>
  <div className="rc-text-pager" role="group" aria-label={`${kind} pages`}><button aria-label={`Previous ${kind} page`} disabled={!index} onClick={()=>setLayout(old=>({...old,index:old.index-1}))}>←</button><span role="status">{kind==='story'?'Reading':'Page'} {index+1} of {pages.length}</span><button aria-label={`Next ${kind} page`} disabled={index===pages.length-1} onClick={()=>setLayout(old=>({...old,index:old.index+1}))}>→</button></div>
 </div>;
}

export function StoryPicture({passage,shown,onToggle}){
 const picture=(passage.cycleNumber?cycleShortPicture(passage):passagePicture(passage)),[failed,setFailed]=useState(false);
 return <section className="rc-lesson-picture" aria-label="Story pictures"><button aria-pressed={shown} onClick={onToggle}>{shown?'Hide pictures':'Show pictures'}</button>{shown?(picture&&!failed?<img src={picture.src} alt={picture.alt} onError={()=>setFailed(true)}/>:<div className="rc-picture-error" role="status"><p>This story picture could not load. You can read or listen with Leda.</p><button onClick={()=>{setFailed(false);}}>Try picture again</button></div>):<p>Pictures are hidden. Read or listen to the story, then show the pictures when you are ready.</p>}</section>;
}

export default function ComprehensionLesson({passage:p,invitation,discussion,mode,teacher,groupCompleted,onGroupCompleted,groupCompletionDisabled,groupCompletionSaved,q,questionIndex,selection,response,checked,reveal,showComplete,practice,highlight,audioNote,saved,pictures,onPictureToggle,onExit,onStoryAudio,onQuestionAudio,onStop,onHighlight,onRead,onSelect,onCheck,onReveal,onNext,onFinish,onReset,renderText,learningWords=null,backToPassages=false,backLabel='All passages',printPanel,onPrintDrawing,printBusy,printNote}){
 const [view,setView]=useState('read'),[support,setSupport]=useState(null),[clue,setClue]=useState(false),[statusOpen,setStatusOpen]=useState(false);
 const [compact,setCompact]=useState(()=>window.matchMedia('(max-width:959px), (max-height:649px)').matches);
 const stage=useRef(null),wasNative=useRef(false),closeRef=useRef(onExit);
 useLayoutEffect(()=>{closeRef.current=onExit;});
 useEffect(()=>{
  const oldOverflow=document.body.style.overflow;
  const element=stage.current;
  const media=window.matchMedia('(max-width:959px), (max-height:649px)');
  const updateCompact=()=>setCompact(media.matches);media.addEventListener('change',updateCompact);
  const siblings=[...document.body.children].filter(el=>el!==stage.current);
  const inert=siblings.map(el=>[el,el.inert,el.style.display]);siblings.forEach(el=>{el.inert=true;el.style.display='none';});document.body.style.overflow='hidden';
  const viewport=window.visualViewport;
  function size(){if(stage.current){stage.current.style.height=`${viewport?.height||window.innerHeight}px`;stage.current.style.width=`${viewport?.width||window.innerWidth}px`;stage.current.style.top=`${viewport?.offsetTop||0}px`;stage.current.style.left=`${viewport?.offsetLeft||0}px`;}}
  function nativeChange(){const native=getBrowserFullscreenElement(document);if(native===stage.current)wasNative.current=true;else if(wasNative.current)closeRef.current();}
  size();nativeChange();viewport?.addEventListener('resize',size);viewport?.addEventListener('scroll',size);window.addEventListener('resize',size);
  function escape(event){
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeRef.current();return;}
   if(event.key!=='Tab')return;
   const buttons=[...element.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
   const first=buttons[0],last=buttons.at(-1);
   if((event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last)||!element.contains(document.activeElement)){event.preventDefault();event.stopPropagation();(event.shiftKey?last:first)?.focus();}
  }
  document.addEventListener('keydown',escape,true);
  const remove=addBrowserFullscreenListener(document,nativeChange);
  return()=>{document.body.style.overflow=oldOverflow;inert.forEach(([el,value,display])=>{el.inert=value;el.style.display=display;});viewport?.removeEventListener('resize',size);viewport?.removeEventListener('scroll',size);window.removeEventListener('resize',size);remove();document.removeEventListener('keydown',escape,true);media.removeEventListener('change',updateCompact);if(getBrowserFullscreenElement(document)===element)void exitBrowserFullscreen(document);};
 },[]);
 const hasFeedback=mode==='student'?Boolean(checked||response?.correct||(!selection&&response)):reveal;
 const showingClue=!showComplete&&clue&&hasFeedback&&compact;
 const audioFailed=/unavailable|could not/i.test(audioNote);
 const statusIssue=audioFailed||!saved||(teacher&&(groupCompletionDisabled||!groupCompletionSaved));
 const lessonNote=(support==='print'||showComplete)&&printNote?printNote:audioNote;
 const fullStatus=`${teacher&&groupCompletionDisabled?'Select a class to save group checks. ':teacher&&!groupCompletionSaved?'Group checks could not be saved for your next visit. ':''}${!saved?'Progress stays here while this page is open. ':''}${lessonNote||'Read or listen. Choose an answer.'}`;
 const firstFocus=useRef(true);
 useLayoutEffect(()=>{if(firstFocus.current){firstFocus.current=false;return;}const target=stage.current?.querySelector(showingClue?'[data-clue-title]':showComplete?'[data-complete-title]':'[data-lesson-question-title]');if(view==='questions'||!compact)target?.focus();},[showingClue,showComplete,questionIndex,view,compact]);
 const feedback=mode==='student'?`${response?.correct?'That fits the story.':'Look back at this part. Try another answer.'} ${q.evidence.join(' ')}`:`Answer: ${q.answerLabel??q.answer}. ${q.evidence.join(' ')} Accept answers in the reader’s own words when they match the story.`;
 const supportText=`${p.cycleNumber?'Learning words':'Pattern words'}: ${(learningWords||getPassagePhonicsWords(p)).join(', ')}. Support words: ${p.supportWords.join(', ')||'No additional words'}. Word help: ${p.wordHelp.map(([word,meaning])=>`${word}: ${meaning}`).join('. ')}. Read new words together first. You can listen to the story for help.`;
 function questionMove(index){setClue(false);setStatusOpen(false);onNext(index);}
 function toggleSupport(panel){setSupport(support===panel?null:panel);setStatusOpen(false);}
 let answerAction = null;
 if (mode !== 'student') {
  answerAction = <button className="rc-primary" onClick={() => { onReveal(); setClue(!reveal); }}>
   {reveal ? 'Hide answer' : 'Reveal answer'}
  </button>;
 } else if (!hasFeedback) {
  answerAction = <button className="rc-primary" disabled={!selection} onClick={() => { onCheck(); setClue(true); }}>
   Check answer
  </button>;
 } else if (compact) {
  // The clue occupies the question panel here. On wider screens it stays beside the choices.
  answerAction = <button onClick={() => setClue(true)}>{response?.correct ? 'Read story clue' : 'Story clue'}</button>;
 }
 const nav=<div className="rc-lesson-question-nav">{mode!=='student' && p.discussion && !questionIndex
  ? <button aria-label="Talk before answering" onClick={onFinish}>Talk</button>
  : <button className="rc-previous" disabled={!questionIndex} onClick={()=>questionMove(questionIndex-1)}>Previous</button>}{questionIndex<p.questions.length-1?<button className={mode==='student'&&response?.correct?'rc-primary':undefined} disabled={mode==='student'&&!response?.correct} onClick={()=>questionMove(questionIndex+1)}>Next</button>:mode==='student'?<button className={practice.completed?'rc-primary':undefined} disabled={!practice.completed} onClick={onFinish}>Finish</button>:p.discussion&&<button aria-label="Talk about the story" onClick={onFinish}>Talk</button>}</div>;
 return createPortal(<div ref={stage} id="rc-lesson-stage" className="rc-stage-host rc-page" data-fullscreen-lesson="" data-lesson-mode={mode}>
  <TeacherDialog className="rc-lesson" label={`${p.title} · ${backToPassages?'reading lesson':'full-screen lesson'}`} onClose={onExit}>
   <header className="rc-lesson-heading"><div><p>{teacher?mode==='whole'?'Whole group':mode==='small'?'Small group':'Teacher preview':invitation?'Reread · Talk it over':'Reading practice'}</p><h1>{p.title}</h1></div><button data-autofocus="" aria-label={backToPassages?backLabel:`Exit full screen: ${p.title}`} onClick={onExit}>{backToPassages?backLabel:'Exit full screen'}</button></header>
   <div className="rc-lesson-tools"><div className="rc-lesson-tabs" role="group" aria-label="Lesson view">{[['read','Read'],['pictures','Pictures'],['questions','Questions']].map(([id,label])=><button key={id} aria-pressed={!support&&!(statusOpen&&statusIssue)&&view===id} onClick={()=>{setView(id);setSupport(null);setStatusOpen(false);}}>{label}</button>)}</div><div className="rc-lesson-audio" role="group" aria-label="Reading support">{compact?<button aria-label={view==='questions'?'Hear question and choices':'Hear story with Leda'} onClick={()=>{setStatusOpen(false);(view==='questions'?onQuestionAudio:onStoryAudio)();}}>Leda</button>:<><button aria-label="Hear story with Leda" onClick={()=>{setStatusOpen(false);onStoryAudio();}}>Hear story</button><button aria-label="Hear question and choices" onClick={()=>{setStatusOpen(false);onQuestionAudio();}}>Hear question</button></>}<button aria-label="Stop voice" onClick={onStop}>Stop</button><button aria-label={highlight?'Hide word marks':'Mark phonics words'} aria-pressed={highlight} onClick={onHighlight}>Marks</button><button aria-pressed={support==='words'&&!(statusOpen&&statusIssue)} onClick={()=>toggleSupport('words')}>Words</button>{printPanel&&<button aria-label="Print pages" aria-pressed={support==='print'&&!(statusOpen&&statusIssue)} onClick={()=>toggleSupport('print')}>Print</button>}</div></div>
   <div className={`rc-lesson-body${support||statusOpen&&statusIssue?' rc-show-support':''}`} data-view={view}>
    {statusOpen&&statusIssue?<section className="rc-lesson-support"><h2>Lesson status</h2><PagedText text={fullStatus} kind="lesson status"/></section>:support==='print'?printPanel:support==='words'?<section className="rc-lesson-support"><h2>Words to read together</h2><PagedText text={supportText} kind="word help"/></section>:<>
    <section className="rc-lesson-reading" aria-label="Story passage"><p className="rc-lesson-instruction">{invitation ? 'Read again. Find a new clue.' : 'Read the story.'} {p.focus} {highlight?'· Word marks on':''}</p><PagedText text={p.text} renderText={renderText} unpaged={!compact}/><fieldset className="rc-lesson-reread"><legend>Read again</legend>{practice.reads.map((read,i)=><label key={i}><input type="checkbox" checked={read} onChange={()=>onRead(i)}/>Read {i+1}</label>)}</fieldset></section>
    <StoryPicture passage={p} shown={pictures} onToggle={onPictureToggle}/>
    <section className={`rc-lesson-question${showingClue?' rc-show-clue':''}`} data-question-state={showComplete?'complete':showingClue?'clue':'choices'} aria-label="Comprehension questions">
     {showComplete?<><h2 tabIndex={-1} data-complete-title="">{mode==='student'?'You finished this practice!':'Talk about the story'}</h2><PagedText text={`${discussion || p.discussion || 'Tell the story in your own words.'} ${invitation && teacher ? invitation.evidence.join(' ') : p.draw}`} kind="retell"/><div className="rc-lesson-completion-actions"><button className="rc-primary" onClick={()=>{setClue(false);onReset();}}>{mode==='student'?'Start again':'Back to questions'}</button>{onPrintDrawing&&<button disabled={printBusy} onClick={onPrintDrawing}>Print a drawing page</button>}</div></>:<>
      <div className="rc-lesson-question-title"><p>Question {questionIndex+1} of {p.questions.length}</p><h2 tabIndex={-1} data-lesson-question-title="">{q.prompt}</h2></div>
      {showingClue?<div className="rc-lesson-clue"><h3 tabIndex={-1} data-clue-title="">Story clue</h3><PagedText text={feedback} kind="story clue"/><button className={mode==='student'&&!response?.correct?'rc-primary':undefined} onClick={()=>setClue(false)}>Back to choices</button></div>:<>
       <div className="rc-options rc-lesson-options" role="group" aria-label="Answer choices">{q.options.map((option,index)=><button key={option} aria-label={option} aria-pressed={(selection||(mode==='student'?currentPracticeChoice(q,response?.last):''))===option} disabled={mode==='student'&&Boolean(response?.correct)} data-correct={mode!=='student'&&reveal&&option===q.answer?true:undefined} onClick={()=>onSelect(option)}><span className="rc-option-letter" aria-hidden="true">{'ABCD'[index]}</span><span>{option}</span></button>)}</div>
       {answerAction && <div className="rc-lesson-check">{answerAction}</div>}
       {hasFeedback && !compact && <div className="rc-lesson-inline-feedback" role="status"><PagedText text={feedback} kind="answer feedback"/></div>}
      </>}
      {nav}
     </>}
    </section>
    </>}
   </div>
   <div className="rc-lesson-footer">{teacher&&onGroupCompleted&&<label className="rc-group-check"><input type="checkbox" aria-label={`Whole group completed: ${p.title}`} checked={groupCompleted} disabled={groupCompletionDisabled} onChange={e=>onGroupCompleted(e.target.checked)}/> Whole group completed</label>}{statusIssue&&<button aria-label={statusOpen?'Back to lesson':audioFailed?'Voice help':'Saving help'} aria-expanded={statusOpen} onClick={()=>setStatusOpen(!statusOpen)}>{statusOpen?'Back':audioFailed?'Voice help':'Saving help'}</button>}<p className={`rc-lesson-status${statusIssue?' rc-sr-only':''}`} role="status">{fullStatus}</p></div>
  </TeacherDialog>
 </div>,document.body);
}
