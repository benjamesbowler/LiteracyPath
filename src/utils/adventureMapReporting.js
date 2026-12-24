import { learningResponseEpisodes } from "./learningResponseState.js";
import { adventureReviewPriorities, recordedAdventureCheck } from "../policy/adventureContinuation.js";
import { isCurrentElQuestProgress } from "./adventureMapProgress.js";
import { buildLearningEvidenceProfile } from "./learningEvidenceInsights.js";

// Latest-run records have no meaning outside their own source and timestamp.
// Old aggregate participation never supplies invented question evidence.
export function buildAdventureMapReport(progress = {}) {
  if (!isCurrentElQuestProgress(progress)) return { cycles: [], note: "No current Adventure Map practice recorded." };
  const cycles = Object.entries(progress.cycles).filter(([, cycle]) =>
    Number(cycle.plays) > 0 || cycle.lastPlayedAt || Object.keys(cycle.stations || {}).length
  ).map(([cycleId, cycle]) => {
    const check = cycle.lastCheck;
    const validSnapshot = recordedAdventureCheck(cycle);
    const profile = buildLearningEvidenceProfile(validSnapshot ? check.questionRecords : [], { source: "adventure_map" });
    return {
      cycleId, title: cycle.title || cycleId.replace(/[_-]+/g, " ").replace(/^\w/, letter => letter.toUpperCase()),
      plays: Number(cycle.plays) || 0, lastPlayedAt: cycle.lastPlayedAt || "",
      completedStations: cycle.stations ? Object.values(cycle.stations).filter(value => value === true).length : null,
      snapshotStatus: validSnapshot ? "recorded" : check ? "unverified" : "not_recorded",
      profile
    };
  }).sort((a, b) => b.lastPlayedAt.localeCompare(a.lastPlayedAt) || a.cycleId.localeCompare(b.cycleId));
  const recurring = adventureReviewPriorities(progress, { recordedOnly: true })
    .find(item => item.missDates.size >= 2 && item.row.construct && item.row.mechanicId);
  const followUp = recurring ? {
    target: recurring.row.targetSound || recurring.row.targetWord,
    checks: recurring.missDates.size,
    instruction: recurring.row.construct === "heard_phoneme_grapheme_mapping"
      ? "Say the sound. Show the matching letters and blend a word together. Tomorrow, say the sound again and let the child choose the letters unaided."
      : recurring.row.construct === "initial_phoneme_discrimination"
        ? "Name two pictures together. Stretch the first sound of each word. Tomorrow, try the same sound with two new pictures without a hint."
        : recurring.row.construct?.includes("ending") || recurring.row.construct === "final_phoneme_completion"
          ? "Say two words slowly and model the ending. Tomorrow, listen for that ending in a different word without a hint."
          : "Model one example and practise it together. Tomorrow, try a different example without a hint."
  } : null;
  return { cycles, followUp, learningEpisodes: learningResponseEpisodes(progress.learningResponses, progress.learningResponseConflicts), note: "Latest saved practice check for each cycle. Earlier activity totals do not establish mastery or independent reading." };
}
