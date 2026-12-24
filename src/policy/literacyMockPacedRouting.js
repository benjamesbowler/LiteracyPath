import { LITERACY_MOCK_DEMAND_ANCHORS } from './literacyMockReviewedDemand.js';
import { isEligibleLiteracyResponse } from '../utils/literacyEvidence.js';

// Fixed-point units make replayed decisions identical in the browser and SQL.
export const LITERACY_MOCK_PACE = Object.freeze({
  unitsPerAnchor: 8, typicalStep: 3, maxStep: 5, maxShownJump: 2,
  maxAnchor: Math.max(...Object.values(LITERACY_MOCK_DEMAND_ANCHORS).flat()),
});

export function pacedLiteracyMockNextBand(rows, byId, nextArea, upcoming = null, { projectionOnly = false } = {}) {
  const streak = new Map();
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
    if (upcoming) {
      const last = streak.get(item.domainId);
      streak.set(item.domainId, { anchor, direction, confirmed: last?.direction === direction });
    }
    // An unexpected outcome supplies more evidence than success far below the
    // target or a miss well above it. Every independent answer still counts.
    const expected = Math.trunc((target - anchor * unitsPerAnchor) / unitsPerAnchor);
    const change = Math.min(maxStep, Math.max(1, typicalStep - direction * expected));
    target = Math.max(0, Math.min(maxAnchor * unitsPerAnchor, target + direction * change));
  }
  if (target === undefined) return 1;

  // Project the same retained target into the destination area's ladder. A
  // coarse displayed step does not replace the evidence-derived target.
  // Work backwards through the actual remaining blueprint. Approach a known
  // return gradually, without using an unoffered or helped task as evidence.
  // A successful area can bridge down when a later return needs an easier task.
  let low = 0, high = maxAnchor;
  for (let i = (upcoming?.length || 0) - 1; i >= 0; i--) {
    // A correct or incorrect first response can close a paired area.
    // Never rely on its second question to bridge a change in demand.
    if (i > 0 && upcoming[i] === upcoming[i - 1]) continue;
    const area = upcoming[i], local = streak.get(area);
    const steps = LITERACY_MOCK_DEMAND_ANCHORS[area];
    const reachable = steps.filter(anchor => anchor >= low - maxShownJump && anchor <= high + maxShownJump);
    low = reachable[0];
    high = reachable.at(-1);
    if (!local?.confirmed) continue;
    if (local.direction < 0) {
      high = Math.min(high, local.anchor);
      low = Math.min(low, high);
    } else {
      low = Math.min(high, Math.max(low, local.anchor));
    }
  }
  const choices = LITERACY_MOCK_DEMAND_ANCHORS[nextArea].map((anchor, band) => ({
    band, outside: Math.max(0, low - anchor, anchor - high), distance: Math.abs(anchor * unitsPerAnchor - target), movement: Math.abs(anchor - previous),
  }));
  // A potential return determines whether Print has any work left. The
  // preceding area's position cannot itself justify reopening Print.
  return choices.filter(choice => projectionOnly || choice.movement <= maxShownJump)
    .sort((left, right) => left.outside - right.outside || left.distance - right.distance || left.movement - right.movement || left.band - right.band)[0].band;
}
