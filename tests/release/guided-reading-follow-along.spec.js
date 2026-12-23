import { expect, test } from "@playwright/test";
import { GUIDED_READING_SENTENCE_TIMINGS } from "../../src/data/guidedReadingSentenceTimings.js";
import { GUIDED_READING_SMALL_STEPS_BOOKS } from "../../src/data/guidedReadingSmallStepsBooks.js";
import { getGuidedReadingWordProductionAudioPath } from "../../src/utils/guidedReading/readAloudPolicy.js";

const matBookId = "small-steps-01";
const activeSentence = ".guided-sentence--narrating";

async function openReader(page, bookId, mode = "student") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function playGuidedReadingAudio() {
      window.__guidedReadingPlayingAudio = this;
      return play.call(this);
    };
  });
  await page.goto(`/preview/guided-reading-preview.html?book=${bookId}&mode=${mode}`);
  return page.getByRole("region", { name: /full-screen reader/ });
}

async function chooseFollowAlong(reader) {
  const more = reader.getByLabel("More reader controls");
  await more.click();
  const toggle = reader.getByRole("button", { name: "Follow along", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await more.click();
}

async function moveAudioToSentence(page, timing, sentenceIndex) {
  const [start, end] = timing.intervals[sentenceIndex];
  await page.evaluate(seconds => {
    window.__guidedReadingPlayingAudio.currentTime = seconds;
  }, (start + end) / 2);
}

test("reader swipes ignore extra fingers and cancelled touches without losing narration or the bookmark", async ({ page }, info) => {
  const reader = await openReader(page, "small-steps-02");
  const progress = reader.getByRole("status", { name: "Reading progress" });
  const spread = number => reader.locator(`.guided-page-layout[data-page-number="${number}"]`);
  const bookmark = () => page.evaluate(() => window.__guidedReadingPreviewRecords["small-steps-02"]?.lastPageIndex);
  for (const number of [2, 3, 4]) {
    await reader.getByRole("button", { name: "Next page", exact: true }).click();
    await expect(spread(number)).toBeVisible();
  }
  await expect.poll(bookmark).toBe(3);
  await reader.getByRole("button", { name: "Hear this page", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__guidedReadingPlayingAudio?.currentTime)).toBeGreaterThan(0);

  // Playwright WebKit supports taps but has no multi-finger gesture driver.
  // Dispatch bubbling touch lists so the actual reader handles each sequence.
  const gesture = (number, steps) => spread(number).evaluate((target, events) => {
    const touch = ([identifier, clientX]) => ({ identifier, clientX, clientY: 200, target });
    for (const [type, active, changed] of events) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.assign(event, { touches: active.map(touch), changedTouches: changed.map(touch) });
      if (!target.dispatchEvent(event)) throw new Error(`Reader prevented native ${type}`);
    }
  }, steps);
  const a = [1, 300], b = [2, 400], moved = [1, 200];
  await gesture(4, [
    // Neither finger moved, but the second finger lifts first.
    ["touchstart", [a], [a]], ["touchstart", [a, b], [b]],
    ["touchend", [a], [b]], ["touchend", [], [a]],
    // Pinch, then lift both fingers together.
    ["touchstart", [a], [a]], ["touchstart", [a, b], [b]],
    ["touchmove", [moved, b], [moved]], ["touchend", [], [moved, b]],
    // An unrelated or cancelled contact must never finish the swipe.
    ["touchstart", [a], [a]], ["touchend", [], [b]],
    ["touchstart", [a], [a]], ["touchcancel", [], [a]], ["touchend", [], [moved]]
  ]);
  await expect(progress).toHaveText(/Page 4 of/);
  await expect.poll(bookmark).toBe(3);
  expect(await page.evaluate(() => window.__guidedReadingPlayingAudio.paused)).toBe(false);
  await page.screenshot({ path: info.outputPath("reader-touch.png"), animations: "disabled" });

  await gesture(4, [["touchstart", [a], [a]], ["touchend", [], [moved]]]);
  await expect(spread(5)).toBeVisible();
  await expect.poll(bookmark).toBe(4);
  await reader.getByRole("button", { name: "Back to Books", exact: true }).click();
  await page.getByRole("button", { name: /Story books/ }).click();
  await page.getByRole("button", { name: /Small Steps/ }).click();
  await page.getByRole("button", { name: /Mud on a Rug/ }).click();
  await expect(progress).toHaveText(/Page 5 of/);
  await gesture(5, [["touchstart", [moved], [moved]], ["touchend", [], [a]]]);
  await expect(progress).toHaveText(/Page 4 of/);
});

test("page narration follows the chosen sentence and keeps its pause, replay and stop controls", async ({ page }, testInfo) => {
  const reader = await openReader(page, "small-steps-02");
  const progress = reader.getByRole("status", { name: "Reading progress" });
  const next = reader.getByRole("button", { name: "Next page", exact: true });
  for (const number of [2, 3, 4]) {
    await next.click();
    await expect(progress).toHaveText(new RegExp(`Page ${number} of`));
  }

  const hearPage = reader.getByRole("button", { name: "Hear this page", exact: true });
  const stopPage = reader.getByRole("button", { name: "Stop page audio", exact: true });
  const pause = reader.getByRole("button", { name: "Pause", exact: true });
  const resume = reader.getByRole("button", { name: "Resume", exact: true });
  const text = reader.locator('.guided-page-layout[data-page-number="4"]').getByLabel("Page text", { exact: true });
  const timing = GUIDED_READING_SENTENCE_TIMINGS["small-steps-02"][4];

  await hearPage.click();
  await pause.click();
  await moveAudioToSentence(page, timing, 0);
  await expect(reader.locator(activeSentence)).toHaveCount(0);
  await expect(reader.locator(".guided-page-listening")).toBeVisible();

  await chooseFollowAlong(reader);
  await expect(text.locator(".guided-sentence").nth(0)).toHaveClass(/guided-sentence--narrating/);
  await moveAudioToSentence(page, timing, 1);
  await expect(text.locator(".guided-sentence").nth(1)).toHaveClass(/guided-sentence--narrating/);
  await expect(reader.locator(activeSentence)).toHaveCount(1);
  await expect(resume).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("follow-along-paused.png") });

  await stopPage.click();
  await expect(reader.locator(activeSentence)).toHaveCount(0);
  await hearPage.click();
  await pause.click();
  await moveAudioToSentence(page, timing, 0);
  await expect(text.locator(".guided-sentence").nth(0)).toHaveClass(/guided-sentence--narrating/);
  await resume.click();
  await expect(pause).toBeVisible();
  await expect(text.locator(".guided-sentence").nth(1)).toHaveClass(/guided-sentence--narrating/);
  await page.evaluate(() => window.dispatchEvent(new Event("lp-stop-child-audio")));
  await expect(hearPage).toBeVisible();
  await expect(reader.locator(activeSentence)).toHaveCount(0);
});

