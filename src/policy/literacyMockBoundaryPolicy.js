import { LITERACY_MOCK_AREA_ORDER,LITERACY_MOCK_AREA_MAX } from './literacyMockAdaptivePolicy.js';
import { literacyMockBoundaryStateV9, literacyMockBoundaryScheduleV9,
  LITERACY_MOCK_V9_AREA_BUDGETS, LITERACY_MOCK_V9_MAX_ITEMS, LITERACY_MOCK_V9_AREA_VERSION } from './literacyMockBoundaryV9.js';
import { literacyMockProgressionV11, LITERACY_MOCK_V11_AREA_BUDGETS,
  LITERACY_MOCK_V14_MAX_ITEMS, LITERACY_MOCK_V14_AREA_BUDGETS, LITERACY_MOCK_V11_MAX_ITEMS, LITERACY_MOCK_V11_AREA_VERSION, LITERACY_MOCK_V11_PRINT_LETTER_LIMIT, literacyMockSuccessesToAdvanceV11 } from './literacyMockProgressionV11.js';
import { pacedLiteracyMockNextBand } from './literacyMockPacedRouting.js';
import { reviewedLiteracyMockFuture } from './literacyMockReviewedDemand.js';
import { usesAreaPacing, LITERACY_MOCK_FOLLOWUP_VERSION, LITERACY_MOCK_PACED_VERSION, LITERACY_MOCK_REVIEWED_VERSION, isLiteracyMockProgressionVersion, usesPairedLiteracyMockRouting, LITERACY_MOCK_BALANCED_VERSION } from './literacyMockVersions.js';

export function literacyMockBoundaryLimits(version) {
  if (usesPairedLiteracyMockRouting(version)) return { budgets: LITERACY_MOCK_V14_AREA_BUDGETS, maximum: LITERACY_MOCK_V14_MAX_ITEMS, areaVersion: LITERACY_MOCK_V11_AREA_VERSION };
  return isLiteracyMockProgressionVersion(version)
    ? { budgets: LITERACY_MOCK_V11_AREA_BUDGETS, maximum: LITERACY_MOCK_V11_MAX_ITEMS, areaVersion: LITERACY_MOCK_V11_AREA_VERSION }
    : { budgets: LITERACY_MOCK_V9_AREA_BUDGETS, maximum: LITERACY_MOCK_V9_MAX_ITEMS, areaVersion: LITERACY_MOCK_V9_AREA_VERSION };
}
export function literacyMockBoundaryVersion(rows = [], { bank, contentVersion } = {}) {
  if (contentVersion) return contentVersion;
  const values = bank instanceof Map ? bank.values() : bank || [];
  for (const item of values) if (item?.contentVersion) return item.contentVersion;
  return rows.find(row => row.itemSnapshot?.contentVersion || row.contentVersion)?.itemSnapshot?.contentVersion
    || rows.find(row => row.contentVersion)?.contentVersion;
}
export function literacyMockBoundaryState(rows = [], options = {}) {
  const version = literacyMockBoundaryVersion(rows, options);
  if (!isLiteracyMockProgressionVersion(version)) return literacyMockBoundaryStateV9(rows, options);
  const states = literacyMockProgressionV11(rows, { ...options, immediateRouting: usesPairedLiteracyMockRouting(version) });
  if (version === LITERACY_MOCK_PACED_VERSION || usesAreaPacing(version)) {
    const print = states.print;
    if (print.lowerLetterTargets.length >= LITERACY_MOCK_V11_PRINT_LETTER_LIMIT
      && (print.stopReason === null || print.stopReason === 'letter_limit')) {
      const byId = options.bank instanceof Map ? options.bank : new Map((options.bank || []).map(item => [item.id, item]));
      const nextBand = usesAreaPacing(version)
        ? pacedLiteracyMockNextBand(rows, byId, 'print', ['print'], { projectionOnly: true })
        : pacedLiteracyMockNextBand(rows, byId, 'print');
      const stopReason = nextBand <= 1 ? 'letter_limit' : print.answered >= LITERACY_MOCK_V14_AREA_BUDGETS.print ? 'budget_limit' : null;
      Object.assign(print, { nextBand, stopReason, complete: stopReason !== null });
    }
  }
  if (version === LITERACY_MOCK_FOLLOWUP_VERSION) {
    // The last three independent responses must be the *same* task at one
    // demand. A different operation, a skip or help breaks this run.
    const items = options.bank instanceof Map ? options.bank : new Map((options.bank || []).map(item => [item.id, item]));
    for (const state of Object.values(states)) {
      if (state.complete || !state.streakBand || state.incorrectStreak < 3) continue;
      const recent = rows.filter(row => row.responseStatus !== 'media_failed')
        .map(row => items.get(row.questionId) || row.itemSnapshot || row.questionSnapshot || row)
        .filter(item => item.domainId === state.domainId).slice(-3);
      const operation = recent[0]?.adaptiveDemand?.operation;
      if (recent.length === 3 && operation && recent.every(item => item.adaptiveDemand?.operation === operation)) {
        Object.assign(state, { stopReason: 'repeated_task_misses', complete: true });
      }
    }
  }
  return states;
}
export function literacyMockBoundarySchedule(rows = [], options = {}) {
  const version = literacyMockBoundaryVersion(rows, options);
  if (!isLiteracyMockProgressionVersion(version)) return literacyMockBoundaryScheduleV9(rows, options);
  const byId = options.bank instanceof Map ? options.bank : new Map((options.bank || []).map(item => [item.id,item]));
  const prefix = rows.filter(row => row.responseStatus !== 'media_failed').map(row => (byId.get(row.questionId) || row.itemSnapshot || row.questionSnapshot || row).domainId);
  const {budgets,maximum} = literacyMockBoundaryLimits(version);
  if (prefix.length > maximum || prefix.some(domain => !budgets[domain])) throw Error('Invalid adaptive boundary history.');
  const states = literacyMockBoundaryState(rows, options), seen = {}, future = [];
  for (const domain of LITERACY_MOCK_AREA_ORDER) {
    if (states[domain].answered > budgets[domain]) throw Error('Invalid adaptive boundary history.');
    seen[domain] = 0;
  }
  if (version === LITERACY_MOCK_BALANCED_VERSION || usesPairedLiteracyMockRouting(version)) {
    const remaining = literacyMockBalancedFuture(states, options.sessionId, budgets, usesPairedLiteracyMockRouting(version) ? 2 : 1);
    return [...prefix, ...(version === LITERACY_MOCK_REVIEWED_VERSION ? reviewedLiteracyMockFuture(remaining, rows, byId) : remaining)];
  }
  for (let round=0; round<Math.ceil(Math.max(...Object.values(budgets))/2); round++) {
    for (const domain of LITERACY_MOCK_AREA_ORDER) for(let slot=0;slot<2;slot++) {
      const ordinal = ++seen[domain];
      if (ordinal<=budgets[domain] && ordinal>states[domain].answered && !states[domain].complete) future.push(domain);
    }
  }
  return [...prefix,...future];
}

