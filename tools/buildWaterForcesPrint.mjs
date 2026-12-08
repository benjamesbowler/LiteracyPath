import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PrintScaling, grayscale } from "pdf-lib";
import { WATER_FORCES_LESSON as lesson } from "../src/data/waterForcesLesson.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const output = path.join(root, "public/resources/water-forces");
const points = mm => mm * 72 / 25.4;
const width = points(210);
const height = points(297);
const margin = 42;
const right = width - margin;
const bodyWidth = width - 2 * margin;
const ink = grayscale(0.10);
const muted = grayscale(0.31);
const rule = grayscale(0.57);
const guide = grayscale(0.66);
const paper = grayscale(1);
const pale = grayscale(0.96);

async function printDocument(title, subject) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.setTitle(title);
  pdf.setSubject(subject);
  pdf.setAuthor("Literacy Guide");
  pdf.setLanguage("en");
  pdf.setCreationDate(new Date("2026-12-08T00:00:00Z"));
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  pdf.registerFontkit(fontkit);
  const [regularBytes, boldBytes] = await Promise.all([400, 700].map(weight =>
    fs.readFile(path.join(root, `public/fonts/present/andika-latin-${weight}-normal.ttf`))
  ));
  const regular = await pdf.embedFont(regularBytes, { subset: true });
  const bold = await pdf.embedFont(boldBytes, { subset: true });
  return { pdf, regular, bold };
}

// All page coordinates below are measured from the top of the paper.
function text(page, value, x, top, size, font, color = ink) {
  if (x + font.widthOfTextAtSize(value, size) > right + 0.1) {
    throw new Error(`Print line extends into the right margin: ${value}`);
  }
  page.drawText(value, { x, y: height - top - size, size, font, color });
}

function line(page, x1, top1, x2, top2, color = rule, thickness = 0.9, dashArray) {
  page.drawLine({ start: { x: x1, y: height - top1 }, end: { x: x2, y: height - top2 }, color, thickness, dashArray });
}

function box(page, x, top, w, h, { fill, border = rule } = {}) {
  page.drawRectangle({ x, y: height - top - h, width: w, height: h, color: fill, borderColor: border, borderWidth: 0.85 });
}

function wrap(value, font, size, maxWidth) {
  const wrapped = [];
  let current = "";
  for (const word of value.split(/\s+/u)) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      wrapped.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) wrapped.push(current);
  if (wrapped.some(value => font.widthOfTextAtSize(value, size) > maxWidth)) {
    throw new Error(`Unbreakable print line: ${value}`);
  }
  return wrapped;
}

function paragraph(page, value, x, top, maxWidth, font, size = 12, leading = 17, color = ink) {
  const rows = wrap(value, font, size, maxWidth);
  rows.forEach((row, index) => text(page, row, x, top + index * leading, size, font, color));
  return top + rows.length * leading;
}

function pageFooter(page, regular, type, position) {
  line(page, margin, 779, right, 779);
  text(page, `${lesson.title}  |  ${type}`, margin, 787, 10, regular, muted);
  text(page, position, right - regular.widthOfTextAtSize(position, 10), 787, 10, regular, muted);
}

function showCork(page, x, top, width, regular) {
  line(page, x, top + 28, x + width, top + 28, muted);
  box(page, x + 30, top + 13, 24, 21, { fill: paper, border: ink });
  line(page, x + 54, top + 18, x + 70, top + 11, muted);
  text(page, "cork", x + 74, top, 14, regular);
  text(page, "water", x + 7, top + 31, 14, regular, muted);
}

function handwritingMark(page, x, width, bottom) {
  line(page, x, bottom - 17, x + width, bottom - 17, guide, 0.75, [3, 3]);
  line(page, x, bottom, x + width, bottom, ink, 0.95);
}

