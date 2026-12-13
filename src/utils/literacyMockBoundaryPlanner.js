import { allocateIndependentItems, shuffleLiteracyMock } from './literacyMockPlanner.js';
import { buildLiteracyExposureIndex, getLiteracyExposure, canonicalLiteracyIdentity, isEligibleLiteracyResponse } from './literacyEvidence.js';
import { isLiteracyItemEligible, literacyMockReviewIssue } from '../policy/literacyItemEligibility.js';
import { LITERACY_MOCK_AREA_MAX, LITERACY_MOCK_AREA_ORDER } from '../policy/literacyMockAdaptivePolicy.js';
import { literacyMockBoundaryState, literacyMockBoundarySchedule, literacyMockBoundaryLimits,
  literacyMockBoundaryPlaceholderBand, literacyMockFirstPossibleOrdinal } from '../policy/literacyMockBoundaryPolicy.js';
import { LITERACY_MOCK_V11_PRINT_LETTER_LIMIT } from '../policy/literacyMockProgressionV11.js';
import { usesAreaPacing, LITERACY_MOCK_PACED_VERSION, LITERACY_MOCK_REVIEWED_VERSION, usesPairedLiteracyMockRouting, LITERACY_MOCK_BALANCED_VERSION, LITERACY_MOCK_CONTINUOUS_ROUTING, isLiteracyMockBoundaryVersion, isLiteracyMockProgressionVersion } from '../policy/literacyMockVersions.js';
import { pacedLiteracyMockNextBand } from '../policy/literacyMockPacedRouting.js';
import { reviewedLiteracyMockNextBand } from '../policy/literacyMockReviewedDemand.js';
import { continuousLiteracyMockBand, LITERACY_MOCK_CONTINUOUS_EXCLUDED_IDS } from '../policy/literacyMockContinuousRouting.js';
import { literacyMockTaskKey, sameLiteracyMockTask } from './literacyMockConditions.js';
import { selectLiteracyMockPrintRetakePool } from './literacyMockRetakePool.js';
import { literacyMockQuestionLimit } from '../policy/literacyMockQuestionLimit.js';

