import { cohortsForVersion, rootsForVersion, validateRelease } from '../../infra/shared-media/protocol.mjs';
import { getTransformedRoutes } from '@vercel/routing-utils';

export function sharedMediaVercelConfig(base, release) {
  if (!validateRelease(release)) return structuredClone(base);
  const { routes: original, error } = getTransformedRoutes(structuredClone(base));
  if (error) throw new Error(`Invalid base Vercel routing: ${error.message}`);
  const patterns = [
    ...(release.schemaVersion === 4 ? [
      '^(/audio/production/en-US/isolated_word/[a-mA-M].*)$',
      '^(/audio/production/en-US/isolated_word/[^a-mA-M].*)$'
    ] : ['^(/audio/production/en-US/isolated_word/.*)$']),
    '^(/audio/production/en-US/(?:assessment_prompt|assessment_passage|instruction)/.*)$',
    ...(release.schemaVersion === 4 ? [
      '^(/audio/production/en-US/(?:guided_page|supplemental|story_page|comprehension)/[a-mA-M].*)$',
      '^(/audio/production/en-US/(?:guided_page|supplemental|story_page|comprehension)/[^a-mA-M].*)$'
    ] : ['^(/audio/production/en-US/(?:guided_page|supplemental|story_page|comprehension)/.*)$']),
    ...(release.schemaVersion >= 3 ? ['^(/guided-reading/.*)$', '^(/assets/.*)$'] : []),
    `^(/(?:${rootsForVersion(release.schemaVersion).join('|')})/.*)$`
  ];
  const mediaRoutes = cohortsForVersion(release.schemaVersion).map((cohort, index) => ({
    src: patterns[index], dest: `${release.cohorts[cohort].origin}$1`,
    transforms: ['cookie', 'authorization', 'x-vercel-protection-bypass', 'x-forwarded-for', 'x-real-ip', 'forwarded', 'true-client-ip']
      .map(key => ({ type: 'request.headers', op: 'delete', target: { key } }))
  }));
  const config = structuredClone(base);
  for (const name of ['headers', 'rewrites', 'redirects', 'cleanUrls', 'trailingSlash']) delete config[name];
  const split = original.findIndex(rule => rule.handle === 'filesystem');
  if (split < 0) throw new Error('Shared media requires filesystem precedence');
  return { ...config, routes: [...original.slice(0, split + 1), ...mediaRoutes, ...original.slice(split + 1)] };
}
