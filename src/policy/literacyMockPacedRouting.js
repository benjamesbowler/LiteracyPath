import { LITERACY_MOCK_DEMAND_ANCHORS } from './literacyMockReviewedDemand.js';
import { isEligibleLiteracyResponse } from '../utils/literacyEvidence.js';

// Fixed-point units make replayed decisions identical in the browser and SQL.
export const LITERACY_MOCK_PACE = Object.freeze({
  unitsPerAnchor: 8, typicalStep: 3, maxStep: 5, maxShownJump: 2,
  maxAnchor: Math.max(...Object.values(LITERACY_MOCK_DEMAND_ANCHORS).flat()),
});

export function pacedLiteracyMockNextBand(rows, byId, nextArea) {
  const { unitsPerAnchor, typicalStep, maxStep, maxShownJump, maxAnchor } = LITERACY_MOCK_PACE;
  let target, previous;
  for (const row of rows) {
    if (row.responseStatus === 'media_failed') continue;
    const item = byId.get(row.questionId) || row.itemSnapshot || row.questionSnapshot || row;
    const anchor = LITERACY_MOCK_DEMAND_ANCHORS[item.domainId]?.[item.adaptiveAreaBand];
    if (anchor === undefined) continue;
    previous = anchor;
    target ??= anchor * unitsPerAnchor;
    if ((row.classification && row.classification !== 'independent') || !isEligibleLiteracyResponse(row)) continue;
    const direction = row.isCorrect ? 1 : -1;
    // An unexpected outcome supplies more evidence than success far below the
    // target or a miss well above it. Every independent answer still counts.
    const expected = Math.trunc((target - anchor * unitsPerAnchor) / unitsPerAnchor);
    const change = Math.min(maxStep, Math.max(1, typicalStep - direction * expected));
    target = Math.max(0, Math.min(maxAnchor * unitsPerAnchor, target + direction * change));
  }
  if (target === undefined) return 1;

  // Project the same retained target into the destination area's ladder. A
  // coarse displayed step does not replace the evidence-derived target.
  const choices = LITERACY_MOCK_DEMAND_ANCHORS[nextArea].map((anchor, band) => ({
    band, distance: Math.abs(anchor * unitsPerAnchor - target), movement: Math.abs(anchor - previous),
  }));
  return choices.filter(choice => choice.movement <= maxShownJump)
    .sort((left, right) => left.distance - right.distance || left.movement - right.movement || left.band - right.band)[0].band;
}
