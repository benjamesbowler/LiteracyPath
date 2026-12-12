import { test, expect } from '@playwright/test';

test('a matched letter opens a taught word with the same letter',async({page})=>{
  test.setTimeout(90000);
  await page.goto('/preview/child-surfaces.html?surface=adventure-map&quest=cycle-2&station=letters');
  const station=page.locator('[data-mechanic-stage="letter-press"]');
  const bar=page.getByRole('progressbar',{name:'Station progress'});
  const length=Number(await bar.getAttribute('aria-valuemax'));
  const matched=new Set();
  for(let i=0;i<length;i++){
    const model=await station.locator('.am-code-sign-slot strong').first().textContent();
    matched.add(model.toLowerCase());
    const partner=model===model.toUpperCase()?model.toLowerCase():model.toUpperCase();
    await station.getByRole('button',{name:partner,exact:true}).click();
    if(i+1<length) await expect(bar).toHaveAttribute('aria-valuenow',String(i+1));
  }
  const route=page.getByRole('button',{name:/Use . in a word/});
  await expect(route).toBeVisible();
  expect(matched.has((await route.innerText()).split(' ')[1])).toBe(true);
  await route.click();
  await expect(page.locator('[data-quest-view="round"]')).toHaveAttribute('data-round-type',/missingLetter|sceneHunt/);
});
