import { test, expect } from '@playwright/test';
import { HERO_RADIUS } from '../../src/features/soundSeekers/rounded/campaignBodies.js';
import { campaignStorageKey } from '../../src/features/soundSeekers/v3/campaignStorage.js';

if(process.platform==='darwin')test.use({channel:'chromium'});
test.use({viewport:{width:970,height:680}});
const action=(page,name)=>page.getByRole('button',{name,exact:true}).first();
async function start(page,scope,resume=false){
  await page.goto('/preview/rounded-campaign.html?stage=meadow-01&simple=1&scope='+scope+(resume?'&resume=1':''));
  await action(page,resume?'Back to Hollow Tree':'Start exploring').click();
  await expect(page.locator('[data-sound-seekers-game]')).toHaveAttribute('data-scene-ready','true',{timeout:30000});
}
const progress=(page,scope)=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),campaignStorageKey('sound-seekers-preview:rounded:'+scope));
const canvas=page=>page.locator('.rc-landscape canvas');
test('Muddy holds physical space during a direct running jump and follows on a separate path',async({page})=>{
  test.setTimeout(90000);
  await start(page,'solid');
  const world=canvas(page);
  await action(page,'Walk to Muddy').click();
  await expect(action(page,'Help Muddy')).toBeVisible({timeout:20000});
  await world.focus();
  await world.evaluate((node)=>{
    const sample=()=>{
      const [id,x,z,r]=JSON.parse(node.dataset.actorBodies).find(body=>body[0]==='muddy');
      if(!id)throw Error('Muddy absent');
      const gap=Math.hypot(node.dataset.playerX-x,node.dataset.playerZ-z)-r;
      node.dataset.minGap=String(Math.min(Number(node.dataset.minGap??99),gap));
      node.dataset.currentGap=String(gap);
      node.dataset.friendX=String(x);
      node.dataset.testPeak=String(Math.max(Number(node.dataset.testPeak??0),Number(node.dataset.playerLift)));
    };
    sample();
    new MutationObserver(sample).observe(node,{attributes:true,attributeFilter:['data-actor-bodies']});
  });
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.press('Space');
  await expect.poll(async()=>Number(await world.getAttribute('data-min-gap'))).toBeLessThan(.96);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('Shift');
  await expect.poll(async()=>Number(await world.getAttribute('data-test-peak'))).toBeGreaterThan(.1);
  await action(page,'Explore').click();
  await page.locator('.rc-expedition-pals').getByRole('button',{name:'Muddy',exact:true}).click();
  await world.focus();
  const startX=Number(await world.getAttribute('data-player-x'));
  const palX=Number(await world.getAttribute('data-friend-x'));
  await page.keyboard.down('ArrowRight');
  await expect.poll(async()=>Number(await world.getAttribute('data-player-x'))-startX).toBeGreaterThan(4.25);
  await page.keyboard.up('ArrowRight');
  await expect.poll(async()=>Number(await world.getAttribute('data-friend-x'))-palX).toBeGreaterThan(1);
  await expect.poll(async()=>Number(await world.getAttribute('data-current-gap'))).toBeLessThan(2.1);
  expect(Number(await world.getAttribute('data-min-gap'))).toBeGreaterThanOrEqual(HERO_RADIUS);
});

test('Root Run and treehouse survive reload without completing a single phonics mission',async({page})=>{
  test.setTimeout(120000);
  const scope='two-visits';
  await start(page,scope);
  const open=async()=>{
    await action(page,'Explore').click();
    await page.locator('.rc-expedition-options .rc-primary').click();
    await expect(page.locator('.rc-expedition-controls .rc-primary')).toBeFocused();
  };
  await open();
  const stop=async (i,name)=>{
    await action(page,'Guide me').click();
    await expect(action(page,name)).toBeVisible({timeout:15000});
    await action(page,name).click();
    await expect(page.locator('.rc-expedition strong')).toContainText(i+' / 5');
  };
  await stop(1,'Fetch the pail');
  await action(page,'Pause').click();
  await action(page,'Music: off').click();
  await action(page,'Keep playing').click();
  await start(page,scope,true);
  await open();
  await expect(page.locator('.rc-expedition strong')).toContainText('1 / 5');
  await stop(2,'Fit a plank');
  await stop(3,'Fill the pail');
  await stop(4,'Bring the soap');
  await stop(5,'Ring the bath bell');
  await expect(page.getByText('Splish, splash, Muddy!')).toBeVisible();
  await action(page,'Back to Hollow Tree').click();
  await expect(action(page,'Explore')).toBeFocused();
  const enterRoom=async()=>{
    await action(page,'Explore').click();
    await page.getByRole('button',{name:/My treehouse/}).click();
  };
  await enterRoom();
  await action(page,'Meadow sprout').click();
  await action(page,'Furniture').click();
  await action(page,'Braided rug').click();
  await action(page,'Back').click();
  await start(page,scope,true);
  await enterRoom();
  await expect(action(page,'Meadow sprout')).toHaveAttribute('aria-pressed','true');
  await action(page,'Furniture').click();
  await expect(action(page,'Braided rug')).toHaveAttribute('aria-pressed','false');
  const {campaign}=await progress(page,scope);
  expect(campaign.presentationSettings.music).toBe(true);
  expect(campaign.completedMissions).toEqual({});
  expect(campaign.checkpoints).toEqual({});
  expect(Object.values(campaign.gameDiscoveries).filter(r=>r.id.startsWith('outdoor-') && r.narrativeOnly)).toHaveLength(5);
});
