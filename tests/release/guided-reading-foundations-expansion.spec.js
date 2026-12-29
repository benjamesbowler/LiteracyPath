import { expect, test } from '@playwright/test';
import { GUIDED_READING_NEXT_STEPS_BOOKS as next } from '../../src/data/guidedReadingNextStepsBooks.js';
import { GUIDED_READING_BRIGHT_IDEAS_BOOKS as bright } from '../../src/data/guidedReadingBrightIdeasBooks.js';
import { getRuntimeGuidedReadingBooks } from '../../src/utils/guidedReading/runtimeBooks.js';
import { getGuidedReadingPageAudioPath, getGuidedReadingWordProductionAudioPath } from '../../src/utils/guidedReading/readAloudPolicy.js';
import { declaredNextStepsLessons } from '../../src/data/nextStepsPhonicsLessons.js';
import { guidedReadingBookModeLabel } from '../../src/policy/guidedReadingCatalogPolicy.js';
import { getBookTextAnalysis, appReadingLevelLabel } from '../../src/utils/guidedReading/bookTextAnalysis.js';
import { expectGuidedReadingPageImage, expectPrintedWordsVisible } from './helpers/guidedReadingGeometry.js';
import { readBookShelf } from './helpers/bookShelf.js';

const all = [...next, ...bright];
const runtimeById = new Map(getRuntimeGuidedReadingBooks().map(book => [book.id, book]));
const street = runtimeById.get('bright-ideas-20');
const selectedIds = process.env.LP_FOUNDATIONS_BOOK_IDS?.split(',').filter(Boolean);
if (selectedIds?.some(id => !all.some(book => book.id === id))) throw Error('Unknown LP_FOUNDATIONS_BOOK_IDS value');
const books = selectedIds ? all.filter(book => selectedIds.includes(book.id)) : all;
const words = text => String(text).match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || [];
const sizes = [{width:768,height:1024},{width:320,height:568}];
// Normal motion is deliberate: reduced motion masks inherited font-size
// transitions and can make synchronous text fitting falsely appear correct.

// Exercise the normal-motion path too: a completed narration and a fresh
// word-help panel can change the fitted type after the initial page layout.
for (const reducedMotion of ['no-preference','reduce']) for (const narrate of [false,true]) {
  test(`teacher phone print remains fitted after ${narrate ? 'completed narration' : 'page change'} and word help (${reducedMotion})`, async({page},info)=>{
    await page.setViewportSize({width:320,height:568});
    await page.emulateMedia({reducedMotion});
    await page.addInitScript(observeRealAudio);
    await page.goto('/preview/guided-reading-preview.html?book=bright-ideas-20&mode=class&audience-actions&assignment');
    await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('.app.teacher-child-preview')).toHaveCount(1);
    const reader=page.locator('.guided-reader-shell');
    const card=reader.locator(':scope > .guided-reader-card');
    await card.scrollIntoViewIfNeeded();
    await expectPrintedWordsVisible(reader);
    if(narrate){
      await reader.getByRole('button',{name:'Read page',exact:true}).click();
      const source=getGuidedReadingPageAudioPath(street.pages[0]);
      await expectAudioStarted(page,source);
      await expect.poll(()=>page.evaluate(path=>window.__foundationsAudio.some(audio=>new URL(audio.currentSrc||audio.src).pathname===path&&audio.ended),source.split('?')[0]),{timeout:90_000}).toBe(true);
      await expect(reader.getByRole('button',{name:'Read page',exact:true})).toBeVisible();
    }
    await reader.getByRole('button',{name:'Next page',exact:true}).click();
    await expect(reader.getByRole('status',{name:'Reading progress'})).toHaveText('Page 2 of 12');
    await card.scrollIntoViewIfNeeded();
    await expectPrintedWordsVisible(reader);
    const word=reader.getByRole('button',{name:'Get reading help for different',exact:true}).first();
    await word.click();
    await expect(reader.locator('.guided-decoding-support')).toContainText('Reading help 1 of 3');
    const wordSource=getGuidedReadingWordProductionAudioPath('different',{bookId:street.id,page:street.pages[1]});
    await expectAudioStarted(page,wordSource);
    await expect.poll(()=>page.evaluate(path=>window.__foundationsAudio.some(audio=>new URL(audio.currentSrc||audio.src).pathname===path&&audio.ended),wordSource.split('?')[0])).toBe(true);
    await card.scrollIntoViewIfNeeded();
    await expectPrintedWordsVisible(reader);
    await page.screenshot({path:info.outputPath('normal-motion-page02-help.png')});
    expect(await page.evaluate(()=>window.__guidedReadingPreviewRecords)).toEqual({});
  });
}

