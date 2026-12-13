import {rereadInvitation, shortReadingPurpose} from '../../content/comprehension/rereads.js';
import {cycleShortFor,cycleShortLearningWords} from '../../content/cycle-shorts/passages.js';
import {cycleShortPicture} from '../../content/cycle-shorts/pictures.js';
import {resolveComprehensionPassageAudio} from '../../content/comprehension/audio.js';

// Let the child tell the sequence before offering a clue. Keep the teacher's
// follow-up outside the recorded passage and the four answer choices.
const storyClues = {
 'cycle-short-8-q2': {
  opening: 'Ask what the ant wants and why it has to wait.',
  likelyError: 'The ant looks sleepy, so a child may think it is already asleep.',
  correction: 'Reread Muddy’s two short lines. What would happen if the ant lay down now?',
  support: 'Point to the drops, then to the place where the ant sleeps.',
  stretch: 'Tell the story as the ant. What changed while you waited?'
 },
 'cycle-short-14-q2': {
  opening: 'Ask how Muddy knew. Wait for a reason before comparing the two lids.',
  likelyError: 'A child may name the bigger lid without explaining why the first one failed.',
  correction: 'Look along the rim in the first picture. What can you still see?',
  support: 'Reread the line about the edge and follow the rim with a finger.',
  stretch: 'How could you check a lid on an empty pot?'
 },
 'cycle-short-20-q1': {
  opening: 'Keep the story open. Let a child find and reread the lines about the last four eggs.',
  likelyError: 'The picture shows both boxes. The basket appears only in the words.',
  correction: 'Pause after the first box is full. Where are the four eggs then? Read the last line. Where are they now?',
  support: 'Move ten counters from a bowl into two groups as you reread.',
  stretch: 'Which detail can you work out from the words even though the picture leaves it out?'
 },
 'cycle-short-22-q3': {
  opening: 'Ask “What happened to the water?” Wait to see whether the child tracks both the sink and the cup without a hint.',
  likelyError: 'A child may think the cup emptied when the sink drained.',
  correction: 'Follow the pink cup from left to right. Now follow the water in the sink.',
  support: 'Point to the drain before and after Muddy lifts the leaf. Reread the ending.',
  stretch: 'What if Muddy had only turned off the tap?'
 }
};

// A whole class can answer these aloud, even when the teacher needs to read
// the print. Keep them separate from the recorded question and its options.
const recallPrompts = {
  tuesday: [
    'Let’s find a clue together.',
    'Point to the words that help.',
    'Say the answer with me.'
  ],
  wednesday: [
    'Tell a partner what you remember.',
    'Show your partner a clue.',
    'Take turns saying the answer.'
  ],
  thursday: [
    'Think first. What helped you decide?',
    'Say what you think and why.',
    'Read the part that helped you.'
  ],
  friday: [
    'Think quietly. What is your answer?',
    'Say it in your own words.',
    'Which words helped you decide?'
  ]
};

// Each question visits all four answer positions by Thursday. The three
// questions on any one day have different positions. On Friday reuse a
// position from before Thursday, rotating the distractors for a fifth order.
function dailyStoryChoices(passage, day, shuffle) {
  const slots = shuffle([0, 1, 2, 3], passage.id + ':positions');
  const steps = shuffle([0, 1, 2, 3], passage.id + ':days');
  const index = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].indexOf(day);
  const step = day === 'friday'
    ? shuffle(steps.slice(0, 3), passage.id + ':friday')[0]
    : steps[Math.max(0, index)];
  return passage.questions.map((q, i) => {
    const options = shuffle(q.options.filter(word => word !== q.answer), q.id + ':' + step);
    if (day === 'friday') options.push(options.shift());
    options.splice(slots[(step + i) % slots.length], 0, q.answer);
    return options;
  });
}

