import UPNG from '@pdf-lib/upng';
import { strFromU8 } from 'fflate';
import { buildCyclePresentation } from './presentationBuilder.js';
import { deduplicatePowerPointMedia } from './powerPointPackage.js';
import { buildPresentationPowerPointPlan } from './presentationPowerPointPlan.js';

const INK = '18263E', BLUE = '3454C8', MUTED = '5C677A';
const W = 13.333333;
const cacheKey = value => String(value || '');

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('A lesson asset could not be read.'));
    reader.readAsDataURL(blob);
  });
}

async function imageData(src, signal) {
  // Inline formation drawings can load as images under the site's policy.
  // Fetching a data URL would instead be blocked by connect-src.
  const inline = src.startsWith('data:image/');
  let url = src;
  if (!inline) {
    const response = await fetch(src, { signal });
    if (!response.ok) throw new Error(`A lesson picture could not download (${response.status}). Please try again.`);
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) throw new Error('A lesson picture is unavailable. Please try again.');
    url = URL.createObjectURL(blob);
  }
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(image.naturalWidth * scale); canvas.height = Math.ceil(image.naturalHeight * scale);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height };
  } finally {
    if (!inline) URL.revokeObjectURL(url);
  }
}

async function loadFonts() {
  for (const [family, file] of [['Andika', 'andika'], ['Source Sans 3', 'source-sans-3']]) {
    for (const weight of [400, 700]) {
      const face = new FontFace(`Present Export ${family}`, `url(/fonts/present/${file}-latin-${weight}-normal.woff2)`, { weight: String(weight) });
      await face.load(); document.fonts.add(face);
    }
  }
}

// Learning print is rasterized with the bundled Andika. It therefore retains
// its single-storey a/g and barred I on an offline computer without that font.
function textPicture(text, width, height, { size = 64, color = INK, bold = false, align = 'center', teacher = false, emphasis = [], runs = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 144); canvas.height = Math.round(height * 144);
  const ctx = canvas.getContext('2d');
  const family = teacher ? 'Present Export Source Sans 3' : 'Present Export Andika';
  const focus = new Set(emphasis);
  const setFont = heavy => { ctx.font = `${heavy ? 700 : 400} ${size}px "${family}"`; };
  const measureOrDrawFocusedLine = (line, x = 0, y) => {
    let width = 0;
    const pieces = runs || line.split(/(\b[a-zA-Z]+\b)/).filter(Boolean).map(text => ({ text }));
    for (const { text, marked } of pieces) {
      setFont(bold || marked || focus.has(text.toLowerCase()));
      const runWidth = ctx.measureText(text).width;
      if (y !== undefined) {
        ctx.fillStyle = marked ? `#${BLUE}` : `#${color}`;
        ctx.fillText(text, x + width, y);
        if (marked) ctx.fillRect(x + width, y + size * 0.5, runWidth, Math.max(2, size * 0.035));
      }
      width += runWidth;
    }
    return width;
  };
  const lineWidth = line => runs || focus.size ? measureOrDrawFocusedLine(line) : ctx.measureText(line).width;
  let lines;
  for (; size >= 12; size -= 2) {
    setFont(bold);
    lines = [];
    for (const paragraph of String(text || '').split('\n')) {
      let line = '';
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (lineWidth(candidate) > canvas.width - 24 && line) { lines.push(line); line = word; } else line = candidate;
      }
      lines.push(line);
    }
    if (lines.length * size * 1.4 <= canvas.height - 12 && lines.every(line => lineWidth(line) <= canvas.width - 24)) break;
  }
  ctx.fillStyle = `#${color}`; ctx.textAlign = runs || focus.size ? 'left' : align; ctx.textBaseline = 'middle';
  const lineHeight = size * 1.4, top = (canvas.height - (lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => {
    const y = top + i * lineHeight;
    if (runs || focus.size) measureOrDrawFocusedLine(line, align === 'center' ? (canvas.width - lineWidth(line)) / 2 : 12, y);
    else ctx.fillText(line, align === 'center' ? canvas.width / 2 : 12, y);
  });
  // Zero requested colors preserves all RGBA values. The encoder uses a PNG
  // palette when all the antialiased ink and transparency fit in 256 entries.
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const png = UPNG.encode([pixels.buffer], canvas.width, canvas.height, 0, undefined, { sRGB: 0 });
  return `data:image/png;base64,${btoa(strFromU8(new Uint8Array(png), true))}`;
}

