import { skillBlueprints } from "../../content/blueprints/skillBlueprints.js";
import { TRANSFER_WORKLOAD_POLICY } from "../../content/transfer/transferContextPolicy.js";
import { TRANSFER_MISSIONS } from "../../content/transfer/transferMissionRegistry.js";
import { EL_DECODING_MICROPHASES } from "../../data/elDecodingMicrophases.js";
import { elCodeThroughCycle } from "../../policy/literacyExperiencePolicy.js";
import { localDateKey } from "../localDateKey.js";

const bandIndex = id => EL_DECODING_MICROPHASES.findIndex(phase => phase.id === id);
const cvcSpellings = new Set(TRANSFER_MISSIONS
  .filter(mission => mission.targetKey === "cvc_short_vowels")
  .flatMap(mission => [mission.mechanicRehearsal, ...mission.items])
  .flatMap(item => item.choices)
  .join(""));

// Call only with the selected child's confirmed placement. Choosing a game or
// missing its first item is not evidence that a spelling has been taught.
export function taughtTransferTargets(confirmedPlacement) {
  const band = bandIndex(confirmedPlacement?.microphase);
  if (band < bandIndex("early_partial")) return [];
  const { graphemes } = elCodeThroughCycle(confirmedPlacement.anchorCycle);
  if (![...cvcSpellings].every(spelling => graphemes.has(spelling))) return [];
  const taught = ["cvc_short_vowels"];
  if (["sh", "ch", "th"].every(spelling => graphemes.has(spelling))) {
    taught.push("digraphs");
    // Blends do not have a distinct cycle grapheme. The named band is
    // the first one that explicitly includes simple blends.
    if (band >= bandIndex("late_partial")) taught.push("blends");
  }
  return taught;
}

export function selectTransferMission({
  candidateMissions = TRANSFER_MISSIONS,
  taughtTargetKeys = [],
  completedMissionIds = [],
  supportedFormats = taughtTargetKeys.flatMap(key => Object.values(skillBlueprints[key]?.formatsByLevel || {}).flat()),
  offeredToday = 0,
  recentContexts = [],
  active = null
}) {
  const eligible = candidateMissions.filter(mission =>
    mission.prerequisiteKeys.every(key => taughtTargetKeys.includes(key))
    && supportedFormats.includes(mission.responseFormat)
    && !completedMissionIds.includes(mission.id)
    && mission.review?.status === "approved"
    && mission.review.contentVersion === mission.contentVersion
  );
  const resume = eligible.find(mission =>
    mission.id === active?.missionId && mission.contentVersion === active.contentVersion
  );
  if (resume) return resume;
  if (offeredToday >= TRANSFER_WORKLOAD_POLICY.maxOffersPerDay) return null;
  return eligible.find(mission => !recentContexts.includes(mission.context)) || eligible[0] || null;
}

export function transferMissionForHome(progress, taughtTargetKeys, now = new Date()) {
  const today = localDateKey(now);
  const earliest = new Date(now);
  earliest.setDate(earliest.getDate() - TRANSFER_WORKLOAD_POLICY.avoidRepeatDays);
  const cutoff = localDateKey(earliest);
  const recent = progress.offers.filter(offer => {
    const day = localDateKey(offer.offeredAt);
    return day >= cutoff && day <= today;
  });
  return selectTransferMission({
    taughtTargetKeys,
    active: progress.active,
    completedMissionIds: progress.completed,
    offeredToday: recent.filter(offer => localDateKey(offer.offeredAt) === today).length,
    recentContexts: recent.map(offer => offer.context)
  });
}