async function makePupilSheet() {
  const { response } = lesson;
  const { pdf, regular, bold } = await printDocument(
    `${lesson.title} - Draw and Label`,
    "K-Grade 1 supported picture response. Draw, label and describe what happened to two clay shapes."
  );
  const page = pdf.addPage([width, height]);
  text(page, lesson.title, margin, 40, 15, bold, muted);
  text(page, response.title, margin, 66, 32, bold);
  text(page, "Name", margin, 125, 16, regular);
  line(page, margin + 49, 146, 334, 146);
  text(page, "Date", 362, 125, 16, regular);
  line(page, 402, 146, right, 146);

  box(page, margin, 164, bodyWidth, 87, { fill: pale });
  text(page, "Example", margin + 12, 171, 16, bold);
  showCork(page, margin + 14, 195, 120, regular);
  paragraph(page, response.model, margin + 152, 190, bodyWidth - 168, regular, 16, 23);

  text(page, response.draw, margin, 265, 18, bold);
  const gap = 13;
  const drawingWidth = (bodyWidth - gap) / 2;
  const shapeNames = response.labelWords.slice(0, 2);
  shapeNames.forEach((shape, index) => {
    const x = margin + index * (drawingWidth + gap);
    const title = shape[0].toUpperCase() + shape.slice(1);
    box(page, x, 301, drawingWidth, 245);
    text(page, title, x + 12, 306, 19, bold);
    line(page, x + 10, 402, x + drawingWidth - 10, 402, guide);
    text(page, "water", x + 12, 404, 14, regular, muted);
    handwritingMark(page, x + 13, drawingWidth - 26, 645);
  });
  text(page, response.label, margin, 557, 17, bold);
  const bank = response.labelWords.join("    ·    ");
  text(page, bank, margin, 585, 18, regular);
  line(page, margin, 661, right, 661);

  text(page, "Write what you saw.", margin, 672, 17, bold);
  const [before, between, after, extra] = response.sentenceFrame.split("___");
  if (after === undefined || extra !== undefined) {
    throw new Error("The pupil sheet expects one short sentence frame with two blanks.");
  }
  for (let index = 0; index < 2; index++) {
    const top = 705 + index * 36;
    const x = margin + regular.widthOfTextAtSize(before.trim(), 19) + 10;
    text(page, before.trim(), margin, top, 19, regular);
    handwritingMark(page, x, 185, top + 21);
    const middleText = between.trim();
    if (middleText) text(page, middleText, x + 196, top, 19, regular);
    const secondBlank = x + 205 + regular.widthOfTextAtSize(middleText, 19);
    handwritingMark(page, secondBlank, 165, top + 21);
    text(page, after.trim(), secondBlank + 170, top, 19, regular);
  }
  pageFooter(page, regular, "Draw and label", "1 of 1");
  return pdf.save();
}

function guidePage(doc, sectionTitle, position) {
  const page = doc.pdf.addPage([width, height]);
  text(page, `${lesson.title}  |  Teacher guide`, margin, 40, 13, doc.bold, muted);
  text(page, sectionTitle, margin, 61, 28, doc.bold);
  pageFooter(page, doc.regular, "Teacher guide", `${position} of 4`);
  return page;
}

function guideHeading(page, title, top, bold) {
  text(page, title, margin, top, 16, bold);
  return top + 26;
}

function guideParagraph(page, value, top, doc, { font = doc.regular, size = 12, gap = 7 } = {}) {
  return paragraph(page, value, margin, top, bodyWidth, font, size, size + 5) + gap;
}

function readingBlock(page, reading, step, top, doc) {
  top = guideHeading(page, step.title, top, doc.bold);
  top = guideParagraph(page, `Before reading: ${reading.beforeReading}`, top, doc);
  top = guideParagraph(page, `Read together: ${reading.title}`, top, doc, { font: doc.bold, gap: 4 });
  for (const prose of reading.paragraphs) {
    top = guideParagraph(page, prose, top, doc, { size: 13 });
  }
  top = guideParagraph(page, `Ask: ${reading.prompt}`, top, doc, { font: doc.bold });
  top = guideParagraph(page, `Listen for: ${reading.listenFor}`, top, doc);
  top = guideParagraph(page, `Test: ${step.direction}`, top, doc);
  return guideParagraph(page, `Watch for: ${step.observe}`, top, doc, { gap: 12 });
}

function checkGuideBottom(top, pageNumber) {
  if (top > 771) throw new Error(`Teacher guide page ${pageNumber} exceeds the safe print area at ${top} pt.`);
}