function questionGuidance(q, invitation, recallPrompt) {
 const clue = storyClues[q.id];
 const opening = clue?.opening || 'Read the question aloud and give everyone time to think.';
 const discussion = recallPrompt
  ? ` Before showing the choices, invite a response. “${recallPrompt}” Compare the class’s answer with the story.`
  : ' Model how to find a clue in the story, then compare the four choices aloud.';
 const followUp = invitation
  ? ` After checking the answer, ask “${invitation.prompt}” Look back together. ${invitation.evidence.join(' ')} Accept an idea backed by the story.`
  : '';
 return {
  model: `${opening}${discussion}${followUp} No score is recorded.`,
  likelyError: clue?.likelyError || 'A child may choose a detail from another part of the story.',
  correction: clue?.correction || `Reread this part together. ${q.evidence.join(' ')}`,
  support: clue?.support || 'Read one choice at a time. Let the child point to the words that fit.',
  stretch: clue?.stretch || 'Explain why one of the other choices does not fit this part of the story.'
 };
}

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
 const storyGuidance={
  likelyError:'A child may retell just the event in the picture.',
  correction:'Reread the opening and the last line. What changed?',
  support:'Read one sentence at a time and pause for a retell.',
  stretch:'Retell the story from another point of view.'
 };
 const story=slide(world,`${heading('Cycle Shorts · Sunny Meadow Farm')}${art}<p class="p-short-story">${marked}</p><div class="p-short-story-tools">${audioButton(audio,'Hear story')}<p class="p-short-note">${esc(readTogether)}</p></div>`,{cls:'p-cycle-short',section:'Reading',teacher:`${shortReadingPurpose(p,day)} ${readTogether} This is supported, unscored participation.`,meta:{...common,teacher:storyGuidance,target:p.title,storyText:p.text,learningWords:[...targets],responseTurns:2}});
 const choices = dailyStoryChoices(p, day, shuffle);
 return [story, ...p.questions.map((q, i) => {
   const recallPrompt = recallPrompts[day]?.[i] || null;
   const teacher = questionGuidance(q, recallPrompt ? rereadInvitation(p, i) : null, recallPrompt);
   const options = choices[i];
   const choicesId = `choices-${q.id}`;
   const answerId = `answer-${q.id}`;
   const firstStep = recallPrompt
     ? `data-recall-first data-choice-id="${choicesId}" data-answer-id="${answerId}"`
     : '';
   const question = `
     ${heading(`Cycle Shorts · Question ${i + 1} of 3`)}${art}
     <div class="p-short-question-layout">
       <div><p class="p-short-reread">${marked}</p></div>
       <div>
         <h3 class="p-short-prompt">${esc(q.prompt)}</h3>
         ${recallPrompt ? `<p class="p-short-recall">${esc(recallPrompt)}</p>` : ''}
         <ol class="p-short-options" type="A" id="${choicesId}"${recallPrompt ? ' hidden' : ''}>
           ${options.map(value => `<li>${esc(value)}</li>`).join('')}
         </ol>
         <div class="p-short-actions">
           ${audioButton(audio, 'Hear story again')}
           <button class="p-reveal-btn" type="button" data-reveal-toggle ${firstStep}
             aria-controls="${recallPrompt ? choicesId : answerId}" aria-expanded="false">
             <span>${recallPrompt ? 'Show choices' : 'Show the answer'}</span>
           </button>
         </div>
         <div id="${answerId}" class="p-answer p-short-evidence is-revealed" aria-live="polite">
           <strong>${esc(q.answer)}</strong><p>${esc(q.evidence.join(' '))}</p>
         </div>
       </div>
     </div>`;
   return slide(world, question, {
     cls: 'p-cycle-short-question', section: 'Reading', reveal: true, teacher: teacher.model,
     meta: { ...common, teacher, questionId: q.id, target: q.prompt, answer: q.answer, options, recallPrompt, evidence: q.evidence, responseTurns: 2 }
   });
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
.p-short-recall {font:400 clamp(18px,2vw,32px)/1.35 Andika,sans-serif;margin:8px 0 16px;color:#3454C8;}
.p-short-actions {display:flex;flex-wrap:wrap;gap:8px 14px;}
.p-short-options {font:400 34px/1.25 Andika,sans-serif;margin:8px 0 12px;padding-left:48px;}
.p-short-options li {padding:4px 0;}
.p-short-evidence {color:#18263E;background:#E9EDF9;font:400 28px/1.25 Andika,sans-serif;margin-top:10px;padding:10px 14px;border-radius:12px;}
.p-short-evidence p {margin:6px 0;color:inherit;}
.p-short-heading {width:100%;}
.p-short-story-tools {display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;width:100%;}

/* Landscape tablets need space for the evidence and the next action, even
   when the full-screen fallback adds a line above the navigation. */
@media (min-width:768px) and (max-width:1100px) and (max-height:860px) {
  body[data-lesson-day]:not([data-lesson-day=""]) .slide.active:is(.p-cycle-short,.p-cycle-short-question) {
    padding:10px 2.25vw;gap:8px;
  }
  .slide .p-short-heading {display:flex;flex-direction:row-reverse;align-items:baseline;justify-content:space-between;gap:10px;}
  .slide .p-short-heading .p-kicker {margin:0;flex:none;letter-spacing:.025em;}
  .slide .p-short-heading .p-short-title {font-size:clamp(23px,2.75vw,30px);}
  .slide.p-cycle-short .p-short-picture,.slide.p-cycle-short-question .p-short-picture {height:min(27vw,37vh);}
  .slide.p-cycle-short .p-short-story {font-size:clamp(22px,2.55vw,28px);line-height:1.3;}
  .slide.p-cycle-short .p-short-note {font-size:17px;}
  .slide.p-cycle-short-question .p-short-question-layout {grid-template-columns:1fr 1fr;gap:22px;}
  .slide .p-short-question-layout .p-short-reread {font-size:clamp(19px,2.15vw,23px);line-height:1.31;}
  .slide .p-short-question-layout .p-short-prompt {font-size:clamp(20px,2.25vw,24px);line-height:1.2;margin-bottom:8px;}
  .slide .p-short-question-layout .p-short-options {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:34px;font-size:clamp(17px,1.8vw,20px);line-height:1.18;margin:6px 0 10px;}
  .slide .p-short-options li {padding:2px 0;}
  .slide .p-short-actions {gap:6px;}
  .slide .p-short-question-layout .p-short-evidence {font-size:17px;line-height:1.18;padding:5px 10px;margin-top:6px;}
  .slide .p-short-evidence p {display:inline;margin-left:8px;padding-left:8px;border-left:1px solid currentColor;}
}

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
