import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareDeploymentInventory, assertDeploymentBudget } from './lib/deploymentInventory.mjs';
import release from '../config/shared-media-release.json' with { type: 'json' };
import { planSharedMediaPruning, stripPublishedMedia } from './lib/sharedMediaPublisher.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!release.enabled || process.env.SHARED_MEDIA_PREPARE === '1') {
  console.log('[shared-media] Full local deployment media retained. No metered storage is enabled.');
} else {
  const plan = await planSharedMediaPruning({ distRoot: path.join(root, 'dist'), publicRoot: path.join(root, 'public'), schemaVersion: release.schemaVersion });
  const result = await stripPublishedMedia(plan, release);
  await fs.mkdir(path.join(root, '.artifacts/shared-media'), { recursive: true });
  await fs.writeFile(path.join(root, '.artifacts/shared-media/build.json'), JSON.stringify(result, null, 2));
  console.log(`[shared-media] Verified pinned Free static catalogs; removed ${result.stripped} deployment copies (${(result.bytes / 1e9).toFixed(2)} GB). ${result.local} new, changed or oversized files remain local.`);
}

// Measure the final shipped output after verified shared-media pruning. Keep
// this operational report outside dist so it does not add deployment storage.
const inventory = await prepareDeploymentInventory({ distRoot: path.join(root, 'dist'), publicRoot: path.join(root, 'public') });
await fs.mkdir(path.join(root, '.artifacts/shared-media'), { recursive: true });
await fs.writeFile(path.join(root, '.artifacts/shared-media/deployment-inventory.json'), JSON.stringify(inventory, null, 2));
console.log(`[deployment-storage] ${inventory.files} files, ${(inventory.bytes / 1e6).toFixed(2)} MB retained; omitted ${inventory.omitted.length} temporary audio files (${(inventory.omittedBytes / 1e6).toFixed(2)} MB).`);

assertDeploymentBudget({ bytes: inventory.bytes, schemaVersion: release.schemaVersion,
  prepare: process.env.SHARED_MEDIA_PREPARE === '1', vercel: Boolean(process.env.VERCEL) });
