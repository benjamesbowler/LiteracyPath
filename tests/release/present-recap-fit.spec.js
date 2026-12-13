import {test, expect} from '@playwright/test';
import {buildCyclePresentation, PRESENTATION_DAYS} from '../../src/utils/present/presentationBuilder.js';

// Inspect the viewport BEFORE Playwright has a chance to scroll a clipped
// button into view. Walking the carousel matters: the opening card may fit.
test('every daily recap and language turn fits the projector with accessible controls', async ({page}) => {
  test.setTimeout(600000);
  await page.setViewportSize({width:1920, height:1080});
  let html;
  await page.route('**/present-recap-fit', route => route.fulfill({contentType:'text/html', body:html}));
  await page.addInitScript(() => { document.documentElement.requestFullscreen = undefined; });
  const totals = {lessons:0, cards:0, labels:0, language:0};
  for (let cycle=1; cycle<=27; cycle++) {
    for (const {value:day} of PRESENTATION_DAYS) {
      const lesson = buildCyclePresentation('cycle-'+cycle,{day});
      html = lesson.html;
      const expected = lesson.manifest.slides.flatMap(slide => slide.reviewItems || []);
      await page.goto('/present-recap-fit', {waitUntil:'domcontentloaded'});
      const result = await page.evaluate(async () => {
        const errors = [];
        let cards=0, labels=0, language=0;
        document.getElementById('startBtn').click();
        await document.fonts.ready;
        const slides = [...document.querySelectorAll('.slide')];
        function inspect(slide, step) {
          const bounds = slide.getBoundingClientRect();
          for (const node of slide.querySelectorAll('button,img,figcaption,p,.p-review-focus,small')) {
            if (!node.getClientRects().length || getComputedStyle(node).visibility==='hidden') continue;
            const box = node.getBoundingClientRect();
            const outside = box.left<bounds.left-2 || box.right>bounds.right+2 ||
              box.top<bounds.top-2 || box.bottom>bounds.bottom+2;
            const blocked = node.matches('button:enabled') &&
              document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)?.closest('button')!==node;
            if (outside || blocked) errors.push({step, name:node.tagName, text:node.textContent, outside, blocked});
          }
        }
        for (const [index,slide] of slides.entries()) {
          const group = slide.querySelector('[data-review-carousel]');
          if (!group && !slide.matches('.p-language')) continue;
          document.getElementById('overview-toggle').click();
          document.querySelector('[data-go-slide="'+index+'"]').click();
          if (!slide.classList.contains('active')) throw Error('Slide '+index+' did not open');
          if (group) {
            const items = JSON.parse(group.dataset.reviewItems);
            for (const [n,item] of items.entries()) {
              const focus = group.querySelector('.p-review-focus');
              if (focus.textContent!==item.text) throw Error('Recap order changed for '+item.text);
              if (item.text.includes(' · ')) {
                labels++;
                if (focus.querySelector('small')?.innerText!==item.text.split(' · ')[1]) throw Error(item.text);
              }
              const next = group.querySelector('[data-review-next]');
              if (next.disabled!==(n===items.length-1) || group.querySelector('[data-review-prev]').disabled!==(n===0))
                throw Error('Incorrect navigation for '+item.text);
              inspect(slide, item.text);
              cards++;
              if (!next.disabled) next.click();
            }
          } else {
            await slide.querySelector('img').decode();
            inspect(slide,'prompt');
            for (const correct of [false,true]) {
              const button = slide.querySelector('[data-language-correct="'+correct+'"]');
              button.click();
              if (!slide.querySelector('[data-language-feedback]').textContent.includes(button.dataset.languageExplanation))
                throw Error('Missing explanation for '+button.textContent);
              inspect(slide, correct?'correct':'retry');
            }
            language++;
          }
        }
        return {cards,labels,language,errors};
      });
      expect(result.errors, 'Cycle '+cycle+' '+day).toEqual([]);
      expect(result.cards).toBe(expected.length);
      expect(result.labels).toBe(expected.filter(card => card.text.includes(' · ')).length);
      totals.cards+=result.cards;
      totals.labels+=result.labels;
      totals.language+=result.language;
      totals.lessons++;
    }
  }
  expect(totals.lessons).toBe(135);
  expect(totals.cards).toBeGreaterThan(0);
  expect(totals.labels).toBeGreaterThan(0);
  expect(totals.language).toBe(324);
  console.log('Rendered lesson counts',totals);
  await test.info().attach('Rendered lesson counts',{body:JSON.stringify(totals),contentType:'application/json'});
});
