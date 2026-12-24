import { test, expect } from '@playwright/test';
import { campaignStorageKey } from '../../src/features/soundSeekers/v3/campaignStorage.js';

if (process.platform === 'darwin') test.use({ channel:'chromium' });
test.use({ hasTouch:true, viewport:{width:1024,height:768} });

test('Bouncy can find a whole tune, pause, restore it and meet a Pal without earning reading results',async ({page},info) => {
  test.setTimeout(200_000);
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  const scope='song-'+info.project.name;
  const key=campaignStorageKey('sound-seekers-preview:rounded:'+scope);
  const load=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const button=name=>page.getByRole('button',{name,exact:true});
  const canvas=page.locator('.rc-landscape canvas');
  const ready=async resume=>{
    await page.goto('/preview/rounded-campaign.html?stage=meadow-01&scope='+scope+(resume?'&resume=1&simple=1':'&sound=1&motion=1'));
    await page.locator('.rc-title .rc-primary').click();
    await expect(page.locator('.rc-game')).toHaveAttribute('data-scene-ready','true',{timeout:30000});
  };
  await ready(false);
  const before=await load();
  const find=button('Find a music note');
  for(let i=0;i<8;i++){
    if(i===1) await page.keyboard.press('n');
    else await find.tap();
    await expect.poll(async()=>Object.keys((await load()).campaign.gameDiscoveries).filter(id=>id.includes(':note-')).length,{timeout:30000}).toBe(i+1);
    await expect(canvas).toHaveAttribute('data-song-notes',String(i+1));
    await expect(canvas).toHaveAttribute('data-navigation','');
    if(i<3) await expect(canvas).toHaveAttribute('data-player-on-spring','true');
    if(i===2) {
      await page.screenshot({path:info.outputPath('stones.png')});
      await button('Pause').tap();
      await expect(canvas).toHaveAttribute('data-paused','true');
      await button('Keep playing').tap();
    }
    if(i===4) {
      await ready(true);
      await expect(canvas).toHaveAttribute('data-song-notes','5');
      await find.tap();
      await expect(canvas).toHaveAttribute('data-navigation','song');
      await button('Stop walking').tap();
      await expect(canvas).toHaveAttribute('data-navigation','');
      await expect(canvas).toHaveAttribute('data-song-notes','5');
    }
  }
  await button('Play the tune again').tap();
  await page.screenshot({path:info.outputPath('butterfly.png')});
  await ready(true);
  await expect(button('Play the tune again')).toBeVisible();
  const after=await load();
  expect(after.evidence).toEqual(before.evidence);
  expect(after.campaign.completedMissions).toEqual(before.campaign.completedMissions);
  expect(after.campaign.activeMissionId).toBeNull();
  for(let index=0;index<8;index++) expect(after.campaign.gameDiscoveries['meadow-01:note-'+index]).toMatchObject({narrativeOnly:true,kind:'song'});
  await button('Walk to Muddy').tap();
  await expect(button('Help Muddy')).toBeVisible({timeout:30000});
  expect(errors).toEqual([]);
});
