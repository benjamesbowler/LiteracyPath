import { v18AudioRequests } from '../../src/data/literacyMockV18.js';
import { evidenceStories, storyAudioRequests } from '../../src/data/literacyMockV17.js';
import { reviewedFoundationBand } from '../../src/data/literacyMockReviewedFoundations.js';
import { reviewedLanguageBand } from '../../src/data/literacyMockReviewedLanguage.js';
import { reviewedComprehensionBand } from '../../src/data/literacyMockReviewedComprehension.js';
import { mockReadingV16, upperReadingV16 } from '../../src/data/literacyMockReadingV16.js';
import { mockVocabularyV16, mockVocabularyV16AudioRequests } from '../../src/data/literacyMockVocabularyV16.js';
import { validV14ActionContrast } from '../../src/data/literacyMockV14.js';
import { LITERACY_MOCK_V14_ORIGINAL_SOURCE } from '../../src/data/literacyMockV14Items.js';
import {literacyMockDemandV12} from '../../src/policy/literacyMockDemandV12.js';
import {literacyMockDemandV11,LITERACY_MOCK_V11_LADDERS} from '../../src/policy/literacyMockDemandV11.js';
import {literacyMockBoundaryLimits} from '../../src/policy/literacyMockBoundaryPolicy.js';
import {getLiteracyMockAudioV11Path} from '../../src/data/literacyMockAudioV11.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isLiteracyMockProgressionVersion, usesPairedLiteracyMockRouting, LITERACY_MOCK_ADAPTIVE_VERSION, LITERACY_MOCK_REVIEWED_VERSION, LITERACY_MOCK_PACED_VERSION, usesAreaPacing, LITERACY_MOCK_FOLLOWUP_VERSION } from '../../src/policy/literacyMockVersions.js';
import { cvcChoiceUsesSingleLetter } from '../../src/data/literacyMockV13.js';
import { resolveLiteracyMockImagePath } from '../../src/data/literacyMockImageDelivery.js';
import { LITERACY_MOCK_AREA_MAX, LITERACY_MOCK_AREA_ORDER } from '../../src/policy/literacyMockAdaptivePolicy.js';
import { LITERACY_MOCK_V9_AREA_VERSION } from '../../src/policy/literacyMockBoundaryV9.js';
import { literacyMockDemandV9, LITERACY_MOCK_V9_LADDERS } from '../../src/policy/literacyMockDemandV9.js';
import { literacyMockDemandV10, LITERACY_MOCK_V10_LADDERS } from '../../src/policy/literacyMockDemandV10.js';
import { isLiteracyItemEligible } from '../../src/policy/literacyItemEligibility.js';
import { getLedaInstructionAudioPath, getLedaWordAudioPath, getLedaProductionAudioPath, LEDA_LANGUAGE_AUDIO_ROLES, normalizeLedaAudioText } from '../../src/data/ledaProductionAudio.js';
import { CYCLE_PRACTICE_INSTRUCTION_AUDIO } from '../../src/data/generated/cyclePracticeInstructionAudio.generated.js';
import { ADVENTURE_MAP_INSTRUCTION_AUDIO } from '../../src/data/generated/adventureMapInstructionAudio.generated.js';
import { getPreferredPhonemeAudioPath } from '../../src/data/phonemeAudioBank.js';
import { isKnownBadAudioPath } from '../../src/data/knownBadWordAudio.js';
import { DRUM_TRAIL_WORDS } from '../../src/data/drumTrailContent.js';
import { mockConstructionLength } from '../../src/utils/literacyMockResponse.js';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const text=value=>typeof value==='string' && value.trim().length>0;
const sameValues=(left,right)=>Array.isArray(left)&&Array.isArray(right)&&JSON.stringify([...left].sort())===JSON.stringify([...right].sort());
const publicFileExists=value=>text(value) && value.startsWith('/') && fs.existsSync(path.join(ROOT,'public',resolveLiteracyMockImagePath(value).split(/[?#]/)[0]));
const formats=new Set(['choice','multi_select','order','match','select_text','build_word']);
const cueRoles=new Set(['instruction','target_word','phoneme','choice','passage']);
const constructionOperations=new Set(['construct_split_vowel','construct_five_phoneme_team','construct_extended_compound']);
const lessonAudio = new Map(v18AudioRequests().map(cue => [cue.path, cue]));
const storyAudio = new Map(storyAudioRequests().map(cue => [cue.path, cue]));
const revisedAudioV16 = new Map(mockVocabularyV16AudioRequests().map(cue => [cue.path, cue]));
const revisedReadingV16 = new Map([...mockReadingV16, ...upperReadingV16].map(row => [row.id, row]));
const revisedVocabularyV16 = new Map(mockVocabularyV16.flatMap(row => row.ids.map(id => [id, row])));

/** The current adaptive admission is the scope. Historical, tutorial and
 * quarantined/noneligible records remain immutable and are not relabelled. */
export function currentLiteracyMockAuditItems(bank,{contentVersion=LITERACY_MOCK_ADAPTIVE_VERSION}={}) {
  return bank.filter(q=>q.contentVersion===contentVersion && q.adaptiveMixedEligible===true && !q.tutorialOnly && isLiteracyItemEligible(q));
}

function availableCuePaths(cue,version) {
  if(cue.role==='phoneme')return new Set([getPreferredPhonemeAudioPath(cue.text)].filter(Boolean));
  const revision = version === LITERACY_MOCK_FOLLOWUP_VERSION && lessonAudio.has(cue.path) ? lessonAudio.get(cue.path)
    : usesAreaPacing(version) && storyAudio.has(cue.path) ? storyAudio.get(cue.path)
    : (version === LITERACY_MOCK_PACED_VERSION || usesAreaPacing(version)) ? revisedAudioV16.get(cue.path) : null;
  const exactV16Path = revision?.role === cue.role && revision?.text === cue.text ? revision.path : null;
  return new Set([exactV16Path,...(isLiteracyMockProgressionVersion(version)?[getLiteracyMockAudioV11Path(cue.text)]:[]),getLedaInstructionAudioPath(cue.text),getLedaWordAudioPath(cue.text),
    ...LEDA_LANGUAGE_AUDIO_ROLES.map(role=>getLedaProductionAudioPath(cue.text,[role])),
    CYCLE_PRACTICE_INSTRUCTION_AUDIO[normalizeLedaAudioText(cue.text)],ADVENTURE_MAP_INSTRUCTION_AUDIO[normalizeLedaAudioText(cue.text)],
    DRUM_TRAIL_WORDS.find(word=>word.word===cue.text)?.audio].filter(Boolean));
}

function revisedBandV16(q) {
  if (usesAreaPacing(q.contentVersion) && q.id.startsWith('mock.v17.')) {
    const story = evidenceStories.find(row => q.id === 'mock.v17.' + q.domainId + '.' + row.id);
    const listen = q.domainId === 'listening';
    if (!story || !(listen || q.domainId === 'reading') || q.passage !== story.passage || q.prompt !== story.prompt
      || q.skillId !== (listen ? 'listen_' : '') + story.skill || q.answer !== 'c' + story.key
      || q.displayPassageDuringResponse !== !listen || q.choices.length !== 4
      || !q.choices.every((c,i) => c.id === 'c' + i && c.label === story.choices[i])
      || q.requiredAudioCues.length !== (listen ? 6 : 1)
      || q.adaptiveDemand?.operation !== (story.band === 5 ? 'infer-from-linked-events' : 'reconcile-competing-evidence')) return null;
    return story.band;
  }
  const review = q.sourceProvenance?.v16Review?.operation;
  const correct = Array.isArray(q.answer) ? q.answer : [q.answer];
  const authoredReading = revisedReadingV16.get(q.id);
  if (authoredReading) {
    const authored = authoredReading;
    if (review !== authored.operation || q.domainId !== 'reading' || q.passage !== authored.passage
      || !q.displayPassageDuringResponse || q.choices.length !== 4
      || !q.choices.every((choice, i) => choice.label === authored.options[i][0]
        && correct.includes(choice.id) === authored.options[i][1])) return null;
    if (review === 'select-relevant-details' && q.format === 'multi_select'
      && correct.length === 2 && q.selectCount === 2) return 4;
    if (review === 'infer-writer-purpose' && q.format === 'choice' && q.prompt === authored.prompt
      && correct.length === 1 && q.passage.split(/[.!?]/).filter(text).length >= 3) return 5;
    if (review === 'integrate-two-texts' && q.format === 'choice' && q.prompt === authored.prompt
      && correct.length === 1 && q.passage.startsWith('Text 1\n') && q.passage.includes('\n\nText 2\n')) return 6;
    return null;
  }
  if (review === 'meaning_at_named_occurrence' || review === 'match_competing_contextual_meanings') {
    const authored = revisedVocabularyV16.get(q.id);
    if (!authored || q.domainId !== 'vocabulary' || !q.displayPassageDuringResponse
      || !sameValues(q.choices.map(choice => choice.label), authored.labels)) return null;
    if (review === 'meaning_at_named_occurrence' && q.id === authored.ids[0] && q.passage === authored.entry
      && q.format === 'choice' && q.choices.find(choice => choice.id === q.answer)?.label === authored.labels[0]) return 3;
    if (review === 'match_competing_contextual_meanings' && q.id === authored.ids[1] && q.passage === authored.pair
      && q.format === 'match' && q.matchTargets?.length === 2
      && correct.length === 2 && correct.every((id, i) => id === authored.ordered[i])) return 5;
  }
  return null;
}

function buildableLengths(answer,choices,offset=0,used=new Set()) {
  if(offset===answer.length)return new Set([0]);
  const result=new Set();
  choices.forEach((choice,index)=>{
    if(used.has(index) || !text(choice.label) || !answer.startsWith(choice.label,offset))return;
    const next=new Set(used);next.add(index);
    for(const length of buildableLengths(answer,choices,offset+choice.label.length,next))result.add(length+1);
  });
  return result;
}

// V14 admits original select-all, dictated spelling and passage operations
// alongside the inherited published ladder. Infer each new band from literal
// stimulus/response evidence before comparing it with the published band.
function originalV14Band(q) {
  if (!Array.isArray(q.choices) || !Array.isArray(q.requiredAudioCues) || q.sourceProvenance?.file !== LITERACY_MOCK_V14_ORIGINAL_SOURCE
    || q.constructClaim !== q.adaptiveDemand?.operation || !text(q.adaptiveDemand?.requires)) return null;
  const labels = q.choices.map(c => c.label);
  const set = q.format === 'multi_select' && q.selectAllThatApply === true && q.answerMode === 'set'
    && Array.isArray(q.answer) && new Set(q.answer).size > 1 && q.answer.length < q.choices.length;
  if (q.domainId === 'reading' && q.modality === 'reading' && text(q.passage)) {
    if (q.skillId === 'key_details' && q.constructClaim === 'retrieve_printed_details' && set
      && labels.every(label => q.passage.toLowerCase().includes(label))) return 2;
    if (q.skillId === 'sequencing' && q.constructClaim === 'order_printed_events' && q.format === 'choice'
      && /first|last/.test(q.prompt) && /before|after|then|once/i.test(q.passage)) return 3;
    if (q.skillId === 'main_idea' && q.constructClaim === 'integrate_printed_details' && q.format === 'choice'
      && q.passage.split(/[.!?]/).filter(text).length >= 3) return 4;
  }
  if (q.domainId === 'phonics' && q.skillId === 'cvc_short_vowels' && q.format === 'build_word' && q.alphabetSpelling
    && q.answer === q.targetWord && !q.renderTargetText && q.requiredAudioCues.some(c => c.role === 'target_word' && c.text === q.answer)
    && labels.every(label => /^[a-z]$/.test(label)) && q.responseLength === q.answer.length) {
    const c = '[bcdfghjklmnpqrstvwxyz]', v = '[aeiou]';
    if (q.constructClaim === 'encode_cvc' && new RegExp('^'+c+v+c+'$').test(q.answer)) return 2;
    if (q.constructClaim === 'encode_consonant_blend' && new RegExp('^(?:'+c+c+v+c+'|'+c+v+c+c+')$').test(q.answer)) return 3;
  }
  if (q.domainId === 'print' && q.skillId === 'print_concepts' && q.constructClaim === 'locate_sentence_boundary'
    && q.format === 'select_text' && q.passage.split(/[.!?]/).filter(text).length === 2
    && q.choices.find(c => /[.!?]$/.test(c.label))?.id === q.answer) return 4;
  if (q.domainId === 'vocabulary' && q.skillId === 'picture_vocabulary' && q.constructClaim === 'classify_related_referents'
    && set && q.hideWrittenLabels && !q.passage && q.choices.every(c => c.image && c.imageAlt)) return 2;
  return null;
}

function classifyV14(q, sourceItems) {
  if (q.sourceProvenance?.file === LITERACY_MOCK_V14_ORIGINAL_SOURCE) return originalV14Band(q);
  if (q.sourceProvenance?.file === 'src/data/literacyMockActionCapacityV11.js' && validV14ActionContrast(q))
    return q.constructClaim === 'action_word_against_object_word' ? 0 : 1;
  return literacyMockDemandV12(q,{sourceItems});
}

/** Validate the normalized Mock shape directly. Its ID-valued keys and
 * per-role cues are different from the public practice question schema. */
export function auditLiteracyMockItem(q,{assetExists=publicFileExists,sourceItems,previousItems}={}) {
  const issues=[];
  const add=(code,message)=>issues.push({code,message});
  const choices=Array.isArray(q.choices)?q.choices:[],ids=choices.map(c=>c.id);
  const cues=Array.isArray(q.requiredAudioCues)?q.requiredAudioCues:[];
  const band=q.adaptiveAreaBand,operation=q.adaptiveDemand?.operation;
  const hasProgression=isLiteracyMockProgressionVersion(q.contentVersion);
  const isV14 = usesPairedLiteracyMockRouting(q.contentVersion);
  const isV16 = q.contentVersion === LITERACY_MOCK_PACED_VERSION || usesAreaPacing(q.contentVersion);
  const isReviewed = isV16 || q.contentVersion === LITERACY_MOCK_REVIEWED_VERSION;
  const reviewedBand = isReviewed
    ? (isV16 ? revisedBandV16(q) : null)
      ?? reviewedFoundationBand(q) ?? reviewedLanguageBand(q,previousItems?.get(q.id)) ?? reviewedComprehensionBand(q) : null;
  const originalV14 = isV14 && q.sourceProvenance?.file === LITERACY_MOCK_V14_ORIGINAL_SOURCE;
  const classify=isV14 ? q => classifyV14(q,sourceItems) : ['literacy-mock-v12','literacy-mock-v13'].includes(q.contentVersion)?q=>literacyMockDemandV12(q,{sourceItems}):q.contentVersion==='literacy-mock-v11'?q=>literacyMockDemandV11(q,{sourceItems}):q.contentVersion==='literacy-mock-v10'?literacyMockDemandV10:literacyMockDemandV9;
  const ladders=hasProgression?LITERACY_MOCK_V11_LADDERS:q.contentVersion==='literacy-mock-v10'?LITERACY_MOCK_V10_LADDERS:LITERACY_MOCK_V9_LADDERS;
  if(!text(q.id)||!text(q.prompt)||!text(q.skillId)||!text(q.constructClaim)||![1,2].includes(q.level)
    || !LITERACY_MOCK_AREA_ORDER.includes(q.domainId)||!formats.has(q.format)
    ||choices.length<2||new Set(ids).size!==ids.length||choices.some(c=>!text(c.id)||!text(c.label)))add('Q-MOCK-SHAPE','A normalized item needs a stable ID, literal prompt/construct, domain, source level and distinct labelled response IDs.');
  if(q.adaptiveAreaVersion!==(hasProgression?literacyMockBoundaryLimits(q.contentVersion).areaVersion:LITERACY_MOCK_V9_AREA_VERSION)||!Number.isInteger(band)||band<0||band>LITERACY_MOCK_AREA_MAX[q.domainId]
    ||(reviewedBand == null && !originalV14 && JSON.stringify(q.adaptiveDemand)!==JSON.stringify(ladders[q.domainId]?.[band]))
    ||(reviewedBand ?? classify(q))!==band)add('Q-MOCK-DEMAND','The declared current adaptive band must match the actual admitted operation and its literal evidence contract.');

  if(hasProgression&&q.format==='choice'&&choices.length!==4)add('Q-MOCK-FOUR-CHOICES','Every current single-answer multiple-choice question needs one key and three distractors.');
  if((isV14 || q.contentVersion==='literacy-mock-v13')&&q.format==='choice'&&band===1&&['reading','phonics'].includes(q.domainId)
    && cvcChoiceUsesSingleLetter(choices,q.answer))add('Q-MOCK-CVC-SINGLE-LETTER','A single letter must not distinguish the key from all distractors in a complete CVC contrast.');
  if(['choice','select_text'].includes(q.format)){
    if(q.answerMode!=='exact'||typeof q.answer!=='string'||ids.filter(id=>id===q.answer).length!==1)add('Q-MOCK-KEY','A selected response needs exactly one literal keyed choice ID.');
  }else if(q.format==='multi_select'){
    if(q.answerMode!=='set'||!Array.isArray(q.answer)||q.answer.length!==q.selectCount||new Set(q.answer).size!==q.answer.length||q.answer.some(id=>!ids.includes(id)))add('Q-MOCK-KEY','Choose-all scoring requires the complete distinct keyed set and matching selection count.');
  }else if(['order','match'].includes(q.format)){
    const length=q.format==='match'?q.matchTargets?.length:q.sequenceLength||choices.length;
    if(q.answerMode!=='sequence'||!Array.isArray(q.answer)||q.answer.length!==length||q.answer.some(id=>!ids.includes(id))
      ||q.format==='order'&&new Set(q.answer).size!==q.answer.length)add('Q-MOCK-KEY','An ordered or matched response needs a complete, buildable sequence key.');
    if(q.format==='match'&&(!Array.isArray(q.matchTargets)||q.matchTargets.some(target=>!text(target.label)&&!text(target.image))))add('Q-MOCK-MATCH','Every matching target needs its literal visible text or evidence picture.');
  }else if(q.format==='build_word'){
    const lengths=typeof q.answer==='string'?buildableLengths(q.answer,choices):new Set();
    if(q.answerMode!=='exact'||!text(q.answer)||q.answer!==q.targetWord||!lengths.has(mockConstructionLength(q))||q.renderTargetText||q.hideWrittenLabels)add('Q-MOCK-BUILD','Dictated construction needs a hidden exact target and a complete spelling buildable from distinct physical tiles at the displayed response length.');
  }
  if(q.format==='select_text'&&(choices.map(c=>c.label).join(' ')!==q.passage||choices.some((c,index)=>c.tokenIndex!==index)))add('Q-MOCK-TEXT','Selectable words must preserve the literal passage and token order.');

  if(!cues.some(c=>c.role==='instruction'))add('Q-MOCK-AUDIO','Every item requires an exact recorded instruction.');
  for(const cue of cues){
    if(!cueRoles.has(cue.role)||!text(cue.text)||!text(cue.path)||!assetExists(cue.path)||isKnownBadAudioPath(cue.path))add('Q-MOCK-AUDIO',`Missing or unavailable exact ${cue.role||'unknown'} recording: ${cue.text||'(no text)'}`);
    else if(!availableCuePaths(cue,q.contentVersion).has(cue.path))add('Q-MOCK-AUDIO-SOURCE',`The ${cue.role} recording does not resolve to an approved exact-text source: ${cue.text}`);
    if(cue.role==='choice'&&!choices.some(c=>c.id===cue.choiceId&&c.label===cue.text&&(c.audioPath===cue.path||!c.audioPath&&!cue.path)))add('Q-MOCK-AUDIO-CHOICE','A required choice recording must map to the exact shuffled response ID, label and playback path.');
    if(cue.role==='passage'&&cue.text!==q.passage)add('Q-MOCK-AUDIO-PASSAGE','Passage replay must record the complete literal saved passage.');
  }
  if(!sameValues(q.requiredAudioPaths||[],[...new Set(cues.map(c=>c.path).filter(Boolean))]))add('Q-MOCK-AUDIO-LEDGER','Required audio paths must match the complete cue sequence.');
  if(q.hideWrittenLabels&&(q.domainId==='sound_awareness'||choices.some(c=>!c.image))&&choices.some(c=>cues.filter(cue=>cue.role==='choice'&&cue.choiceId===c.id&&cue.text===c.label).length!==1))add('Q-MOCK-AUDIO-CHOICE','Spoken-only response options require exactly one complete recorded choice per response ID. Picture referent choices remain visual evidence.');
  if(q.modality==='reading'&&(cues.some(c=>c.role!=='instruction')||choices.some(c=>c.audioPath)))add('Q-MOCK-READING-LEAK','Independent reading must not narrate the assessed stimulus or its printed alternatives.');
  if(q.domainId==='listening'&&q.passage&&q.displayPassageDuringResponse!==false)add('Q-MOCK-LISTENING-LEAK','A listening claim cannot print its recorded stimulus during the scored response.');
  if(q.domainId==='sound_awareness'&&(!q.hideWrittenLabels||q.renderTargetText||q.passage&&q.displayPassageDuringResponse!==false
    ||choices.every(c=>/^[a-z]$/i.test(c.label))||/grapheme_mapping|letter_spells/.test(q.constructClaim)))add('Q-MOCK-ORAL-SOUND','Oral sound comparison cannot substitute printed grapheme mapping or expose the assessed spellings.');

  const images=[...new Set([q.image,...choices.map(c=>c.image),...(q.matchTargets||[]).map(target=>target.image)].filter(Boolean))];
  if(!sameValues(q.requiredImagePaths||[],images))add('Q-MOCK-IMAGE-LEDGER','Required image paths must cover every stimulus, choice and matching target picture.');
  for(const image of images)if(!assetExists(image))add('Q-MOCK-IMAGE',`Missing exact required evidence image: ${image}`);
  if(q.image&&!text(q.imageAlt)||choices.some(c=>c.image&&!text(c.imageAlt))||(q.matchTargets||[]).some(target=>target.image&&!text(target.imageAlt)))add('Q-MOCK-IMAGE-ALT','Evidence pictures need their literal object or scene alternatives.');
  if(String(q.evidenceModality).includes('image')&&images.length===0)add('Q-MOCK-IMAGE','The declared image evidence has no evidence image.');
  if(!q.mediaDecision||!(text(q.mediaDecision.reason)||q.mediaDecision.constructReview==='approved')||q.mediaDecision.constructReview==='pending'||q.mediaReady!==true)add('Q-MOCK-MEDIA','Every admitted item needs its declared media rationale or recorded construct review, and complete available required recordings and artwork.');

  if(operation==='separate_two_thoughts'||/sentence_boundary/.test(q.constructClaim)){
    const afterStop=value=>/\.\s+[A-Z]/.test(value);
    const key=choices.find(c=>c.id===q.answer);
    if(choices.length>1&&choices.every(c=>/\.\s+[A-Za-z]/.test(c.label))&&key&&afterStop(key.label)&&choices.filter(c=>afterStop(c.label)).length===1)add('Q-MOCK-BOUNDARY-CUE','The boundary key is uniquely identifiable by capitalization after its internal stop.');
  }
  if(operation==='preserve_scope'){
    const proof=q.taskDemand?.proof||{},features=q.taskDemand?.features||{},key=choices.find(c=>c.id===q.answer)?.label;
    if(q.taskDemand?.reviewed!==true||!text(features.scope)||features.parallelScopeContrasts!==choices.length-1
      ||proof.source!==q.passage||proof.retained!==key||!Array.isArray(proof.rejected)
      ||!sameValues(proof.rejected,choices.filter(c=>c.id!==q.answer).map(c=>c.label))||!text(proof.distinction))add('Q-MOCK-SCOPE-PROOF','A scope claim needs reviewed literal source, retained key, every rejected scope contrast and named distinction; matching all/only vocabulary is insufficient.');
  }
  if(constructionOperations.has(operation) && !(isReviewed && q.alphabetSpelling && reviewedBand === band)){
    const proof=q.taskDemand?.proof||{},features=q.taskDemand?.features||{};
    const units=Array.isArray(proof.responseTiles)?proof.responseTiles:[],phones=Array.isArray(proof.phonemes)?proof.phonemes:[],spares=Array.isArray(proof.spareTiles)?proof.spareTiles:[];
    if(q.taskDemand?.reviewed!==true||q.format!=='build_word'||q.modality!=='dictation'||q.evidenceModality!=='audio+print'
      ||proof.targetWord!==q.targetWord||units.join('')!==q.answer||phones.some(phone=>!text(phone)||/silent/i.test(phone))
      ||phones.length!==features.phonemeCount||units.length!==features.responseUnitCount||q.answer.length!==features.letterCount
      ||q.responseLength!==units.length||spares.length!==features.spareTiles||spares.length<2||spares.some(tile=>units.includes(tile))
      ||!sameValues(choices.map(c=>c.label),[...units,...spares])||images.length||choices.some(c=>c.audioPath)||cues.some(c=>c.role==='choice')
      ||!cues.some(c=>c.role==='target_word'&&c.text===q.targetWord))add('Q-MOCK-PHONICS-PROOF','Construction demand must match literal response units, spoken phonemes, letter count, distinct spare foils and hidden dictated target.');
    if(operation==='construct_split_vowel'&&(phones.length!==4||units.length!==5||!features.splitVowel||proof.splitVowelPositions?.length!==2
      ||proof.splitVowelPositions[1]!==4||units[4]!=='e'||!sameValues(units,[...q.answer])))add('Q-MOCK-PHONICS-UNITS','Split-vowel construction requires four spoken phonemes across five separate letters, including silent final e.');
    if(operation==='construct_five_phoneme_team'&&(phones.length!==5||units.length<5||!units.includes(features.vowelTeam)))add('Q-MOCK-PHONICS-UNITS','The five-phoneme vowel-team operation must contain five authored spoken phonemes and its literal vowel-team response unit.');
    if(operation==='construct_extended_compound'&&(phones.length<6||units.length<6||!units.includes(features.vowelTeam)
      ||!(Array.isArray(proof.compoundParts)&&proof.compoundParts.length>=2&&proof.compoundParts.join('')===q.answer
        ||text(proof.morphemeExtension?.stem)&&text(proof.morphemeExtension?.suffix)&&proof.morphemeExtension.stem+proof.morphemeExtension.suffix===q.answer)))add('Q-MOCK-PHONICS-UNITS','Extended construction needs at least six spoken phonemes and literal meaningful compound parts or a declared morpheme extension.');
  }
  return issues;
}

export function auditLiteracyMockBank(bank,options={}) {
  const items=currentLiteracyMockAuditItems(bank,options),issues=[],ids=new Set(),sourceItems=new Map(bank.map(item=>[item.id,item]));
  for(const q of items){
    if(ids.has(q.id))issues.push({id:q.id,code:'Q-MOCK-ID',message:'Duplicate current admitted item identity.'});
    ids.add(q.id);
    for(const issue of auditLiteracyMockItem(q,{...options,sourceItems:sourceItems}))issues.push({id:q.id,...issue});
  }
  for(const domainId of LITERACY_MOCK_AREA_ORDER)for(let band=0;band<=LITERACY_MOCK_AREA_MAX[domainId];band++){
    if(!items.some(q=>q.domainId===domainId&&q.adaptiveAreaBand===band))issues.push({id:`${domainId}:${band}`,code:'Q-MOCK-COVERAGE',message:'The current adaptive route has no admitted item at this authored task demand.'});
  }
  return issues;
}
