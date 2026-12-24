// Run from the repo root with node tools/checkGuidedReadingSoundPages.mjs.
// Set LP_SOUND_BOOKS=world-discovery-a-25,world-discovery-a-26 for just the pilot.
// LP_SOUND_PORT overrides the loopback port. Results go to .artifacts/effects/.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { devices, webkit } from "playwright";
import { createServer } from "vite";
import { STUDENT_DEVICE_PROFILES, STUDENT_MINIMUM_TARGET_PX } from "../src/policy/studentDeviceMatrix.js";
import { getRuntimeGuidedReadingBooks } from "../src/utils/guidedReading/runtimeBooks.js";
import { withRepairedGuidedReadingImageVersion } from "../src/utils/guidedReading/mediaVersion.js";
import { guidedReadingPageAvif } from "../src/utils/guidedReading/pageRenditions.js";
import { getReadingSound, readingSoundPages } from "../src/utils/guidedReading/readingSounds.js";

const profiles = STUDENT_DEVICE_PROFILES.filter(profile => profile.family === "tablet");
const filter = process.env.LP_SOUND_BOOKS?.split(",").map(id => id.trim()).filter(Boolean);
const catalogue = new Map(getRuntimeGuidedReadingBooks().map(book => [book.id, book]));
const playback = new Map();
const pages = [...new Set(filter || Object.keys(readingSoundPages))].flatMap(id => {
  const book = catalogue.get(id);
  assert(book && readingSoundPages[id], `No runtime book with sounds: ${id}`);
  return Object.keys(readingSoundPages[id]).map(key => {
    const index = book.pages.findIndex(page => page.pageNumber === Number(key));
    const source = book.pages[index];
    const sound = getReadingSound(id, Number(key));
    assert(source && sound?.file && sound.label, `Invalid page or sound: ${id} page ${key}`);
    if (!playback.has(sound.file)) playback.set(sound.file, profiles[playback.size % profiles.length].orientation);
    return {
      id, index, number: source.pageNumber, title: book.title, text: source.text,
      images: [withRepairedGuidedReadingImageVersion(source.image), guidedReadingPageAvif(source.image)].filter(Boolean),
      file: sound.file, label: sound.label, minimum: STUDENT_MINIMUM_TARGET_PX
    };
  });
});
assert(pages.length > 0, "No sound pages selected");

// Keep the preview's styles, imports and root. Only change its entry point in
// this local server. Remount the real student reader at each source page,
// without rebuilding a thousand-book library or reloading Vite every time.
const reviewPreview = {
  name: "reading-sound-review",
  enforce: "pre",
  transform(code, id) {
    if (!id.endsWith("/src/guided-reading-preview.jsx")) return;
    const entry = "root.render(<GuidedReadingPreview />);";
    assert(code.includes(entry), "Check the Guided Reading preview entry point");
    return code.replace(entry, `
      import { getRuntimeGuidedReadingBooks } from "./utils/guidedReading/runtimeBooks.js";
      const books = new Map(getRuntimeGuidedReadingBooks().map(book => [book.id, book]));
      window.showSoundPage = ({ id, index }) => root.render(
        <main className="app student-mode-app lp-skin-sage">
          <GuidedReadingPage key={id + ":" + index} books={[books.get(id)]}
            mode="student" studentId="sound-review" studentName="Preview Reader"
            initialBookId={id} initialPageIndex={index}
            saveGuidedReadingRecord={() => {}} speakText={() => {}} />
        </main>
      );
    `);
  }
};

async function inspectPage(expected) {
  const reader = document.querySelector(".guided-reader-shell");
  const picture = reader.querySelector("img.guided-page-image");
  const text = reader.querySelector(".guided-page-text");
  const button = reader.querySelector(".guided-picture-sound");
  const heading = reader.querySelector(".guided-transport-heading strong");
  if (!picture) throw Error("Illustration unavailable");
  await picture.decode();
  await document.fonts.ready;
  // An image load can trigger another text fitting pass after the initial
  // .is-ready. Wait for that pass and the page fade before measuring.
  const visibility = { opacityProperty: true, visibilityProperty: true };
  const deadline = performance.now() + 4000;
  let frames = 0;
  while (frames < 2) {
    await new Promise(requestAnimationFrame);
    const ready = text.classList.contains("is-ready") && text.checkVisibility(visibility)
      && Number(getComputedStyle(reader.querySelector(".guided-page-layout")).opacity) >= 0.99;
    frames = ready ? frames + 1 : 0;
    if (performance.now() > deadline) throw Error("Page did not finish fitting text after image load");
  }
  const visible = node => {
    if (!node?.checkVisibility(visibility)) throw Error(`Hidden reader element: ${node?.className || node?.tagName}`);
    const box = node.getBoundingClientRect();
    if (!box.width || !box.height || box.x < -1 || box.y < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) {
      throw Error(`${node.className || node.tagName} outside viewport: ${JSON.stringify(box)}`);
    }
    return box;
  };
  visible(heading);
  if (heading.textContent !== expected.title) throw Error("Incorrect book title");
  const path = value => new URL(value, location.href).pathname;
  if (!picture.naturalWidth || !picture.naturalHeight || !expected.images.map(path).includes(path(picture.currentSrc))) {
    throw Error(`Incorrect illustration: ${picture.currentSrc}`);
  }
  const art = visible(picture);
  const pane = visible(text);
  const letters = value => value.replace(/[^\p{L}\p{N}]/gu, "");
  const words = [...text.querySelectorAll(".guided-word")];
  const printed = words.map(word => word.textContent).join(" ");
  if (!letters(printed) || letters(printed) !== letters(expected.text)) {
    throw Error(`Incorrect printed page text: ${printed}`);
  }
  if (words.some(word => !word.checkVisibility(visibility))) throw Error("Hidden word in the text pane");
  if (!words.length || visible(words[0]).bottom > pane.bottom + 1 || text.scrollWidth > text.clientWidth + 1) {
    throw Error("Unreadable text pane");
  }
  // Long prose pages may deliberately scroll within their own pane.
  text.scrollTo({ top: text.scrollHeight, behavior: "instant" });
  if (visible(words[words.length - 1]).bottom > pane.bottom + 1) throw Error("Last word unreachable");
  text.scrollTo({ top: 0, behavior: "instant" });
  if (reader.querySelectorAll(".guided-picture-sound").length !== 1 || button.disabled || button.innerText.trim() !== expected.label) {
    throw Error(`Expected one active "${expected.label}" sound control`);
  }
  const box = visible(button);
  if (Math.min(box.width, box.height) < expected.minimum || art.bottom > box.top + 1 ||
      !button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))) {
    throw Error(`Small or obscured sound control: ${JSON.stringify(box)}`);
  }
  return { width: box.width, height: box.height, scroll: text.scrollHeight > text.clientHeight + 1 };
}

