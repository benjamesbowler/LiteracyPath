import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { prepareDeploymentInventory, assertDeploymentBudget } from '../../tools/lib/deploymentInventory.mjs';

test('deployment omits atomic audio scratch only; playback, offline files and source survive', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lp-deployment-inventory-'));
  try {
    const scratch = 'audio/production/en-US/assessment_passage/example-ae0edd5004.LnVu4s.tmpaudio';
    const live = ['audio/production/en-US/assessment_passage/example-ae0edd5004.mp3', 'audio/other.tmpaudio', 'images/sprite.png', 'offline.json', 'fonts/OFL.txt'];
    for (const dir of ['public', 'dist']) for (const name of [scratch, ...live]) {
      const file = path.join(root, dir, name);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, name);
    }
    const options = { distRoot: path.join(root, 'dist'), publicRoot: path.join(root, 'public') };
    const result = await prepareDeploymentInventory(options);
    assert.equal(result.files, live.length);
    assert.deepEqual(result.omitted, [{ pathname: scratch, bytes: Buffer.byteLength(scratch) }]);
    for (const name of live) assert.equal(await fs.readFile(path.join(root, 'dist', name), 'utf8'), name);
    assert.equal(await fs.readFile(path.join(root, 'public', scratch), 'utf8'), scratch);
    await assert.rejects(fs.stat(path.join(root, 'dist', scratch)), { code: 'ENOENT' });
    assert.equal(result.bytes, live.reduce((n, name) => n + Buffer.byteLength(name), 0));
    assert.equal((await prepareDeploymentInventory(options)).omittedBytes, 0);
    await assert.rejects(prepareDeploymentInventory({ ...options, distRoot: options.publicRoot }), /separate/);
    await fs.mkdir(path.join(root, 'dist/nested'));
    await assert.rejects(prepareDeploymentInventory({ ...options, publicRoot: path.join(root, 'dist/nested') }), /separate/);
  } finally { await fs.rm(root, { recursive: true, force: true }); }
});

test('unsafe symlink fails before any removal', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lp-deployment-symlink-'));
  try {
    await fs.mkdir(path.join(root, 'public'));
    await fs.mkdir(path.join(root, 'dist'));
    await fs.symlink(path.join(root, 'public'), path.join(root, 'dist/source-link'));
    await assert.rejects(prepareDeploymentInventory({ distRoot: path.join(root, 'dist'), publicRoot: path.join(root, 'public') }), /symlink/);
  } finally { await fs.rm(root, { recursive: true, force: true }); }
});

test('Vercel input filtering retains production lineage receipts while excluding authoring canvases', async () => {
  const { execFileSync } = await import('node:child_process');
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lp-vercel-inputs-'));
  try {
    await fs.writeFile(path.join(root, '.gitignore'), await fs.readFile(new URL('../../.vercelignore', import.meta.url)));
    execFileSync('git', ['init', '--quiet', root]);
    const required = ['source-art/arcade/physical-worlds/pals/clean-cartoon-manifest.json', 'source-art/world-discovery/cast-v1.png', 'source-art/world-discovery/e-30-reference.webp', 'docs/skills-assessment-rebuild/MEDIA_REQUEST.json', 'public/audio/production/en-US/isolated_word/cat-1234567890.mp3'];
    const excluded = ['source-art/arcade/physical-worlds/pals/raw-sheet.png', 'artwork/large-canvas.blend', 'mockups/preview.html', '.obsidian/app.json', '.agents/skills/example/SKILL.md', 'public/audio/production/en-US/instruction/cat-1234567890.Abc123.tmpaudio'];
    const ignored = execFileSync('git', ['-C', root, 'check-ignore', '--no-index', '--stdin'], { input: [...required, ...excluded].join('\n')+'\n', encoding: 'utf8' }).trim().split('\n');
    assert.deepEqual(ignored, excluded);
  } finally { await fs.rm(root, { recursive: true, force: true }); }
});


test('release budget fails closed at 150 MB and full-media preparation cannot ship on Vercel', () => {
  assert.doesNotThrow(() => assertDeploymentBudget({ bytes: 150_000_000, schemaVersion: 3 }));
  assert.throws(() => assertDeploymentBudget({ bytes: 150_000_001, schemaVersion: 3 }), /150 MB storage budget/);
  assert.throws(() => assertDeploymentBudget({ bytes: 150_000_001, schemaVersion: 4 }), /150 MB storage budget/);
  assert.throws(() => assertDeploymentBudget({ bytes: 150_000_001, schemaVersion: 2, vercel: true }), /150 MB storage budget/);
  assert.doesNotThrow(() => assertDeploymentBudget({ bytes: 5e9, schemaVersion: 3, prepare: true }));
  assert.throws(() => assertDeploymentBudget({ bytes: 5e9, schemaVersion: 3, prepare: true, vercel: true }), /cannot run in a Vercel deployment/);
});
