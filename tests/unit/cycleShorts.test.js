import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {CYCLE_SHORTS,cycleShortFor,cycleShortLearningWords} from '../../src/content/cycle-shorts/passages.js';
import {COMPREHENSION_PASSAGES} from '../../src/content/comprehension/passages.js';
import {passagePicture} from '../../src/content/comprehension/pictures.js';
import {resolveComprehensionPassageAudio,resolveComprehensionQuestionAudio} from '../../src/content/comprehension/audio.js';
import {cycleShortPicture} from '../../src/content/cycle-shorts/pictures.js';
import {buildCyclePresentation} from '../../src/utils/present/presentationBuilder.js';

test('all 27 farm weeks have short connected texts and three evidenced four-choice questions',()=>{
 assert.equal(CYCLE_SHORTS.length,27);
 assert.equal(new Set(CYCLE_SHORTS.map(p=>p.text)).size,27);
 for(const [i,p] of CYCLE_SHORTS.entries()){
  assert.equal(p.cycleNumber,i+1);assert.equal(p.world,'Sunny Meadow Farm');
  assert.equal(p.readingMode,'Supported Read-Together');
  assert.ok(p.wordCount<=50);assert.equal(p.text,p.sentences.join(' '));
  assert.equal(p.questions.length,3);
  for(const word of p.targetWords)assert.ok(new RegExp(`\\b${word}\\b`,'i').test(p.text),`${p.id}: target ${word}`);
  for(const q of p.questions){
   assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));
   assert.ok(q.evidence.length);for(const evidence of q.evidence)assert.ok(p.sentences.includes(evidence));
  }
 }
 assert.ok(CYCLE_SHORTS.slice(0,5).every(p=>p.wordCount<=25));
 assert.equal(cycleShortFor(0),null);assert.equal(cycleShortFor(28),null);
});

test('eight reused passages retain their exact text, questions and recordings with a color picture for Cycle Shorts', () => {
 const reused = CYCLE_SHORTS.filter(passage => passage.sourcePassageId);
 assert.equal(reused.length, 8);
 const questions = passage => passage.questions.map(({ prompt, answer, options, evidence }) => ({ prompt, answer, options, evidence }));
 for (const passage of reused) {
  const source = COMPREHENSION_PASSAGES.find(item => item.id === passage.sourcePassageId);
  assert.equal(passage.text, source.text);
  assert.equal(passage.title, source.title);
  assert.deepEqual(questions(passage), questions(source));
  const original = passagePicture(source);
  const color = cycleShortPicture(passage);
  assert.equal(original.src, `/images/comprehension/passages/${passage.sourcePassageId}.webp`);
  assert.equal(color.src, `/images/comprehension/cycle-shorts/${passage.id}-color${passage.cycleNumber === 14 ? '-fit' : ''}.webp`);
  assert.equal(color.sourceText, original.sourceText);
  if (passage.cycleNumber === 14) assert.match(color.alt, /Soup shows beside it.*larger lid is on the shelf.*covers all the soup/);
  else assert.equal(color.alt, original.alt);
  assert.deepEqual(resolveComprehensionPassageAudio(passage), resolveComprehensionPassageAudio(source));
  for (const [index, question] of passage.questions.entries()) {
   assert.deepEqual(resolveComprehensionQuestionAudio(question), resolveComprehensionQuestionAudio(source.questions[index]));
  }
 }
});

test('word emphasis respects daily sight-word introductions and includes each week’s focus examples',()=>{
 assert.ok(!cycleShortLearningWords(CYCLE_SHORTS[0],'monday').includes('i'));
 assert.ok(cycleShortLearningWords(CYCLE_SHORTS[0],'wednesday').includes('am'));
 assert.ok(!cycleShortLearningWords(CYCLE_SHORTS[0],'wednesday').includes('i'));
 assert.ok(cycleShortLearningWords(CYCLE_SHORTS[0],'thursday').includes('i'));
 for(const p of CYCLE_SHORTS)for(const target of p.targetWords)assert.ok(cycleShortLearningWords(p).includes(target.toLowerCase()));
});

