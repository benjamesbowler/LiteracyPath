import { expect, test } from '@playwright/test';
import { CAMPAIGN_PLAY } from '../../src/features/soundSeekers/rounded/campaignPlayfield.js';

if (process.platform === 'darwin') test.use({channel:'chromium'});
test.use({viewport:{width:1024,height:768},hasTouch:true});

test('tap the physical Pal, trade four musical jumps and use the same canvas for a lesson',async({page},info)=>{
  test.setTimeout(125000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/preview/rounded-campaign.html?stage=meadow-01&scope=duet&motion=1&sound=1');
  await page.locator('.rc-title .rc-primary').tap();
  const canvas=page.locator('.rc-landscape canvas');
  await expect(canvas).toHaveAttribute('data-resident-states',/muddy:attend/);
  await expect(page.locator('.rc-world-marker img')).toHaveCount(0);
  await canvas.evaluate(node=>node.dataset.testCanvas='original');
  await page.getByRole('button',{name:'Walk to Muddy: Listen at the Roots'}).tap();
  const meet=page.getByRole('button',{name:'Help Muddy',exact:true});
  await expect(meet).toBeVisible({timeout:32000});
  await expect(canvas).toHaveAttribute('data-navigation-arrived','true');
  await expect(canvas).toHaveAttribute('data-resident-states',/muddy:greet/);
  for(let pair=1;pair<=4;pair++) {
    await page.getByRole('button',{name:'Jump',exact:true}).tap();
    await expect(canvas).toHaveAttribute('data-duet-pairs',String(pair));
  }
  await expect(page.getByText('Duet complete!')).toBeVisible();
  await expect(canvas).toHaveAttribute('data-song-notes','0');
  await page.screenshot({path:info.outputPath('duet.png')});
  await meet.tap();
  const room=page.locator('.campaign-window');
  await expect(room.locator('canvas')).toHaveAttribute('data-test-canvas','original');
  await expect(page.locator('.campaign-playfield')).toHaveAttribute('data-depth','true');
  await expect(page.locator('.campaign-stage-hero')).toBeHidden();
  await expect(page.locator('[data-choice-id]').first()).toBeVisible({timeout:45000});
  await expect(room).toHaveAttribute('data-solids','2');
  await page.screenshot({path:info.outputPath('stones.png')});
  expect(errors).toEqual([]);
});

test('all twelve first decisions keep the rendered playfield aligned to native choices',async({page},info)=>{
  test.setTimeout(200000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/tests/fixtures/sound-seekers-playfields.html?depth=1');
  const actions=new Set();
  const fixture=['01-1','01-2','01-3','01-4','01-5','01-side-1','01-side-2','02-1','02-2','04-side-1','05-2','08-3'];
  for(const suffix of fixture) {
    const mission='meadow-'+suffix;
    await page.getByLabel('Synthetic mission').selectOption(mission);
    await page.getByRole('button',{name:'First decision',exact:true}).click();
    const field=page.locator('.campaign-playfield');
    await expect(field).toHaveAttribute('data-depth','true',{timeout:27000});
    const action=await field.getAttribute('data-play-action');
    actions.add(action);
    const controls=await field.locator('[data-choice-id]').count();
    expect(controls).toBeGreaterThan(0);
    const view=field.locator('.campaign-window');
    await expect(view).toHaveAttribute('data-solids',String(controls));
    if(!['search','route'].includes(action)) {
      await expect.poll(()=>field.locator('[data-choice-id] img[data-question-art]:not([data-sculpted=true])').count()).toBe(0);
    }
    for(const [width,height] of [[1024,768],[390,844]]){
      await page.setViewportSize({width,height});
      await expect.poll(()=>view.evaluate(el=>{
        const box=el.getBoundingClientRect(), surface=el.querySelector('canvas').getBoundingClientRect();
        return Math.max(Math.abs(box.width-surface.width),Math.abs(box.height-surface.height));
      })).toBeLessThan(2);
      await page.screenshot({path:info.outputPath(action+'-'+width+'.png')});
    }
  }
  expect(actions).toEqual(new Set(Object.values(CAMPAIGN_PLAY).map(play=>play.action)));
  expect(errors).toEqual([]);
});
