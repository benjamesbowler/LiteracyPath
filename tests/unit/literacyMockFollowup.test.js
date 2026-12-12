import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLiteracyMockRuntimeBank } from '../../src/data/literacyMockRuntimeBank.js';
import { literacyMockBoundaryState, literacyMockBoundarySchedule } from '../../src/policy/literacyMockBoundaryPolicy.js';
import { LITERACY_MOCK_FOLLOWUP_VERSION as contentVersion } from '../../src/policy/literacyMockVersions.js';
import { scoreLiteracyMockResponse } from '../../src/data/literacyMockRuntimeContract.js';
import { v18AudioRequests } from '../../src/data/literacyMockV18.js';

test('pause only a repeated independent task, without claiming earlier skill evidence', () => {
  const miss = (n, extra={}) => ({
    questionId:'sound-' + n, isCorrect:false, responseStatus:'answered', evidenceType:'independent',
    itemSnapshot:{domainId:'sound_awareness', adaptiveAreaBand:1, adaptiveDemand:{operation:'compare_final_phonemes'}}, ...extra,
  });
  const area = (rows, version = contentVersion) => literacyMockBoundaryState(rows, {contentVersion:version}).sound_awareness;
  const pair = [miss(1),miss(2)];
  const history = [...pair, miss(3, {itemSnapshot:{domainId:'print', adaptiveAreaBand:1},isCorrect:true}),miss(4)];
  const state = area(history);
  assert.equal(state.stopReason, 'repeated_task_misses');
  assert.equal(state.boundary,null);
  assert.equal(state.incorrectByBand[1],3);
  assert.equal(state.correctByBand[0],0);
  assert.ok(!literacyMockBoundarySchedule(history,{contentVersion}).slice(history.length).includes('sound_awareness'));
  assert.equal(area(history, 'literacy-mock-v17').complete,false);
  for (const extra of [{supportUsed:true},{helpPending:true},{knownFamiliar:true},{classification:'supported'},
    {responseStatus:'skipped'},{responseStatus:'media_failed'},{isCorrect:true},
    {itemSnapshot:{domainId:'sound_awareness',adaptiveAreaBand:1,adaptiveDemand:{operation:'another'}}}]) {
    assert.equal(area([...pair,miss(3,extra)]).complete,false,JSON.stringify(extra));
  }
});

test('the 60 story lessons use 240 distinct choices with identical keys across listening and reading', async () => {
  const bank = await loadLiteracyMockRuntimeBank({mixed:true,contentVersion});
  const stories = bank.filter(q => q.sourceProvenance?.v18Review?.lesson);
  assert.equal(stories.length,120);
  const all = new Set(), audio = new Map(v18AudioRequests().map(c => [c.path,c.text]));
  assert.equal(audio.size,241);
  for (const spoken of stories.filter(q=>q.domainId==='listening')) {
    const printed = stories.find(q=>q.domainId==='reading' && q.exposureFamilyId===spoken.exposureFamilyId);
    assert.equal(printed.passage,spoken.passage);
    assert.equal(printed.answer,spoken.answer);
    assert.deepEqual(printed.choices.map(c=>c.label),spoken.choices.map(c=>c.label));
    for (const choice of spoken.choices) {
      assert.equal(audio.get(choice.audioPath),choice.label);
      assert.equal(scoreLiteracyMockResponse(spoken,choice.id),choice.id===spoken.answer);
      if (choice.id!==spoken.answer) assert.ok(spoken.distractorRationales[choice.id].includes(choice.label));
      all.add(choice.label.toLowerCase());
    }
  }
  assert.equal(all.size,240);
});

test('each missing capital is the start of the second complete sentence and is scored there', async () => {
  const bank = await loadLiteracyMockRuntimeBank({mixed:true,contentVersion});
  const edits = bank.filter(q=>q.sourceProvenance?.v18Review?.edit==='initial-capital');
  assert.equal(edits.length,46);
  for(const item of edits){
    const [first,second] = item.taskDemand.proof.completeSentences;
    const index = first.split(' ').length;
    assert.equal(item.choices[index].label,second.split(' ')[0].toLowerCase());
    assert.equal(item.requiredAudioCues[0].text,item.prompt);
    assert.equal(scoreLiteracyMockResponse(item,item.choices[index].id),true);
    assert.equal(scoreLiteracyMockResponse(item,item.choices[index-1].id),false);
  }
});
