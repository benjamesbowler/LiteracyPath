import assert from "node:assert/strict";
import test from "node:test";

import {
  guidedReadingSentenceAtTime,
  matchingGuidedReadingSentenceIntervals,
  observeGuidedReadingClock
} from "../../src/utils/guidedReading/followAlong.js";

const text = "A cat sat. It had a nap.";
const audioPath = "/audio/production/narration.mp3";
const intervals = [[0.1, 0.8], [1.1, 2.2]];
const timing = { text, audioPath, intervals };

test("follow-along requires a timing match for the exact page and narration", () => {
  assert.equal(matchingGuidedReadingSentenceIntervals(timing, text, audioPath, 2), intervals);
  assert.equal(matchingGuidedReadingSentenceIntervals(undefined, text, audioPath, 2), null);
  assert.equal(matchingGuidedReadingSentenceIntervals(timing, `${text}!`, audioPath, 2), null);
  assert.equal(matchingGuidedReadingSentenceIntervals(timing, text, `${audioPath}?revision=2`, 2), null);
  assert.equal(matchingGuidedReadingSentenceIntervals(timing, text, audioPath, 1), null);
});

test("follow-along rejects invalid cues and leaves silence unhighlighted", () => {
  const badTimings = [null, [[0.1, 0.8], null], [[0.1, 0.8], [0.7, 1]], [[0.1, 0.8], [2, 2]]];
  for (const badIntervals of badTimings) {
    assert.equal(matchingGuidedReadingSentenceIntervals({ ...timing, intervals: badIntervals }, text, audioPath, 2), null);
  }

  assert.equal(guidedReadingSentenceAtTime(intervals, 0), null);
  assert.equal(guidedReadingSentenceAtTime(intervals, 0.1), 0);
  assert.equal(guidedReadingSentenceAtTime(intervals, 0.8), null);
  assert.equal(guidedReadingSentenceAtTime(intervals, 1.1), 1);
  assert.equal(guidedReadingSentenceAtTime(intervals, 2.2), null);
});

test("the reader samples the recording between media events, holds through buffering and detaches on stop", () => {
  const audio = Object.assign(new EventTarget(), { currentTime: 0, paused: false });
  const frames = new Map();
  let frame = 0;
  const animation = {
    requestAnimationFrame(callback) {
      frames.set(++frame, callback);
      return frame;
    },
    cancelAnimationFrame: id => frames.delete(id)
  };
  const paint = () => {
    assert.equal(frames.size, 1);
    const [id, callback] = frames.entries().next().value;
    frames.delete(id);
    callback();
  };
  const cues = [];
  const stop = observeGuidedReadingClock(audio, time => {
    cues.push(guidedReadingSentenceAtTime(intervals, time));
  }, animation);
  assert.deepEqual(cues, [null]);
  audio.currentTime = 0.11;
  paint();
  assert.equal(cues.at(-1), 0);
  audio.dispatchEvent(new Event("waiting"));
  assert.equal(frames.size, 0);
  assert.equal(cues.at(-1), 0);
  audio.dispatchEvent(new Event("playing"));
  audio.dispatchEvent(new Event("playing"));
  audio.currentTime = 0.85;
  paint();
  assert.equal(cues.at(-1), null);
  audio.paused = true;
  audio.currentTime = 1.25;
  audio.dispatchEvent(new Event("pause"));
  assert.equal(frames.size, 0);
  assert.equal(cues.at(-1), 1);
  audio.currentTime = 0.15;
  audio.dispatchEvent(new Event("seeked"));
  assert.equal(cues.at(-1), 0);
  audio.paused = false;
  audio.dispatchEvent(new Event("playing"));
  assert.equal(frames.size, 1);
  stop();
  const count = cues.length;
  audio.dispatchEvent(new Event("playing"));
  audio.dispatchEvent(new Event("timeupdate"));
  assert.equal(cues.length, count);
  assert.equal(frames.size, 0);
});