const capacityError = message => Object.assign(new Error(message), { code: 'mock_fresh_capacity' });
const isLesson = item => item.skillId === 'theme' || item.skillId === 'listen_theme';
const band = item => item?.adaptiveAreaBand ?? item?.itemSnapshot?.adaptiveAreaBand;
const mediaPaths = item => [...(item.requiredAudioPaths || []), ...(item.requiredImagePaths || [])].map(path => path.split('#')[0]);
const blocked = failures => {
  const ids = new Set(failures.map(row => row.questionId));
  const paths = new Set(failures.flatMap(row => row.failedMediaPaths || []).map(path => path.split('#')[0]));
  return item => ids.has(item.id) || mediaPaths(item).some(path => paths.has(path));
};
const continuousExclusions = new Set(LITERACY_MOCK_CONTINUOUS_EXCLUDED_IDS);
const continuousRouting = (version, policy) => usesPairedLiteracyMockRouting(version) && policy === LITERACY_MOCK_CONTINUOUS_ROUTING;
function usable(bank, failures = [], routingPolicy) {
  const versions = new Set(bank.filter(item => isLiteracyMockBoundaryVersion(item.contentVersion)).map(item => item.contentVersion));
  if (versions.size > 1) throw new Error('A boundary plan must use one frozen content publication.');
  const contentVersion = versions.values().next().value || 'literacy-mock-v9';
  const tutorials = new Set(bank.filter(item => item.tutorialOnly).map(item => item.stimulusKey));
  const failed = blocked(failures);
  const continuous = continuousRouting(contentVersion, routingPolicy);
  // Only the editions offered for new sittings use this selection review.
  // Earlier plans need their original pools to reconstruct a retake offline.
  const reviewNewItems = contentVersion === LITERACY_MOCK_REVIEWED_VERSION
    || contentVersion === LITERACY_MOCK_PACED_VERSION || usesAreaPacing(contentVersion);
  return bank.filter(item => item.contentVersion === contentVersion && item.mediaReady !== false
    && !(continuous && continuousExclusions.has(item.id))
    // The paper-kite story never says Pia flew the kite. Its first-event
    // key remains valid, but new plans should use four real events.
    && !(reviewNewItems && (item.id === 'mock.v14.read.paper-kite' || literacyMockReviewIssue(item)))
    && !item.tutorialOnly && !tutorials.has(item.stimulusKey) && isLiteracyItemEligible(item)
    && item.adaptiveMixedEligible === true && item.adaptiveDemand?.operation
    && item.adaptiveAreaVersion === literacyMockBoundaryLimits(contentVersion).areaVersion
    && Number.isInteger(band(item)) && band(item) >= 0 && band(item) <= LITERACY_MOCK_AREA_MAX[item.domainId]
    && !failed(item));
}
function fresh(items, exposures) {
  const history = buildLiteracyExposureIndex({ exposures });
  const stimuli = new Set(exposures.map(item => item.stimulusKey || item.itemSnapshot?.stimulusKey).filter(Boolean));
  return items.filter(item => !stimuli.has(item.stimulusKey) && !getLiteracyExposure(item, history).knownFamiliar);
}
// V9 keeps each foundational lexical target in one area. This is an explicit
// route reservation; it does not make copies in other areas independent.
function entryOwnership(items, routingPolicy) {
  // Explicit V11 reservations protect genuinely new target stock across oral,
  // printed and CVC variants. The authored owner is stable across failures.
  const authoredOwners = new Map(items.filter(item => isLiteracyMockProgressionVersion(item.contentVersion) && item.routeReservationArea)
    .map(item => [item.targetWord,item.routeReservationArea]));
  const listening = new Set(items.filter(item => item.skillId === 'listen_words_phrases' && band(item) === 1
    && (!authoredOwners.has(item.targetWord)||authoredOwners.get(item.targetWord)==='listening')).map(item => item.targetWord));
  const reading = new Set(items.filter(item => item.skillId === 'picture_word_reading' && !listening.has(item.targetWord)
    && (!authoredOwners.has(item.targetWord)||authoredOwners.get(item.targetWord)==='reading')).map(item => item.targetWord));
  const vocabulary = new Set(items.filter(item => item.skillId === 'picture_vocabulary' && !listening.has(item.targetWord) && !reading.has(item.targetWord)).map(item => item.targetWord));
  const language = new Set(items.filter(item => item.domainId === 'language' && item.foundationBand !== undefined).map(item => item.targetWord));
  const owners = new Map([...listening].map(word => [word, 'listening']).concat([...reading].map(word => [word, 'reading']),
    [...vocabulary].map(word => [word, 'vocabulary']), [...language].map(word => [word, 'language']),[...authoredOwners]));
  return items.filter(item => {
    const family = canonicalLiteracyIdentity(item).familyId;
    const word = family?.startsWith('mock-foundation-word:') ? family.slice('mock-foundation-word:'.length) : null;
    // A word's presence in a beginner picture or listening pool is not a prior
    // exposure. Upper vocabulary items may use it for contextual meaning.
    // Keep explicit authored reservations and check the pupil's actual history
    // and all items in the plan for shared identities during allocation.
    if (continuousRouting(item.contentVersion, routingPolicy) && item.domainId === 'vocabulary'
      && item.skillId === 'context_clues' && !authoredOwners.has(word)) return true;
    if(isLiteracyMockProgressionVersion(item.contentVersion) && item.domainId==='phonics' && owners.get(item.targetWord || canonicalLiteracyIdentity(item).passageKey)==='language')return false;
    if(isLiteracyMockProgressionVersion(item.contentVersion) && item.domainId==='phonics' && band(item)===1){
      const target=item.targetWord || canonicalLiteracyIdentity(item).passageKey;
      if(owners.get(target)==='reading')return false;
    }
    // V11's additional CVC contrasts share real word exposure with the
    // oral/reading areas. Keep these alternatives available; actual plan
    // allocation and delivered history still enforce global freshness.
    return isLiteracyMockProgressionVersion(item.contentVersion) && item.domainId === 'phonics'
      || !owners.has(word) || owners.get(word) === item.domainId;
  });
}
function historicalOfflinePool(candidates, plan, byId) {
  const reserved = plan.itemIds.map(id => byId.get(id));
  reserved.push(...selectLiteracyMockPrintRetakePool(candidates, plan, byId, { boundary: true }).filter(item => !plan.itemIds.includes(item.id)));
  const assets = new Set(reserved.flatMap(mediaPaths));
  for (const [domain, maximum] of Object.entries(LITERACY_MOCK_AREA_MAX)) for (let stage = 0; stage <= maximum; stage++) {
    if (domain === 'print' && stage <= 1) continue;
    // From entry zero, stage k first becomes available after k successes.
    // Include one extra candidate at this demand. Repair still requires an
    // exact task/access/source-level match and safely holds if none remains.
    const version = reserved[0]?.contentVersion;
    const firstPossible = isLiteracyMockProgressionVersion(version) && stage > 0 ? 2 * stage + 1 : stage;
    const total = literacyMockBoundaryLimits(version).budgets[domain] - firstPossible + 1;
    const needed = Math.max(0, total - reserved.filter(item => item.domainId === domain && band(item) === stage).length);
    if (!needed) continue;
    // V11 retains a union of possible branch questions, not one committed
    // future sitting. Cached alternatives may share a semantic target across
    // demands/areas; each actual plan and delivered prefix remain globally
    // independent. Requiring all hypothetical branches to be independent would
    // exhaust valid stock that no child can encounter in one sitting.
    const branch = isLiteracyMockProgressionVersion(version)
      ? reserved.filter(item => item.domainId===domain && band(item)===stage)
      : reserved.filter(item => item.domainId!==domain || band(item)===stage);
    const pool = shuffleLiteracyMock(fresh(candidates, branch).filter(item => item.domainId === domain && band(item) === stage), `${plan.seed}:${domain}:${stage}:offline`);
    pool.sort((left, right) => mediaPaths(left).filter(path => !assets.has(path)).length - mediaPaths(right).filter(path => !assets.has(path)).length);
    const selected = allocateIndependentItems(Array.from({ length: needed }, () => pool));
    if (!selected) throw capacityError(`Not enough fresh ${domain} questions at demand ${stage}.`);
    for (const item of selected) { reserved.push(item); for (const path of mediaPaths(item)) assets.add(path); }
  }
  return reserved.map(item => item.id);
}

