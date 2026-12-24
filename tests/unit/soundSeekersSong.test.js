import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_STAGES } from '../../src/features/soundSeekers/v3/content/campaign.js';
import { normalizeCampaignProgress, mergeCampaignProgress } from '../../src/features/soundSeekers/v3/engine/campaignProgress.js';
import { ROUND_CAMPAIGN, recordRoundedDiscovery } from '../../src/features/soundSeekers/rounded/campaignController.js';
import { getCampaignWorldLayout, campaignCanWalk } from '../../src/features/soundSeekers/rounded/campaignWorldLayouts.js';
import { campaignSong, songRoute, touchedNote } from '../../src/features/soundSeekers/rounded/campaignSong.js';
import { campaignCollisionLayout, campaignGroundRoute, campaignSpringSteps, campaignStepPlayer, requestCampaignJump, stepCampaignJump } from '../../src/features/soundSeekers/rounded/campaignWorld.js';

function visit(layout, player, note) {
  const route = songRoute(layout, player, note, campaignGroundRoute);
  const label = layout.stageId + ' ' + note.id;
  assert.ok(route.length, label);
  let target = route.shift();
  for (let frame = 0; frame < 2200; frame++) {
    while (target && Math.hypot(target.x - player.x, target.z - player.z) < .18) {
      if (target.launch) {
        player.vx = player.vz = 0;
        assert.ok(requestCampaignJump(player), label);
      }
      target = route.shift();
      if (!target) player.vx = player.vz = 0;
    }
    const distance = target ? Math.hypot(target.x - player.x, target.z - player.z) : 0;
    campaignStepPlayer(layout, player, {
      x: distance ? (target.x - player.x) / distance : 0,
      z: distance ? (target.z - player.z) / distance : 0,
    }, 1 / 60);
    stepCampaignJump(player, 1 / 60);
    assert.ok(campaignCanWalk(layout, player.x, player.z), label);
    if (touchedNote([note], new Set(), player)) {
      player.vx = player.vz = 0;
      return;
    }
  }
  assert.fail(label + ' did not reach ' + JSON.stringify({ player, note, target }));
}

test('each of the thirty songs is playable from either end, around real obstacles before and after repairs', () => {
  const songs = new Set();
  for (const stage of CAMPAIGN_STAGES) {
    const base = getCampaignWorldLayout(stage.id);
    const springSteps = campaignSpringSteps(base);
    const notes = campaignSong(base, springSteps);
    assert.equal(notes.length, 8);
    assert.equal(notes.filter(n => n.raised).length, 3);
    songs.add(notes.map(note => note.pitch).join());
    for (const low of [false, true]) for (const done of [[], stage.missionIds]) {
      const layout = { ...campaignCollisionLayout(base, done, low), springSteps };
      const player = { ...base.spawn, vx:0, vz:0, lift:0, liftSpeed:0 };
      for (const note of (low ? notes.slice().reverse() : notes)) visit(layout, player, note);
    }
  }
  assert.equal(songs.size, 30);
});

test('a jump needs a landing, and collecting notes is idempotent, scoped narrative progress only', () => {
  const base = getCampaignWorldLayout('meadow-01');
  const notes = campaignSong(base, campaignSpringSteps(base));
  const note = notes[0];
  assert.equal(touchedNote(notes, new Set(), { ...note, lift:.02 }), undefined);
  assert.equal(touchedNote(notes, new Set([note.id]), note), undefined);
  assert.equal(touchedNote(notes, new Set(), note), note);
  const empty = normalizeCampaignProgress({}, ROUND_CAMPAIGN);
  const event = { stageId:base.stageId, id:note.id, kind:'song' };
  const earned = recordRoundedDiscovery(empty, event, 101);
  assert.equal(earned.campaign.gameDiscoveries['meadow-01:note-0'].narrativeOnly,true);
  for (const change of [{}, {stageId:'moonwood-30'}, {id:'note-8'}, {id:'trail'}, {kind:'carry'}]) {
    assert.equal(recordRoundedDiscovery(earned, { ...event, ...change }, 102), earned);
  }
  const other = recordRoundedDiscovery(empty, {...event,id:'note-6'}, 103);
  const scopeKey = 'local:song-test';
  const merged = mergeCampaignProgress({scopeKey, progress:earned}, {scopeKey, progress:other}, ROUND_CAMPAIGN).progress;
  assert.equal(Object.keys(merged.campaign.gameDiscoveries).length, 2);
  assert.deepEqual(merged.evidence, empty.evidence);
  assert.deepEqual(merged.campaign.completedMissions, empty.campaign.completedMissions);
  assert.deepEqual(merged.campaign.checkpoints, empty.campaign.checkpoints);
});
