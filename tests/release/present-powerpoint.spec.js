import {test, expect} from '@playwright/test';
import JSZip from 'jszip';
import fs from 'node:fs/promises';

const artifacts = process.env.LP_PRESENT_POWERPOINT_ARTIFACTS || '.artifacts/present-powerpoint';

// Include native speaker objects as well as learning print and pictures.
// PowerPoint's text and its linked button shape intentionally share a box.
function checkPictureLayout(xmls) {
  const failures = [];
  xmls.forEach((xml, index) => {
    const seen = [];
    for (const picture of xml.match(/<p:pic>[\s\S]*?<\/p:pic>/g) || []) {
      const [, x, y] = /<a:off x="(-?\d+)" y="(-?\d+)"/.exec(picture).map(Number);
      const [, w, h] = /<a:ext cx="(-?\d+)" cy="(-?\d+)"/.exec(picture).map(Number);
      const label = /descr="([^"]*)"/.exec(picture)?.[1] || 'speaker';
      if (Math.min(x, y) < 0 || Math.min(w, h) <= 0 || x + w > 12192000 || y + h > 6858000) failures.push([index + 1, 'outside slide', label]);
      for (const box of seen) {
        const width = Math.min(x + w, box.x + box.w) - Math.max(x, box.x);
        const height = Math.min(y + h, box.y + box.h) - Math.max(y, box.y);
        if (width > 2 && height > 2) failures.push([index + 1, 'overlap', label, box.label]);
      }
      seen.push({ x, y, w, h, label });
    }
  });
  expect(failures).toEqual([]);
}

