import books from "../content/reading-room/books.json" with { type: "json" };
import { fingerprintBookReadingText } from "../utils/guidedReading/textMetrics.js";
import { readingRoomEditorial, READING_ROOM_LEVEL_REVIEWS } from "./readingRoomEditorial.js";

// A few short questions need B's practice layout. The separately reviewed
// public A–H text level is unchanged. Existing records keep their original IDs.
const useBLayout = new Set(["look-004", "look-026", "look-027", "look-036", "story-027"]);
const seriesKeys = {
  "Willow Street Readers": "willow-street",
  // The numbered World Discovery cohorts have their own frozen membership.
  "World Discovery": "world-discovery-fiction"
};

function adapt(row) {
  const { id, title, type, series } = row;
  const review = READING_ROOM_LEVEL_REVIEWS[id];
  if (review?.reviewedTextFingerprint !== fingerprintBookReadingText(row)
    || review.appReadingLevel !== row.level || row.pages.length !== 8) {
    throw Error("Unreviewed reading room manuscript " + id);
  }
  const folder = "/guided-reading/reading-room/" + id;
  const cover = folder + "/cover.webp";
  const level = useBLayout.has(id) ? "B" : "AB".includes(row.level) ? row.level : "C";
  const collectionId = series.toLowerCase().replaceAll(" ", "-");
  const release = { active: true, qaStatus: "approved", narrationProfile: "reading-room" };
  return {
    id, title, type, level, guidedReadingLevel: level,
    ...release, ...readingRoomEditorial(id),
    seriesId: seriesKeys[series] || collectionId,
    seriesTitle: series, collection: series, collectionId,
    seriesOrder: 1000 + Number(id.slice(-3)),
    author: "Literacy Guide", illustrator: "Literacy Guide",
    coverImage: cover, cover, coverUrl: cover, coverAlt: row.coverAlt,
    pages: row.pages.map(({ pageNumber, text, alt }) => ({
      ...release, bookId: id, pageNumber, text,
      image: folder + "/page-" + pageNumber + ".webp",
      imageAlt: alt, pageDescription: alt, pageAudioText: text, narrationNeedsRebuild: true
    }))
  };
}

export const READING_ROOM_BOOKS = books.map(adapt);