// Match the production Books-library mount: class mode, all three audience
// actions, an optional teaching guide, and no selected learner or saved record.
for (const viewport of [{width:1470,height:830},{width:1024,height:768},{width:768,height:1024},{width:320,height:568}]) {
  for (const bookId of ['gr-a-26','small-steps-01','next-steps-04','bright-ideas-18','bright-ideas-20']) {
    test(`teacher audience preview ${bookId} stays visible at ${viewport.width}x${viewport.height}`, async ({page},info) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.goto(`/preview/guided-reading-preview.html?book=${bookId}&mode=class&audience-actions&assignment`);
      const reader=page.locator('.guided-reader-shell');
      const card=reader.locator(':scope > .guided-reader-card');
      const book=getRuntimeGuidedReadingBooks().find(row=>row.id===bookId);
      let expectedPageIndex=0;
      await expect(reader).toHaveClass(/picture-book/);
      await expect(reader).not.toHaveClass(/fullscreen/);
      const audience=reader.getByRole('region',{name:'Use this book'});
      for(const label of ['Read with a student','Read together','Assign independently']) {
        const button=audience.getByRole('button',{name:label,exact:true});
        await expect(button).toBeInViewport();
        expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      const guide=reader.locator(':scope > .guided-book-analysis-detail');
      await expect(guide).toHaveCount(bookId==='gr-a-26'?0:1);
      const image=reader.locator('.guided-page-image');
      await expect.poll(()=>image.evaluate(node=>node.complete&&node.naturalWidth>0)).toBe(true);
      // A collapsed preview must show a real part of the illustration before
      // scrolling; teachers must not arrive at a blank book stage again.
      await expect.poll(()=>image.evaluate(node=>{
        const r=node.getBoundingClientRect();
        return Math.min(innerHeight,r.bottom)-Math.max(0,r.top);
      })).toBeGreaterThan(40);
      await page.screenshot({path:info.outputPath('audience-preview-initial.png')});
      const checkVisiblePage=async()=>{
        // A small teacher screen scrolls its auxiliary controls above the
        // intact reader. This never scrolls or hides individual printed words.
        await card.scrollIntoViewIfNeeded();
        // Progress updates before the old page's normal-motion exit finishes.
        // Wait for the actual current manuscript and image, not only its label.
        await expect.poll(async()=>words(await reader.locator('.guided-page-text').innerText())).toEqual(words(book.pages[expectedPageIndex].text));
        await expectGuidedReadingPageImage(image, book.pages[expectedPageIndex].image);
        await expect(reader.locator('.guided-page-text')).toHaveClass(/is-ready/);
        await expect.poll(async()=> (await image.boundingBox()).height).toBeGreaterThanOrEqual(72);
        await expectPrintedWordsVisible(reader);
        const box=await image.boundingBox();
        expect(box.y).toBeGreaterThanOrEqual(-1);
        expect(box.y+box.height).toBeLessThanOrEqual(viewport.height+1);
        for(const control of [reader.getByRole('button',{name:'Read page',exact:true}),reader.getByRole('button',{name:'Next page',exact:true})]) {
          await expect(control).toBeInViewport({ratio:1});
          const bounds=await control.boundingBox();
          expect(bounds.width).toBeGreaterThanOrEqual(56);
          expect(bounds.height).toBeGreaterThanOrEqual(56);
        }
      };
      await checkVisiblePage();
      await page.screenshot({path:info.outputPath('audience-preview-page-01.png')});
      if(await guide.count()) {
        await guide.locator('summary').click();
        await expect(guide).toHaveAttribute('open','');
        // Every routine paragraph is reachable inside its bounded scroll area.
        await guide.locator('p').last().scrollIntoViewIfNeeded();
        await expect(guide.locator('p').last()).toBeInViewport();
        expect((await guide.boundingBox()).height).toBeLessThanOrEqual(Math.min(240,viewport.height*.28)+1);
        await page.screenshot({path:info.outputPath('audience-preview-routine-expanded.png')});
        await checkVisiblePage();
        await page.screenshot({path:info.outputPath('audience-preview-guide-open.png')});
      }
      await reader.getByRole('button',{name:'Next page',exact:true}).click();
      await expect(reader.getByRole('status',{name:'Reading progress'})).toHaveText(/Page 2 of/);
      expectedPageIndex=1;
      await checkVisiblePage();
      // A repeated word changes its accessible name while loading. Keep the
      // last printed occurrence throughout the help sequence.
      const word=reader.locator('.guided-page-text .guided-word').last();
      await expect(word).toHaveAccessibleName(`Get reading help for ${words(book.pages[expectedPageIndex].text).at(-1)}`);
      for(let stage=1;stage<=3;stage++) {
        await word.click();
        await expect(reader.locator('.guided-decoding-support')).toContainText(`Reading help ${stage} of 3`);
        await checkVisiblePage();
        if(stage===2) await page.screenshot({path:info.outputPath('audience-preview-page-02-spelling.png')});
      }
      await page.screenshot({path:info.outputPath('audience-preview-page-02-help.png')});
      if(await guide.count()) {
        await guide.locator('summary').click();
        await expect(guide).not.toHaveAttribute('open','');
        await checkVisiblePage();
      }
      expect(await page.evaluate(()=>window.__guidedReadingPreviewRecords)).toEqual({});
      for(const [label,key] of [['Read with a student','__guidedReadingStudentBookId'],['Read together','__guidedReadingTogetherBookId'],['Assign independently','__guidedReadingAssignedBookId']]) {
        await audience.getByRole('button',{name:label,exact:true}).click();
        expect(await page.evaluate(name=>window[name],key)).toBe(bookId);
      }
      expect(await page.evaluate(()=>window.__guidedReadingPreviewRecords)).toEqual({});
    });
  }
}

