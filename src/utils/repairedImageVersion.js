import { REPAIRED_IMAGE_REVISIONS } from '../data/generated/repairedImageRevisions.generated.js';
import { withImageVersion } from './imageVersion.js';

export function withRepairedImageVersion(src) {
  return withImageVersion(src, REPAIRED_IMAGE_REVISIONS);
}
