import {test} from 'node:test';
import assert from 'node:assert/strict';
import { pacedLiteracyMockNextBand as next } from '../../src/policy/literacyMockPacedRouting.js';
import { LITERACY_MOCK_DEMAND_ANCHORS as anchors } from '../../src/policy/literacyMockReviewedDemand.js';
import { loadLiteracyMockRuntimeBank } from '../../src/data/literacyMockRuntimeBank.js';
import { scoreLiteracyMockResponse as score } from '../../src/data/literacyMockRuntimeContract.js';
import { literacyMockBoundaryState } from '../../src/policy/literacyMockBoundaryPolicy.js';
import { evidenceStories } from '../../src/data/literacyMockV17.js';

const answer=(domainId,adaptiveAreaBand,isCorrect,extra={})=>({
  domainId,adaptiveAreaBand,isCorrect,responseStatus:'answered',evidenceType:'independent',...extra,
});
test('the last two independent misses constrain each return, even after a long run of other successes',()=>{
 const domains=Object.keys(anchors);
 for (const weak of domains) {
  for (let start=0;start<domains.length;start++) {
   const order=domains.slice(start).concat(domains.slice(0,start));
   const schedule=Array.from({length:40},(_,i)=>order[Math.floor(i/2)%order.length]);
   const rows=[],weakAnchors=[];
   for (const [index,domain] of schedule.entries()) {
    const band=next(rows,new Map(),domain,schedule.slice(index));
    const value=anchors[domain][band],last=rows.at(-1);
    if (last) assert.ok(Math.abs(anchors[last.domainId][last.adaptiveAreaBand]-value)<=2);
    if (domain===weak) {
     if(weakAnchors.length>=2) assert.ok(value<=weakAnchors.at(-1),weak);
     weakAnchors.push(value);
    }
    rows.push(answer(domain,band,domain!==weak));
   }
  }
 }
});
test('unscored help does not break a local streak or contribute an independent success',()=>{
 const missed=answer('print',1,false);
 const rows=[missed,missed,...Array.from({length:8},()=>answer('reading',2,true))];
 const assisted=answer('print',2,true,{supportUsed:true});
 const args=[new Map(),'print',['print']];
 assert.equal(next([...rows,assisted],...args),1);
 assert.equal(next([...rows,answer('print',2,true,{responseStatus:'media_failed'})],...args),1);
 assert.ok(next([...rows,answer('print',2,true)],...args)>1);
});
test('each linked story has a single key in both modes, shares exposure, and presents the appropriate evidence',async()=>{
 const items=await loadLiteracyMockRuntimeBank({contentVersion:'literacy-mock-v17',mixed:true});
 assert.equal(evidenceStories.length,12);
 for(const story of evidenceStories){
  const pair=items.filter(item=>item.exposureFamilyId==='mock.v17.story.'+story.id);
  assert.equal(pair.length,2);
  assert.equal(new Set(pair.map(q=>q.domainId)).size,2);
  for(const q of pair){
   assert.equal(q.passage,story.passage);
   assert.equal(q.displayPassageDuringResponse,q.domainId==='reading');
   assert.equal(q.requiredAudioCues.length,q.domainId==='reading'?1:6);
   assert.equal(q.choices.filter(choice=>score(q,choice.id)).length,1);
   assert.equal(q.choices.find(c=>score(q,c.id)).label,story.choices[story.key]);
   assert.ok(q.taskDemand.proof.reasons.every(reason=>reason.length>10));
  }
 }
 for(const q of items){
  for (const choice of q.choices||[]) {
   if (choice.image && ['ship','hat'].includes(choice.label)) {
    assert.doesNotMatch(choice.image,/mock-cell=22$|initial-sounds\/hat\.webp$/);
    assert.ok(q.requiredImagePaths.includes(choice.image));
   }
  }
 }
});

test('a pair may close after one task, so the first writing task must already bridge back to sound awareness',()=>{
 const rows=[answer('sound_awareness',4,false),answer('sound_awareness',4,false),
  ...Array.from({length:14},()=>answer('reading',6,true)),answer('writing',5,true),answer('writing',5,true)];
 const first=next(rows,new Map(),'writing',['writing','writing','sound_awareness','sound_awareness']);
 assert.equal(anchors.writing[first],6);
 const returned=next([...rows,answer('writing',first,true)],new Map(),'sound_awareness',['sound_awareness']);
 assert.equal(anchors.sound_awareness[returned],5);
});
test('the opposite picture pool does not teach a small set of words to ignore',async()=>{
 const bank=await loadLiteracyMockRuntimeBank({contentVersion:'literacy-mock-v17',mixed:true});
 const questions=bank.filter(q=>q.constructClaim==='antonym_picture');
 assert.equal(questions.length,21);
 const labels=questions.flatMap(q=>q.choices.map(c=>c.label.trim().toLowerCase()));
 assert.ok(new Set(labels).size>=80);
 for(const q of questions)assert.equal(new Set(q.choices.map(c=>c.label)).size,4);
});

test('the proximity of a harder vocabulary question does not reopen five missed letters',()=>{
 const rows=Array.from({length:5},(_,i)=>({...answer('print',1,false),questionId:'print-'+i}));
 rows.push(answer('vocabulary',2,true),answer('vocabulary',3,true));
 const state=literacyMockBoundaryState(rows,{contentVersion:'literacy-mock-v17'});
 assert.equal(state.print.stopReason,'letter_limit');
 assert.equal(state.print.complete,true);
 assert.ok(state.print.nextBand<=1);
});