test('every daily PowerPoint plan preserves all activities and has valid native paths', async ({page}) => {
  test.setTimeout(120000);
  await page.goto('/preview/teacher-a11y.html?surface=present');
  const result = await page.evaluate(async () => {
    const {buildCyclePresentation, presentationCycleOptions, PRESENTATION_DAYS} = await import('/src/utils/present/presentationBuilder.js');
    const {buildPresentationPowerPointPlan} = await import('/src/utils/present/presentationPowerPointPlan.js');
    const errors = [], counts = [];
    for (const cycle of presentationCycleOptions().filter(item => item.type !== 'assessment')) for (const day of PRESENTATION_DAYS) {
      const deck = buildCyclePresentation(cycle.id, {day: day.value});
      const doc = new DOMParser().parseFromString(deck.html, 'text/html');
      const plan = buildPresentationPowerPointPlan(deck, doc);
      const ids = new Set(plan.slides.map(item => item.id));
      const byId = new Map(plan.slides.map(item => [item.id, item]));
      const sections = [...doc.querySelectorAll('#deck > section')];
      if (ids.size !== plan.slides.length) errors.push(`${cycle.id}/${day.value}: duplicate ID`);
      for (const source of deck.manifest.slides) if (!plan.slides.some(item => item.sourceIndex === source.index && item.main)) errors.push(`${cycle.id}/${day.value}: missing activity ${source.title}`);
      for (const slide of plan.slides) for (const target of [...(slide.buttons || []).map(item => item.target), ...(slide.cards || []).map(item => item.target), slide.next, slide.previous, slide.skipExtras, slide.overview].filter(Boolean)) if (!ids.has(target)) errors.push(`${cycle.id}/${day.value}: broken ${target}`);
      const fail = name => errors.push(`${cycle.id}/${day.value}: ${name}`);
      const normalise = src => new URL(src, location.href).href;
      for (const source of deck.manifest.slides) {
        const projected = plan.slides.filter(item => item.sourceIndex === source.index);
        const recordings = new Set(projected.flatMap(item => item.audio.map(cue => normalise(cue.src))));
        const pictures = new Set(projected.flatMap(item => item.images.map(image => normalise(image.src))));
        for (const cue of source.audioRoles.filter(cue => cue.required && cue.src)) {
          if (!recordings.has(normalise(cue.src))) fail(`missing recording for ${source.title} (${cue.role})`);
        }
        for (const src of source.materials.images) {
          if (!pictures.has(normalise(src))) fail(`missing picture for ${source.title}`);
        }
      }
      const start = byId.get('start');
      if (!start.text?.trim() || start.text !== deck.lessonPlan.objective || !start.guidance || start.pacing !== `Full lesson · about ${Math.round(deck.manifest.timing.estimatedMinutes)} minutes`) fail('missing objective, cue or full PowerPoint estimate');
      const main = plan.slides.filter(item => item.main);
      for (const [index, slide] of main.entries()) {
        const source = deck.manifest.slides[slide.sourceIndex];
        const entry = byId.get(slide.overview)?.buttons.find(button => button.target === slide.id);
        const skip = main[index + 1]?.priority === 'extra' ? main.slice(index + 1).find(item => item.priority === 'core')?.id || 'end' : undefined;
        if (slide.next !== (main[index + 1]?.id || 'end') || slide.previous !== (main[index - 1]?.id || 'start')) fail(`broken full path near ${slide.id}`);
        if (!entry || entry.label.endsWith(' · Extra practice') !== (source.priority === 'extra') || slide.priority !== source.priority || slide.skipExtras !== skip) fail(`missing priority path near ${slide.id}`);
        if (source.reviewItems?.length && slide.text.includes(' · ') && [slide.spelling, slide.spellingCue].join(' · ') !== slide.text) fail('recap spelling and description must be separate');
        if (source.questionId) {
          const hasRecall = day.value !== 'monday';
          const question = hasRecall ? byId.get(slide.buttons[0]?.target) : slide;
          if (slide.text !== source.target || (hasRecall && (!source.recallPrompt || slide.prompt !== source.recallPrompt || slide.buttons.length !== 1 || slide.buttons[0].label !== 'Show choices'))) fail('missing question-first story prompt');
          if (question?.text !== source.target || JSON.stringify(question.buttons.map(b => b.label)) !== JSON.stringify(source.options)) fail('story choices differ from web order');
          const answer = byId.get(question?.buttons.find(b => b.label === source.answer)?.target);
          if (answer?.feedback !== 'correct' || !source.evidence.every(part => answer.text.includes(part))) fail('missing story answer or evidence');
          if (hasRecall && !answer?.buttons.some(button => button.label === 'Hide choices' && button.target === slide.id)) fail('cannot return to story question');
        }
        if (source.languageObjective) {
          if (slide.text !== source.languageStem || !slide.prompt.includes(source.languagePrompt) || !slide.prompt.includes(source.languageCue)) fail('missing language model or cue');
          for (const choice of source.choices) {
            const feedback = byId.get(slide.buttons.find(button => button.label === choice.text)?.target);
            if (feedback?.feedback !== (choice.correct ? 'correct' : 'incorrect') || !feedback.text.includes(choice.correct ? source.languageExplanation : source.languageRetry)) fail('missing language explanation or repair');
          }
        }
        if (source.construct === 'encoding' || source.construct === 'supported-sentence-ordering') {
          const spelling = source.construct === 'encoding';
          const parts = spelling ? source.materials.graphemes : slide.text.split(/\s+/);
          let attempt = byId.get(slide.buttons[0].target);
          const labels = attempt.buttons.filter(button => button.learning).map(button => button.label);
          if (JSON.stringify(labels) === JSON.stringify(parts) || JSON.stringify(labels.sort()) !== JSON.stringify([...parts].sort())) fail(`invalid or solved tile bank ${slide.id}`);
          for (const [i, part] of parts.entries()) {
            const wrong = attempt.buttons.find(b => b.learning && b.label !== part);
            if (wrong) {
              const repair = byId.get(wrong.target);
              if (repair.feedback !== 'incorrect' || repair.buttons[0].target !== attempt.id || !repair.prompt.includes('Undo')) fail(`broken repair ${attempt.id}`);
            }
            if (!spelling && attempt.audio.length) fail('hidden sentence can play');
            attempt = byId.get(attempt.buttons.find(b => b.learning && b.label === part).target);
            if (i && !attempt.buttons.some(b => b.label === 'Undo')) fail('missing Undo');
          }
          if (attempt.feedback !== 'correct' || attempt.text !== slide.text) fail(`wrong completed model ${slide.id}`);
        }
      }
      for (const slide of plan.slides.filter(item => item.formation)) {
        const svg = atob(slide.images[0].src.split(',')[1]);
        if (!svg.includes('marker-end="url(#direction)"') || !svg.includes('<circle')) errors.push(`${cycle.id}/${day.value}: missing stroke direction`);
      }
      for (const source of deck.manifest.slides.filter(item => item.rounds)) for (let i = 0; i < source.rounds.length; i++) if (!plan.slides.some(item => item.id.startsWith(`${source.index}:`) && (item.id.includes(`round${i}`) || item.id.includes(`build${i}`) || item.id.includes(`missing${i}`)))) errors.push(`${cycle.id}/${day.value}: missing round ${i}`);
      const falseSentences = deck.manifest.slides.flatMap(item => item.rounds || []).filter(item => item.matches === false);
      for (const round of falseSentences) for (const slide of plan.slides.filter(item => item.text === round.sentence)) if (slide.audio.length) errors.push('False sentence plays true audio');
      for (const source of deck.manifest.slides.filter(item => item.construct === 'encoding')) {
        const spelling = plan.slides.find(slide => slide.sourceIndex === source.index && slide.main);
        const cover = spelling?.buttons.find(button => button.label === 'Cover and build');
        const attempt = byId.get(cover?.target);
        if (spelling?.text !== source.answer || !attempt || attempt.text.includes(source.answer)) errors.push(`${cycle.id}/${day.value}: missing silent spelling model or cover step`);
        if (!attempt?.buttons.some(button => button.label === 'See word again' && button.target === spelling?.id)) errors.push(`${cycle.id}/${day.value}: missing spelling model return`);
      }
      for (const source of deck.manifest.slides.filter(item => ['long-vowel-spelling', 'spelling-extension'].includes(item.construct))) {
        const rows = [...sections[source.index].querySelectorAll('[data-vowel-spelling]')];
        const exported = plan.slides.filter(slide => slide.sourceIndex === source.index && slide.main);
        if (rows.length !== exported.length) errors.push(`${cycle.id}/${day.value}: missing exported vowel spelling`);
        rows.forEach((row, index) => {
          const words = [...row.querySelectorAll('.p-vowel-word')];
          const slide = exported[index];
          if (slide?.text !== words.map(word => word.textContent.trim()).join('     ')) errors.push(`${cycle.id}/${day.value}: missing vowel example print`);
          const displayedSpelling = row.querySelector('.p-vowel-spelling strong')?.textContent.trim();
          if (!slide?.title.endsWith(` · ${displayedSpelling}`)) errors.push(`${cycle.id}/${day.value}: missing displayed spelling`);
          if (!slide?.spelling || slide.spelling !== displayedSpelling || slide.spellingCue !== (row.querySelector('.p-vowel-spelling span')?.textContent.trim() || '')) errors.push('missing separate spelling or sound example');
          words.forEach((word, i) => {
            const marked = [...word.querySelectorAll('mark')].map(node => node.textContent).join('');
            const runs = slide.spellingExamples[i];
            if (!marked || runs.filter(run => run.marked).map(run => run.text).join('') !== marked || runs.map(run => run.text).join('') !== word.textContent) fail('highlighted spelling differs from web');
          });
          for (const cue of row.querySelectorAll('[data-play]')) {
            if (!slide?.audio.some(audio => audio.src === cue.getAttribute('data-play'))) errors.push(`${cycle.id}/${day.value}: missing spelling example audio`);
          }
        });
      }
      for (const item of plan.slides.filter(item => item.cards)) {
        const cards = [...sections[item.sourceIndex].querySelectorAll('[data-match-word]')];
        const letterPairs = Boolean(sections[item.sourceIndex].querySelector('[data-match-kind="letters"]'));
        const pending = item.cards.flatMap((card, i) => card.revealed && !card.matched ? [i] : []);
        const match = (a, b) => a.dataset.matchWord === b.dataset.matchWord && (!letterPairs || a.querySelector('.p-card-word').textContent !== b.querySelector('.p-card-word').textContent);
        const bits = (board, key) => board.cards.map(card => card[key]).join(',');
        const fail = name => errors.push(`${cycle.id}/${day.value}/${item.id}: ${name}`);
        const reset = byId.get(item.buttons.find(button => button.label === 'Play again').target);
        const hidden = byId.get(item.buttons.find(button => button.label === 'Hide unmatched cards').target);
        if (!reset.main || reset.cards.some(card => card.revealed)) fail('replay must close all cards');
        if (bits(hidden, 'revealed') !== bits(item, 'matched')) fail('hide must keep exactly the matched cards open');
        if (pending.length > 2 || item.cards.filter(card => card.matched).length % 2) fail('only pairs may match and only two cards may be pending');
        item.cards.forEach((card, i) => {
          if (card.revealed || pending.length === 2) {
            if (card.target !== item.id) fail('a matched, open or comparison-locked card moved');
            return;
          }
          const target = byId.get(card.target);
          const completesPair = pending.length === 1 && match(cards[pending[0]], cards[i]);
          const expected = item.cards.map((before, j) => before.matched || (completesPair && (j === i || j === pending[0])));
          const expectedReveals = item.cards.map((before, j) => before.revealed || j === i);
          if (bits(target, 'matched') !== expected.join(',') || bits(target, 'revealed') !== expectedReveals.join(',')) fail('one click should reveal one card and match at most one pair');
        });
      }
      for (const item of plan.slides.filter(item => sections[item.sourceIndex]?.querySelector('.p-short-title'))) {
        const source = sections[item.sourceIndex];
        const passage = source.querySelector('.p-short-story, .p-short-reread');
        const focus = [...new Set([...passage.querySelectorAll('strong')].map(word => word.textContent.toLowerCase()))];
        if (item.storyTitle !== source.querySelector('.p-short-title').textContent || item.story !== passage.textContent || JSON.stringify(item.storyEmphasis) !== JSON.stringify(focus)) errors.push(`${cycle.id}/${day.value}/${item.id}: missing passage title, text or focus marks`);
      }
      for (const item of plan.slides) {
        const source = sections[item.sourceIndex];
        const recap = source?.querySelector('.p-roundup-stimulus');
        if (recap?.children.length && item.text !== [...recap.children].map(word => word.textContent).join(' ')) errors.push(`${cycle.id}/${day.value}/${item.id}: missing round-up print`);
        if (source?.classList.contains('p-week-roundup') && item.prompt !== source.querySelector('.p-teacher-prompt').textContent) errors.push(`${cycle.id}/${day.value}/${item.id}: weekly prompt omits sound recall`);
      }
      counts.push({cycle: cycle.id, day: day.value, slides: plan.slides.length});
    }
    return {errors, counts};
  });
  expect(result.errors).toEqual([]);
  expect(result.counts).toHaveLength(135);
  await fs.mkdir(artifacts, {recursive: true});
  await fs.writeFile(`${artifacts}/all-daily-plan-coverage.json`, JSON.stringify(result, null, 2));
});

