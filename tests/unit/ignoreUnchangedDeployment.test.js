import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { deploymentDecision } from '../../tools/ignoreUnchangedDeployment.mjs';

test('deployment skipping compares the whole push, preserves runtime deletions and builds when history is uncertain', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'deployment-diff-'));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const write = (name, body) => { fs.mkdirSync(path.dirname(path.join(cwd, name)), { recursive: true }); fs.writeFileSync(path.join(cwd, name), body); };
  const commit = () => { git('add', '.'); git('-c', 'user.name=Storage Test', '-c', 'user.email=storage@example.invalid', 'commit', '-m', 'fixture'); return git('rev-parse', 'HEAD'); };
  try {
    git('init'); write('src/app.js', 'original'); const initial = commit();
    assert.equal(deploymentDecision({ cwd, environment: 'preview' }).skip, true, 'preserve the production-only automatic build policy');
    assert.equal(deploymentDecision({ cwd }).skip, false);
    assert.equal(deploymentDecision({ cwd, previousSha: 'a'.repeat(40) }).skip, false);
    write('src/app.js', 'updated'); const updated = commit();
    write('docs/notes.md', 'notes'); write('tests/new.test.js', 'test'); commit();
    assert.equal(deploymentDecision({ cwd, previousSha: initial }).skip, false, 'earlier app changes in the push must build');
    assert.equal(deploymentDecision({ cwd, previousSha: updated }).skip, true);
    const script = path.resolve('tools/ignoreUnchangedDeployment.mjs');
    assert.equal(spawnSync(process.execPath, [script], { cwd, env: { ...process.env, VERCEL_ENV: 'production', VERCEL_GIT_PREVIOUS_SHA: updated } }).status, 0);
    assert.equal(spawnSync(process.execPath, [script], { cwd, env: { ...process.env, VERCEL_ENV: 'production', VERCEL_GIT_PREVIOUS_SHA: initial } }).status, 1);
    const docs = git('rev-parse', 'HEAD');
    git('mv', 'src/app.js', 'docs/app.js'); commit();
    assert.equal(deploymentDecision({ cwd, previousSha: docs }).skip, false, 'a runtime deletion must not disappear behind a rename');
    const beforeAsset = git('rev-parse', 'HEAD');
    write('public/new.webp', 'picture'); commit();
    assert.equal(deploymentDecision({ cwd, previousSha: beforeAsset }).skip, false);
    assert.equal(deploymentDecision({ cwd, previousSha: git('rev-parse', 'HEAD') }).skip, false, 'environment-only redeploys must still build');
    for (const name of ['docs/skills-assessment-rebuild/MEDIA_REQUEST.json', 'tests/fixtures/world-discovery/published-first-50.json']) {
      const previous = git('rev-parse', 'HEAD'); write(name, '{}'); commit();
      assert.equal(deploymentDecision({ cwd, previousSha: previous }).skip, false, 'production data and lineage receipts must still build');
    }
  } finally { fs.rmSync(cwd, { recursive: true, force: true }); }
});
