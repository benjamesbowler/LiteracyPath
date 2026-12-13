import { dailyPresentReading } from '../../data/presentDailyReading.js';
import { PRESENT_GRAMMAR } from '../../data/presentGrammar.js';

// The print round always uses the exact shared caption. Change just one
// boundary in a spacing contrast so children have to track individual words.
function printTurn(text, cycleNumber, slot) {
  // Wednesday is a question. Cover the other three skills by Thursday,
  // then give the optional Tuesday reread a different focus on Friday.
  const offset = { monday: 0, tuesday: 1, wednesday: 0, thursday: 2, friday: 0, extra: 2 };
  const mode = (cycleNumber + offset[slot]) % 3;
  if (!text.endsWith('?') && mode === 0) {
    const first = text[0];
    return {
      target: text, objective: 'sentence-capital',
      prompt: 'Which sentence starts correctly?', stem: 'Look at the first letter.',
      choices: [text, first.toLowerCase() + text.slice(1)],
      model: '“We can hop.” I start with a capital W.',
      cue: 'Point to the first letter in each line.',
      retry: 'Look at both first letters. Find the capital.',
      reason: `Start with a capital ${first}.`
    };
  }
  if (!text.endsWith('?') && mode === 2) {
    const words = text.split(' ');
    const boundary = Math.floor((words.length - 1) / 2);
    const pair = words.slice(boundary, boundary + 2).join(' ');
    return {
      target: text, objective: 'word-spaces',
      prompt: 'Which line has a space between every word?', stem: 'Point as you read.',
      choices: [text, text.replace(pair, pair.replace(' ', ''))],
      model: '“I can hop.” I point to three separate words.',
      cue: 'Tap once for each word as we read.',
      retry: `Find “${pair}”. Check the gap between those two words.`,
      reason: `“${pair}” needs a space.`
    };
  }
  const question = text.endsWith('?');
  return {
    target: text, objective: question ? 'question-mark' : 'full-stop',
    prompt: 'Which mark goes at the end?', stem: text.slice(0, -1) + ' ___',
    choices: question ? ['?', '.'] : ['.', '?'],
    model: '“Can I hop?” asks. “I can hop.” tells.',
    cue: 'Read it aloud. Does it ask or tell?',
    retry: 'Say it aloud. Is someone asking for an answer?',
    reason: question ? 'A question ends with a question mark.' : 'A telling sentence ends with a full stop.'
  };
}

// The target is explicit. A sentence may contain a verb and an article, so
// finding the first familiar word would silently change the teaching point.
function grammarTurn(card, cycleNumber, slot) {
  const { answer, line, draft, phrase, repair } = PRESENT_GRAMMAR[cycleNumber][slot];
  const text = line || card.sentence;
  if (draft) {
    return {
      target: text, objective: 'sentence-order',
      prompt: 'Which sentence has the words in order?', stem: 'Read both lines aloud.',
      choices: [text, draft],
      model: '“I see the dog.” I keep “the dog” together.',
      cue: 'Listen for the words that belong together.',
      retry: repair, reason: `Keep “${phrase}” together.`
    };
  }

  const pairs = { is: 'are', are: 'is', has: 'have', have: 'has', a: 'an', an: 'a' };
  const pattern = new RegExp(`\\b${answer}\\b`);
  if (!pattern.test(text)) throw new Error(`Missing grammar target "${answer}" in ${card.id}`);
  const turn = {
    target: text, prompt: 'Which word fits the gap?',
    stem: text.replace(pattern, '___'), choices: [answer, pairs[answer]]
  };
  if (answer === 'a' || answer === 'an') {
    const next = turn.stem.split('___ ')[1].split(' ')[0].replace(/[.?]$/, '');
    const sound = answer === 'an' ? 'vowel' : 'consonant';
    return {
      ...turn, objective: 'a-and-an',
      model: 'I hear the first sound in “a cat” and “an ant”.',
      cue: 'Say the word after the gap. Listen to its first sound.',
      retry: `Say “${next}” slowly. What sound do you hear first?`,
      reason: `“${next}” starts with a ${sound} sound. Use “${answer}”.`
    };
  }
  const isBe = answer === 'is' || answer === 'are';
  const afterDoes = /\bdoes\b/i.test(text);
  const one = answer === 'is' || answer === 'has';
  return {
    ...turn, objective: isBe ? 'is-and-are' : 'has-and-have',
    model: isBe ? 'One cat is here. Two cats are here.'
      : afterDoes ? 'A dog has a tail. Does a dog have a tail?'
        : 'One dog has a nose. Two dogs have noses.',
    cue: afterDoes ? 'Say the words after “does” together.' : 'Show one finger for one, two for more.',
    retry: afterDoes ? 'Try “Does it have…?” Now ask the whole question.'
      : 'Point to who or what we mean. Is it one or more than one?',
    reason: afterDoes ? 'Use “have” after “does”.' : `Use “${answer}” for ${one ? 'one' : 'more than one'}.`
  };
}

