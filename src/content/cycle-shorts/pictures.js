import { passagePicture } from '../comprehension/pictures.js';
import { CYCLE_SHORT_PICTURES } from './pictures.generated.js';

// Every picture resolves against the complete passage reviewed with its panels.
export function cycleShortPicture(passage) {
  if (!passage || typeof passage.id !== 'string' || typeof passage.text !== 'string') return null;
  const picture = Object.hasOwn(CYCLE_SHORT_PICTURES, passage.id) ? CYCLE_SHORT_PICTURES[passage.id] : null;
  if (picture?.sourceText === passage.text) return picture;
  return passage.sourcePassageId ? passagePicture({...passage, id: passage.sourcePassageId}) : null;
}
