// Called by the worksheet print gate with a Chromium page in print media.
import assert from "node:assert/strict";
import { PDFDocument, PageSizes } from "pdf-lib";
import { heartWordsThrough } from "../src/data/questSequence.js";
import { wordsForTarget } from "../src/utils/questRounds.js";
import { buildPracticePackDocument, packTargetLabel } from "../src/utils/worksheets/practicePack.js";

const selected = ["sh", "ch", "e", "ll", "st", "a"];
const recipes = [
  ...selected.map((_, index) => ({ stopIndex: 12, targets: selected.slice(0, index + 1) })),
  { stopIndex: 2, targets: ["s", "sh"], skipped: ["sh"] },
  { stopIndex: 12, targets: ["sh"], name: "The sh group" },
  { stopIndex: 13, targets: selected.slice(0, 5) },
  // All six rows filled, the widest set of tricky words and a maximal roster name.
  { stopIndex: 29, targets: ["e_e", "s", "a", "t", "i", "p"], name: "W".repeat(80) },
  { stopIndex: 40, targets: ["e_e", "mp", "ure", "tion", "le", "pl"] }
];
const mm = 96 / 25.4;

export async function checkPracticePackPrintLayout(page) {
  for (const { name = "Sam", stopIndex, targets, skipped = [] } of recipes) {
    const context = `Sound Seekers home practice, stop ${stopIndex}, ${targets.length} selected`;
    const { html } = buildPracticePackDocument({ name, stopIndex, targets, date: "2026-12-06" });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ format: "A4", preferCSSPageSize: true, scale: 1 });
    const documentPdf = await PDFDocument.load(pdf);
    assert.equal(documentPdf.getPageCount(), 2, `${context} must print two physical pages`);
    for (const sheet of documentPdf.getPages()) {
      const { width, height } = sheet.getSize();
      assert.ok(Math.abs(width - PageSizes.A4[0]) <= 1 && Math.abs(height - PageSizes.A4[1]) <= 1, `${context} needs A4 portrait pages`);
    }

    const sheets = page.locator("section.page");
    assert.equal(await sheets.count(), 2, context);
    for (const sheet of await sheets.all()) {
      const { width, height } = await sheet.boundingBox();
      assert.ok(width <= 182 * mm + 1 && height <= 269 * mm, `${context} must fit the A4 printable area`);
    }
    assert.equal(await sheets.first().locator(".pp-ticket").count(), 1, `${context} missing teacher check`);
    const child = sheets.last();
    const nameLine = child.locator(".pp-name");
    assert.equal(await nameLine.textContent(), "Name:", context);
    assert.ok((await nameLine.boundingBox()).width >= 72 * mm, `${context} needs a writable name line`);
    const included = targets.filter(target => !skipped.includes(target));
    const rows = child.locator(".pp-sounds tbody tr");
    assert.deepEqual(await rows.locator("th").allTextContents(), included.map(packTargetLabel), context);
    for (const [index, target] of included.entries()) {
      const row = rows.nth(index);
      assert.deepEqual(await row.locator(".pp-word").allTextContents(), wordsForTarget(target, stopIndex, { max: 6 }), `${context} word grid for ${target}`);
      const box = await row.locator(".pp-box").boundingBox();
      assert.ok(box.width >= 90 * mm && box.height >= 24 * mm, `${context} needs room for handwriting`);
      const grid = await row.locator(".pp-grid").boundingBox();
      assert.ok(grid.x + grid.width <= box.x + 1, `${context} writing space overlaps reading space`);
    }
    assert.deepEqual(await child.locator(".pp-hearts .pp-word").allTextContents(), heartWordsThrough(stopIndex).slice(-6), `${context} tricky words`);
    const unreadable = await child.locator(".pp-word").evaluateAll(words => words.filter(word => {
      const style = getComputedStyle(word);
      const rect = word.getBoundingClientRect();
      const grid = word.parentElement.getBoundingClientRect();
      return style.visibility !== "visible" || !rect.width || !rect.height ||
        parseFloat(style.fontSize) < 30 || word.scrollWidth > word.clientWidth + 1 ||
        rect.left < grid.left - 1 || rect.right > grid.right + 1;
    }).map(word => word.textContent));
    assert.deepEqual(unreadable, [], `${context} has unreadable words`);
  }
  return recipes.length;
}
