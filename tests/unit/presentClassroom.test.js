import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildCyclePresentation, PRESENTATION_DAYS, PRESENTATION_FORMATS, presentationDayPlan, presentationReviewContent, presentationDailyReviewContent, shufflePresentationMemoryCards } from '../../src/utils/present/presentationBuilder.js';
import { elSkillsBlockCycles } from '../../src/data/elSkillsBlockCycles.js';
import { longVowelCycle } from '../../src/data/longVowelCycles.js';

const days = PRESENTATION_DAYS.map(item => item.value);
test('Present has one daily lesson for each of 27 cycles and five weekdays', () => {
  assert.equal(PRESENTATION_FORMATS.length, 1);
  assert.deepEqual(days, ['monday','tuesday','wednesday','thursday','friday']);
  for (let cycle=1;cycle<=27;cycle++) for(const day of days) {
    const deck=buildCyclePresentation(`cycle-${cycle}`,{day});
    assert.ok(deck.slideCount>5 && deck.slideCount<=40, `${cycle} ${day}: ${deck.slideCount}`);
    assert.equal(deck.lessonPlan.minutes,day==='friday'?30:20);
    assert.equal(deck.lessonPlan.blocks.reduce((sum,item)=>sum+item.minutes,0),day==='friday'?30:20);
    assert.equal(deck.manifest.timing.observedMinutes,null);
    assert.doesNotMatch(deck.html,/data-word-chain|Change one part|teaching-sequence|teaching-stage|data-build-mode|data-build-model/);
    assert.doesNotMatch(deck.html,/data-play=""|data-teacher-(?:note|record)|\bonclick=/);
    assert.ok(deck.manifest.slides.every(item=>item.teacher.model));
  }
});

test('Monday introduces the first letter, Tuesday remaining letters, Wednesday and Thursday sight words, Friday nothing new', () => {
  for(const cycle of elSkillsBlockCycles.filter(item=>item.cycleNumber)) {
    const plans=days.map(day=>presentationDayPlan(cycle.id,day));
    assert.equal(plans[0].newWords.length,0);assert.equal(plans[1].newWords.length,0);
    assert.deepEqual([...plans[2].newWords,...plans[3].newWords],cycle.highFrequencyWords);
    assert.deepEqual(plans[2].newGraphemes,[]);assert.deepEqual(plans[3].newGraphemes,[]);
    assert.deepEqual(plans[4].newWords,[]);assert.deepEqual(plans[4].newGraphemes,[]);
    const vowel = longVowelCycle(cycle.cycleNumber);
    if (vowel) {
      assert.deepEqual(plans[0].newGraphemes, vowel.spellings.filter(card => card.day === 'Monday').map(card => card.spelling));
      assert.deepEqual(plans[1].newGraphemes, vowel.spellings.filter(card => card.day === 'Tuesday').map(card => card.spelling));
    } else if(cycle.focusLetters?.length)assert.ok(plans[0].newGraphemes.length<=1);
    for(const day of ['monday','tuesday']) {
      const deck=buildCyclePresentation(cycle.id,{day});
      assert.ok(deck.manifest.slides.every(item=>item.construct!=='high-frequency-word'));
    }
    const friday=buildCyclePresentation(cycle.id,{day:'friday'});
    assert.ok(friday.manifest.slides.some(item=>item.construct==='weekly-retrieval'));
    assert.doesNotMatch(friday.html,/Our new sight word|class="slide p-letter-slide"/);
    assert.equal(friday.slideIndex.filter(item=>item.cls==='p-word-build').length,3);
    assert.equal(friday.slideIndex.filter(item=>['p-sight-match','p-letter-match'].includes(item.cls)).length,1);
    assert.equal(friday.slideIndex.filter(item=>item.cls==='p-sentence-scramble').length,1);
    assert.equal(friday.slideIndex.filter(item=>item.cls==='p-picture-match').length,3);
  }
});

test('daily recap prioritises current and previous week then rotates older taught content', () => {
  for(let n=2;n<=27;n++)for(const day of days){
    const review=presentationReviewContent(`cycle-${n}`,day);
    const previous=elSkillsBlockCycles.filter(cycle=>cycle.cycleNumber<n&&cycle.cycleNumber);
    for(const word of new Set(previous.flatMap(cycle=>cycle.highFrequencyWords)))assert.ok(review.words.includes(word));
    const deck=buildCyclePresentation(`cycle-${n}`,{day});
    const recaps=deck.manifest.slides.filter(item=>item.construct==='cumulative-retrieval');
    assert.equal(recaps.length,2);
    const recapWords=recaps.find(item=>item.target==='Earlier sight words').reviewItems.map(item=>item.target);
    assert.deepEqual(recapWords,presentationDailyReviewContent(`cycle-${n}`,day).words);
    for(const word of previous.at(-1).highFrequencyWords)assert.ok(recapWords.includes(word),'Previous week stays represented');
    assert.ok(recapWords.every(word=>review.words.includes(word)),'No future words in rotation');
    const current=elSkillsBlockCycles.find(cycle=>cycle.cycleNumber===n);
    if(day==='monday'||day==='tuesday')for(const word of current.highFrequencyWords.filter(word=>!previous.some(cycle=>cycle.highFrequencyWords.includes(word))))assert.ok(!review.words.includes(word));
  }
});