test('long-vowel weeks use exact read-together stories and only mark patterns already taught', () => {
 const examples = [
  [16, 'muddy-gate', 'Long A sound, the -all word family and sight words', ['gate', 'space', 'day', 'all', 'way']],
  [17, 'muddy-bench-picnic', 'Long I sound and sight words', ['right']],
  [18, 'muddy-cone-stack', 'Sight-word review', []],
  [19, 'muddy-cardboard-tube', 'Sight-word review', []],
  [20, 'muddy-ten-eggs', 'Long E sound and sight words', ['each', 'need']]
 ];
 for (const [number, source, topic, words] of examples) {
  const passage = cycleShortFor(number);
  assert.equal(passage.sourcePassageId, source);
  assert.equal(passage.focus, `Cycle ${number} · ${topic}`);
  assert.deepEqual(passage.targetWords, words);
  const friday = cycleShortLearningWords(passage, 'friday');
  for (const word of words) assert.ok(friday.includes(word));
  if (!words.length) {
   const sightWords = passage.cumulativeSightWords.map(word => word.toLowerCase());
   assert.ok(friday.length > 0 && friday.every(word => sightWords.includes(word)));
  }
 }
 const mondayLongA = cycleShortLearningWords(cycleShortFor(16), 'monday');
 const tuesdayLongA = cycleShortLearningWords(cycleShortFor(16), 'tuesday');
 assert.ok(!mondayLongA.includes('day') && !mondayLongA.includes('all'));
 assert.ok(tuesdayLongA.includes('day') && tuesdayLongA.includes('all'));
 for (const [number, excluded] of [[17, 'dry'], [18, 'cone'], [19, 'tube'], [20, 'empty']]) {
  assert.ok(!cycleShortLearningWords(cycleShortFor(number)).includes(excluded));
 }
});

test('all 135 daily decks end with the matching complete story and its three unscored questions',()=>{
 for(let i=1;i<=27;i++)for(const day of ['monday','tuesday','wednesday','thursday','friday']){
  const p=cycleShortFor(i),deck=buildCyclePresentation(`cycle-${i}`,{day});
  const ending=deck.manifest.slides.slice(-4);
  if (i === 20) {
   assert.match(ending[1].teacher.model,/Keep the story open.*last four eggs/);
   assert.deepEqual(ending[1].evidence,p.sentences.slice(-3));
  }
  if (i === 22) assert.match(ending[3].teacher.model,/both the sink and the cup without a hint/);
  assert.equal(ending[0].storyText,p.text);assert.equal(ending[0].passageId,p.id);
  assert.deepEqual(ending.slice(1).map(s=>s.questionId),p.questions.map(q=>q.id));
  assert.ok(ending.every(s=>s.codeStatus==='adult-supported'));
  for(const view of ending){
   assert.equal(view.materials.images.length,1,`${p.id}: each story/question view needs its story picture`);
   assert.equal(new URL(view.materials.images[0], 'https://literacy.guide').pathname, cycleShortPicture(p).src);
  }
  for(const [index,q] of p.questions.entries())assert.deepEqual(new Set(ending[index+1].options),new Set(q.options));
 }
});


test('every cycle resolves only the color picture reviewed against its current story',()=>{
 for(const p of CYCLE_SHORTS){
  const picture=cycleShortPicture(p);assert.ok(picture,p.id);assert.ok(picture.alt.length>30);
  assert.equal(cycleShortPicture({...p,text:p.text+' Changed.'}),null);
  const edit = {8:'-nap',14:'-fit',22:'-drain',24:'-branch'}[p.cycleNumber] || '';
  assert.equal(picture.src, `/images/comprehension/cycle-shorts/${p.id}${p.sourcePassageId ? '-color' : ''}${edit}.webp`);
 }
 assert.equal(cycleShortPicture(null),null);
 assert.equal(cycleShortPicture({id:'constructor',text:'unknown'}),null);
});

test('cached Cycle Shorts keep the exact historical audio at their released paths',()=>{
 const root=new URL('../../',import.meta.url);
 const manifest=JSON.parse(readFileSync(new URL('src/content/cycle-shorts/audioManifest.generated.json',root),'utf8'));
 const family='/audio/production/en-US/cycle-shorts/';
 const clipPaths=[...manifest.clips,...manifest.compatibilityClips]
  .filter(clip=>clip.audioPath.startsWith(family)).map(clip=>clip.audioPath.slice(family.length));
 assert.deepEqual(readdirSync(new URL(`public${family}`,root)).sort(),clipPaths.sort());
 const firstKitRelease=manifest.compatibilityClips.find(clip=>clip.audioPath===`${family}734b033257c86b35f921.mp3`);
 assert.equal(firstKitRelease?.audioSha256,'6c5216a344145b99cb28221fa7dcbe771f6ec665e2020ba7a4f4321040fcfa7e');
 for(const clip of manifest.compatibilityClips){
  assert.equal(createHash('sha256').update(clip.text).digest('hex'),clip.textSha256);
  const bytes=readFileSync(new URL(`public${clip.audioPath}`,root));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),clip.audioSha256,clip.audioPath);
 }
});

test('all current Cycle Shorts passages and questions resolve exact Leda clips',()=>{
 for(const passage of CYCLE_SHORTS){
  assert.equal(resolveComprehensionPassageAudio(passage).status,'ready',passage.id);
  for(const question of passage.questions){
   const audio=resolveComprehensionQuestionAudio(question);
   assert.equal(audio.status,'ready',question.id);
   assert.equal(audio.parts.length,9,question.id);
  }
 }
});

