export const GUIDED_READING_NARRATION_RATE = 0.88;
export const GUIDED_READING_PAGE_LEAD_IN_MS = 1500;
export const GUIDED_READING_PAGE_LEAD_OUT_MS = 1500;

// These recordings run above 200 words per minute even at the default
// speed. Keep the override with the exact clip. A replacement file must
// earn its own pace review. Leave words and full-book tracks alone.
// Keep expressive short lines close to the original recording.
const pageRates = new Map([
  ["/audio/production/en-US/guided_page/i-found-it-there-she-hands-zoe-her-book-d8e7094e2e.mp3", 0.8],
  ["/audio/production/en-US/guided_page/kit-gets-up-i-want-to-put-that-one-in-34905406fa.mp3", 0.78],
  ["/audio/production/en-US/guided_page/here-comes-the-farm-dog-439564edb0.mp3", 0.75],
  ["/audio/production/en-US/guided_page/i-do-these-things-to-keep-my-body-healthy-460ada2dbe.mp3", 0.84],
  ["/audio/production/en-US/guided_page/roots-hold-the-tree-in-place-and-take-in-water-e2e2961f3f.mp3", 0.83],
  ["/audio/production/en-US/guided_page/cool-water-can-feel-good-on-a-hot-day-383a75cf28.mp3", 0.75],
  ["/audio/production/en-US/guided_page/the-moon-makes-no-light-of-its-own-a53b19d22c.mp3", 0.78],
  ["/audio/production/en-US/guided_page/as-a-baby-i-learned-to-sit-and-crawl-1f14ddc3e6.mp3", 0.78],
  ["/audio/production/en-US/guided_page/look-where-you-want-to-go-anna-tells-him-c573574658.mp3", 0.79],
  ["/audio/production/en-US/guided_page/now-maya-can-eat-without-holding-the-cloth-63c5ff8564.mp3", 0.84],
  ["/audio/production/en-US/guided_page/ask-an-adult-to-tie-the-line-where-the-sticks-cross-6b47d1552b.mp3", 0.83],
  ["/audio/production/en-US/guided_page/i-get-a-red-hat-and-a-red-cap-c650161794.mp3", 0.82],
  ["/audio/production/en-US/guided_page/i-set-the-thin-fin-on-the-fish-a27d0efb69.mp3", 0.78],
  ["/audio/production/en-US/guided_page/i-dab-the-mat-with-the-wet-rag-2680fbacc1.mp3", 0.8],
  ["/audio/production/en-US/guided_page/i-get-a-kit-for-dad-a-wig-is-in-the-kit-60370a75a6.mp3", 0.85],
  ["/audio/production/en-US/guided_page/dad-and-i-pin-the-wig-to-his-cap-9c4f9efcf3.mp3", 0.78],
  ["/audio/production/en-US/guided_page/sam-and-i-set-the-jet-on-the-ship-f09559a671.mp3", 0.75],
  ["/audio/production/en-US/guided_page/the-jet-is-on-the-ship-sam-and-i-chat-d18a3900c9.mp3", 0.83],
  ["/audio/production/en-US/guided_page/i-set-a-cup-on-top-of-the-cups-146351b3e9.mp3", 0.75],
  ["/audio/production/en-US/guided_page/sam-got-up-i-can-help-i-can-get-a-bun-for-each-of-us-you-get-the-cups-d2848a4889.mp3", 0.81],
  ["/audio/production/en-US/guided_page/i-get-a-red-bit-dad-and-i-fit-it-in-75d5370181.mp3", 0.75],
  ["/audio/production/en-US/guided_page/i-set-a-net-on-the-tin-but-the-moth-is-not-in-the-net-8087fc4a23.mp3", 0.8],
  ["/audio/production/en-US/guided_page/dad-and-i-go-out-of-the-shed-the-moth-is-on-the-jug-d14dd65cf5.mp3", 0.75],
  ["/audio/production/en-US/guided_page/the-moth-is-not-on-the-jug-it-is-on-a-bud-63680bba4e.mp3", 0.83],
  ["/audio/production/en-US/guided_page/i-have-a-top-i-spin-it-on-the-rug-351bf3d654.mp3", 0.75],
  ["/audio/production/en-US/guided_page/dad-says-what-am-i-dad-is-on-the-rug-with-a-ball-cff29b9e77.mp3", 0.75],
  ["/audio/production/en-US/guided_page/i-put-a-bit-of-fish-in-the-red-cup-73a2f210df.mp3", 0.77],
  ["/audio/production/en-US/guided_page/we-wait-the-pill-bug-starts-to-open-1c91c8c7e8.mp3", 0.81],
  ["/audio/production/en-US/guided_page/sam-lets-go-of-the-lever-the-pads-move-away-from-the-rim-9dca89067b.mp3", 0.83],
  ["/audio/production/en-US/guided_page/i-pull-the-button-the-rest-of-the-way-ceaedf9726.mp3", 0.84],
  ["/audio/production/en-US/guided_page/more-steps-make-a-trail-of-boot-prints-f59ad07f99.mp3", 0.83],
  ["/audio/production/en-US/guided_page/kit-wants-to-put-on-a-puppet-show-he-builds-a-little-stage-from-blocks-114d9ddbf5.mp3", 0.84],
  ["/audio/production/en-US/guided_page/at-last-it-climbs-up-a-stem-and-out-of-the-water-35b7658be5.mp3", 0.85],
  ["/audio/production/en-US/guided_page/kit-brings-his-orange-box-to-the-table-tomorrow-he-will-show-his-class-some-things-that-matter-to-him-7d4448985d.mp3", 0.83],
  ["/audio/production/en-US/guided_page/they-hang-the-moon-above-the-curtain-back-in-the-art-room-zoe-wipes-away-the-chalk-to-close-the-door-69f7f1be9e.mp3", 0.81],
  ["/audio/production/en-US/guided_page/it-reaches-a-leaf-and-takes-a-bite-1c5052b399.mp3", 0.78],
  ["/audio/production/en-US/guided_page/zoe-uses-the-water-in-the-cup-to-water-a-plant-7571d38ead.mp3", 0.83],
  ["/audio/production/en-US/guided_page/farmers-grew-these-carrots-brought-them-here-and-put-them-on-the-table-now-people-can-buy-them-6c6224680e.mp3", 0.79],
  ["/audio/production/en-US/guided_page/it-is-still-very-hot-under-the-dark-crust-b7cf674cc8.mp3", 0.82],
  ["/audio/production/en-US/guided_page/the-blood-returns-to-the-left-side-of-the-heart-now-the-heart-sends-it-out-toward-the-body-8d97063fcf.mp3", 0.8],
]);

export function guidedReadingPageRate(audioPath) {
  return pageRates.get(audioPath) ?? GUIDED_READING_NARRATION_RATE;
}

/**
 * Wait between a visible page turn and narration, or between narration and the
 * next page. Resolving false on cancellation keeps callers from advancing a
 * book after the child has stopped reading or turned a page manually.
 */
export function waitForGuidedReadingPause(durationMs, { signal } = {}) {
  if (signal?.aborted) return Promise.resolve(false);

  return new Promise(resolve => {
    let settled = false;
    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      signal?.removeEventListener("abort", handleAbort);
      resolve(result);
    };
    const handleAbort = () => finish(false);
    const timerId = setTimeout(() => finish(true), Math.max(0, Number(durationMs) || 0));
    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}
