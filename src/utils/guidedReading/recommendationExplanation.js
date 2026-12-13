import { appReadingLevelLabel } from "./bookTextAnalysis.js";

export function readingRecommendationReason(item, matchedFocusLabels = []) {
  const level = appReadingLevelLabel(item.readingLevel);
  const basis = item.readingLevelSource === "saved-reading"
    ? `${level} matches the latest finished book with a full page marked correct and no recorded help${item.referenceBookTitle ? `, ${item.referenceBookTitle}` : ""}. One observation does not establish independent reading ability.`
    : item.readingLevelSource === "teacher-selected-text"
      ? `${level} is the text band selected for browsing.`
      : `${level} is the simplest reviewed text band available in this selection. It is a starting suggestion, not a reading assessment.`;
  const words = item.practiceWords?.map(word => word === "i" ? "I" : word).join(", ");
  const shortReason = words
    ? `After Cycle ${item.readingPurpose.prerequisiteCycle}, try ${words}.`
    : "Suggested by text band.";
  return {
    shortReason,
    basis,
    evidence: [shortReason, ...(matchedFocusLabels.length ? [`The book supports ${matchedFocusLabels.join(" and ")}.`] : []), ...(item.reasons || [])].join(" ")
  };
}

export function readingRecommendationSummary(items = [], { evidenceReady = true } = {}) {
  const levels = [...new Set(items.map(item => item.readingLevel).filter(Boolean))];
  const band = levels.length === 1 ? `${appReadingLevelLabel(levels[0])} books` : "Books";
  return `${band} to consider${evidenceReady ? "" : " while assessment results are unavailable"}. These bands describe the text. Review each book’s reason and choose the reading support the child needs.`;
}
