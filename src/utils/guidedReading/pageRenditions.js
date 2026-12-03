import { GUIDED_READING_PAGE_RENDITIONS } from "../../data/generated/guidedReadingPageRenditions.generated.js";
import { GUIDED_READING_IMAGE_REVISIONS } from "../../data/generated/guidedReadingImageRevisions.generated.js";
import { isGuidedReadingAssetDeleted } from "../../data/deletedMediaManifest.js";

// This session can remember at most one content-addressed URL per registered page.
const failedDeliveries = new Set();

export function markGuidedReadingPageAvifFailed(source) {
  const rendition = GUIDED_READING_PAGE_RENDITIONS[source];
  if (rendition?.src) failedDeliveries.add(rendition.src);
}

export function guidedReadingPageAvif(source) {
  const rendition = GUIDED_READING_PAGE_RENDITIONS[source];
  if (!rendition?.src || failedDeliveries.has(rendition.src) ||
      rendition.sourceSha256.slice(0, 12) !== GUIDED_READING_IMAGE_REVISIONS[source]) return "";
  return isGuidedReadingAssetDeleted({ path: rendition.src }) ? "" : rendition.src;
}