function balancedOfflinePool(candidates, plan, byId, limit, version, routingPolicy) {
  const initial = plan.itemIds.map(id => byId.get(id));
  const reserved = [...initial], assets = new Set(reserved.flatMap(mediaPaths));
  const { budgets } = literacyMockBoundaryLimits(version);
  // Both schedules give every area two visits by the end of question 16.
  // No area can finish before its second response.
  const minOtherAnswers = 2 * (LITERACY_MOCK_AREA_ORDER.length - 1);
  const possibleAreaVisits = Math.max(2, limit - minOtherAnswers);
  const keep = items => {
    for (const item of items) {
      reserved.push(item);
      for (const path of mediaPaths(item)) assets.add(path);
    }
  };
  const newAssetCount = item => mediaPaths(item).filter(path => !assets.has(path)).length;
  for (const [domain, maximum] of Object.entries(LITERACY_MOCK_AREA_MAX)) {
    const visits = Math.min(budgets[domain], possibleAreaVisits);
    for (let stage = 0; stage <= maximum; stage++) {
      // A new area can inherit any reachable step on its very first visit.
      const firstVisit = continuousRouting(version, routingPolicy) ? 1
        : usesPairedLiteracyMockRouting(version) ? 1 + Math.abs(stage - 1) : literacyMockFirstPossibleOrdinal(stage);
      const reachable = visits - firstVisit + 1;
      if (reachable < 1) break;
      const here = item => item.domainId === domain && band(item) === stage;
      const branch = reserved.filter(here);
      const pool = shuffleLiteracyMock(fresh(candidates.filter(here), branch), `${plan.seed}:${domain}:${stage}:offline`);
      pool.sort((left, right) =>
        (usesAreaPacing(version) ? Number(isLesson(left)) - Number(isLesson(right)) : 0)
        || newAssetCount(left) - newAssetCount(right));
      const target = domain === 'print' && stage <= 1 ? Math.min(reachable, LITERACY_MOCK_V11_PRINT_LETTER_LIMIT) : reachable;
      let amount = Math.max(0, target + 1 - branch.length);
      // Bank exhaustion on a possible branch does not prevent a viable entry
      // plan. Keep as much independent capacity as exists and let an actual
      // exhausted route surface a capacity stop.
      while (amount > 0) {
        const selected = allocateIndependentItems(Array.from({ length: amount }, () => pool));
        if (selected) { keep(selected); break; }
        amount--;
      }
    }
  }
  if (usesPairedLiteracyMockRouting(version)) {
    // Media reuse alone would discard less common interactions. Keep a fresh
    // representative of each response format at each reachable area/demand.
    const key = item => JSON.stringify([item.domainId, band(item), item.format,
      usesAreaPacing(version) && starterComparison(item)]);
    const held = new Set(reserved.map(key));
    const reachable = new Set(reserved.map(item => JSON.stringify([item.domainId, band(item)])));
    for (const item of shuffleLiteracyMock(candidates, `${plan.seed}:formats`)) {
      if (!held.has(key(item)) && reachable.has(JSON.stringify([item.domainId, band(item)]))) {
        keep([item]);
        held.add(key(item));
      }
    }
  }
  // Retain a repair representative where a demand mixes different constructs,
  // modalities or source levels. A broadly similar demand cannot repair it.
  const conditions = item => JSON.stringify([band(item),item.level,literacyMockTaskKey(item)]);
  const exemplars = new Map([...reserved].reverse().map(item => [conditions(item), item]));
  for (const [key, original] of exemplars) {
    const failedPaths = new Set(mediaPaths(original));
    const overlap = item => mediaPaths(item).filter(path => failedPaths.has(path)).length;
    const existing = reserved.filter(item => conditions(item) === key);
    const known = fresh(existing, [original]);
    const candidatesAtTask = fresh(candidates.filter(item => conditions(item) === key), existing);
    const alternative = shuffleLiteracyMock(candidatesAtTask, `${plan.seed}:${key}:repair`)
      .sort((left, right) => overlap(left) - overlap(right) || newAssetCount(left) - newAssetCount(right))[0];
    if (alternative && (!known.length || known.every(item => overlap(item) > overlap(alternative)))) keep([alternative]);
  }
  return reserved.map(item => item.id);
}

