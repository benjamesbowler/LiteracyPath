import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { campaignRouteBreadcrumbs, campaignDiscoveryTargets, campaignHelpMissionId, campaignMissionMarkerPositions, campaignUnobscuredDiscoveries } from '../../src/features/soundSeekers/rounded/campaignNavigation.js';
import { CAMPAIGN_WORLD_LAYOUTS, campaignCanWalk, campaignRoute } from '../../src/features/soundSeekers/rounded/campaignWorldLayouts.js';
import { campaignCollisionLayout } from '../../src/features/soundSeekers/rounded/campaignWorld.js';
import { campaignQuestionImage } from '../../src/features/soundSeekers/rounded/campaignQuestionArt.js';

test('route cues follow each collision-safe corner instead of cutting across scenery', () => {
  assert.deepEqual(campaignRouteBreadcrumbs({x:0,z:0}, [{x:3,z:0},{x:3,z:3}], 2), [{x:2,z:0},{x:3,z:1},{x:3,z:3}]);
  assert.deepEqual(campaignRouteBreadcrumbs({x:0,z:0}, []), []);
  assert.equal(campaignRouteBreadcrumbs({x:0,z:0}, [{x:0,z:0},{x:200,z:0}]).length, 32);
  for (const world of Object.values(CAMPAIGN_WORLD_LAYOUTS)) {
    const layout = campaignCollisionLayout(world, [], false);
    for (const target of [...world.missions, ...campaignDiscoveryTargets(world).map(item => item.point)]) {
      const route = campaignRoute(layout, world.spawn, target);
      assert.ok(route.length, `${world.stageId} reachable target`);
      for (const point of campaignRouteBreadcrumbs(world.spawn, route)) assert.ok(campaignCanWalk(layout, point.x, point.z), `${world.stageId} cue remains on its route`);
    }
  }
});

test('discovery navigation reuses exact owned object art and exposes only motor destinations', () => {
  for (const world of Object.values(CAMPAIGN_WORLD_LAYOUTS)) {
    const targets = campaignDiscoveryTargets(world);
    for (const target of targets) assert.ok(fs.existsSync(`public${campaignQuestionImage({kind:target.objectKind})}`), `${world.stageId} ${target.objectKind}`);
    assert.equal(targets.find(item => item.id === 'carry').action, 'pickup');
    const delivery = campaignDiscoveryTargets(world, {carrying:'carry'}).find(item => item.id === 'carry');
    assert.equal(delivery.action, 'place');
    assert.deepEqual(delivery.point, world.discoveries.find(item => item.id === 'carry').destination);
    assert.deepEqual(campaignDiscoveryTargets(world, {discoveredIds:['carry','operate']}).map(item => item.id), ['operate']);
    assert.ok(targets.every(item => !('answer' in item) && !('missionId' in item)));
  }
});

test('optional map cues yield to real HUD bounds, mission portraits and one another', () => {
  const cue = (id,x,y) => ({id,x,y,visible:true});
  const result = campaignUnobscuredDiscoveries([cue('edge',10,200),cue('header',200,80),cue('hud',200,200),cue('mission',450,200),cue('clear',650,300),cue('crowded',700,300),{...cue('hidden',600,500),visible:false}], [cue('pal',460,200)], {width:800,height:700}, [{left:100,right:300,top:100,bottom:300}]);
  assert.deepEqual(result.map(item => item.id), ['clear']);
  assert.equal(result[0].x,650);
});

test('mission taps stay clear of the header, objective and each other on an iPad', () => {
  const markers = [{ missionId: 'in-header', x: 293, y: 64, visible: true },
    { missionId: 'in-panel', x: 275, y: 200, visible: true },
    { missionId: 'clear', x: 800, y: 400, visible: true },
    { missionId: 'offscreen', x: 0, y: 0, visible: false }];
  const boxes = [{ left: 0, top: 0, right: 1080, bottom: 90 }, { left: 20, top: 104, right: 360, bottom: 315 }];
  const result = campaignMissionMarkerPositions(markers, {width:1080,height:810}, boxes);
  assert.deepEqual(result.map(marker => marker.missionId), ['in-header', 'in-panel', 'clear']);
  assert.equal(result[0].displaced, true);
  assert.equal(result[1].displaced, true);
  assert.deepEqual(result[2], markers[2]);
  for (const marker of result) {
    for (const box of boxes) assert.ok(marker.x+34 <= box.left || marker.x-34 >= box.right || marker.y+34 <= box.top || marker.y-34 >= box.bottom);
    for (const other of result.filter(item => item !== marker)) assert.ok(Math.abs(marker.x-other.x) >= 68 || Math.abs(marker.y-other.y) >= 68);
  }
});


test('Help and its keyboard shortcut follow the selected mission past another nearby Pal', () => {
  const snapshot = { nearMissionId: 'first', navigation: { kind: 'mission', id: 'second', arrived: false } };
  assert.equal(campaignHelpMissionId(snapshot), null);
  assert.equal(campaignHelpMissionId({ ...snapshot, navigation: { ...snapshot.navigation, arrived: true } }), 'second');
  assert.equal(campaignHelpMissionId({ ...snapshot, navigation: null }), 'first');
});

test('Muddy and the second Hollow Tree beacon both have a tap target just below the iPad objective', () => {
  const markers = [
    { missionId: 'meadow-01-1', x: 273, y: 263, visible: true },
    { missionId: 'meadow-01-2', x: 296, y: 214, visible: true }
  ];
  const objective = { left: 12, right: 328, top: 12, bottom: 192 };
  const placed = campaignMissionMarkerPositions(markers, { width: 1024, height: 768 }, [objective]);
  assert.deepEqual(placed.map(row => row.missionId), markers.map(row => row.missionId));
  for (const [index, row] of placed.entries()) {
    assert.ok(!row.displaced);
    assert.ok(Math.hypot(row.x - markers[index].x, row.y - markers[index].y) <= 26);
    assert.ok(row.y - 28 >= objective.bottom);
  }
  assert.ok(placed[0].y - placed[1].y >= 56);
});