test('downloaded PowerPoint contains offline pictures, audio, links, all rounds and hidden branches', async ({page}) => {
  test.setTimeout(180000);
  await page.goto('/preview/teacher-a11y.html?surface=present');
  await page.getByLabel('Cycle', {exact:true}).selectOption('cycle-9');
  await page.getByLabel('Day', {exact:true}).selectOption('friday');
  const started = Date.now();
  const downloadEvent = page.waitForEvent('download', {timeout:150000});
  await page.getByRole('button', {name:'Download PowerPoint', exact:true}).click();
  await expect(page.getByRole('button', {name:'Preparing PowerPoint…', exact:true})).toBeDisabled();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('Literacy-Guide-cycle-9-friday.pptx');
  await fs.mkdir(artifacts, {recursive:true});
  const path = `${artifacts}/${download.suggestedFilename()}`;
  await download.saveAs(path);
  const bytes = await fs.readFile(path), zip = await JSZip.loadAsync(bytes);
  const slides = Object.keys(zip.files).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name));
  expect(slides.length).toBeGreaterThan(300);
  expect(bytes.length).toBeLessThan(30_000_000);
  const xmls = await Promise.all(slides.map(name => zip.file(name).async('string')));
  checkPictureLayout(xmls);
  expect(xmls.filter(xml => /show="0"/.test(xml)).length).toBeGreaterThan(250);
  const storySlides = xmls.filter(xml => /descr="Cycle Shorts · (?:Sunny Meadow Farm|Question)/.test(xml));
  // One story, then three questions with recall, choices and four feedback states.
  expect(storySlides).toHaveLength(19);
  expect(storySlides.filter(xml => xml.includes('descr="Show choices"'))).toHaveLength(3);
  expect(xmls.some(xml => xml.includes('descr="Skip extras"'))).toBe(true);
  expect(xmls.some(xml => xml.includes('descr="Extra practice"'))).toBe(true);
  expect(xmls[0]).toContain('descr="Full lesson · about');
  expect(storySlides.every(xml => xml.includes('descr="A Quilt for Splashy"'))).toBe(true);
  const weeklyReview = xmls.filter(xml => xml.includes('descr="Our week · Monday to Thursday"'));
  expect(weeklyReview).toHaveLength(5);
  expect(weeklyReview.every(xml => xml.includes('descr="Say the sounds and read the words from this week."'))).toBe(true);
  expect(xmls.some(xml => xml.includes('descr="Weekly round-up"') && xml.includes('descr="he me she"'))).toBe(true);
  const media = Object.keys(zip.files).filter(name => /^ppt\/media\//.test(name) && !zip.files[name].dir);
  expect(media.some(name => name.endsWith('.mp3'))).toBe(true);
  // The same linked navigation label appears on hundreds of slides. Inspect
  // its own PNG header to catch a regression to full-size RGBA lettering.
  const label = xmls[0].match(/<p:pic>[\s\S]*?<\/p:pic>/g).find(picture => picture.includes('descr="Slides"'));
  const labelId = /r:embed="([^"]+)"/.exec(label)[1];
  const slideRels = await zip.file('ppt/slides/_rels/slide1.xml.rels').async('string');
  const target = slideRels.match(/<Relationship\s[^>]+>/g).find(rel => rel.includes(`Id="${labelId}"`));
  const mediaPath = /Target="\.\.\/([^"]+)"/.exec(target)[1];
  const labelPng = await zip.file(`ppt/${mediaPath}`).async('uint8array');
  expect(labelPng[25]).toBe(3); // IHDR color type: indexed PNG.
  const rels = await Promise.all(Object.keys(zip.files).filter(name => /ppt\/slides\/_rels\/.*\.rels$/.test(name)).map(name => zip.file(name).async('string')));
  expect(rels.join('')).not.toMatch(/TargetMode="External"/);
  expect(rels.join('')).toContain('/relationships/slide');
  expect(rels.join('')).toContain('/relationships/audio');
  for (const xml of xmls) {
    const ids = [...xml.matchAll(/<p:cNvPr id="(\d+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    if (xml.includes('a:audioFile')) {
      expect(xml).toContain('<p:audio>');
      expect(xml).toContain('presetClass="mediacall"');
      expect(xml).not.toContain('a:videoFile');
    }
  }
  await expect(page.getByRole('status')).toContainText('PowerPoint downloaded');
  await fs.writeFile(`${artifacts}/download-evidence.json`, JSON.stringify({bytes:bytes.length, elapsedMs:Date.now()-started, slideCount:slides.length, hiddenSlides:xmls.filter(xml => /show="0"/.test(xml)).length, mediaFiles:media.length}, null, 2));
  await page.screenshot({path:`${artifacts}/download-complete.png`, fullPage:true});
});

