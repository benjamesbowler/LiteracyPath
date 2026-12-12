import { test, expect } from '@playwright/test';

const button = (page, name) => page.getByRole('button',{name,exact:true});
async function start(page,id,selector) {
  await page.locator('[data-stop="'+id+'"]').click();
  const resume = button(page,'Continue');
  await expect(page.locator(selector).or(resume).first()).toBeVisible({timeout:30000});
  if (await resume.isVisible()) await resume.click();
  await expect(page.locator(selector)).toBeVisible({timeout:30000});
}
async function leave(page,n) {
  await page.locator('.lg-game-close').click();
  await button(page,'Leave').click();
  await expect(page.locator('.pt-mission')).toContainText(n+' of 4');
}
test('a small phone offers two ways to use the same sound without changing progress',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await page.goto('/preview/child-surfaces.html?surface=arcade');
  await page.locator('.lg-picnic-link').click();
  await button(page,'More ways to play').click();
  const practice=page.locator('.pt-practice');
  const letter=(await practice.locator('h3').innerText()).slice(-2,-1);
  const choices=practice.locator('.pt-choice');
  const chosen=(await choices.allInnerTexts()).find(w=>w.startsWith(letter));
  await button(page,chosen).click();
  await expect(button(page,'Another pair')).toBeVisible();
  await button(page,'Build a word').click();
  await expect(practice.locator('h3')).toContainText(chosen);
  await button(page,letter).click();
  await expect(page.locator('.pt-tiles')).toHaveText(chosen);
  expect(await page.locator('.picnic-trip').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
});

test('My trip reads each saved stop, including undo, and returns to free play',async({page},info)=>{
  test.setTimeout(160000);
  await page.setViewportSize({width:1024,height:768});
  await page.addInitScript(()=>{
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type.includes('webgl') ? null : get.call(this,type,...args);
    };
  });
  await page.goto('/preview/child-surfaces.html?surface=arcade&preserveSkills=1');
  await page.locator('.lg-picnic-link').click();
  await start(page,'letter-garden','.pb-garden');
  const garden=page.locator('.pb-garden');
  const letter = await garden.evaluate(el=>el.dataset.target[el.dataset.changeIndex]);
  await page.locator('[data-seed="'+letter+'"]').click();
  await expect(garden).toHaveAttribute('data-aw-index','1',{timeout:15000});
  await leave(page,1);
  await start(page,'burrow-builders','.burrow-builders');
  const overhead=async()=>{
    await button(page,'Open island tools').click();
    await button(page,'Open overhead accessible build view').click();
  };
  const bridge=async()=>{
    await button(page,'Build with Bridge').click();
    await overhead();
    await page.getByRole('button',{name:/^Cell 6, 6, stream/}).click();
    await button(page,'Place selected building piece').click();
    await expect(page.locator('.burrow-builders__cue')).toContainText('Your train can cross!');
  };
  await bridge();
  await leave(page,2);
  await expect(page.locator('.pt-view')).toHaveAttribute('data-crossing','true');
  await start(page,'burrow-builders','.burrow-builders');
  await button(page,'Undo this edit').click();
  await leave(page,1);
  await start(page,'burrow-builders','.burrow-builders');
  await bridge();
  await leave(page,2);
  await start(page,'sentence-express','.sx-stage');
  const words=(await page.locator('.sx-target').innerText()).match(/[A-Za-z']+/g);
  for (const word of words) await button(page,'couple '+word).first().click();
  await page.getByRole('button',{name:/Send the train!/}).click();
  await expect(page.locator('.sx-crossing')).toBeAttached();
  await expect(page.locator('.sx-map')).toBeVisible();
  await page.waitForTimeout(860);
  await page.screenshot({path:info.outputPath('crossing.png')});
  await expect(page.locator('.sx-stage')).toHaveAttribute('data-phase','shunt',{timeout:20000});
  await leave(page,3);
  await start(page,'lantern-lagoon','.lantern-lagoon');
  const sentence=await page.locator('.lantern-sentence').innerText();
  await button(page,sentence).click();
  await expect(page.locator('.lantern-lagoon')).toHaveAttribute('data-round','1',{timeout:15000});
  await leave(page,4);
  await page.reload();
  await page.locator('.lg-picnic-link').click();
  await expect(page.locator('.pt-mission')).toContainText('4 of 4');
  await expect(page.locator('.pt-train')).toHaveAttribute('data-running','true');
  await page.waitForTimeout(2850);
  await page.screenshot({path:info.outputPath('picnic.png')});
  await button(page,'Set up the picnic').click();
  await button(page,'Put the map beside the mat').click();
  await expect(page.locator('.pt-set [role=status]')).toContainText('Look again');
  await button(page,'Put the map on the mat').click();
  await button(page,'Next message').click();
  await button(page,'Put the hat on the log').click();
  await expect(page.locator('.pt-set [role=status]')).toContainText('That matches!');
  await page.keyboard.press('Escape');
  await expect(page.locator('.lg-picnic-link')).toBeFocused();
});
