export function matchingGuidedReadingSentenceIntervals(timing, text, audioPath, sentenceCount) {
  if (!timing || !audioPath || timing.text !== text || timing.audioPath !== audioPath) return null;
  const intervals = timing.intervals;
  if (!Array.isArray(intervals) || !sentenceCount || intervals.length !== sentenceCount) return null;

  let previousEnd = 0;
  for (const interval of intervals) {
    if (!Array.isArray(interval) || interval.length !== 2) return null;
    const [start, end] = interval;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < previousEnd || end <= start) return null;
    previousEnd = end;
  }
  return intervals;
}

export function guidedReadingSentenceAtTime(intervals, time) {
  const index = intervals.findIndex(([start, end]) => time >= start && time < end);
  return index < 0 ? null : index;
}
