import { shuffleAnswerPositions } from '../../utils/answerPositionShuffle.js';
const VERSION=2;
const newSeed=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}:${Math.random()}`;
export function initialPractice(passage,runSeed=newSeed()) { return {version:VERSION,passageId:passage.id,runSeed,reads:[false,false,false],responses:{},completed:false}; }
export function practiceQuestion(passage,state,index){
 const question=passage.questions[index];
 return {...question,options:shuffleAnswerPositions(question.options,`${state.runSeed}:${passage.id}:${question.id}`)};
}
// Saved responses retain their exact wording. Only presentation and validity
// resolve the reviewed equivalent for an edited answer.
export function currentPracticeChoice(question,value) {
 return question?.previousOptions&&Object.hasOwn(question.previousOptions,value)?question.previousOptions[value]:value;
}
function isRecordedChoice(question,value) {
 return question.options.includes(value)||(question.previousOptions&&Object.hasOwn(question.previousOptions,value));
}
export function reducePractice(passage,state,action) {
 if(action.type==='reset')return initialPractice(passage);
 if(action.type==='read'&&Number.isInteger(action.index)&&action.index>=0&&action.index<3){
  return {...state,reads:state.reads.map((v,i)=>i===action.index?!v:v)};
 }
 const q=passage.questions.find(q=>q.id===action.questionId);
 if(action.type!=='answer'||!q||!q.options.includes(action.value))return state;
 const old=state.responses[q.id];
 if(old?.correct)return state;
 const responses={...state.responses,[q.id]:{first:old?.first??action.value,last:action.value,attempts:(old?.attempts||0)+1,correct:action.value===q.answer}};
 return {...state,responses,completed:passage.questions.every(q=>responses[q.id]?.correct===true)};
}
function key(scope,p) {return `lp-comprehension:v${VERSION}:${encodeURIComponent(scope)}:${p.id}${p.practiceEdition ? `:${p.practiceEdition}` : ''}`;}
function valid(p,s) {
 if(!s||typeof s.runSeed!=='string'||!s.runSeed.length||s.runSeed.length>200||s.version!==VERSION||s.passageId!==p.id||!Array.isArray(s.reads)||s.reads.length!==3||s.reads.some(v=>typeof v!=='boolean')||!s.responses||typeof s.responses!=='object'||Array.isArray(s.responses))return false;
 for(const [id,r] of Object.entries(s.responses)){
  const q=p.questions.find(q=>q.id===id);
  if(!q||!r||!isRecordedChoice(q,r.first)||!isRecordedChoice(q,r.last)||!Number.isSafeInteger(r.attempts)||r.attempts<1||r.attempts>1000||r.correct!==(currentPracticeChoice(q,r.last)===q.answer))return false;
  if(r.attempts===1&&r.first!==r.last)return false;
 }
 return s.completed===p.questions.every(q=>s.responses[q.id]?.correct===true);
}
export function readPractice(storage,scope,p) {
 try{const s=JSON.parse(storage?.getItem(key(scope,p))||'null');if(valid(p,s))return s;}catch{/* start a new local run */}
 const fresh=initialPractice(p);savePractice(storage,scope,p,fresh);return fresh;
}
export function savePractice(storage,scope,p,state) {
 try{if(!scope||!valid(p,state)||!storage)return false;storage.setItem(key(scope,p),JSON.stringify(state));
  try { rememberReading(storage,scope,p,state); } catch { /* Responses were saved even if this device lacks room for the visit count. */ }
  return true;}catch{return false;}
}

// A shared story gets a common local reading record. Preserve separate
// choices, question IDs and run seeds for each mode and learner.
function encounterKey(scope, p) {
 const owner = p.sourcePassageId ? scope.replace(/:cycle-shorts(?=:teacher-preview$|$)/, '') : scope;
 return 'lp-reading-encounter:v1:' + encodeURIComponent(owner) + ':' + (p.sourcePassageId || p.id);
}
function encounter(storage, scope, p) {
 const value = JSON.parse(storage.getItem(encounterKey(scope,p)) || 'null');
 return value?.text === p.text && Number.isSafeInteger(value.visits) && value.visits > 0 ? value : null;
}
export function priorReadingCount(storage, scope, p, state) {
 try {
  if (!scope || !storage || !p.text) return 0;
  const record = encounter(storage,scope,p);
  if (!record) return 0;
  // Resuming an unfinished run is still the same visit.
  return record.visits - Number(record.seed === state.runSeed && !state.completed);
 } catch { return 0; }
}
function rememberReading(storage,scope,p,state) {
 if (!p.text || !(state.reads.some(Boolean) || Object.keys(state.responses).length)) return;
 const last = encounter(storage,scope,p);
 if (last?.seed === state.runSeed) return;
 storage.setItem(encounterKey(scope,p), JSON.stringify({text:p.text,seed:state.runSeed,visits:(last?.visits || 0)+1}));
}
