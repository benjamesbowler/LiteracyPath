// A knot at the base of each outward fork. Its contours use route units,
// independent of the word deck, hit geometry and the width of the display.
export const hollowRings = [
  [1, 1, '#533122'], [.94, 3, '#a16b40'], [.84, 4, '#d1995e'], [.77, 3.7, '#94633b'],
  [.69, 2.8, '#613822'], [.59, 2.1, '#351f1c'], [.46, 1.8, '#211417'], [0, 1.6, '#140e15']
];
export function climbHollowPoint(section, angle, radius) {
  const scale = radius * (1 + .035 * Math.sin(angle * 5 + section) + .024 * Math.sin(angle * 9));
  const y = Math.sin(angle) * scale;
  return { x: (Math.cos(angle) * scale * (1 - .2 * y) + .1 * y * Math.cos(section)) * 68,
    y: y * 92 - 124 };
}
