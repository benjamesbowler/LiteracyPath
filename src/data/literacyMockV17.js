import { getLedaWordAudioPath } from './ledaProductionAudio.js';
import { getLiteracyMockAudioV11Path } from './literacyMockAudioV11.js';

// Each passage has one exposure identity across listening and independent print.
// Each reason addresses the option at the same index, including the key.
export const evidenceStories = [
  {
    id: 'roof', band: 5, skill: 'cause_effect',
    passage: "Bela tried a sheet of shiny paper for the roof of her model house. It sagged between the walls. A dull grey sheet stayed flat. She painted stars on the grey sheet and put the shiny one away.",
    prompt: "Why did Bela use the grey paper?",
    choices: ["It was the same colour as the walls.","It already had stars on it.","It held its shape across the gap.","It bent easily over the house."],
    key: 2,
    reasons: ["We never hear the colour of the walls.","She painted the stars after choosing the sheet.","The shiny paper sagged but the grey sheet stayed flat.","Bending was the problem with the first roof."],
  },
  {
    id: 'duet', band: 5, skill: 'inference',
    passage: "When the teacher called for the next song, Dan stayed on his chair. Across the room, his sister held up her flute. Dan jumped up with his drum. “I was waiting for you,” he said.",
    prompt: "What was Dan waiting for?",
    choices: ["A chance to sit near the teacher.","A sign his sister was ready.","A turn to borrow the flute.","A place to set his drum."],
    key: 1,
    reasons: ["He leaves his seat when the flute rises.","He gets up as soon as his sister lifts her instrument.","He brings his own drum.","He is waiting for a person, not a place."],
  },
  {
    id: 'dry', band: 5, skill: 'cause_effect',
    passage: "In the morning Finn hung a wet towel on the line. When he came back it was on the grass, still damp. He shook it out, hung it up again and put a peg at each end.",
    prompt: "What are the pegs most likely to change?",
    choices: ["More water will shake out.","The grass will dry faster.","The line will hang lower.","The towel will stay on the line."],
    key: 3,
    reasons: ["Finn shook it before adding the pegs.","The pegs are on the towel.","Moving the line would not stop the towel falling.","Two pegs hold the ends so the towel cannot slip off again."],
  },
  {
    id: 'queue', band: 5, skill: 'inference',
    passage: "The bus pulled in. “After you,” said Ada, stepping back from the door. The man beside her folded his walking stick and reached for the rail. Ada climbed on behind him.",
    prompt: "What did Ada mean by “After you”?",
    choices: ["He could get on before her.","He should tell her where to sit.","He could use her walking stick.","He should catch the next bus."],
    key: 0,
    reasons: ["She steps back and climbs on behind him.","They are still outside when she speaks.","The stick belongs to the man.","They get on the same bus."],
  },
  {
    id: 'chalk', band: 5, skill: 'inference',
    passage: "Tess knelt at the edge of the playground. She drew two long white lines with her chalk. A ball bounced past. “Out!” called Max. Tess rubbed out one line and drew it farther away. “Now your little brother can play too.”",
    prompt: "Why did Tess move the line?",
    choices: ["To give the players more space.","To keep the chalk off the ball.","To show where Max should sit.","To mark where the game ended."],
    key: 0,
    reasons: ["Moving the boundary out gives the younger child room to play.","The chalk is on the ground.","Max is calling the ball out.","The game is about to include another player."],
  },
  {
    id: 'parcel', band: 5, skill: 'cause_effect',
    passage: "A box waited at the front door. Rain was blowing in under the porch roof. Ken saw his neighbour’s name on the box. She was still at work. Ken slid the box under the bench and left a note on the door.",
    prompt: "Why did Ken leave a note?",
    choices: ["To say when the rain would stop.","To explain why he was at work.","To tell his neighbour where to look.","To ask who had sent the box."],
    key: 2,
    reasons: ["Ken has no forecast.","It is the neighbour who is at work.","He moved someone else's box out of sight.","The name tells us who should get it. The sender is not the issue."],
  },
  {
    id: 'tracks', band: 6, skill: 'inference',
    passage: "“A fox came in last night,” said Jo. She pointed to muddy marks leading from the gate to the shed. Dad laid one of his boots beside a mark. The same little squares ran across both. “I did go out for the spade,” he said.",
    prompt: "Which clue makes Jo’s guess less likely?",
    choices: ["The marks began at the gate.","The marks led to the shed.","The soil was soft enough for tracks.","The marks matched the bottom of a boot."],
    key: 3,
    reasons: ["A person or a fox could use the gate.","Both could go to the shed.","Mud explains how marks form.","The square pattern and Dad’s trip give another explanation."],
  },
  {
    id: 'ferry', band: 6, skill: 'sequencing',
    passage: "Nina planned to take the ferry to the island, eat at the beach and catch the last boat home. At the pier a sign said the last boat would leave before lunch. Nina put the picnic back in the car. “We can eat by the pier when we get back.”",
    prompt: "Which plan fits the boat times and the new place for lunch?",
    choices: ["Eat on the beach and come back at sunset.","Visit the island and eat on the way back across.","Come back from the island and eat by the pier.","Have lunch by the pier and then take the ferry."],
    key: 2,
    reasons: ["The last boat leaves before lunch.","The food is in the car at the pier.","They must return before lunch. Nina names the pier as the new picnic spot.","Leaving after lunch misses the last return boat."],
  },
  {
    id: 'shadow', band: 6, skill: 'cause_effect',
    passage: "At noon a patch of shade lay right under the little tree. By four the shade reached across the path. Sam dragged a chair into it. A while later he was squinting at his book again. He moved the chair another few steps, but left the book open at the same page.",
    prompt: "What most likely made Sam move a second time?",
    choices: ["The path had become too busy.","The shade had shifted past him.","The tree had lost its leaves.","The print had changed on the page."],
    key: 1,
    reasons: ["There is no change in traffic.","The shade has already moved once. His squint suggests sunlight reached him again.","There is no sign that leaves fell.","He is still on the same page."],
  },
  {
    id: 'oven', band: 6, skill: 'inference',
    passage: "The timer rang. “They smell ready,” said Pip. Gran turned one roll over and tapped it. The sound was soft. She slid the tray back in. Five minutes later, a tap made a hollow knock. Gran tipped the rolls onto a rack.",
    prompt: "What helped Gran decide when to take the rolls out?",
    choices: ["How the sound changed when she tapped a roll.","How long the timer rang beside the oven.","How the smell spread across the room.","How many rolls would fit on the rack."],
    key: 0,
    reasons: ["Only the hollow knock is followed by cooling the rolls.","She put them back after the timer rang.","Pip noticed the smell before the extra baking.","She tests a roll before using the rack."],
  },
  {
    id: 'paint', band: 6, skill: 'inference',
    passage: "Rosa thought the blue paint had faded. The strip behind the bookcase was much darker than the rest of the wall. “Perhaps that bit was always darker,” said Lee. Rosa found a photo of the room just before the bookcase arrived. The whole wall was one shade of blue.",
    prompt: "What does the photo help Rosa work out?",
    choices: ["The room once had a smaller bookcase.","The strip was darker even before the shelves arrived.","The two parts of the wall used to match.","The whole room was painted after the shelves arrived."],
    key: 2,
    reasons: ["The shelves had yet to arrive.","There is only one shade in the photo.","The photo records the original wall and rules out Lee’s explanation.","The wall was already painted."],
  },
  {
    id: 'tea', band: 6, skill: 'sequencing',
    passage: "On Saturdays, Ben usually fed the cat, made tea and then woke Dad. Today the kettle whistled while Ben was still opening the tin of cat food. Dad walked in carrying two cups. “My turn,” he said. They sat down together as the cat licked her empty dish.",
    prompt: "What happened earlier than usual today?",
    choices: ["The cat finished her food before the kettle boiled.","Ben woke Dad after feeding the cat.","Ben opened the tin before Dad got up.","Dad was up before the cat had been fed."],
    key: 3,
    reasons: ["The tin was still being opened when the kettle whistled.","That is the usual order.","Dad was already making tea.","Dad had the cups ready while Ben was opening the tin."],
  },
];