test("the live media clock advances short cues even between timeupdate events", async ({ page }) => {
  // A browser may deliver timeupdate less frequently than the shortest cue.
  // Let the real recording play while withholding only that coarse event.
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function playWithoutTimeUpdates() {
      this.addEventListener("timeupdate", event => event.stopImmediatePropagation(), true);
      return play.call(this);
    };
  });
  const reader = await openReader(page, "next-steps-10");
  await chooseFollowAlong(reader);
  await reader.getByRole("button", { name: "Hear this page", exact: true }).click();
  const sentences = reader.locator(".guided-sentence");
  await expect(sentences.nth(0)).toHaveClass(/guided-sentence--narrating/);
  await expect(sentences.nth(1)).toHaveClass(/guided-sentence--narrating/);
  await expect(reader.getByRole("button", { name: "Hear this page", exact: true })).toBeVisible();
  await expect(reader.locator(activeSentence)).toHaveCount(0);
});

test("character dialogue follows the printed paragraphs and leaves gaps quiet", async ({ page }) => {
  const bookId = "meadow-pals-science-01-missing-sandwich";
  const timing = GUIDED_READING_SENTENCE_TIMINGS[bookId][1];
  const reader = await openReader(page, bookId);
  await chooseFollowAlong(reader);
  await reader.getByRole("button", { name: "Hear this page", exact: true }).click();
  await reader.getByRole("button", { name: "Pause", exact: true }).click();
  const paragraphs = reader.locator(".guided-story-paragraph");
  await expect(paragraphs).toHaveCount(4);
  await moveAudioToSentence(page, timing, 2);
  await expect(paragraphs.nth(1).locator(activeSentence)).toContainText("Poop out?");
  const silence = (timing.intervals[2][1] + timing.intervals[3][0]) / 2;
  await page.evaluate(time => { window.__guidedReadingPlayingAudio.currentTime = time; }, silence);
  await expect(reader.locator(activeSentence)).toHaveCount(0);
  await moveAudioToSentence(page, timing, 5);
  await expect(paragraphs.last().locator(activeSentence)).toContainText("digestive system!");
  await expect(reader.locator(activeSentence)).toHaveCount(1);
});

