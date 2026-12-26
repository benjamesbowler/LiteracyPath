import fs from 'node:fs/promises';
import path from 'node:path';

// Atomic speech-generator scratch files are never playback URLs. Retain the
// source copy for recovery; omit only the generated deployment copy.
const scratchAudio = /^audio\/production\/[^/]+\/[^/]+\/[^/]+\.[A-Za-z0-9_-]{6}\.tmpaudio$/;

export async function prepareDeploymentInventory({ distRoot, publicRoot }) {
  const dist = await fs.realpath(distRoot);
  const source = await fs.realpath(publicRoot);
  if (dist === source || dist.startsWith(source + path.sep) || source.startsWith(dist + path.sep)) {
    throw new Error('Deployment output must be separate from source assets');
  }
  const files = [];
  async function visit(directory) {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) throw new Error('Deployment inventory cannot follow symlinks');
      if (entry.isDirectory()) await visit(file);
      else if (entry.isFile()) files.push({ pathname: path.relative(dist, file).split(path.sep).join('/'), bytes: (await fs.stat(file)).size, file });
    }
  }
  await visit(dist);
  // Scan completely before removing anything; never change public/ or a
  // regular MP3, dynamic sprite, fallback, licence or offline manifest.
  const omitted = files.filter(file => scratchAudio.test(file.pathname));
  for (const file of omitted) await fs.unlink(file.file);
  const retained = files.filter(file => !scratchAudio.test(file.pathname));
  const byDirectory = {};
  for (const file of retained) {
    const key = file.pathname.split('/').slice(0, 2).join('/');
    const group = byDirectory[key] ||= { files: 0, bytes: 0 };
    group.files += 1; group.bytes += file.bytes;
  }
  return {
    files: retained.length, bytes: retained.reduce((sum, file) => sum + file.bytes, 0),
    omitted: omitted.map(({ pathname, bytes }) => ({ pathname, bytes })),
    omittedBytes: omitted.reduce((sum, file) => sum + file.bytes, 0),
    byDirectory,
    largest: retained.sort((a, b) => b.bytes - a.bytes).slice(0, 20).map(({ pathname, bytes }) => ({ pathname, bytes }))
  };
}

// Preparation is a local publication input, never a deployable full-media build.
export function assertDeploymentBudget({ bytes, schemaVersion, prepare = false, vercel = false }) {
  if (prepare && vercel) throw new Error('Full-media preparation cannot run in a Vercel deployment');
  if ((schemaVersion >= 3 || vercel) && !prepare && bytes > 150_000_000) {
    throw new Error(`Deployment output is ${bytes} bytes, above the 150 MB storage budget. Refresh verified shared media before releasing; source assets retained.`);
  }
}