function storyCues(row) {
  const cue = (role, text, suffix = role) => ({
    role, text, path: `/audio/literacy-mock/v17/${row.id}-${suffix}.mp3`, required: true,
  });
  return [cue('instruction', row.prompt), cue('passage', row.passage), ...row.choices.map((value, index) =>
    ({ ...cue('choice', value, 'c' + index), choiceId: 'c' + index, value }))];
}

export const storyAudioRequests = () => evidenceStories.flatMap(storyCues);

function storyItem(row, domainId, template) {
  const listening = domainId === 'listening';
  const id = `mock.v17.${domainId}.${row.id}`;
  const cues = storyCues(row);
  const requiredAudioCues = listening ? cues.slice(1, 2).concat(cues[0], cues.slice(2)) : [cues[0]];
  const choices = row.choices.map((label, i) => ({
    id: 'c' + i, label, ...(listening && { audioPath: cues[i + 2].path }),
  }));
  const operation = row.band === 5 ? 'infer-from-linked-events' : 'reconcile-competing-evidence';
  const requires = row.band === 5 ? 'Connect an action to another clue in the story.'
    : 'Use a later observation to distinguish competing explanations or timelines.';
  const stimulusKey = row.passage.toLowerCase();
  return {
    ...template, id, canonicalItemId: id, sourceItemId: id,
    stimulusKey, canonicalPassageId: stimulusKey, exposureFamilyId: 'mock.v17.story.' + row.id,
    sourceProvenance: { kind: 'original_literacy_guide', sourceId: id, file: 'src/data/literacyMockV17.js', voice: 'Kokoro v1.0 af_heart (local)' },
    level: row.band - 4, skillId: (listening ? 'listen_' : '') + row.skill, domainId,
    constructClaim: operation, adaptiveAreaBand: row.band, adaptiveDemand: { operation, requires },
    taskDemand: { operation, reviewed: true, choiceCount: 4, passageWordCount: row.passage.split(/\s+/).length,
      proof: { key: row.choices[row.key], reasons: row.reasons } },
    difficultyEvidence: requires, prompt: row.prompt, passage: row.passage,
    choices, answer: 'c' + row.key, explanation: row.reasons[row.key],
    distractorRationales: Object.fromEntries(choices.flatMap(({id}, i) => i === row.key ? [] : [[id, row.reasons[i]]])),
    requiredAudioCues, requiredAudioPaths: requiredAudioCues.map(cue => cue.path),
  };
}