function starterComparison(item) {
  return item?.adaptiveDemand?.operation === 'relate_word_meanings' && item.level === 1 && item.format === 'choice';
}

function allocateBoundarySlots(slots, candidates, seed, continuous) {
  const domains = slots.map(slot => slot.domain);
  const selected = allocateIndependentItems(slots.map(slot => slot.pool), domains);
  if (selected || !continuous || slots.some(slot => slot.current && !slot.pool.length)) return selected;

  // Future questions are recalculated before presentation. Reserving multiple
  // hypothetical steps can exhaust a shared passage/word family even though
  // the required next question and fresh stock in every area are available.
  const alternatives = slots.map(({ domain, demand, pool, current }, index) => {
    if (current) return pool;
    const otherSteps = shuffleLiteracyMock(candidates.filter(item => item.domainId === domain && band(item) !== demand),
      `${seed}:placeholder:${index}:${demand}`);
    otherSteps.sort((left, right) => Math.abs(band(left) - demand) - Math.abs(band(right) - demand));
    return [...pool, ...otherSteps];
  });
  return allocateIndependentItems(alternatives, domains);
}

export function selectLiteracyMockBoundaryPlan(bank, { sessionId, studentId, itemCount, seed, exposures = [], onOfflineItems, routingPolicy } = {}) {
  const version = bank.find(item => isLiteracyMockBoundaryVersion(item.contentVersion))?.contentVersion;
  const {maximum, areaVersion} = literacyMockBoundaryLimits(version);
  if (!sessionId || !studentId) throw new Error('A boundary plan needs a session and learner.');
  const limit = literacyMockQuestionLimit(version, itemCount, maximum);
  const schedule = literacyMockBoundarySchedule([], {bank,sessionId}).slice(0, limit), planSeed = seed || `${sessionId}:${studentId}:${areaVersion}`;
  const candidates = fresh(entryOwnership(usable(bank, [], routingPolicy), routingPolicy), exposures), ordinals = {};
  const slots = schedule.map((domain, index) => {
    const demand = literacyMockBoundaryPlaceholderBand(version,domain, ordinals[domain] = (ordinals[domain] || 0) + 1);
    const pool = shuffleLiteracyMock(candidates.filter(item => item.domainId === domain && band(item) === demand), `${planSeed}:${index}:entry`);
    return { domain, demand, pool, current:index === 0 };
  });
  const selected = allocateBoundarySlots(slots, candidates, planSeed, continuousRouting(version, routingPolicy));
  if (!selected) throw capacityError('Not enough fresh questions for the bounded boundary test.');
  const plan = { itemIds: selected.map(item => item.id), seed: planSeed };
  if (onOfflineItems) {
    const byId = new Map(bank.map(item => [item.id, item]));
    onOfflineItems((version === LITERACY_MOCK_BALANCED_VERSION || usesPairedLiteracyMockRouting(version))
      ? balancedOfflinePool(candidates, plan, byId, limit, version, routingPolicy)
      : historicalOfflinePool(candidates, plan, byId));
  }
  return plan;
}

