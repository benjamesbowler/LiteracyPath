import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { SENTENCE_FIX } from '../../src/data/learnGamesData.js';
import { hfwOptions,sightWordPool } from '../../src/utils/recognitionPractice.js';
import { buildDrumTrailRounds, drumTrailRound, drumTrailAlternatives } from '../../src/utils/drumTrailRules.js';
import { newSoundBeatAssembly, chooseSoundBeatPart, isSoundBeatAssembly } from '../../src/utils/soundBeatAssembly.js';
import { soundBeatLadder } from '../../src/utils/soundBeatTracks.js';
import { campaignRepairObject,CAMPAIGN_ROUNDED_RESTORATIONS } from '../../src/features/soundSeekers/rounded/campaignRestorations.js';
import { campaignQuestionImage } from '../../src/features/soundSeekers/rounded/campaignQuestionArt.js';

test('Pop always prints the pronoun with a capital I and Fix-It cannot reject a second vehicle',()=>{
  const pool=sightWordPool('easy');
  assert.equal(pool.includes('i'),false);
  assert.equal(pool.includes('I'),true);
  assert.equal(hfwOptions('I',pool).filter(word=>word==='I').length,1);
  const fox=Object.values(SENTENCE_FIX).flat().find(fix=>fix.say==='The fox sat in the box.');
  assert.deepEqual(fox.options,['box','but','bat']);
  assert.equal(fox.display.replace('___',fox.answer),fox.say);
});

test('the exact repair prop has painted art at every main mission and no side mission fabricates a repair',()=>{
  let count=0;
  for (const {jobs,stageId} of Object.values(CAMPAIGN_ROUNDED_RESTORATIONS)) {
    for(const {missionId,before,after} of jobs) {
      const kind=campaignRepairObject(missionId);
      assert.ok([...before,...after].some(prop=>prop.kind===kind));
      assert.ok(existsSync('public'+campaignQuestionImage({kind})),missionId);
      count++;
    }
    assert.equal(campaignRepairObject(stageId+'-side-1'),undefined);
  }
  assert.equal(count,150);
});

for (const difficulty of ['easy','medium','hard']) {
  test(`${difficulty} Drum Trail reserves equivalent authored replacements with the same route geometry`,()=>{
    const deck=buildDrumTrailRounds(difficulty,0);
    for(const [index,original] of deck.entries()) {
      const replacement=drumTrailAlternatives(deck,index)[0];
      assert.ok(replacement,original.id);
      const item=drumTrailRound(deck,index,{[index]:replacement.id});
      assert.equal(item.id,replacement.id);
      assert.notEqual(item.roundId,original.roundId);
      assert.deepEqual(item.routes,original.routes);
      assert.ok(item.routes.some(route=>route.drums===item.syllables));
      assert.ok(existsSync('public'+item.image));
      assert.ok(existsSync('public'+item.audio));
      assert.equal(drumTrailRound(deck,index,{[index]:'not-a-catalog-id'}),null);
    }
  });
  test(`${difficulty} untimed turns rebuild every phrase with fresh positions, preserve a prefix and retain the first miss`,()=>{
    for(let seed=0;seed<12;seed++) for(const [stage,level] of soundBeatLadder(difficulty,seed).entries()) {
      const item=level.items.at(-1);
      let build=newSoundBeatAssembly(item,stage,seed);
      assert.notDeepEqual(build.order,item.beats,item.word);
      const wrong=item.beats.find(part=>part!==item.beats[0]);
      build=chooseSoundBeatPart(item,build,wrong);
      assert.deepEqual(build.prefix,[]);
      for(const part of item.beats) {
        assert.equal(isSoundBeatAssembly(build,item,stage,seed,false),true);
        build=chooseSoundBeatPart(item,build,part);
      }
      assert.deepEqual(build.prefix,item.beats);
      assert.equal(build.first[0].correct,false);
      assert.equal(build.mistakes,1);
      assert.equal(isSoundBeatAssembly(build,item,stage,seed,true),true);
      assert.equal(isSoundBeatAssembly({...build,order:[]},item,stage,seed,true),false);
    }
  });
}
