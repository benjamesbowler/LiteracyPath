// Fisher–Yates with a repeatable lesson seed. A retry preserves the authored
// order; the runtime uses a new seed only for an explicitly fresh game.
export function shufflePresentationChoices(items, seed) {
  let state = 2166136261;
  for (const ch of String(seed)) state = Math.imul(state ^ ch.charCodeAt(0), 16777619) >>> 0;
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    const j = Math.floor(((value ^ (value >>> 14)) >>> 0) / 4294967296 * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}


// Return identities, not strings. Repeated letters can be picked separately.
// A distractor before or after an intact answer still leaves a copying cue.
export function mixTeachingTiles(parts, seed, targetLength = parts.length) {
  const indices = parts.map((_, index) => index);
  const answer = parts.slice(0, targetLength);
  const givesAwayAnswer = order => order.some((_, start) =>
    start + targetLength <= order.length && answer.every((text, j) => parts[order[start + j]] === text));
  for (let attempt = 0; attempt < 12; attempt++) {
    const order = shufflePresentationChoices(indices, seed + ':' + attempt);
    if (!givesAwayAnswer(order)) return order;
  }
  // Group the first value at the opposite end from the first different
  // value. For any non-constant answer this reverses a required adjacency.
  if (answer.some(text => text !== answer[0])) {
    return indices.filter(i => parts[i] !== answer[0]).concat(indices.filter(i => parts[i] === answer[0]));
  }
  // A one-part or uniform answer may be impossible to conceal.
  const others = indices.filter(i => parts[i] !== answer[0]);
  const same = indices.filter(i => parts[i] === answer[0]);
  const groups = Array.from({length: others.length + 1}, () => []);
  same.forEach((i, n) => groups[n % groups.length].push(i));
  return groups.flatMap((group, n) => n < others.length ? [...group, others[n]] : group);
}
