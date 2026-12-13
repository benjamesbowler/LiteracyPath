import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { CYCLE_SHORTS } from '../src/content/cycle-shorts/passages.js';
import { passagePicture } from '../src/content/comprehension/pictures.js';
import { antFirstPass, cycleShortPicturePrompt, CYCLE_SHORT_SCENES } from './authoring/cycleShortPictures.mjs';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const manifestPath = 'docs/content/cycle-short-images/provenance.json';
const colorManifestPath = 'docs/content/cycle-short-images/reused-passage-color.provenance.json';
const modulePath = 'src/content/cycle-shorts/pictures.generated.js';
const edits = { 8: 'nap', 14: 'fit', 22: 'drain' };
const released = n => `/images/comprehension/cycle-shorts/cycle-short-${n}${n === 14 ? '-color' : ''}.webp`;
const references = async n => {
  if (edits[n]) {
    const referencePath = released(n);
    return { referencePath, referenceSha256: sha(await readFile('public' + referencePath)) };
  }
  const referencePath = n === 24 ? '/images/comprehension/cycle-shorts/cycle-short-23-color.webp' : '/images/worksheets/muddy-colouring.webp';
  const original = n === 24 ? '/images/comprehension/cycle-shorts/cycle-short-24.webp' : null;
  return { referencePath, referenceSha256: sha(await readFile('public' + referencePath)),
    ...(original ? { original, originalSha256: sha(await readFile('public' + original)) } : {}) };
};
const comicPath = p => {
  const n = p.cycleNumber;
  const suffix = edits[n] || (n === 24 ? 'branch' : '');
  return `/images/comprehension/cycle-shorts/${p.id}${p.sourcePassageId ? '-color' : ''}${suffix ? '-' + suffix : ''}.webp`;
};
const panelDescription = p => CYCLE_SHORT_SCENES[p.cycleNumber]
  .map((text,i) => `${['First','Next','Last'][i]}: ${text}`).join(' ');
