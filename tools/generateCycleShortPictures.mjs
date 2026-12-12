import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { CYCLE_SHORTS } from '../src/content/cycle-shorts/passages.js';
import { passagePicture } from '../src/content/comprehension/pictures.js';
import { cycleShortPicturePrompt, CYCLE_SHORT_SCENES } from './authoring/cycleShortPictures.mjs';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const manifestPath = 'docs/content/cycle-short-images/provenance.json';
const colorManifestPath = 'docs/content/cycle-short-images/reused-passage-color.provenance.json';
const modulePath = 'src/content/cycle-shorts/pictures.generated.js';
const references = async n => {
  const referencePath = n === 24 ? '/images/comprehension/cycle-shorts/cycle-short-23-color.webp' : '/images/worksheets/muddy-colouring.webp';
  const original = n === 24 ? '/images/comprehension/cycle-shorts/cycle-short-24.webp' : null;
  return { referencePath, referenceSha256: sha(await readFile('public' + referencePath)),
    ...(original ? { original, originalSha256: sha(await readFile('public' + original)) } : {}) };
};
const comicPath = p => `/images/comprehension/cycle-shorts/${p.id}${p.cycleNumber === 24 ? '-branch' : ''}.webp`;
const check = process.argv.includes('--check');
const useReviewedImages = check || process.argv.includes('--sync-reviewed');
let entries;
if (useReviewedImages) {
  entries = JSON.parse(await readFile(manifestPath,'utf8'));
} else {
  const sources = JSON.parse(await readFile(process.argv[2],'utf8'));
  await mkdir('public/images/comprehension/cycle-shorts',{recursive:true});
  await mkdir('docs/content/cycle-short-images',{recursive:true});
  entries = {};
  for (const p of CYCLE_SHORTS.filter(p=>!p.sourcePassageId)) {
    const source = await readFile(sources[p.cycleNumber]);
    const src = comicPath(p);
    await sharp(source).resize({width:1800,withoutEnlargement:true}).webp({quality:85}).toFile(`public${src}`);
    entries[p.id] = {src,sourceSha256:sha(source),assetSha256:sha(await readFile(`public${src}`)),sourceText:p.text,prompt:cycleShortPicturePrompt(p),...await references(p.cycleNumber),generator:'Built-in image_gen',generatedAt:new Date().toISOString().slice(0,10),visualReview:null};
  }
  await writeFile(manifestPath,JSON.stringify(entries,null,2)+'\n');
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
  const bytes = await readFile(`public${entry.src}`);
  const metadata = await sharp(bytes).metadata();
  if (entry.assetSha256!==sha(bytes) || metadata.width<1200 || metadata.height<350) throw new Error(`${p.id}: invalid image`);
  await sharp(bytes).raw().toBuffer();
  pictures[p.id] = {src:entry.src,sourceText:p.text,alt:CYCLE_SHORT_SCENES[p.cycleNumber].map((text,i)=>`${['First','Next','Last'][i]}: ${text}`).join(' ')};
  if (useReviewedImages && !entry.visualReview) throw new Error(`${p.id}: inspect the actual picture before acceptance`);
}
const colorVariants = JSON.parse(await readFile(colorManifestPath, 'utf8'));
for (const p of CYCLE_SHORTS.filter(p => p.sourcePassageId)) {
  const entry = colorVariants[p.id];
  const original = passagePicture({ ...p, id: p.sourcePassageId });
  const src = `/images/comprehension/cycle-shorts/${p.id}-color.webp`;
  if (!original || entry?.src !== src || entry.sourcePassageId !== p.sourcePassageId || entry.sourceText !== p.text ||
      entry.referencePath !== original.src || entry.referenceSha256 !== sha(await readFile(`public${original.src}`)) ||
      !/^[\da-f]{64}$/.test(entry.sourceSha256) || !entry.prompt?.trim() || !entry.visualReview?.trim()) {
    throw new Error(`${p.id}: missing or stale color variant provenance`);
  }
  const bytes = await readFile(`public${src}`);
  const { width, height, format } = await sharp(bytes).metadata();
  if (entry.assetSha256 !== sha(bytes) || format !== 'webp' || width < 1200 || height < 350) {
    throw new Error(`${p.id}: invalid Cycle Shorts color variant`);
  }
  await sharp(bytes).raw().toBuffer();
  pictures[p.id] = { src, sourceText: p.text, alt: original.alt };
}
const output = '// Generated by tools/generateCycleShortPictures.mjs; edit authoring source instead.\nexport const CYCLE_SHORT_PICTURES = '+JSON.stringify(pictures,null,2)+';\n';
if (check) {
  if(await readFile(modulePath,'utf8')!==output) throw new Error('Stale Cycle Shorts picture module');
} else await writeFile(modulePath,output);
console.log(`Cycle Shorts pictures: ${Object.keys(pictures).length} story illustrations decoded and verified.`);