// V13 offers one observation per area per pass. V14 pairs observations so
// the second question can respond immediately to the first. Rotate the opening.
function literacyMockBalancedFuture(states, sessionId, budgets, slotsPerArea) {
  const tail = String(sessionId || '').slice(-1);
  const shift = /^[\da-f]$/i.test(tail) ? parseInt(tail, 16) % LITERACY_MOCK_AREA_ORDER.length : 0;
  const order = [...LITERACY_MOCK_AREA_ORDER.slice(shift), ...LITERACY_MOCK_AREA_ORDER.slice(0, shift)];
  const future = [];
  for (let first = 1; first <= Math.max(...Object.values(budgets)); first += slotsPerArea) {
    for (const area of order) {
      for (let ordinal = first; ordinal < first + slotsPerArea; ordinal++) {
        if (!states[area].complete && ordinal > states[area].answered && ordinal <= budgets[area]) future.push(area);
      }
    }
  }
  return future;
}

export function literacyMockFirstPossibleOrdinal(band) {
  let ordinal = 1;
  for (let earlier = 0; earlier < band; earlier++) ordinal += literacyMockSuccessesToAdvanceV11(earlier);
  return ordinal;
}

// Unseen placeholders reserve a feasible spread of tasks; they never predict
// a response. The next unseen item alone is replaced by the observed demand.
export function literacyMockBoundaryPlaceholderBand(version,domain,ordinal){
 if(usesPairedLiteracyMockRouting(version)) return Math.min(LITERACY_MOCK_AREA_MAX[domain], ordinal);
 if(domain==='print')return ordinal>5?2:0;
 if(!isLiteracyMockProgressionVersion(version))return 0;
 return Math.min(LITERACY_MOCK_AREA_MAX[domain],ordinal<=3?0:1+Math.floor((ordinal-4)/2));
}