test('each writing frame contains one case only and requires a separate deliberate start',()=>{
  for(let n=1;n<=27;n++)for(const day of days.slice(0,4)){
    const deck=buildCyclePresentation(`cycle-${n}`,{day});
    const writing=[...deck.html.matchAll(/<section class="slide p-writing"[\s\S]*?<\/section>/g)].map(match=>match[0]);
    assert.ok(writing.length>=2);
    for(let i=0;i<writing.length;i+=2){
      assert.match(writing[i],/data-letter-case="upper"/);assert.match(writing[i+1],/data-letter-case="lower"/);
      const upper=/aria-label="Finger trace ([^"]+)"/.exec(writing[i])[1];
      const lower=/aria-label="Finger trace ([^"]+)"/.exec(writing[i+1])[1];
      assert.equal(upper,lower.toUpperCase());assert.equal(lower,lower.toLowerCase());
      assert.equal((writing[i].match(/data-replay/g)||[]).length,1);
    }
  }
});

test('multi-letter writing starts with one visible letter and retains the full curriculum target',()=>{
  for(let cycle=1;cycle<=27;cycle++)for(const day of days.slice(0,4)){
    const deck=buildCyclePresentation(`cycle-${cycle}`,{day});
    const frames=[...deck.html.matchAll(/<section class="slide p-writing"[\s\S]*?<\/section>/g)].map(match=>match[0]);
    const manifest=deck.manifest.slides.filter(item=>item.construct==='letter-formation');
    assert.equal(frames.length,manifest.length);
    frames.forEach((html,i)=>{
      const letters=[...html.matchAll(/<g data-writing-letter="([^"]+)" data-writing-letter-index="\d+"([^>]*)>/g)];
      assert.ok(letters.length);
      assert.equal(letters.map(match=>match[1]).join(''),manifest[i].modelText);
      assert.equal(manifest[i].target,manifest[i].modelText,'The manifest keeps the complete writing model');
      assert.equal(letters.filter(match=>!match[2].includes('hidden')).length,1);
      assert.ok(!letters[0][2].includes('hidden'));
      assert.match(html,/viewBox="0 0 100 140"/);
      assert.equal(html.includes('data-writing-next-letter'),letters.length>1);
    });
  }
});

test('blending varies by cycle and every CVC spelling uses available code without a printed copying model',()=>{
  const pairs=new Set();
  for(let n=2;n<=27;n++){
    const deck=buildCyclePresentation(`cycle-${n}`,{day:'thursday'});
    const targets=deck.manifest.slides.filter(item=>item.construct==='encoding').map(item=>item.target);
    pairs.add(targets.join(','));
    for(const html of deck.html.matchAll(/<section class="slide p-word-build"[\s\S]*?<\/section>/g)){
      const target=JSON.parse(/data-build-target="([^"]+)"/.exec(html[0])[1].replaceAll('&quot;','"')).join('');
      const [preview, work] = html[0].split('<div class="p-build-work" data-build-work hidden>');
      assert.ok(preview.includes(`class="p-spelling-model">${target}</span>`), 'The target is shown before covering');
      assert.ok(work && !work.includes(`>${target}<`), 'The target is hidden during the attempt');
    }
  }
  assert.ok(pairs.size>=20,`${pairs.size} varied weekly spelling targets`);
  assert.match(buildCyclePresentation('cycle-2',{day:'tuesday'}).html,/data-spelling-kind="cvc"/);
  assert.equal(buildCyclePresentation('cycle-1',{day:'monday'}).slideIndex.filter(item=>item.cls==='p-word-build').length,0,'No untaught m or sight word on first Monday');
});

test('the rejected teaching stage is removed from the runtime and home has only its two selectors and launch',()=>{
  const runtime=fs.readFileSync('public/present/deck.js','utf8');
  assert.doesNotMatch(runtime,/teaching-sequence|teaching-stage|setTeachingStage|data-chain-/);
  const page=fs.readFileSync('src/components/PresentPage.jsx','utf8');
  assert.equal((page.match(/<select /g)||[]).length,2);
  assert.doesNotMatch(page,/iframe|coverageDashboard|workspaceMode|Presenter console|printHtml|PRESENTATION_FORMATS/);
});