export function adaptLiteracyMockBoundaryPlan(bank, plan, responses = [], failures = [], presentations = [], { exposures = [], itemCount, sessionId = plan.seed.split(':')[0], routingPolicy } = {}) {
  const byId = new Map(bank.map(item => [item.id, item]));
  const version = bank[0]?.contentVersion;
  const limit = literacyMockQuestionLimit(version, itemCount, literacyMockBoundaryLimits(version).maximum);
  if (responses.length > plan.itemIds.length || responses.some((row, index) => row.questionId !== plan.itemIds[index])
    || plan.itemIds.some(id => !byId.has(id)) || plan.itemIds.length > limit) throw new Error('Invalid adaptive boundary history.');
  const shown = new Set(presentations.map(row => row.questionId)), failed = blocked(failures);
  if (plan.itemIds.some((id, index) => index > responses.length && shown.has(id))) throw new Error('Invalid adaptive boundary presentation history.');
  const current = byId.get(plan.itemIds[responses.length]);
  const frozenCurrent = current && (shown.has(current.id) || failed(current));
  // A previously shown current question survives late assistance. Treat it as
  // a reserved unscored slot only while building future placeholders; its real
  // answer will recompute the state and can restore unused bounded slots.
  const reservedRows = frozenCurrent ? [...responses, { questionId: current.id, responseStatus: 'skipped', evidenceType: 'unscored', isCorrect: null }] : responses;
  const schedule = literacyMockBoundarySchedule(reservedRows, { bank: byId, sessionId }).slice(0, limit);
  const states = literacyMockBoundaryState(responses, { bank: byId });
  const prefix = plan.itemIds.slice(0, responses.length + (frozenCurrent ? 1 : 0));
  const frozen = prefix.map(id => byId.get(id));
  const candidates = fresh(entryOwnership(usable(bank, failures, routingPolicy), routingPolicy), [...exposures, ...frozen]);
  const lastAnswer = responses.at(-1);
  const continuous = continuousRouting(version, routingPolicy);
  const firstByArea = new Map(), counts = new Map();
  for (let index = 0; index < schedule.length; index++) {
    const domain = schedule[index];
    if (index >= responses.length && !firstByArea.has(domain)) firstByArea.set(domain, index);
  }
  for (const row of responses) if (isEligibleLiteracyResponse(row)) counts.set(row.skillId, (counts.get(row.skillId) || 0) + 1);
  const formatCounts = new Map();
  const recentFoils = new Set();
  const repeatedFoils = new Map();
  if (usesPairedLiteracyMockRouting(version) && responses.length) {
    for (const { questionId } of responses) {
      const format = byId.get(questionId).format;
      formatCounts.set(format, (formatCounts.get(format) || 0) + 1);
    }
    const foilLabels = item => item.format === 'choice' ? item.choices
      .filter(choice => choice.id !== item.answer && choice.label)
      .map(choice => choice.label.trim().toLowerCase()) : [];
    for (const { questionId } of responses.slice(-4)) {
      for (const label of foilLabels(byId.get(questionId))) recentFoils.add(label);
    }
    for (const item of candidates) repeatedFoils.set(item.id, foilLabels(item).filter(label => recentFoils.has(label)).length);
  }
  const taughtLessonCount = frozen.filter(isLesson).length;
  // The same vocabulary band contains spoken comparisons, picture sorts
  // and three simultaneous silent reading matches. Format variety alone
  // must not promote a picture sort into a harder printed word comparison.
  const preferStarterWords = usesAreaPacing(version) && !responses.some(row => {
    const task = byId.get(row.questionId);
    return task.adaptiveDemand?.operation === 'relate_word_meanings' && row.isCorrect
      && (!row.classification || row.classification === 'independent') && isEligibleLiteracyResponse(row);
  });
  const domainOrdinals = {};
  const slots = [];
  for (let index = 0; index < schedule.length; index++) {
    const domain = schedule[index], ordinal = domainOrdinals[domain] = (domainOrdinals[domain] || 0) + 1;
    if (index < prefix.length) continue;
    let demand = firstByArea.get(domain) === index ? states[domain].nextBand : literacyMockBoundaryPlaceholderBand(version, domain, ordinal);
    if (continuous && index === responses.length) {
      if (usesAreaPacing(version)) demand = pacedLiteracyMockNextBand(responses, byId, domain, schedule.slice(index));
      else if (version === LITERACY_MOCK_PACED_VERSION) demand = pacedLiteracyMockNextBand(responses, byId, domain);
      else if (version === LITERACY_MOCK_REVIEWED_VERSION) demand = reviewedLiteracyMockNextBand(responses, byId, domain);
      else demand = continuousLiteracyMockBand(lastAnswer, byId.get(lastAnswer?.questionId), domain);
    }
    const original = byId.get(plan.itemIds[index]);
    const pool = shuffleLiteracyMock(candidates.filter(item => item.domainId === domain && band(item) === demand), `${plan.seed}:${index}:${responses.length}:${demand}`);
    // Share the story-shape allowance across listening and print. An exact
    // band with only lesson items left can still serve an independent task.
    const preferVariety = usesAreaPacing(version) && taughtLessonCount >= 2;
    const firstComparison = preferStarterWords && domain === 'vocabulary' && demand === 2;
    pool.sort((left, right) =>
      (preferVariety ? Number(isLesson(left)) - Number(isLesson(right)) : 0)
      || (firstComparison ? left.level - right.level || Number(left.format === 'match') - Number(right.format === 'match') : 0)
      || (formatCounts.get(left.format) || 0) - (formatCounts.get(right.format) || 0)
      || (counts.get(left.skillId) || 0) - (counts.get(right.skillId) || 0)
      || (repeatedFoils.get(left.id) || 0) - (repeatedFoils.get(right.id) || 0)
      || Number(right.id === original?.id) - Number(left.id === original?.id));
    slots.push({ domain, demand, pool, current:index === responses.length });
  }
  const selected = allocateBoundarySlots(slots, candidates, plan.seed, continuous);
  if (!selected) throw capacityError('A fresh question at the appropriate demand is unavailable. Saved answers are safe.');
  return { ...plan, itemIds: [...prefix, ...selected.map(item => item.id)] };
}