test('a lesson with letter formation downloads under the production image and connection policy', async ({page}) => {
  test.setTimeout(60000);
  const config = JSON.parse(await fs.readFile(new URL('../../config/vercel-base.json', import.meta.url), 'utf8'));
  const policy = config.headers.find(rule => rule.source === '/(.*)').headers
    .find(header => header.key === 'Content-Security-Policy').value;
  // Apply the production media directives while letting the preview load Vite's development scripts.
  const mediaPolicy = policy.split(';').map(directive => directive.trim())
    .filter(directive => /^(img-src|connect-src) /.test(directive)).join('; ');
  await page.route(url => url.pathname === '/preview/teacher-a11y.html', async route => {
    const response = await route.fetch();
    await route.fulfill({response, headers: {...response.headers(), 'content-security-policy': mediaPolicy}});
  });
  await page.goto('/preview/teacher-a11y.html?surface=present');
  await page.getByLabel('Cycle', {exact:true}).selectOption('cycle-13');
  await page.getByLabel('Day', {exact:true}).selectOption('thursday');
  const [download] = await Promise.all([
    page.waitForEvent('download', {timeout:45000}),
    (async () => {
      await page.getByRole('button', {name:'Download PowerPoint', exact:true}).click();
      const status = page.getByRole('status');
      await expect(status).toHaveText(/PowerPoint downloaded|Failed to fetch/, {timeout:40000});
      await expect(status).toContainText('PowerPoint downloaded', {timeout:1000});
    })()
  ]);
  expect(download.suggestedFilename()).toBe('Literacy-Guide-cycle-13-thursday.pptx');
  const zip = await JSZip.loadAsync(await fs.readFile(await download.path()));
  const types = await zip.file('[Content_Types].xml').async('string');
  const missingParts = [...types.matchAll(/<Override PartName="\/([^"]+)"/g)]
    .map(match => match[1]).filter(part => !zip.file(part));
  expect(missingParts).toEqual([]);
  const slides = zip.file(/^ppt\/slides\/slide\d+\.xml$/);
  const xmls = await Promise.all(slides.map(slide => slide.async('string')));
  checkPictureLayout(xmls);
  expect(xmls.every(xml => !xml.includes('r:id=""'))).toBe(true);
  const picture = xmls.flatMap(xml => xml.match(/<p:pic>[\s\S]*?<\/p:pic>/g) || [])
    .find(xml => xml.includes('descr="Formation model for K"'));
  expect(picture).toBeDefined();
  const x = Number(/<a:off x="(\d+)"/.exec(picture)[1]);
  const width = Number(/<a:ext cx="(\d+)"/.exec(picture)[1]);
  const presentation = await zip.file('ppt/presentation.xml').async('string');
  const slideWidth = Number(/<p:sldSz cx="(\d+)"/.exec(presentation)[1]);
  expect(Math.abs(x + width / 2 - slideWidth / 2)).toBeLessThan(2);
});

test('failed required media offers retry without downloading an incomplete deck', async ({page}) => {
  await page.goto('/preview/teacher-a11y.html?surface=present');
  await page.getByLabel('Cycle', {exact:true}).selectOption('cycle-1');
  await page.getByLabel('Day', {exact:true}).selectOption('monday');
  await page.route('**/*.mp3*', route => route.fulfill({status:404, contentType:'text/plain',body:'not found'}));
  let downloaded = false;page.on('download', () => {downloaded = true;});
  await page.getByRole('button', {name:'Download PowerPoint', exact:true}).click();
  await expect(page.getByRole('status')).toContainText('could not download');
  await expect(page.getByRole('button', {name:'Download PowerPoint', exact:true})).toBeEnabled();
  expect(downloaded).toBe(false);
});