test('Cycle Shorts retains the exact shared recording when a phrase leaves the comprehension bank',()=>{
 const question=cycleShortFor(1).questions[1];
 const optionIndex=question.options.indexOf('In a cup');
 assert.notEqual(optionIndex,-1);
 const {parts}=resolveComprehensionQuestionAudio(question);
 assert.equal(parts[2+optionIndex*2].path,'/audio/production/en-US/comprehension/041d03682e4a8adb117e.mp3');
});

import { initialPractice, priorReadingCount, readPractice, reducePractice, savePractice } from '../../src/content/comprehension/practice.js';
import { rereadInvitation, shortReadingPurpose } from '../../src/content/comprehension/rereads.js';

test('the ant has a reason to wait, with a new practice record and both weekly words',()=>{
 const p=cycleShortFor(8);
 assert.equal(p.sentences[0],'An ant wants to nap on Muddy’s bag.');
 assert.equal(p.sentences.at(-1),'The ant naps on top.');
 assert.deepEqual(p.questions[1].evidence,p.sentences.slice(0,3));
 assert.equal(p.questions[1].answer,'The bag is wet');
 assert.match(cycleShortPicture(p).alt,/yawns.*waits.*asleep on top of the dry bag/);
 const words=day=>cycleShortLearningWords(p,day);
 assert.ok(words('monday').includes('bag') && !words('monday').includes('wet'));
 assert.ok(words('tuesday').includes('wet') && !words('tuesday').includes('not'));
 assert.ok(words('wednesday').includes('not') && !words('wednesday').includes('that'));
 assert.ok(words('thursday').includes('that'));
 const data=new Map(),store={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
 const previous={...p,practiceEdition:undefined};
 const old=reducePractice(previous,initialPractice(previous),{type:'read',index:0});
 assert.ok(savePractice(store,'child',previous,old));
 assert.deepEqual(readPractice(store,'child',p).reads,[false,false,false]);
 assert.deepEqual(readPractice(store,'child',previous),old);
});

test('the cup stays on the ledge while the sink drains',()=>{
 const p=cycleShortFor(22);
 assert.match(cycleShortPicture(p).alt,/leaf covers the drain.*full pink cup rests on the ledge.*sink is empty.*cup is still full/);
 assert.deepEqual(p.questions[2].evidence,[p.sentences[2],p.sentences[4],p.sentences[5]]);
});

test('a visit carries between modes in either direction without exposing answers or crossing pupils', () => {
 const reused = CYCLE_SHORTS.filter(p=>p.sourcePassageId);
 assert.equal(reused.length,8);
 for (const short of reused) {
  const original = COMPREHENSION_PASSAGES.find(p=>p.id===short.sourcePassageId);
  for (const [a,b] of [[original,short],[short,original]]) {
   const data=new Map(), store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
   const scope=p=>p===short?'class:one:cycle-shorts':'class:one';
   const first=readPractice(store,scope(a),a);
   const second=readPractice(store,scope(b),b);
   assert.equal(priorReadingCount(store,scope(b),b,second),0);
   const q=a.questions[0];
   const answered=reducePractice(a,first,{type:'answer',questionId:q.id,value:q.answer});
   assert.ok(savePractice(store,scope(a),a,answered));
   assert.equal(priorReadingCount(store,scope(a),a,answered),0);
   assert.equal(priorReadingCount(store,scope(b),b,second),1);
   assert.deepEqual(readPractice(store,scope(b),b).responses,{});
   assert.equal(priorReadingCount(store,scope(b)+':teacher-preview',b,second),0);
   assert.equal(priorReadingCount(store,scope(b).replace('one','two'),b,second),0);
   assert.equal(priorReadingCount(store,scope(b),{...b,text:'New edition'},second),0);
   const saved=reducePractice(b,second,{type:'read',index:0});
   savePractice(store,scope(b),b,saved);
   savePractice(store,scope(b),b,saved);
   assert.equal(priorReadingCount(store,scope(a),a,initialPractice(a)),2);
   const turns=[0,1,2].map(i=>rereadInvitation(b,i));
   assert.equal(new Set(turns.map(t=>t.prompt)).size,3);
   for (const t of turns) {
    assert.equal(t.scored,false);
    assert.ok(!b.questions.some(q=>q.prompt===t.prompt));
    assert.ok(t.evidence.length>=2 && t.evidence.every(e=>e&&b.sentences.includes(e)));
   }
  }
 }
});
test('each supported story has five reading purposes and timing of the extra spelling examples respects instruction',()=>{
 for (const p of CYCLE_SHORTS) {
  const purposes=['monday','tuesday','wednesday','thursday','friday'].map(d=>shortReadingPurpose(p,d));
  assert.equal(new Set(purposes).size,5);
  if ([18,19].includes(p.cycleNumber)) {
   const words=p.cycleNumber===18 ? ['boat','snow']:['moon','glue'];
   for(const word of words) {
    assert.ok(!purposes[0].toLowerCase().includes(word));
    assert.ok(purposes[2].toLowerCase().includes(word));
   }
  }
 }
});
