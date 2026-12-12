import { getCampaignMission } from '../v3/content/campaign.js';
import { campaignDisplayChoices, campaignSceneDescriptor } from './campaignPresentation.js';
import { campaignRepairObject } from './campaignRestorations.js';
import { campaignQuestionImage } from './campaignQuestionArt.js';
import { campaignPlayfieldLandscape } from './campaignPlayfield.js';
import sceneArt from './campaignSceneArt.generated.json' with {type:'json'};

// Warm one immutable active pack and the small shared banner-prop bank.
// The full question-image corpus and private answer keys are never traversed.
export function collectCampaignQuestionArt({missionId, challenges = []} = {}) {
  if (!getCampaignMission(missionId)) return [];
  const beats = challenges.filter(beat => beat.missionId === missionId);
  if (!beats.length) return [];
  const urls = new Set(Object.values(sceneArt).map(prop => prop.source));
  const repair = campaignRepairObject(missionId);
  if (repair) urls.add(campaignQuestionImage({kind:repair}));
  for (const beat of beats) {
    if (beat.view?.objectId) urls.add(campaignQuestionImage({kind:beat.view.objectId}));
    for (const choice of campaignDisplayChoices(beat)) {
      const descriptor = campaignSceneDescriptor(beat, choice);
      if (descriptor) urls.add(campaignQuestionImage(descriptor));
    }
    if(beat.mechanic==='sound_sort') urls.add(campaignQuestionImage({kind:'basket'}));
    urls.add(campaignPlayfieldLandscape(beat));
  }
  return [...urls].filter(Boolean).sort();
}