// Apply the same card identity to the renderer, the offline list and the
// evidence record. Older publications keep their original atlas coordinates.
const clearerCards = new Map([
  ['/images/assessment/literacy-mock/object-atlas-v1.webp#mock-cell=22', '/images/assessment/objective-words/ship.webp'],
  ['/images/child-mode/initial-sounds/hat.webp', '/images/assessment/objective-words/hat.webp'],
  ['/images/assessment/language/variants/homophones-homonyms/tail-tale-01.webp', '/images/assessment/literacy-mock/clarity/tail-v1.webp'],
]);
// Every triplet is written against one correct relationship. Rotate the
// misleading relationships too, so the least familiar phrase cannot reliably
// identify the answer. Each spoken pair uses an existing exact recording.
const foils = new Map([
  ['awake — asleep', ['scared — afraid','hot — dry','new — shiny']],
  ['night — day', ['night — midnight','night — moon','night — bed']],
  ['new — old', ['little — small','soft — warm','big — wide']],
  ['soft — hard', ['wet — damp','tall — high','happy — tired']],
  ['smooth — rough', ['quick — fast','strong — heavy','soft — fluffy']],
  ['lend — borrow', ['begin — start','shout — sing','grow — feed']],
  ['grow — get smaller', ['give — hand over','push — lift','jump — run']],
  ['give — take', ['shut — close','push — hold','shout — yell']],
  ['win — lose', ['jump — leap','begin — wait','grow — plant']],
  ['bend — straighten', ['tug — pull','close — lift','push — press']],
  ['weak — strong', ['hard — firm','empty — light','big — tall']],
  ['dark — light', ['ill — sick','bright — quiet','wide — deep']],
  ['slowly — quickly', ['slowly — gently','slowly — carefully','slowly — quietly']],
  ['kind — mean', ['happy — glad','brave — bold','scared — angry']],
  ['always — never', ['always — often','always — daily','always — again']],
  ['careful — careless', ['sad — unhappy','brave — careful','awake — alert']],
  ['now — later', ['now — here','now — today','now — soon']],
]);

