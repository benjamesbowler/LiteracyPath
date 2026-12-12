// Current assessment image-style authority.
//
// The historical generated decision file remains the reviewed source for the
// existing assessment library. The objective-word recorder owns the new,
// stricter nameability/crop/objectivity decisions. Consumers import this
// composite so a newly approved objective image cannot be confused with an
// unreviewed file that merely exists on disk.

import { ASSESSMENT_IMAGE_STYLE_DECISIONS as RAW_BASE_ASSESSMENT_IMAGE_STYLE_DECISIONS }
  from "./assessmentImageStyleDecisions.generated.js";
import { ASSESSMENT_REJECTED_IMAGE_HASHES } from "./assessmentImageReviewPolicy.js";
import { OBJECTIVE_ASSESSMENT_IMAGE_STYLE_DECISIONS }
  from "./objectiveAssessmentImageStyleDecisions.generated.js";

// This existing Mock illustration is also used for the spoken final-sound
// task. Keep its own review because the objective-word set excludes pointers.
const tailPath = "/images/assessment/literacy-mock/clarity/tail-v1.webp";
const sharedSoundPicture = {
  path: tailPath,
  sha256: "cb0fd7ad5ecf3c0ef81dc89ed68d8e3b8fa68736a8b71c3c74c786cde2bba9d7",
  reviewedAt: "2026-12-12", visualReview: "approved",
  brightness: "bright", saturation: "bold", medium: "classic-flat-2d-cartoon",
  contours: "crisp", surfaces: "smooth-solid", grain: false, paperOrCanvasTexture: false,
  embossed: false, bevelled: false, faux3d: false, photoreal: false, painterly: false,
  reviewNotes: "Checked at full and card size. The pointer singles out the dog’s tail. No book, letters or competing target remain."
};

const BASE_ASSESSMENT_IMAGE_STYLE_DECISIONS = Object.freeze(
  Object.fromEntries(Object.entries({ ...RAW_BASE_ASSESSMENT_IMAGE_STYLE_DECISIONS, [tailPath]: sharedSoundPicture })
    .filter(([, decision]) => !ASSESSMENT_REJECTED_IMAGE_HASHES[decision.sha256]))
);

const collisions = Object.keys(OBJECTIVE_ASSESSMENT_IMAGE_STYLE_DECISIONS)
  .filter(assetPath => BASE_ASSESSMENT_IMAGE_STYLE_DECISIONS[assetPath]);

if (collisions.length) {
  throw new Error(`Assessment image style decision collision: ${collisions.join(", ")}`);
}

export const ASSESSMENT_IMAGE_STYLE_DECISIONS = Object.freeze({
  ...BASE_ASSESSMENT_IMAGE_STYLE_DECISIONS,
  ...OBJECTIVE_ASSESSMENT_IMAGE_STYLE_DECISIONS
});

export {
  BASE_ASSESSMENT_IMAGE_STYLE_DECISIONS,
  OBJECTIVE_ASSESSMENT_IMAGE_STYLE_DECISIONS
};