export async function createPresentationPowerPoint(cycleId, { day, signal, onProgress = () => {} } = {}) {
  onProgress('Preparing the lesson…');
  const deck = buildCyclePresentation(cycleId, { day });
  const parsed = new DOMParser().parseFromString(deck.html, 'text/html');
  const plan = buildPresentationPowerPointPlan(deck, parsed);
  const [{ default: PptxGenJS }] = await Promise.all([import('pptxgenjs'), loadFonts()]);
  const pictures = new Map(), recordings = new Map();
  const pictureSources = [...new Set(plan.slides.flatMap(slide => slide.images || []).map(item => item.src).filter(Boolean))];
  const audioSources = [...new Set(plan.slides.flatMap(slide => slide.audio || []).map(item => item.src).filter(Boolean))];
  const jobs = [...pictureSources.map(src => async () => pictures.set(cacheKey(src), await imageData(src, signal))), ...audioSources.map(src => async () => {
    const response = await fetch(src, { signal });
    if (!response.ok) throw new Error(`A lesson recording could not download (${response.status}). Please try again.`);
    const blob = await response.blob();
    if (!blob.type.startsWith('audio/') && !blob.type.includes('octet-stream')) throw new Error('A lesson recording is unavailable. Please try again.');
    recordings.set(cacheKey(src), await dataUrl(blob));
  })];
  let completed = 0, cursor = 0, failed = false;
  await Promise.all(Array.from({ length: Math.min(6, jobs.length) }, async () => {
    while (!failed && cursor < jobs.length) {
      signal?.throwIfAborted();
      try { await jobs[cursor++](); } catch (error) { failed = true; throw error; }
      completed += 1;
      if (!failed) onProgress(`Embedding pictures and sound… ${completed} of ${jobs.length}`);
    }
  }));
  signal?.throwIfAborted();
  onProgress('Building the PowerPoint…');
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; pptx.author = 'Little Literacy Guides'; pptx.subject = 'Offline teacher-led daily literacy lesson'; pptx.title = plan.title; pptx.company = 'Little Literacy Guides'; pptx.lang = 'en-US';
  const indexes = new Map(plan.slides.map((slide, index) => [slide.id, index + 1]));
  const textCache = new Map();
  const putText = (slide, text, x, y, w, h, options = {}, hyperlink) => {
    if (!text) return;
    const key = JSON.stringify([text, w, h, options]);
    if (!textCache.has(key)) textCache.set(key, textPicture(text, w, h, options));
    slide.addImage({ data: textCache.get(key), x, y, w, h, altText: String(text), ...(hyperlink ? { hyperlink } : {}) });
  };
  const button = (slide, label, target, x, y, w, h, fill = 'FFFFFF', color = BLUE, learning = false) => {
    const destination = indexes.get(target);
    if (!destination) throw new Error(`The lesson has a broken slide link: ${target}`);
    slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, radius: 0.1, rectRadius: 0.08, fill: { color: fill }, line: { color, width: 1 }, hyperlink: { slide: destination, tooltip: label } });
    putText(slide, label, x + 0.04, y + 0.02, w - 0.08, h - 0.04, { size: learning ? 72 : 39, color, teacher: !learning }, { slide: destination, tooltip: label });
  };
  for (let index = 0; index < plan.slides.length; index++) {
    signal?.throwIfAborted();
    const item = plan.slides[index], slide = pptx.addSlide();
    // Branches stay reachable by links, but arrow-key progression skips them.
    slide.hidden = item.id !== 'start' && item.id !== 'end' && !item.main;
    slide.background = { color: 'F7F8FA' };
    const overview = item.id.startsWith('overview');
    const buttons = item.buttons || [];
    const columns = overview ? 3 : item.story && buttons.length === 4 ? 2 : Math.min(buttons.length, buttons.length > 4 ? 4 : 3);
    const rows = Math.ceil(buttons.length / (columns || 1));
    const buttonHeight = overview ? 1.32 : 0.69;
    const rowStep = buttonHeight + (overview ? 0.23 : 0.11);
    const buttonsTop = 6 - Math.max(0, rows - 1) * rowStep - (rows ? buttonHeight : 0);
    const bottom = buttonsTop - 0.1;
    const top = item.feedback ? 1.33 : 0.91;
    const height = bottom - top;
    // Always reserve space for linked controls. Neither long stories nor
    // multi-row tile banks may cover a picture, instruction or navigation.
    const inset = item.priority ? 2.25 : 0.5;
    putText(slide, item.title, inset, 0.14, W - inset * 2, 0.58, { size: 47, color: MUTED, teacher: true });
    if (item.priority) putText(slide, item.priority === 'extra' ? 'Extra practice' : 'Priority', 0.28, 0.14, 1.94, 0.58, { size: 32, color: BLUE, teacher: true, bold: true });
    if (item.skipExtras) button(slide, 'Skip extras', item.skipExtras, W - 2.07, 0.16, 1.73, 0.52);
    if (item.feedback) {
      const correct = item.feedback !== 'incorrect';
      const feedback = item.feedback === 'revealed' ? 'Revealed' : correct ? '✓ Correct' : item.comparing ? '× Different cards' : '× Try again';
      putText(slide, feedback, 0.5, 0.75, W - 1, 0.51, { size: 42, color: correct ? '137333' : 'B3261E', bold: true });
    }
    if (item.id === 'start') {
      putText(slide, item.pacing, 0.5, 1.1, W - 1, 0.68, { size: 55, color: BLUE, teacher: true, bold: true });
      putText(slide, item.text, 0.6, 1.93, W - 1.2, 2.01, { size: 121, bold: true });
      putText(slide, item.guidance, 0.6, 4.13, W - 1.2, 0.87, { size: 45, teacher: true });
    } else if (item.formation) {
      const picture = item.images[0];
      const data = pictures.get(cacheKey(picture.src));
      const h = height, w = h * data.width / data.height;
      slide.addImage({ data: data.data, x: (W - w) / 2, y: top, w, h, altText: picture.label });
    } else if (item.cards) {
      const width = 2.85, gap = 0.25;
      const left = (W - 4 * width - 3 * gap) / 2;
      item.cards.forEach((card, i) => {
        const mismatch = item.comparing && card.revealed && !card.matched;
        const fill = mismatch ? 'FCE8E6' : card.matched ? 'E6F4EA' : card.revealed ? 'E9EDF9' : BLUE;
        const color = mismatch ? 'B3261E' : card.matched ? '137333' : card.revealed ? INK : 'FFFFFF';
        button(slide, card.label, card.target, left + i % 4 * (width + gap), 1.44 + Math.floor(i / 4) * 1.79, width, 1.55, fill, color, true);
      });
    } else if (!overview) {
      const images = (item.images || []).filter(image => image.src);
      const hasPicture = images.length > 0;
      const storyQuestion = Boolean(item.story && item.text);
      const pictureOnly = !item.story && !item.text && !item.spelling;
      const pictureW = pictureOnly ? W - 1 : item.story ? 4.65 : images.length > 1 ? 6.4 : 5.05;
      const imageColumns = Math.min(2, images.length);
      const imageRows = Math.ceil(images.length / 2);
      images.forEach((image, i) => {
        const data = pictures.get(cacheKey(image.src));
        const caption = images.length > 1 && image.label && image.label.length < 30;
        const box = {
          x: 0.5 + i % imageColumns * pictureW / imageColumns, y: top + Math.floor(i / 2) * height / imageRows,
          w: pictureW / imageColumns - 0.08, h: height / imageRows - (caption ? 0.48 : 0)
        };
        const ratio = Math.min(box.w / data.width, box.h / data.height);
        const w = data.width * ratio, h = data.height * ratio;
        slide.addImage({ data: data.data, x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h, altText: image.label || 'Lesson picture' });
        if (caption) putText(slide, image.label, box.x, box.y + box.h, box.w, 0.45, { size: 40 });
      });
      const x = hasPicture ? pictureW + 0.72 : 0.5, w = W - x - 0.5;
      if (item.story) {
        const titleH = storyQuestion ? 0.41 : 0.64;
        const responseH = storyQuestion ? (item.feedback ? 1.44 : 0.92) : 0;
        putText(slide, item.storyTitle, x, top, w, titleH, { size: storyQuestion ? 37 : 58, bold: true, align: 'left' });
        putText(slide, item.story, x, top + titleH, w, height - titleH - responseH, { size: storyQuestion ? 46 : 70, align: 'left', emphasis: item.storyEmphasis });
        if (storyQuestion) putText(slide, item.text, x, bottom - responseH, w, responseH, { size: 57, bold: !item.feedback, align: 'left', color: item.feedback === 'incorrect' ? 'B3261E' : BLUE });
      } else if (item.spelling || item.spellingExamples) {
        const examplesH = item.spellingExamples ? (item.spelling ? 1.74 : height) : 0;
        const cueH = item.spellingCue ? 0.89 : 0;
        putText(slide, item.spelling, x, top, w, height - examplesH - cueH, { size: 273, bold: true, color: BLUE });
        putText(slide, item.spellingCue, x, bottom - examplesH - cueH, w, cueH, { size: 68 });
        item.spellingExamples?.forEach((runs, i) => {
          const cell = w / item.spellingExamples.length;
          putText(slide, runs.map(run => run.text).join(''), x + i * cell, bottom - examplesH, cell, examplesH, { size: item.spelling ? 105 : 202, runs });
        });
      } else if (item.text) {
        const length = String(item.text).length;
        putText(slide, item.text, x, top, w, height, { size: length < 8 ? 215 : length < 30 ? 104 : 72, bold: length < 8, color: item.feedback === 'incorrect' ? 'B3261E' : INK });
      }
    }
    const gap = 0.17;
    const buttonW = Math.min(columns === 1 ? 4.75 : 6, (W - 1 - (columns - 1) * gap) / (columns || 1));
    buttons.forEach((control, i) => {
      const row = Math.floor(i / columns);
      const countInRow = Math.min(columns, buttons.length - row * columns);
      const left = (W - countInRow * buttonW - (countInRow - 1) * gap) / 2;
      button(slide, control.label, control.target, left + i % columns * (buttonW + gap), buttonsTop + row * rowStep, buttonW, buttonHeight, 'FFFFFF', BLUE, control.learning);
    });
    putText(slide, item.prompt, 0.38, 6.055, W - 0.76, 0.58, { size: 35, teacher: true, color: MUTED });
    const audio = (item.audio || []).filter(cue => cue.src);
    // Each native speaker object contains its recording bytes. No URLs or
    // browser are required when it is clicked in PowerPoint Slide Show.
    audio.forEach((cue, i) => {
      const spacing = Math.min(2.48, 8.9 / audio.length);
      const x = 0.35 + i * spacing;
      slide.addMedia({ type: 'audio', data: recordings.get(cacheKey(cue.src)), extn: /\.(wav|ogg)(?:[?#]|$)/.exec(cue.src)?.[1] || 'mp3', x, y: 6.79, w: 0.48, h: 0.48, objectName: cue.label });
      putText(slide, cue.label, x + 0.49, 6.78, spacing - 0.54, 0.5, { size: 27, teacher: true, align: 'left', color: MUTED });
    });
    if (!overview) button(slide, 'Slides', item.overview || 'overview0', 9.38, 6.75, 1.09, 0.54);
    if (item.previous) button(slide, 'Back', item.previous, 10.59, 6.75, 1.09, 0.54);
    if (item.next) button(slide, 'Next', item.next, 11.8, 6.75, 1.09, 0.54, BLUE, 'FFFFFF');
    slide.addNotes(`${item.notes || ''}\nOffline slide ${index + 1} of ${plan.slides.length}. Classroom activity source ${item.sourceIndex == null ? 'orientation' : item.sourceIndex + 1}. Use on-screen links to preserve the activity path. B pauses the screen. PowerPoint’s pen supports teacher modelling.`);
    if (index % 15 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  onProgress('Saving the PowerPoint…');
  // Keep the large intermediate package in memory. WebKit can refuse to
  // read it back through a Blob before repeated media has been removed.
  const raw = await pptx.write({ outputType: 'uint8array' });
  const blob = await deduplicatePowerPointMedia(raw);
  signal?.throwIfAborted();
  return { blob, filename: `Literacy-Guide-${cycleId}-${day}.pptx`, slideCount: plan.slides.length, sourceSlideCount: plan.sourceSlideCount };
}

export async function downloadPresentationPowerPoint(cycleId, options = {}) {
  const result = await createPresentationPowerPoint(cycleId, options);
  options.signal?.throwIfAborted();
  const url = URL.createObjectURL(result.blob);
  const link = document.createElement('a'); link.href = url; link.download = result.filename;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return result;
}