/** Repair preserves the actual task, access, source level and authored demand. */
export function repairLiteracyMockBoundaryPlan(bank, plan, responses = [], failures = [], _presentations = [], { exposures = [], content = false, routingPolicy } = {}) {
  void _presentations;
  const byId = new Map(bank.map(item => [item.id, item])), failed = blocked(failures);
  const affected = plan.itemIds.flatMap((id, index) => index >= responses.length && (content ? !isLiteracyItemEligible(byId.get(id)) : failed(byId.get(id))) ? [index] : []);
  if (!affected.length) return { plan, unavailable: false };
  const slots = new Set(affected), frozen = plan.itemIds.filter((_, index) => !slots.has(index)).map(id => byId.get(id));
  const candidates = fresh(entryOwnership(usable(bank, failures, routingPolicy), routingPolicy), [...exposures, ...frozen]);
  const options = affected.map(index => {
    const original = byId.get(plan.itemIds[index]);
    return shuffleLiteracyMock(candidates.filter(item => band(item) === band(original) && sameLiteracyMockTask(item, original, { includeLevel: true })), `${plan.seed}:${index}:repair`);
  });
  const selected = allocateIndependentItems(options);
  if (!selected) return { plan, unavailable: true };
  const itemIds = [...plan.itemIds]; affected.forEach((index, selectedIndex) => { itemIds[index] = selected[selectedIndex].id; });
  return { plan: { ...plan, itemIds }, unavailable: false };
}