function variedOpposites(item) {
  if (item.constructClaim !== 'antonym_picture' || !item.id.endsWith('.v11') || !item.adaptiveMixedEligible) return item;
  const key = item.choices.find(choice => choice.id === item.answer)?.label;
  if (!key?.includes(' — ')) return item;
  const alternatives = item.id.endsWith('.v103.v11')
    ? ['cross — angry','full — heavy','smooth — flat'] : foils.get(key);
  if (!alternatives) throw Error('Missing opposite set for '+item.id);
  let n=0;
  const choices = item.choices.map(choice => {
    if (choice.id === item.answer) return choice;
    const label = alternatives[n++];
    const audioPath = getLiteracyMockAudioV11Path(label,['isolated_word']) || getLedaWordAudioPath(label);
    if (!audioPath) throw Error('Missing spoken pair '+label);
    return { ...choice, label, audioPath };
  });
  const requiredAudioCues = item.requiredAudioCues.map(cue => {
    const choice = choices.find(c => cue.choiceId === c.id);
    return choice ? { ...cue, value:choice.label, text:choice.label, path:choice.audioPath } : cue;
  });
  return { ...item, choices, requiredAudioCues, requiredAudioPaths:requiredAudioCues.map(cue => cue.path),
    sourceProvenance:{ ...item.sourceProvenance, alternatePairs:'src/data/literacyMockV17.js' },
    distractorRationales:Object.fromEntries(choices.filter(c=>c.id!==item.answer).map(c=>[c.id,
      c.label.replace(' — ', ' and ') + ' do not describe opposite ends of the same contrast.'])) };
}

function reviewedCards(item) {
  const resolve = path => clearerCards.get(path) ?? path;
  if (!item.requiredImagePaths.some(path => clearerCards.has(path))) return item;
  return {
    ...item,
    image: resolve(item.image),
    choices: item.choices.map(choice => clearerCards.has(choice.image) ? { ...choice, image: resolve(choice.image) } : choice),
    requiredImagePaths: item.requiredImagePaths.map(resolve),
    mediaDecision: { ...item.mediaDecision, paths: item.mediaDecision.paths.map(resolve) },
  };
}

export function buildLiteracyMockV17(previous) {
  const items = previous.map(({ itemSnapshot }) => itemSnapshot);
  for (const domainId of ['listening', 'reading']) {
    const template = items.find(item => item.domainId === domainId && item.adaptiveMixedEligible
      && item.format === 'choice' && ['listen_theme', 'theme'].includes(item.skillId));
    for (const row of evidenceStories) items.push(storyItem(row, domainId, template));
  }
  return items.map(item => {
    const snapshot = { ...reviewedCards(variedOpposites(item)), contentVersion: 'literacy-mock-v17' };
    return { ...snapshot, itemSnapshot: snapshot };
  });
}