async function makeTeacherGuide() {
  const { prediction, readings, investigation, response } = lesson;
  if (readings.length !== 3 || investigation.steps.length !== readings.length) {
    throw new Error("The teacher guide expects three matching readings and demonstrations.");
  }
  const doc = await printDocument(`${lesson.title} - Teacher Guide`, "Offline lesson, three shared readings and a hands-on investigation");
  let page = guidePage(doc, "Set up and predict", 1);
  let top = guideParagraph(page, `${lesson.audience}  |  ${lesson.teachingDuration}`, 111, doc, { font: doc.bold });
  top = guideParagraph(page, lesson.guidingQuestion, top, doc, { font: doc.bold, size: 15 });
  top = guideHeading(page, "Materials", top + 3, doc.bold);
  top = guideParagraph(page, investigation.materials.join(" · "), top, doc);
  top = guideHeading(page, "Before class", top + 3, doc.bold);
  for (const preparation of investigation.prepare) top = guideParagraph(page, preparation, top, doc, { gap: 4 });
  top = guideHeading(page, "Predict", top + 4, doc.bold);
  top = guideParagraph(page, prediction.prompt, top, doc, { gap: 4 });
  top = guideParagraph(page, prediction.choices.map(choice => choice.label).join(" · "), top, doc, { gap: 4 });
  top = guideParagraph(page, prediction.frame, top, doc, { gap: 4 });
  top = guideParagraph(page, prediction.cue, top, doc);
  top = guideHeading(page, "Words to know", top + 7, doc.bold);
  for (const item of lesson.vocabulary) {
    top = guideParagraph(page, `${item.word}: ${item.meaning}`, top, doc, { gap: 2 });
  }
  checkGuideBottom(top, 1);

  page = guidePage(doc, "Read and test", 2);
  top = readingBlock(page, readings[0], investigation.steps[0], 111, doc);
  top = readingBlock(page, readings[1], investigation.steps[1], top + 3, doc);
  checkGuideBottom(top, 2);

  page = guidePage(doc, "Load, observe and explain", 3);
  top = readingBlock(page, readings[2], investigation.steps[2], 111, doc);
  top = guideHeading(page, "Make sense of what you saw", top + 5, doc.bold);
  top = guideParagraph(page, investigation.misconception, top, doc);
  top = guideParagraph(page, investigation.interpretation, top, doc);
  checkGuideBottom(top, 3);

  page = guidePage(doc, "Talk, draw and share", 4);
  top = guideHeading(page, "Talk together", 111, doc.bold);
  top = guideParagraph(page, lesson.cooperativeTalk, top, doc);
  top = guideHeading(page, response.title, top + 6, doc.bold);
  for (const item of [response.model, response.draw, response.label, response.sentenceFrame, response.talkOption]) {
    top = guideParagraph(page, item, top, doc);
  }
  top = guideParagraph(page, `Word bank: ${response.labelWords.join(" · ")}`, top, doc);
  top = guideParagraph(page, `Extend: ${response.extension}`, top, doc);
  top = guideHeading(page, "More books", top + 6, doc.bold);
  for (const book of lesson.followOnBooks) {
    const separator = /[.!?]$/u.test(book.title) ? " " : ". ";
    top = guideParagraph(page, `${book.title}${separator}${book.reason}`, top, doc);
  }
  top = guideHeading(page, "Teacher references", top + 6, doc.bold);
  for (const source of lesson.sources) {
    top = guideParagraph(page, source.title, top, doc, { gap: 0 });
    top = guideParagraph(page, source.url, top, doc, { size: 9 });
  }
  checkGuideBottom(top, 4);
  return doc.pdf.save();
}

const files = [
  ["draw-and-label.pdf", await makePupilSheet()],
  ["teacher-pack.pdf", await makeTeacherGuide()]
];
if (process.argv.includes("--check")) {
  for (const [name, bytes] of files) {
    const disk = await fs.readFile(path.join(output, name)).catch(error => {
      if (error.code === "ENOENT") throw new Error(`Missing ${name}. Run node tools/buildWaterForcesPrint.mjs.`);
      throw error;
    });
    if (!disk.equals(bytes)) throw new Error(`Stale ${name}. Run node tools/buildWaterForcesPrint.mjs.`);
  }
  console.log("Water and Forces PDFs match the lesson source.");
} else {
  await fs.mkdir(output, { recursive: true });
  for (const [name, bytes] of files) await fs.writeFile(path.join(output, name), bytes);
  console.log("Built one A4 pupil sheet and one four-page A4 teacher guide.");
}
