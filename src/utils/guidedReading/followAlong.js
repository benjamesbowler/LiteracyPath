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

// Short sentences can start and end between two timeupdate events. Sample the
// recording on paint, never advancing by wall time during a pause or stall.
export function observeGuidedReadingClock(audio, onTime, animation = window) {
  const controller = new AbortController();
  const { signal } = controller;
  let frame = 0;
  const sample = () => onTime(audio.currentTime);
  const tick = () => {
    sample();
    if (!audio.paused && !audio.ended) frame = animation.requestAnimationFrame(tick);
  };
  const start = () => {
    animation.cancelAnimationFrame(frame);
    tick();
  };
  const hold = () => {
    animation.cancelAnimationFrame(frame);
    sample();
  };
  audio.addEventListener("playing", start, { signal });
  audio.addEventListener("pause", hold, { signal });
  audio.addEventListener("waiting", hold, { signal });
  audio.addEventListener("seeked", sample, { signal });
  audio.addEventListener("timeupdate", sample, { signal });
  tick();
  return () => {
    animation.cancelAnimationFrame(frame);
    controller.abort();
  };
}
