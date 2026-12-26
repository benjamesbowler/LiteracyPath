import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const nonRuntimePath = pathname => (pathname.startsWith('docs/') && pathname.endsWith('.md'))
  || (pathname.startsWith('tests/') && !pathname.startsWith('tests/fixtures/'))
  || pathname.startsWith('.github/')
  || /^(?:AGENTS|README|TASKS|CHANGELOG)\.md$/.test(pathname);

export function deploymentDecision({ cwd = process.cwd(), previousSha = process.env.VERCEL_GIT_PREVIOUS_SHA,
  environment = process.env.VERCEL_ENV } = {}) {
  // Preserve this project's existing production-only automatic build policy.
  // An intentional preview can override Ignore Build Step for that deployment.
  if (environment && environment !== 'production') return { skip: true, reason: 'Automatic preview builds are disabled for this project' };
  // Compare with the last successful deployment, never only HEAD's parent:
  // a multi-commit push can contain app changes followed by a docs-only commit.
  if (!/^[a-f0-9]{40}$/i.test(previousSha || '')) return { skip: false, reason: 'No verified previous deployment commit' };
  const diff = spawnSync('git', ['diff', '--name-only', '--no-renames', '-z', previousSha, 'HEAD', '--'], {
    cwd, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024
  });
  if (diff.error || diff.status !== 0) return { skip: false, reason: 'Previous deployment is outside available Git history' };
  const changed = diff.stdout.split('\0').filter(Boolean);
  if (!changed.length) return { skip: false, reason: 'An explicit redeploy can contain environment changes' };
  if (changed.some(name => !nonRuntimePath(name))) return { skip: false, reason: 'Application, asset or build inputs changed' };
  return { skip: true, reason: 'Only documentation, tests or CI changed since the last successful deployment' };
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const decision = deploymentDecision();
  console.log(`[deployment-storage] ${decision.skip ? 'Skip' : 'Build'}: ${decision.reason}.`);
  // Vercel's Ignored Build Step uses 0 to cancel and 1 to continue.
  process.exitCode = decision.skip ? 0 : 1;
}
