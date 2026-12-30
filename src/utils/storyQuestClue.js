// A 4:3 card shows 1/3 of a 16:9 scene horizontally and 4/9 vertically.
// For clues near the edges, shift the crop instead of revealing blank paper.
export function storyQuestClueCentre(target) {
  if (!Array.isArray(target) || target.length !== 2 || !target.every(Number.isFinite)) return null;
  return target.map((value, axis) => {
    const margin = axis ? 200 / 9 : 100 / 6;
    return Math.min(100 - margin, Math.max(margin, value));
  });
}