const check = process.argv.includes('--check');
const useReviewedImages = check || process.argv.includes('--sync-reviewed');
// Validate the complete catalogue before replacing any installed bytes. A
// malformed source or missing reference must leave the previous set usable.
const replacements = new Map();
const imageBytes = src => replacements.get(src) ?? readFile('public' + src);
const entries = JSON.parse(await readFile(manifestPath, 'utf8'));
const colorVariants = JSON.parse(await readFile(colorManifestPath, 'utf8'));
if (!useReviewedImages) {
  // A selective update must not discard other reviews or change released URLs.
  const sources = JSON.parse(await readFile(process.argv[2], 'utf8'));
  await mkdir('public/images/comprehension/cycle-shorts', { recursive: true });
  for (const [number, input] of Object.entries(sources)) {
    const n = Number(number);
    const p = CYCLE_SHORTS.find(story => story.cycleNumber === n);
    if (!p || (p.sourcePassageId && !edits[n])) throw new Error(`Unsupported comic source ${number}`);
    const manifest = p.sourcePassageId ? colorVariants : entries;
    const revision = edits[n];
    const previous = manifest[p.id];
    const source = await readFile(typeof input === 'string' ? input : input.file);
    const src = comicPath(p);
    const history = revision && (previous.releasedEdition || previous);
    if (revision && (history.src !== released(n) || !input.review?.trim())) {
      throw new Error(`${p.id}: expected released strip and visual inspection`);
    }
    const firstPass = n === 8 ? { prompt: antFirstPass(p.text), sourceSha256: sha(await readFile(input.firstPass)) } : null;
    const bytes = await sharp(source).resize({width:1800,withoutEnlargement:true}).webp({quality:85}).toBuffer();
    replacements.set(src,bytes);
    manifest[p.id] = {
      src, sourceSha256:sha(source), assetSha256:sha(bytes), sourceText:p.text,
      ...(p.sourcePassageId ? { sourcePassageId: p.sourcePassageId } : {}),
      prompt:cycleShortPicturePrompt(p), ...await references(n),
      ...(firstPass ? { firstPass } : {}), ...(history ? { releasedEdition: history } : {}),
      generator:'Built-in image_gen', generatedAt:new Date().toISOString().slice(0,10), visualReview:input.review || null
    };
  }
}
for (const p of CYCLE_SHORTS.filter(story => edits[story.cycleNumber])) {
  const entry = (p.sourcePassageId ? colorVariants : entries)[p.id];
  const history = entry?.releasedEdition;
  if (!history || history.src !== released(p.cycleNumber) || history.assetSha256 !== sha(await readFile('public' + history.src)) ||
      history.referenceSha256 !== sha(await readFile('public' + history.referencePath)) ||
      !/^[0-9a-f]{64}$/.test(entry.sourceSha256) || !entry.visualReview?.trim() ||
      entry.prompt !== cycleShortPicturePrompt(p) || entry.src !== comicPath(p) ||
      Object.entries(await references(p.cycleNumber)).some(([key,value]) => entry[key] !== value)) {
    throw new Error(`${p.id}: edited strip lost its reviewed text, source or reference`);
  }
  if (p.cycleNumber === 8 && (entry.firstPass?.prompt !== antFirstPass(p.text) ||
      !/^[0-9a-f]{64}$/.test(entry.firstPass?.sourceSha256))) throw new Error('Missing first-pass ant strip provenance');
}
const pictures = {};
for (const p of CYCLE_SHORTS.filter(p=>!p.sourcePassageId)) {
  const entry = entries[p.id];
  if (!entry || typeof entry.sourceText !== 'string' ||
      entry.prompt !== cycleShortPicturePrompt({ ...p, text: entry.sourceText }) ||
      entry.src !== comicPath(p) || Object.entries(await references(p.cycleNumber)).some(([key,value]) => entry[key] !== value)) {
    throw new Error(`${p.id}: stale generation provenance`);
  }
  // Keep the actual generation input when a later wording change still fits the installed comic.
  if (entry.sourceText !== p.text) {
    const review = entry.retainedImageReview;
    if (review?.reviewedText !== p.text || review.reviewedTextSha256 !== sha(p.text) ||
        review.sourceTextSha256 !== sha(entry.sourceText) || review.imageSha256 !== entry.assetSha256 ||
        !/^\d{4}-\d{2}-\d{2}$/u.test(review.date) || !review.notes?.trim()) {
      throw new Error(`${p.id}: retained comic needs a review tied to the current text and image`);
    }
  }
  const bytes = await imageBytes(entry.src);
  const metadata = await sharp(bytes).metadata();
  if (entry.assetSha256!==sha(bytes) || metadata.width<1200 || metadata.height<350) throw new Error(`${p.id}: invalid image`);
  await sharp(bytes).raw().toBuffer();
  pictures[p.id] = {src:entry.src,sourceText:p.text,alt:panelDescription(p)};
  if (useReviewedImages && !entry.visualReview) throw new Error(`${p.id}: inspect the actual picture before acceptance`);
}
for (const p of CYCLE_SHORTS.filter(p => p.sourcePassageId)) {
  const entry = colorVariants[p.id];
  const original = passagePicture({ ...p, id: p.sourcePassageId });
  const src = comicPath(p);
  const colourSource = entry?.releasedEdition || entry;
  if (!original || entry?.src !== src || entry.sourcePassageId !== p.sourcePassageId || entry.sourceText !== p.text ||
      colourSource.referencePath !== original.src || colourSource.referenceSha256 !== sha(await readFile(`public${original.src}`)) ||
      !/^[\da-f]{64}$/.test(entry.sourceSha256) || !entry.prompt?.trim() || !entry.visualReview?.trim()) {
    throw new Error(`${p.id}: missing or stale color variant provenance`);
  }
  const bytes = await imageBytes(src);
  const { width, height, format } = await sharp(bytes).metadata();
  if (entry.assetSha256 !== sha(bytes) || format !== 'webp' || width < 1200 || height < 350) {
    throw new Error(`${p.id}: invalid Cycle Shorts color variant`);
  }
  await sharp(bytes).raw().toBuffer();
  pictures[p.id] = { src, sourceText: p.text, alt: edits[p.cycleNumber] ? panelDescription(p) : original.alt };
}
const output = '// Generated by tools/generateCycleShortPictures.mjs; edit authoring source instead.\nexport const CYCLE_SHORT_PICTURES = '+JSON.stringify(pictures,null,2)+';\n';
if (check) {
  if(await readFile(modulePath,'utf8')!==output) throw new Error('Stale Cycle Shorts picture module');
} else {
  if (!useReviewedImages) {
    for (const [src,bytes] of replacements) await writeFile('public' + src, bytes);
    await writeFile(manifestPath, JSON.stringify(entries,null,2)+'\n');
    await writeFile(colorManifestPath, JSON.stringify(colorVariants,null,2)+'\n');
  }
  await writeFile(modulePath,output);
}
console.log(`Cycle Shorts pictures: ${Object.keys(pictures).length} story illustrations decoded and verified.`);