test("whole-book playback reveals the active sentence on a long second page and preserves focus", async ({ page }, testInfo) => {
  const bookId = "bright-ideas-20";
  const timing = GUIDED_READING_SENTENCE_TIMINGS[bookId][2];
  const reader = await openReader(page, bookId);
  await chooseFollowAlong(reader);
  await reader.getByLabel("More reader controls").click();
  await reader.getByRole("button", { name: "Hear the whole book", exact: true }).click();
  await expect(reader.locator(activeSentence)).toBeVisible();
  const firstAudio = await page.evaluateHandle(() => window.__guidedReadingPlayingAudio);
  await firstAudio.evaluate(audio => { audio.currentTime = audio.duration; });
  const pause = reader.getByRole("button", { name: "Pause", exact: true });
  await expect(pause).toBeDisabled();
  await expect(reader.locator(activeSentence)).toHaveCount(0);
  const secondPage = reader.locator('.guided-page-layout[data-page-number="2"]');
  await expect(secondPage.locator(activeSentence)).toBeVisible();
  await pause.click();
  // Safari authorizes one Audio element on the original tap. Its second
  // source must use page two's timings, even when a paused reader seeks back.
  expect(await firstAudio.evaluate(audio => audio === window.__guidedReadingPlayingAudio)).toBe(true);
  expect(await firstAudio.evaluate(audio => audio.currentSrc)).toContain(timing.audioPath);
  await page.setViewportSize({ width: 320, height: 480 });
  const resume = reader.getByRole("button", { name: "Resume", exact: true });
  await resume.focus();
  const text = reader.getByLabel("Page text", { exact: true });
  await expect.poll(() => text.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  const sentences = text.locator(".guided-sentence");
  for (const index of [timing.intervals.length - 1, 0]) {
    await moveAudioToSentence(page, timing, index);
    await expect(sentences.nth(index)).toHaveClass(/guided-sentence--narrating/);
    await expect(sentences.nth(index).locator(".guided-word").first()).toBeInViewport();
    await expect(resume).toBeFocused();
    if (index > 0) await page.screenshot({ path: testInfo.outputPath("follow-along-long-page.png") });
  }
});

test("whole-book narration switches exactly to the next page's cues and yields to word help", async ({ page }) => {
  const reader = await openReader(page, matBookId);
  const progress = reader.getByRole("status", { name: "Reading progress" });
  const firstPage = reader.locator('.guided-page-layout[data-page-number="1"]');
  const secondPage = reader.locator('.guided-page-layout[data-page-number="2"]');
  const timings = GUIDED_READING_SENTENCE_TIMINGS[matBookId];
  await chooseFollowAlong(reader);

  await reader.getByLabel("More reader controls").click();
  await reader.getByRole("button", { name: "Hear the whole book", exact: true }).click();
  await expect(firstPage.locator(activeSentence)).toBeVisible();
  await page.evaluate(() => {
    const audio = window.__guidedReadingPlayingAudio;
    audio.currentTime = audio.duration;
  });
  await expect(progress).toHaveText(/Page 2 of/);
  await expect(secondPage.locator(activeSentence)).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__guidedReadingPlayingAudio.currentSrc))
    .toContain(timings[2].audioPath);

  await secondPage.locator(".guided-word").first().click();
  await expect(reader.getByRole("button", { name: "Hear this page", exact: true })).toBeVisible();
  await expect(reader.locator(activeSentence)).toHaveCount(0);
  await expect(progress).toHaveText(/Page 2 of/);
});

