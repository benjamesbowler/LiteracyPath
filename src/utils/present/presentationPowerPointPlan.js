import { mixTeachingTiles } from './presentationTiles.js';
import { dailyTeachingCue, pictureRetry } from './presentationTeaching.js';

// The marked spans come from the same spelling map as the web lesson. Keep
// both letters of a split spelling and the exact position of a suffix.
function spellingRuns(node) {
  return [...node.childNodes].map(child => ({ text: child.textContent, marked: child.nodeName === 'MARK' }));
}

const progression = (round, model, together, recall) => [model, together, recall][Math.min(2, round - 1)];

// PowerPoint uses native slide links for responses and repair. Keep the daily
// builder as the source of content, including its otherwise-hidden rounds.
export function buildPresentationPowerPointPlan(deck, document) {
  const sections = [...document.querySelectorAll('#deck > section')];
  const slides = [];
  const { day, timing } = deck.manifest;
  const clean = node => node?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const unique = items => [...new Map(items.filter(item => item.src).map(item => [item.src, item])).values()];
  const push = (source, state, data = {}) => {
    const slide = {
      id: `${source.index}:${state}`, sourceIndex: source.index, title: source.title, priority: source.priority,
      text: '', prompt: '', images: [], audio: [], buttons: [],
      notes: Object.values(source.teacher || {}).filter(value => typeof value === 'string').join('\n'), ...data
    };
    slides.push(slide);
    return slide;
  };
  const choices = (source, key, data, options, explanation = source.answer) => {
    const recall = source.recallPrompt && push(source, `${key}:recall`, {
      ...data, main: true, prompt: source.recallPrompt,
      buttons: [{ label: 'Show choices', target: `${source.index}:${key}` }]
    });
    const question = push(source, key, { ...data, main: !recall });
    question.buttons = options.map((option, index) => ({ label: option.text, learning: true, target: `${source.index}:${key}:choice${index}` }));
    options.forEach((option, index) => {
      const correct = Boolean(option.correct);
      const retry = option.retry || data.retry || 'Look at the picture again. What clue helps you decide?';
      const buttons = [{ label: correct ? 'Try this round again' : 'Try again', target: question.id }];
      if (recall) buttons.push({ label: 'Hide choices', target: recall.id });
      push(source, `${key}:choice${index}`, {
        ...data, text: correct ? explanation : source.construct === 'supported-vocabulary-label-recognition'
          ? retry : `${option.text}\n${retry}`,
        feedback: correct ? 'correct' : 'incorrect', buttons,
        audio: correct ? data.answerAudio || data.audio || [] : data.audio || [],
        prompt: source.questionId ? source.target : correct ? data.after || '' : data.prompt
      });
    });
    return question;
  };
  for (const source of deck.manifest.slides) {
    const section = sections[source.index];
    if (!section) throw new Error('The lesson is missing a slide.');
    const prompt = clean(section.querySelector('.p-teacher-prompt, .p-h2'));
    const images = unique([...section.querySelectorAll('img:not(.p-pal)')].map(node => ({ src: node.getAttribute('src'), label: node.getAttribute('alt') || source.media.find(item => item.src === node.getAttribute('src'))?.meaning || '' })));
    const audio = unique([...section.querySelectorAll('[data-play]')].map(node => ({ src: node.getAttribute('data-play'), label: clean(node) || 'Hear' })));
    const passage = section.querySelector('.p-short-story, .p-short-reread');
    const base = { prompt, images, audio, ...(passage && {
      storyTitle: clean(section.querySelector('.p-short-title')),
      story: clean(passage),
      storyEmphasis: [...new Set([...passage.querySelectorAll('strong')].map(node => clean(node).toLowerCase()))]
    }) };
    if (source.reviewItems?.length) {
      source.reviewItems.forEach((card, index) => {
        let reviewPrompt = prompt;
        if (!section.classList.contains('p-week-roundup')) {
          const action = card.anchorWord ? `Say the sound. Name ${card.anchorWord}. Give another example.`
            : section.classList.contains('p-hfw-review') ? 'Read the word. Use it in a new phrase.' : 'Point and say the sound.';
          reviewPrompt = `${dailyTeachingCue(day)} ${action}`;
        }
        const [spelling, spellingCue] = card.text.split(' · ');
        push(source, `review${index}`, { main: true, ...base, text: card.text,
          ...(spellingCue && { spelling, spellingCue }),
          images: card.imagePath ? [{ src: card.imagePath, label: card.anchorWord }] : [], audio: unique([{ src: card.audio, label: 'Hear sound or word' }, { src: card.anchorAudio, label: `Hear ${card.anchorWord}` }, ...(card.variants || []).map(item => ({ src: item.src, label: item.label }))]), prompt: reviewPrompt });
      });
    } else if (section.classList.contains('p-long-vowel-focus')) {
      [...section.querySelectorAll('[data-vowel-spelling]')].forEach((row, index) => {
        const spelling = clean(row.querySelector('.p-vowel-spelling strong')) || row.getAttribute('data-vowel-spelling');
        const soundExample = clean(row.querySelector('.p-vowel-spelling span'));
        const words = [...row.querySelectorAll('.p-vowel-word')];
        const wordAudio = words.map(word => ({ src: word.getAttribute('data-play'), label: `Hear ${clean(word)}` }));
        const rowSound = row.querySelector('.p-vowel-words .p-audio[data-play]');
        const sound = rowSound ? { src: rowSound.getAttribute('data-play'), label: clean(rowSound) }
          : audio.find(cue => cue.label === 'Hear the vowel sound');
        push(source, `vowel${index}`, {
          ...base,
          main: true,
          title: `${source.target} · ${spelling}`,
          spelling, spellingCue: soundExample,
          spellingExamples: words.map(spellingRuns),
          text: words.map(clean).join('     '),
          audio: unique([...wordAudio, ...(sound ? [sound] : [])]),
          prompt: prompt || 'Point to the highlighted spelling as you read.'
        });
      });
    } else if (source.construct === 'supported-sentence-picture-comparison') {
      source.rounds.forEach((round, index) => choices(source, `round${index}`, {
        ...base, title: `${source.title} · ${index + 1} of ${source.rounds.length}`,
        images: [{ src: round.imagePath, label: round.sceneAlt }], text: round.sentence,
        prompt: progression(index + 1, 'Watch me compare the words with the picture. True or false?',
          'Read together. Show thumbs up for true or down for false.', 'Decide first. Tell a partner which detail helped you.'),
        retry: `Read “${round.sentence}” again. Which detail can you check in the picture?`,
        after: 'Point to the detail that makes this sentence true.',
        audio: round.audioPath ? [{ src: round.audioPath, label: 'Hear sentence' }] : [],
        answerAudio: [{ src: round.correctAudioPath, label: 'Hear true sentence' }]
      }, [{ text: 'True', correct: round.matches }, { text: 'False', correct: !round.matches }],
      `${round.matches ? 'True.' : 'False.'}\n${round.correctSentence}`));
    } else if (source.construct === 'supported-sentence-ordering' || source.construct === 'encoding') {
      const spelling = source.construct === 'encoding';
      const rounds = source.rounds || [{ sentence: source.answer, imagePath: images[0]?.src, audioPath: audio[0]?.src }];
      rounds.forEach((round, index) => {
        const sentence = round.sentence;
        const parts = spelling ? source.materials.graphemes : sentence.split(/\s+/);
        const bank = mixTeachingTiles(parts, `${source.id}:build:${index}`).map(i => ({ text: parts[i], i }));
        const key = `build${index}`;
        const roundBase = { ...base, images: round.imagePath ? [{ src: round.imagePath, label: round.sceneAlt || '' }] : [], title: `${source.title}${rounds.length > 1 ? ` · ${index + 1} of ${rounds.length}` : ''}` };
        const hearLabel = spelling ? 'Hear word' : 'Hear sentence';
        const read = push(source, `${key}:read`, {
          ...roundBase, main: true, text: sentence,
          prompt: spelling ? 'Say the word. Notice its parts. Cover it and build from memory.'
            : progression(index + 1, 'Listen as I read. Read with me for 15 seconds, then mix the words.',
              'Read together for 15 seconds. Remember what comes first.', 'Read for 15 seconds. Remember the sentence, then tell a partner.'),
          audio: [{ src: round.audioPath, label: hearLabel }],
          buttons: [{ label: spelling ? 'Cover and build' : 'Mix the words', target: `${source.index}:${key}:0` }]
        });
        for (let step = 0; step <= parts.length; step++) {
          const done = step === parts.length;
          const node = push(source, `${key}:${step}`, { ...roundBase, text: `${parts.slice(0, step).join(spelling ? '' : ' ')}${done ? '' : ' ___'}`, prompt: done ? 'Read and explain the complete word or sentence.' : 'Everyone proposes the next part. The teacher chooses. Use Undo to repair.', feedback: done ? 'correct' : '', audio: spelling || done ? [{ src: round.audioPath, label: hearLabel }] : [], buttons: [] });
          if (!done) node.buttons.push(...bank.filter(item => item.i >= step).map(item => ({ label: item.text, learning: true, target: `${source.index}:${key}:${item.text === parts[step] ? step + 1 : `wrong${step}-${item.i}`}` })));
          if (step) node.buttons.push({ label: 'Undo', target: `${source.index}:${key}:${step - 1}` });
          node.buttons.push({ label: spelling ? 'See word again' : 'Read it again', target: read.id });
          if (!done) bank.filter(item => item.i >= step && item.text !== parts[step]).forEach(item => push(source, `${key}:wrong${step}-${item.i}`, { ...roundBase, text: [...parts.slice(0, step), item.text].join(spelling ? '' : ' '), prompt: spelling
            ? 'Say the word slowly. Check this part against the sound you hear. Undo and try another tile.'
            : 'Read your words aloud. Does this word fit here? Undo and try another tile.', audio: spelling ? [{ src: round.audioPath, label: hearLabel }] : [], feedback: 'incorrect', buttons: [{ label: 'Undo and try again', target: node.id }] }));
        }
      });
    } else if (source.rounds?.[0]?.items) {
      source.rounds.forEach((round, index) => {
        const key = `missing${index}`;
        push(source, key, { ...base, main: true, title: `${source.title} · ${index + 1} of ${source.rounds.length}`,
          prompt: progression(index + 1, 'Listen as I read. Watch where I point. Then close your eyes.',
            'Read together. Close your eyes while I hide one.', 'Read quietly. Remember each place. Now close your eyes.'),
          text: round.items.map(item => item.text).join('     '), audio: unique(round.items.map(item => ({ src: item.audio, label: `Hear ${item.text}` }))), buttons: [{ label: 'Hide one', target: `${source.index}:${key}:hidden` }] });
        push(source, `${key}:hidden`, { ...base, text: round.items.map((item, i) => i === round.targetIndex ? '______' : item.text).join('     '), audio: [], prompt: 'What is missing? Say it. Use it in a fresh phrase.', buttons: [{ label: 'Reveal', target: `${source.index}:${key}:revealed` }] });
        push(source, `${key}:revealed`, { ...base, text: round.items.map(item => item.text).join('     '), audio: [], feedback: 'revealed', prompt: `Revealed: ${round.items[round.targetIndex].text}`, buttons: [{ label: 'Play this round again', target: `${source.index}:${key}` }] });
      });
    } else if (section.querySelector('[data-match-game]')) {
      const cards = [...section.querySelectorAll('[data-match-word]')].map(node => ({ value: node.getAttribute('data-match-word'), text: clean(node.querySelector('.p-card-word')) }));
      const letterPairs = Boolean(section.querySelector('[data-match-kind="letters"]'));
      const boards = new Map();
      const registerBoard = (matched, pending) => {
        const id = `memory${matched}-${pending}`;
        if (!boards.has(id)) boards.set(id, { matched, pending });
        return `${source.index}:${id}`;
      };
      const firstBoard = registerBoard(0, 0);
      const allMatched = (1 << cards.length) - 1;
      // Keep resolved pairs separate from the two cards being compared.
      // Early boards can contain more than two copies of the same word.
      for (const [id, { matched, pending }] of boards) {
        const opened = cards.filter((_, index) => pending & (1 << index));
        const first = opened[0];
        const comparing = opened.length === 2;
        const board = cards.map((card, index) => {
          const bit = 1 << index;
          const revealed = Boolean((matched | pending) & bit);
          // A self-link keeps ineligible clicks on the same board in Slide Show.
          let target = `${source.index}:${id}`;
          if (!revealed && !comparing) {
            const isPair = first?.value === card.value && (!letterPairs || first.text !== card.text);
            target = isPair ? registerBoard(matched | pending | bit, 0) : registerBoard(matched, pending | bit);
          }
          return { label: revealed ? card.text : String(index + 1), revealed, matched: Boolean(matched & bit), target };
        });
        push(source, id, {
          main: matched === 0 && pending === 0, ...base, images: [], audio: [], cards: board, comparing,
          prompt: comparing ? 'Different cards. Read both aloud, then hide them and remember their places.'
            : matched === allMatched ? 'Read all four pairs together.' : 'Turn over two cards. Read each one aloud and find its partner.',
          buttons: [{ label: 'Hide unmatched cards', target: registerBoard(matched, 0) }, { label: 'Play again', target: firstBoard }],
          feedback: comparing ? 'incorrect' : matched === allMatched ? 'correct' : ''
        });
      }
    } else if (source.sort) {
      source.sort.items.forEach((item, index) => choices(source, `sort${index}`, {
        ...base, title: `${source.title} · ${index + 1} of ${source.sort.items.length}`,
        images: [{ src: section.querySelectorAll('[data-sort-item] img')[index]?.getAttribute('src'), label: item.word }],
        audio: audio.filter(cue => cue.label === `Hear picture ${index + 1}`),
        prompt: progression(index + 1, 'Listen as I name the picture. What sound comes first?',
          'Say the name together. Stretch the first sound.', 'Say the name quietly, then point to the starting sound.'),
        retry: `Say “${item.word}” slowly. Listen to the very first sound and compare it with your choice.`,
        after: 'Think of another word with that first sound.'
      }, source.sort.headings.map((text, i) => ({ text, correct: i === item.group })), item.reason));
    } else if (source.choices?.length || source.options?.length) {
      const controls = [...section.querySelectorAll('[data-language-choice]')];
      const options = (source.choices || source.options).map((item, index) => {
        const text = typeof item === 'string' ? item : item.text || item.value;
        const correct = item.correct ?? text === source.answer;
        const explanation = controls[index]?.getAttribute('data-language-explanation');
        const retry = source.construct === 'supported-vocabulary-label-recognition' ? pictureRetry(source.target, text)
          : source.languageRetry || (correct ? '' : explanation);
        return { text, correct, retry };
      });
      const stem = source.languageStem || clean(section.querySelector('.p-language-stem, .p-short-prompt'));
      const explanation = source.languageExplanation || section.querySelector('[data-language-correct="true"]')?.getAttribute('data-language-explanation');
      const storyPrompt = 'Read the choices. Point to the words in the story that support your answer.';
      const cue = source.questionId ? storyPrompt : source.languagePrompt
        ? [source.languagePrompt, source.languageCue].filter(Boolean).join(' ') : prompt;
      choices(source, 'choice', {
        ...base, images: source.oralFamily === 'rhyme' ? images : images.slice(0, 1),
        text: stem || '', prompt: cue, audio,
        retry: source.questionId ? 'Which words in the story would support that answer? Read the clue again.' : '',
        after: source.languageObjective ? 'Reread the whole sentence and explain your choice.' : ''
      }, options, explanation || [source.answer, ...(source.evidence || [])].join('\n'));
    } else if (passage) {
      push(source, 'main', { ...base, main: true, prompt: clean(section.querySelector('.p-short-note')) });
    } else if (source.construct === 'letter-formation') {
      [...String(source.modelText || source.target)].forEach((letter, index) => {
        const group = section.querySelectorAll('[data-writing-letter]')[index];
        const paths = [...group.querySelectorAll('.p-ink-stroke')];
        const guides = paths.map(path => `<path d="${path.getAttribute('d')}" fill="none" stroke="#B2BDCF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
        const arrows = paths.map(path => {
          const length = path.getTotalLength();
          const start = path.getPointAtLength(0);
          const points = Array.from({ length: 7 }, (_, point) => {
            const position = path.getPointAtLength(length * (0.3 + point * 0.065));
            return `${point ? 'L' : 'M'}${position.x.toFixed(2)} ${position.y.toFixed(2)}`;
          }).join(' ');
          return `<circle cx="${start.x}" cy="${start.y}" r="2.8" fill="#3454C8"/><path d="${points}" fill="none" stroke="#3454C8" stroke-width="2.2" stroke-linecap="round" marker-end="url(#direction)"/>`;
        }).join('');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="700" viewBox="0 0 100 140"><defs><marker id="direction" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#3454C8"/></marker></defs><rect width="100" height="140" fill="white"/><path d="M0 20H100 M0 70H100 M0 120H100" fill="none" stroke="#B9C2D2" stroke-width="1"/>${guides}${arrows}</svg>`;
        push(source, `letter${index}`, {
          ...base, main: true, formation: true,
          title: `Write ${letter === letter.toUpperCase() ? 'uppercase' : 'lowercase'} ${letter}`,
          images: [{ src: `data:image/svg+xml;base64,${btoa(svg)}`, label: `Formation model for ${letter}` }],
          prompt: 'Start at a dot and follow the arrows. Lift between strokes. Practise on paper or use PowerPoint’s pen.',
          audio: source.audioRoles.filter(item => item.src).map(item => ({ src: item.src, label: 'Hear instructions' }))
        });
      });
    } else {
      const roundUp = [...section.querySelectorAll('.p-roundup-stimulus > span')].map(clean).join(' ');
      const text = roundUp || [...section.querySelectorAll('.p-letter, .p-sight, .p-hfw-example, .p-shared-sentence, .p-title, .p-phase, .p-blurb, .p-language-stem, .p-phoneme, .p-tile-btn, .p-made, .p-tile, .p-response')].filter(node => !node.closest('.p-answer')).map(clean).filter(Boolean).join('\n') || source.storyText || (section.querySelector('[data-reveal-toggle]') ? '' : source.target);
      const highlighted = section.querySelector('.p-vowel-model');
      const node = push(source, 'main', {
        ...base, main: true, text,
        ...(highlighted && { spellingExamples: [spellingRuns(highlighted)] }),
        ...(source.construct === 'grapheme-phoneme' && {
          spelling: clean(section.querySelector('.p-letter')), spellingCue: clean(section.querySelector('.p-phoneme')),
          prompt: 'Watch my mouth. Say the sound with me. Name each picture, then try the sound on your own.'
        })
      });
      if (section.querySelector('[data-memory-toggle]')) {
        node.buttons.push({ label: 'Hide and air-write', target: `${source.index}:hidden` });
        push(source, 'hidden', { ...base, text: '', images: [], audio: [], prompt: 'Air-write from memory. Compare with the model when ready.', buttons: [{ label: 'Show and compare', target: node.id }] });
      }
      if (section.querySelector('[data-reveal-toggle]')) {
        // A covered word must not be read out by a speaker on the attempt.
        const answer = section.querySelector('.p-answer');
        const model = clean(answer?.querySelector('.p-response')) || clean(answer) || source.answer;
        node.audio = unique([...section.querySelectorAll('[data-play]')].filter(button => !button.closest('.p-answer'))
          .map(button => ({ src: button.getAttribute('data-play'), label: clean(button) || 'Hear' })));
        node.buttons.push({ label: 'Show the answer', target: `${source.index}:answer` });
        push(source, 'answer', { ...base, text: model, feedback: 'revealed', prompt: 'Compare the parts and read the whole word.',
          buttons: [{ label: 'Try again', target: node.id }] });
      }
    }
  }
  // Next always reaches the next actual classroom round, never a feedback
  // branch or a different memory-board state in the physical slide order.
  const mains = slides.filter(slide => slide.main);
  const pageSize = 9;
  let current = -1;
  slides.forEach(slide => {
    if (slide.main) current++;
    slide.next = mains[current + 1]?.id || 'end';
    slide.previous = mains[slide.main ? current - 1 : current]?.id || 'start';
    slide.overview = `overview${Math.floor(current / pageSize)}`;
    if (mains[current + 1]?.priority === 'extra') {
      slide.skipExtras = mains.slice(current + 1).find(main => main.priority !== 'extra')?.id || 'end';
    }
  });
  const objective = deck.lessonPlan.objective;
  const minutes = Math.round(timing.estimatedMinutes);
  const pacing = `Full lesson · about ${minutes} minutes`;
  slides.unshift({
    id: 'start', title: deck.title, text: objective, pacing, guidance: dailyTeachingCue(day),
    prompt: 'Open Slide Show. On Mac, choose Pointer Options → Visible. Click a speaker to hear its recording.',
    notes: `${pacing}. Next includes every round. Skip extras goes to the next priority round. All pictures and recordings are embedded. Use the linked tiles to build. Model writing with PowerPoint’s pen and invite air-writing. Hide unmatched cards after discussion. Reading time is teacher-paced. Supported participation is unscored.`,
    images: [], audio: [], buttons: [{ label: 'Start lesson', target: mains[0]?.id || 'end' }], next: mains[0]?.id || 'end'
  });
  slides.push({ id: 'end', title: 'Lesson complete', text: 'Well done. Tell someone what you learned.', images: [], audio: [], buttons: [{ label: 'Start again', target: 'start' }], previous: mains.at(-1)?.id || 'start' });
  const pages = Math.ceil(mains.length / pageSize);
  for (let page = 0; page < pages; page++) {
    const buttons = mains.slice(page * pageSize, (page + 1) * pageSize).map((slide, i) => ({
      label: `${page * pageSize + i + 1}. ${slide.title}${slide.priority === 'extra' ? ' · Extra practice' : ''}`, target: slide.id
    }));
    slides.push({ id: `overview${page}`, title: `Choose a lesson slide · ${page + 1} of ${pages}`, text: '', images: [], audio: [], buttons,
      previous: page ? `overview${page - 1}` : 'start', next: page + 1 < pages ? `overview${page + 1}` : 'end' });
  }
  return { title: deck.title, slides, sourceSlideCount: sections.length, activityCount: mains.length };
}
