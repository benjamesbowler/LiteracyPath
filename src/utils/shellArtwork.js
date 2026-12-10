import { SHELL_IMAGE_REVISIONS, SHELL_PORTRAITS } from '../data/generated/shellArtwork.generated.js';
import { withImageVersion } from './imageVersion.js';

export function withShellImageVersion(src) {
  return withImageVersion(src, SHELL_IMAGE_REVISIONS);
}

export function companionPortraitPath(characterId) {
  return withShellImageVersion(SHELL_PORTRAITS[characterId] || `/images/companions/${characterId}.webp`);
}