function observeRealAudio() {
  window.__foundationsAudio = [];
  const original = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(...args) {
    window.__foundationsAudio.push(this);
    return original.apply(this,args);
  };
}
async function expectAudioStarted(page, source) {
  expect(source).toBeTruthy();
  const target = source.split('?')[0];
  await expect.poll(() => page.evaluate(path => window.__foundationsAudio.some(audio =>
    new URL(audio.currentSrc || audio.src).pathname === path && audio.currentTime > 0 && !audio.error
  ),target)).toBe(true);
}

test('the complete fifty-book expansion is active with current generated app levels', () => {
  const live = getRuntimeGuidedReadingBooks();
  for (const book of all) {
    const current = live.find(row => row.id === book.id);
    expect(current, `${book.id} must be active; preview fallback is not acceptance`).toBeTruthy();
    expect(current.pages.map(page=>page.text)).toEqual(book.pages.map(page=>page.text));
    expect(getBookTextAnalysis(current).appReadingLevel).toBe(book.appLevel);
  }
});

for (const size of sizes) for (const book of books) {
  test(`${book.id} all pages, real audio, word help and completion ${size.width}x${size.height}`, async ({page},info) => {
    test.setTimeout(180_000);
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.setViewportSize(size);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.addInitScript(observeRealAudio);
    await page.goto(`/preview/guided-reading-preview.html?book=${book.id}`);
    const reader = page.getByRole('region',{name:`${book.title} full-screen reader`});
    await expect(reader).toBeVisible();
    await expect(reader.locator('[data-foundations-guide],[data-decodable-guide]')).toHaveCount(0);
    await expect(reader.getByText('Discuss this book',{exact:true})).toHaveCount(0);
    for (const [index, readingPage] of book.pages.entries()) {
      const progress = reader.getByRole('status',{name:'Reading progress'});
      await expect(progress).toHaveText(`Page ${index+1} of ${book.pages.length}`);
      const text = reader.locator('.guided-page-text');
      await expect(text).toHaveClass(/is-ready/);
      await expect.poll(async()=>words(await text.innerText())).toEqual(words(readingPage.text));
      const image = reader.locator('.guided-page-image');
      await expectGuidedReadingPageImage(image, readingPage.image);
      await expect.poll(()=>image.evaluate(node=>node.complete && node.naturalWidth===1536 && node.naturalHeight===1024)).toBe(true);
      await expect(image).toHaveAttribute('alt',readingPage.imageAlt);
      const layout = await reader.evaluate(element=>{
        const text=element.querySelector('.guided-page-text');
        const image=element.querySelector('.guided-page-image');
        const controls=[...element.querySelectorAll('.guided-transport button')].filter(node=>{
          const r=node.getBoundingClientRect();const s=getComputedStyle(node);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden';
        }).map(node=>{const r=node.getBoundingClientRect();return{label:node.getAttribute('aria-label')||node.textContent,width:r.width,height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom};});
        const wordFont=Math.min(...[...text.querySelectorAll('.guided-word')].map(word=>parseFloat(getComputedStyle(word).fontSize)));
        return {overflowX:document.documentElement.scrollWidth>innerWidth,textOverflow:text.scrollHeight>text.clientHeight+1,imageFit:getComputedStyle(image).objectFit,font:parseFloat(getComputedStyle(text).fontSize),wordFont,controls};
      });
      expect(layout.overflowX).toBe(false);expect(layout.textOverflow).toBe(false);
      expect(layout.imageFit).toBe('contain');expect(layout.font).toBeGreaterThanOrEqual(18);
      expect(layout.wordFont).toBeGreaterThanOrEqual(18);
      for(const control of layout.controls){
        expect(control.left,control.label).toBeGreaterThanOrEqual(0);expect(control.top,control.label).toBeGreaterThanOrEqual(0);
        expect(control.right,control.label).toBeLessThanOrEqual(size.width+0.5);expect(control.bottom,control.label).toBeLessThanOrEqual(size.height+0.5);
        expect(control.width,control.label).toBeGreaterThanOrEqual(56);expect(control.height,control.label).toBeGreaterThanOrEqual(56);
      }
      // Real HTML media playback is observed, never stubbed to resolve.
      await page.evaluate(()=>{window.__foundationsAudio=[];});
      await reader.getByRole('button',{name:'Hear this page',exact:true}).click();
      const livePage = runtimeById.get(book.id).pages[index];
      expect(livePage.text).toBe(readingPage.text);
      await expectAudioStarted(page,getGuidedReadingPageAudioPath(livePage));
      const word = words(readingPage.text).at(-1);
      await page.evaluate(()=>{window.__foundationsAudio=[];});
      await reader.getByRole('button',{name:`Get reading help for ${word}`,exact:true}).last().click();
      await expectAudioStarted(page,getGuidedReadingWordProductionAudioPath(word,{bookId:book.id,page:livePage}));
      await expectPrintedWordsVisible(reader);
      await page.screenshot({path:info.outputPath(`page-${String(index+1).padStart(2,'0')}.png`)});
      if(index===0 && book.pages.length>1){
        await page.keyboard.press('ArrowRight');await expect(progress).toHaveText(`Page 2 of ${book.pages.length}`);
        await page.keyboard.press('ArrowLeft');await expect(progress).toHaveText(`Page 1 of ${book.pages.length}`);
      }
      const forward=reader.getByRole('button',{name:index+1===book.pages.length?'Finish book':'Next page',exact:true});
      await expect(forward).toBeInViewport();await forward.click();
    }
    await expect(reader).not.toBeVisible();
    await expect.poll(()=>page.evaluate(id=>window.__guidedReadingPreviewRecords[id]?.completed,book.id)).toBe(true);
    await expect(page.getByRole('dialog',{name:/quiz|questions/i})).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

for (const book of books) test(`${book.id} actual teacher routine and visual discussion move`, async({page},info)=>{
  await page.setViewportSize(sizes[0]);
  await page.goto(`/preview/guided-reading-preview.html?book=${book.id}&mode=teacher&library`);
  await page.getByRole('searchbox').fill(words(book.pages[0].text).at(-1));
  const guide=page.locator(`[data-foundations-guide='${book.id}']`).first();
  await guide.getByText('Reading routine',{exact:true}).click();
  await expect(guide).toContainText(guidedReadingBookModeLabel(book));
  await expect(guide).toContainText(book.foundationsGuide.soundLetter.model);
  await expect(guide).toContainText(book.foundationsGuide.decoding.model);
  await expect(guide).toContainText(book.foundationsGuide.connectedReading);
  await expect(guide).toContainText(book.foundationsGuide.fluency);
  for(const lesson of declaredNextStepsLessons(book)){await expect(guide).toContainText(lesson.title);await expect(guide).toContainText(lesson.model);}
  for(const row of book.decodableScope?.exceptions||[]) await expect(guide).toContainText(row.word==='i'?'I':row.word);
  for(const row of book.foundationsGuide.languagePrep||[]) await expect(guide).toContainText(row.meaning);
  await expect(guide).toContainText(book.readingMode==='decodable'?"not this child's mastery":"does not make the whole book decodable");
  await guide.screenshot({path:info.outputPath('teacher-routine.png')});
  await guide.locator('xpath=ancestor::article').getByRole('button',{name:'Open Book',exact:true}).click();
  const reader=page.getByRole('region',{name:`${book.title} full-screen reader`});
  const discussion=reader.getByText('Discuss this book',{exact:true}).locator('..');
  await discussion.getByText('Discuss this book',{exact:true}).click();
  await expect(discussion).toContainText(book.discussion.oral.prompt);
  await expect(discussion).toContainText(book.discussion.visual.prompt);
  await discussion.getByRole('button',{name:`Look again at page ${book.discussion.visual.page}`}).click();
  await expect(reader.getByRole('status',{name:'Reading progress'})).toHaveText(`Page ${book.discussion.visual.page} of ${book.pages.length}`);
});

for(const [slug,title,collection] of [['next-steps','Next Steps',next],['bright-ideas','Bright Ideas',bright]]){
  test(`${title} child collection order and app-level filters`,async({page},info)=>{
    await page.setViewportSize(sizes[0]);
    await page.goto('/preview/child-surfaces.html?surface=reading-library');
    await page.getByRole('button',{name:'Find a book',exact:true}).click();
    await page.getByLabel('Friends or topic',{exact:true}).selectOption(slug);
    await page.getByRole('button',{name:'Back to shelf',exact:true}).click();
    await page.screenshot({path:info.outputPath('collection-order.png')});
    expect((await readBookShelf(page)).map(book=>book.id)).toEqual(collection.map(book=>book.id));
    for(const level of [...new Set(collection.map(book=>book.appLevel))]){
      await page.getByRole('navigation',{name:'Book levels'}).getByRole('button',{name:appReadingLevelLabel(level),exact:true}).click();
      const expected=collection.filter(book=>book.appLevel===level).map(book=>book.id);
      const choices=await readBookShelf(page);
      expect(choices.map(book=>book.id)).toEqual(expected);
      expect(choices.map(book=>book.level)).toEqual(expected.map(()=>level));
    }
  });
}

if (process.env.LP_FOUNDATIONS_STOOD_CACHE === '1') test('cache-addressed stood plays from its printed word in the real reader', async ({page},info) => {
  const book = all.find(book => book.id === 'bright-ideas-14');
  const index = book.pages.findIndex(readingPage => /\bstood\b/u.test(readingPage.text));
  expect(index).toBeGreaterThanOrEqual(0);
  await page.setViewportSize({width:320,height:568});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.addInitScript(observeRealAudio);
  await page.goto(`/preview/guided-reading-preview.html?book=${book.id}`);
  const reader = page.getByRole('region',{name:`${book.title} full-screen reader`});
  await expect(reader).toBeVisible();
  for(let current=0;current<index;current++) {
    await expect(reader.locator('.guided-page-text')).toHaveClass(/is-ready/);
    await reader.getByRole('button',{name:'Next page',exact:true}).click();
    await expect(reader.getByRole('status',{name:'Reading progress'})).toHaveText(`Page ${current+2} of ${book.pages.length}`);
  }
  const expected = getGuidedReadingWordProductionAudioPath('stood',{bookId:book.id,page:runtimeById.get(book.id).pages[index]});
  expect(expected).toBe('/audio/production/en-US/isolated_word/stood-de8407816c.mp3');
  await page.evaluate(()=>{window.__foundationsAudio=[];});
  await reader.getByRole('button',{name:'Get reading help for stood',exact:true}).click();
  await expectAudioStarted(page,expected);
  const played = await page.evaluate(()=>window.__foundationsAudio.map(audio=>({source:new URL(audio.currentSrc||audio.src).pathname,time:audio.currentTime,error:audio.error?.code||null})));
  await info.attach('stood-current-url-playback',{body:JSON.stringify({bookId:book.id,pageNumber:index+1,expected,played},null,2),contentType:'application/json'});
  await page.screenshot({path:info.outputPath('stood-word-help-current-url.png')});
});