test('every memory game has exactly eight cards with four playable pairs inside taught content',()=>{
  for(let cycle=1;cycle<=27;cycle++)for(const day of days){
    const deck=buildCyclePresentation(`cycle-${cycle}`,{day});
    for(const match of deck.html.matchAll(/<section class="slide p-(?:sight|letter)-match"[\s\S]*?<\/section>/g)){
      const values=[...match[0].matchAll(/data-match-word="([^"]+)"/g)].map(item=>item[1]);
      assert.equal(values.length,8,`${cycle} ${day}: eight memory cards`);
      const counts=new Map();for(const value of values)counts.set(value,(counts.get(value)||0)+1);
      assert.ok([...counts.values()].every(count=>count%2===0),'Every card has a valid pair');
      if(match[0].includes('p-sight-match'))for(const value of values)assert.ok(presentationReviewContent(`cycle-${cycle}`,day).words.includes(value),'Memory uses only introduced sight words');
    }
  }
});

test('two weekly memory layouts vary without requiring daily hidden pairs',()=>{
  for(const bank of [['am','I','am','I'],['he','she','is','on'],['a','the','a','it']]){
    for(let cycle=1;cycle<=27;cycle++){
      const layouts=days.map((_,i)=>shufflePresentationMemoryCards([...bank,...bank],`cycle-${cycle}:memory`,i).join('|'));
      assert.equal(new Set(layouts).size,5,`cycle ${cycle}: no fixed weekday word positions`);
    }
  }
  let count=0;
  for(let cycle=1;cycle<=27;cycle++)for(const day of days){
    const deck=buildCyclePresentation(`cycle-${cycle}`,{day});
    const memory=deck.slideIndex.filter(item=>['p-sight-match','p-letter-match'].includes(item.cls));
    assert.equal(memory.length,['thursday','friday'].includes(day)?1:0,`${cycle} ${day}`);
    count+=memory.length;
  }
  assert.equal(count,54,'Two hidden sight-word activities in every cycle');
});


test('missing-word games include current Wednesday teaching alongside introduced review',()=>{
 for(let n=1;n<=27;n++){
  const deck=buildCyclePresentation(`cycle-${n}`,{day:'wednesday'});
  const game=deck.manifest.slides.find(item=>item.construct==='sight-word-retrieval');
  if(!game)continue;
  const selected=game.items.map(item=>item.text);
  const focus=deck.lessonPlan.newWords;
  if(focus.length<=2)for(const word of focus)assert.ok(selected.includes(word),`${n}: ${word}`);
  assert.ok(selected.length<=4);assert.equal(new Set(selected).size,selected.length);
 }
});

test('every lesson teaches picture-based grammar and print conventions; Friday reviews the whole week',()=>{
 for(let n=1;n<=27;n++)for(const day of days){
  const deck=buildCyclePresentation(`cycle-${n}`,{day});
  const language=deck.manifest.slides.filter(item=>item.languageObjective);
  assert.equal(language.length,day==='friday'?4:2);
  assert.ok(language.every(item=>item.codeStatus==='adult-supported'&&item.childReadingClaim===false));
  assert.ok(language.every(item=>item.choices.filter(choice=>choice.correct).length===1));
  assert.ok(language.every(item=>item.imagePath&&item.sceneRequirements));
  const punctuation=language.filter(item=>item.construct==='supported-print-conventions');
  assert.equal(punctuation.length,day==='friday'?2:1);
  assert.ok(punctuation.every(item=>['sentence-capital','word-spaces','full-stop','question-mark'].includes(item.languageObjective)));
  if(day==='friday'){
   const reading=deck.manifest.slides.filter(item=>item.construct==='supported-shared-reading');
   assert.equal(reading.length,6);assert.equal(reading.filter(item=>item.reread).length,4);
   assert.equal(new Set(reading.map(item=>item.target)).size,6);
   for(const key of ['p-sentence-detective','p-sentence-scramble','p-whats-missing'])assert.ok(deck.slideIndex.some(item=>item.cls===key));
  }
 }
});

test('first lessons use an oral sound task before a word can be blended, then honestly taught VC print',()=>{
 const monday=buildCyclePresentation('cycle-1',{day:'monday'});
 assert.ok(monday.slideIndex.some(item=>item.block==='blend'&&item.cls==='p-cooperative-sort'));
 assert.equal(monday.lessonPlan.blocks.find(item=>item.id==='recall').minutes,0);
 const tuesday=buildCyclePresentation('cycle-1',{day:'tuesday'});
 assert.match(tuesday.html,/Blend two sounds/);assert.match(tuesday.html,/data-blend-word="am"/);
 for(const n of [1,10,27])for(const day of days){
  const html=buildCyclePresentation(`cycle-${n}`,{day}).html;
  assert.doesNotMatch(html,/>Hear k<|>gap<|your board|Hide and write/);
 }
});