test("starting Follow along interrupts pending word audio without hiding real playback errors", async ({ page }) => {
  const matPage = GUIDED_READING_SMALL_STEPS_BOOKS.find(book => book.id === matBookId).pages[0];
  const wordAudioPath = text => getGuidedReadingWordProductionAudioPath({ text }, { bookId: matBookId, page: matPage });
  let releaseWordAudio;
  const heldWordAudio = new Promise(resolve => { releaseWordAudio = resolve; });
  await page.route(`**${wordAudioPath("cat")}`, async route => {
    await heldWordAudio;
    await route.abort();
  });
  await page.route(`**${wordAudioPath("am")}`, route => route.abort());

  try {
    const reader = await openReader(page, matBookId);
    await chooseFollowAlong(reader);
    const cat = reader.locator(".guided-word").filter({ hasText: /^cat\.$/u });
    await expect(cat).toHaveAccessibleName("Get reading help for cat");
    const notice = reader.locator(".guided-audio-notice");
    await cat.click();
    await expect(cat).toHaveAccessibleName("Loading support for cat");

    await reader.getByRole("button", { name: "Hear this page", exact: true }).click();
    await expect(reader.getByRole("button", { name: "Stop page audio", exact: true })).toBeVisible();
    releaseWordAudio();
    await expect(cat).toHaveAccessibleName("Get reading help for cat");
    await expect(notice).toHaveCount(0);

    await reader.getByRole("button", { name: "Get reading help for am", exact: true }).click();
    await expect(notice).toHaveText("Word audio is not ready for this word yet.");
    await reader.getByRole("button", { name: "Hear this page", exact: true }).click();
    await expect(reader.getByRole("button", { name: "Pause", exact: true })).toBeEnabled();
    await expect(notice).toHaveText("Word audio is not ready for this word yet.");
  } finally {
    releaseWordAudio();
  }
});

for (const scope of ["page", "book"]) {
  test(`retrying ${scope} narration clears its warning only when playback starts on the same page`, async ({ page }) => {
    const path = GUIDED_READING_SENTENCE_TIMINGS[matBookId][1].audioPath;
    let unavailable = true;
    let restoreAudio;
    const restoration = new Promise(resolve => { restoreAudio = resolve; });
    await page.route(`**${path}`, async route => {
      if (unavailable) return route.abort();
      await restoration;
      await route.continue();
    });

    const reader = await openReader(page, matBookId);
    const hearPage = reader.getByRole("button", { name: "Hear this page", exact: true });
    const notice = reader.locator(".guided-audio-notice");
    const play = async () => {
      if (scope === "page") return hearPage.click();
      await reader.getByLabel("More reader controls").click();
      await reader.getByRole("button", { name: "Hear the whole book", exact: true }).click();
    };

    try {
      // A retry that also fails must leave an actionable error on page one.
      for (let attempt = 0; attempt < 2; attempt += 1) {
        await play();
        await expect(hearPage).toBeEnabled();
        await expect(notice).toContainText("Read-aloud audio could not");
      }
      const failedAudio = await page.evaluateHandle(() => window.__guidedReadingPlayingAudio);
      unavailable = false;
      await play();
      // A delayed event from the failed element cannot dismiss the warning.
      await failedAudio.evaluate(audio => audio.dispatchEvent(new Event("playing")));
      await expect(notice).toBeVisible();
      restoreAudio();

      await expect(reader.getByRole("button", { name: "Pause", exact: true })).toBeEnabled();
      await expect(notice).toHaveCount(0);
      await expect(reader.getByRole("status", { name: "Reading progress" })).toHaveText(/Page 1 of/);
    } finally {
      restoreAudio();
    }
  });
}

