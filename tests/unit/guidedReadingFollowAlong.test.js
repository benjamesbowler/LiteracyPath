import assert from "node:assert/strict";
import test from "node:test";

import {
  guidedReadingSentenceAtTime,
  matchingGuidedReadingSentenceIntervals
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