async function tapAndListen(page, target) {
  await page.evaluate(() => { window.lastClip = null; });
  await page.getByRole("button", { name: target.label, exact: true }).tap();
  await page.waitForFunction(() => window.lastClip?.ended || window.lastClip?.error);
  const result = await page.evaluate(() => {
    const clip = window.lastClip;
    return { path: new URL(clip.currentSrc).pathname, duration: clip.duration, ended: clip.ended,
      played: clip.played.length > 0, muted: clip.muted || clip.volume === 0 };
  });
  assert.equal(result.path, "/audio/reading-effects/" + target.file);
  assert(result.ended && result.played && result.duration > 0 && !result.muted, JSON.stringify(result));
  await page.getByRole("button", { name: target.label, exact: true }).waitFor();
  return result.duration;
}

const report = { selected: pages.length, files: playback.size, checks: [], played: {}, errors: [] };
async function checkOrientation(browser, baseURL, { width, height, orientation }) {
  const page = await browser.newPage({
    ...devices[orientation === "portrait" ? "iPad (gen 7)" : "iPad (gen 7) landscape"],
    viewport: { width, height }, reducedMotion: "reduce"
  });
  const requested = new Set();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/audio/reading-effects/") && !requested.has(path)) {
      report.errors.push({ orientation, error: "Sound fetched before tap: " + path });
    }
  });
  page.on("pageerror", error => report.errors.push({ orientation, error: error.message }));
  await page.goto(baseURL + "/preview/guided-reading-preview.html", { waitUntil: "commit" });
  await page.waitForFunction(() => typeof window.showSoundPage === "function", null, { timeout: 120000 });
  await page.evaluate(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.lastClip = this;
      return play.apply(this, args);
    };
  });
  page.setDefaultTimeout(10000);
  for (const [i, target] of pages.entries()) {
    const { id, number, file } = target;
    try {
      await page.evaluate(target => window.showSoundPage(target), target);
      await page.waitForFunction(({ title, index }) => {
        const spread = document.querySelector(".guided-page-layout");
        return document.querySelector(".guided-transport-heading strong")?.textContent === title &&
          Number(spread?.dataset.pageNumber) === index + 1 && !!spread.querySelector(".guided-page-text") &&
          !!spread.querySelector(".guided-page-image");
      }, target);
      const geometry = await page.evaluate(inspectPage, target);
      report.checks.push({ orientation, id, number, file, ...geometry });
      if (playback.get(file) === orientation && !Object.hasOwn(report.played, file)) {
        requested.add("/audio/reading-effects/" + file);
        const duration = await tapAndListen(page, target);
        report.played[file] = { orientation, id, number, duration };
      }
    } catch (error) {
      const problem = { orientation, id, number, file, error: error.message };
      console.error(problem);
      report.errors.push(problem);
      if (page.isClosed()) throw error;
    }
    if ((i + 1) % 100 === 0) console.log(`${orientation}: ${i + 1}/${pages.length} pages`);
  }
  await page.close();
}

const server = await createServer({
  plugins: [reviewPreview], logLevel: "error",
  server: { host: "127.0.0.1", port: Number(process.env.LP_SOUND_PORT || 4467), strictPort: true, hmr: false, watch: null }
});
let browser;
try {
  await server.listen();
  browser = await webkit.launch({ headless: true });
  for (const profile of profiles) await checkOrientation(browser, server.resolvedUrls.local[0].replace(/\/$/, ""), profile);
} finally {
  await browser?.close();
  await server.close();
  await mkdir(".artifacts/effects", { recursive: true });
  const output = `.artifacts/effects/ipad-sound-pages${filter ? "-filtered" : ""}.json`;
  await writeFile(output, JSON.stringify(report) + "\n");
  console.log(`${report.checks.length} layouts, ${Object.keys(report.played).length} sounds, ${report.errors.length} errors. ${output}`);
}
assert.equal(report.errors.length, 0);
assert.equal(report.checks.length, pages.length * profiles.length);
assert.equal(Object.keys(report.played).length, playback.size);