test("a failed resume keeps its warning until narration resumes", async ({ page }) => {
  const reader = await openReader(page, "next-steps-10");
  const pause = reader.getByRole("button", { name: "Pause", exact: true });
  const resume = reader.getByRole("button", { name: "Resume", exact: true });
  const notice = reader.locator(".guided-audio-notice");
  await reader.getByRole("button", { name: "Hear this page", exact: true }).click();
  await pause.click();
  await page.evaluate(() => {
    const audio = window.__guidedReadingPlayingAudio;
    audio.play = () => {
      delete audio.play;
      return Promise.reject(new DOMException("Resume interrupted", "AbortError"));
    };
  });
  await resume.click();
  await expect(notice).toHaveText("Read-aloud could not resume.");
  await resume.click();
  await expect(pause).toBeEnabled();
  await expect(notice).toHaveCount(0);
});

test("the individual reader follows the second sentence in A Den for the Cat", async ({ page }) => {
  const reader = await openReader(page, "next-steps-10", "teacher");
  const viewOptions = reader.getByText("View and notes", { exact: true });
  await viewOptions.click();
  await reader.getByRole("button", { name: "Follow along", exact: true }).click();
  await viewOptions.click();
  await reader.getByRole("button", { name: "Read page", exact: true }).click();
  const text = reader.getByLabel("Page text", { exact: true });
  await expect(text.locator(".guided-sentence").nth(1)).toHaveClass(/guided-sentence--narrating/);
});

test("a stale timing for a different recording keeps the steady page cue and manual tools", async ({ page }) => {
  const timing = GUIDED_READING_SENTENCE_TIMINGS[matBookId][1];
  const stale = { ...timing, audioPath: timing.audioPath + "?old" };
  let servedFixture = false;
  await page.route("**/src/data/guidedReadingSentenceTimings.js*", route => {
    servedFixture = true;
    return route.fulfill({
      contentType: "text/javascript",
      body: "export const GUIDED_READING_SENTENCE_TIMINGS = " + JSON.stringify({ [matBookId]: { 1: stale } })
    });
  });
  const untimedReader = await openReader(page, matBookId);
  await untimedReader.getByLabel("More reader controls").click();
  expect(servedFixture).toBe(true);
  await expect(untimedReader.getByRole("button", { name: "Line focus", exact: true })).toBeVisible();
  await expect(untimedReader.getByRole("button", { name: "Follow along", exact: true })).toHaveCount(0);
  await untimedReader.getByLabel("More reader controls").click();
  await untimedReader.getByRole("button", { name: "Hear this page", exact: true }).click();
  await untimedReader.getByRole("button", { name: "Pause", exact: true }).click();
  await moveAudioToSentence(page, timing, 0);
  const steadyCue = untimedReader.locator(".guided-page-listening .guided-page-text-frame");
  await expect(steadyCue).toBeVisible();
  await expect(steadyCue).not.toHaveCSS("box-shadow", "none");
  await expect(untimedReader.locator(activeSentence)).toHaveCount(0);
});

test("unavailable narration leaves ordinary reading tools intact", async ({ page }) => {
  const timing = GUIDED_READING_SENTENCE_TIMINGS["next-steps-10"][1];
  await page.route(`**${timing.audioPath}`, route => route.abort());
  const individualReader = await openReader(page, "next-steps-10", "teacher");
  await individualReader.getByText("View and notes", { exact: true }).click();
  const toggle = individualReader.getByRole("button", { name: "Follow along", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await individualReader.getByRole("button", { name: "Read page", exact: true }).click();
  await expect(individualReader.locator(".guided-audio-notice")).toContainText("Read-aloud audio could not");
  await expect(individualReader.locator(activeSentence)).toHaveCount(0);
});