function teachingTurn(turn, day, extra) {
  if (extra) return ['transfer', 'Try the picture again. Explain what changed.'];
  switch (day) {
    case 'monday': return ['model', `Listen first. ${turn.model} Now you try.`];
    case 'tuesday': return ['guided', turn.cue];
    case 'wednesday': return ['partner', 'Think quietly. Tell a partner how you know.'];
    case 'thursday': return ['independent', 'Point to your choice. Wait before saying it.'];
    case 'friday': return ['transfer', 'Choose on your own. Explain your choice.'];
    default: throw new Error(`Unknown Present language day: ${day}`);
  }
}

export function presentLanguageActivity({ card, kind, day, cycleNumber, world, slide, esc, mediaUrl, shuffle }) {
  const extra = day === 'friday' && !dailyPresentReading(cycleNumber, day).some(item => item.id === card.id);
  const print = kind === 'punctuation';
  const slot = extra ? 'extra' : day;
  const turn = print ? printTurn(card.sentence, cycleNumber, slot) : grammarTurn(card, cycleNumber, slot);
  const [stage, cue] = teachingTurn(turn, day, extra);
  const explanation = `${turn.reason} ${turn.target}`;
  const choices = shuffle(turn.choices.map((text, index) => ({ text, correct: index === 0 })), `${card.id}:${turn.objective}:${slot}:${turn.target}`);
  const buttons = choices.map(({ text, correct }) =>
    `<button class="p-language-choice${/^[.?]$/.test(text) ? ' p-language-mark' : ''}" type="button" data-language-choice data-language-correct="${correct}" data-language-explanation="${esc(correct ? explanation : turn.retry)}" aria-pressed="false">${esc(text)}</button>`
  ).join('');
  const teacher = `${cue} Read both choices aloud. Pause before selecting. If needed, help children try again. ${turn.retry} Reread together. ${explanation}`;
  return slide(world, `<p class="p-kicker">${print ? 'Sentence helpers' : 'Say it correctly'}</p>
    <p class="p-teacher-prompt">${esc(turn.prompt)}</p>
    <div class="p-language-layout" data-language-activity data-language-stage="${stage}">
      <img class="p-language-picture" src="${esc(mediaUrl(card.imagePath))}" alt="${esc(card.sceneAlt)}"/>
      <div class="p-language-response">
        <p class="p-language-stem">${esc(turn.stem)}</p>
        <div class="p-language-choices">${buttons}</div>
        <p class="p-class-feedback" data-language-feedback role="status">${esc(cue)}</p>
      </div>
    </div>`, {
    cls: 'p-language', section: 'Reading', teacher,
    meta: {
      target: turn.target, construct: print ? 'supported-print-conventions' : 'supported-basic-grammar',
      languageObjective: turn.objective, languageStage: stage, languageCue: cue, languagePrompt: turn.prompt,
      languageStem: turn.stem, languageRetry: turn.retry, languageExplanation: explanation,
      sourceCaption: card.sentence, answer: turn.choices[0], choices, imagePath: card.imagePath,
      imageRole: card.imageRole, sceneRequirements: card.sceneRequirements, codeStatus: 'adult-supported',
      childReadingClaim: false, responseTurns: 3,
      teacher: { model: turn.model, correction: turn.retry, support: turn.cue, stretch: 'Explain what you changed and reread the whole sentence.' }
    }
  });
}
