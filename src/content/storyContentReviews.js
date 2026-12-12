import { STORY_CONTENT_POLICY_VERSION } from "./storyContentPolicy.js";
import { WILLOW_STREET_BOOK_MANIFEST } from "../data/guidedReadingBridgeBooks.manifest.js";
import { MISSING_SANDWICH_BOOK_ID, MISSING_SANDWICH_MANUSCRIPT_SHA256 } from "../data/meadowPalsScienceBooks.js";

export const GUIDED_READING_RELEASE_READINESS = Object.freeze({
  status: "accepted",
  reviewMode: "continuous-pass-by-exception",
  bookIds: Object.freeze(WILLOW_STREET_BOOK_MANIFEST.map(book => book.id)),
  blockedBooks: Object.freeze([]),
  expectedImages: 180,
  reviewedImages: 180,
  expectedNarrationPages: 160,
  exactNarrationPages: 160,
  humanListeningPendingPages: 160,
  visualReview: "docs/guided-reading/willow-street-visual-review.json",
  reason: "Willow Street images, original-detail visual reviews, exact-current-text narration files, and provenance checks are complete. Direct human listening is not recorded for 160 page clips; under continuous QA, missing listening metadata alone does not block release. Reported defects, quarantine, and media-integrity failures remain blocking.",
  authorityFingerprint: "e3ba7ec6e57ba0fa679c266de5085230822a91bf02c875f70b222ff12a8e61fe"
});

const GUIDED_READING_RELEASE_BLOCK_BY_ID = new Map(
  GUIDED_READING_RELEASE_READINESS.blockedBooks.map(id => [id, GUIDED_READING_RELEASE_READINESS])
);

export function getGuidedReadingReleaseBlock(bookOrId) {
  const id = typeof bookOrId === "string" ? bookOrId : bookOrId?.id;
  return GUIDED_READING_RELEASE_BLOCK_BY_ID.get(id) || null;
}

export function classifyGuidedReadingMediaFinding(bookOrId, finding) {
  return getGuidedReadingReleaseBlock(bookOrId)
    ? { error: null, releaseBlock: finding }
    : { error: finding, releaseBlock: null };
}

export const guidedReadingPolicyBaseline = Object.freeze({
  format: "guided-reading-book",
  itemCount: 445,
  sourceFingerprint: "0acfa4ccab470874ae27c1ea59b1d34d195fbd4cac788971278f291f3980083c",
  contentStatus: "approved",
  releaseStatus: GUIDED_READING_RELEASE_READINESS.status,
  policyVersion: STORY_CONTENT_POLICY_VERSION,
  reviewedAt: "2026-12-12",
  suitabilityReview: "The 12 December review checked the 447-book runtime and all 3,941 page bindings. Changes to 72 pages in 22 graded books resolved missing story steps, clarified comparisons and brought the teaching prompts into line with the print. Fifteen new guided illustrations were checked in sequence. The 50 decodables retain their reviewed prerequisites. The current public band for every book matches its previous band. New narration received model listening, automatic transcription and browser decoding. These checks make no claim of human listening or classroom observation. The 22 November audit read all 447 books and 3,941 pages against the A–H rubric and screened all 4,388 cover and page positions in sequence. It revised 269 book pages for concrete ESL wording, factual clarity and narrative continuity, repaired eight illustrations and moved Which Way Is North? from App level C to D. The separate Cycle Shorts review covered all 27 passages, pictures and questions. Current speech signal, automated recognition, runtime and image checks are recorded independently.",
  integrationReview: "The earlier November 9 review reread the complete 397-book, 3,501-page runtime catalogue and inspected its ordered illustrations for concrete ESL wording, causal and character continuity, literal image support, anatomy, counts and factual accuracy. Authored text, teaching prompts and stale level rationales were repaired without changing assigned A–H levels. The user explicitly authorized repairs to both original World Discovery cohorts; versioned November 9 registrations retain the original release fixture and audio evidence as immutable history. That full-book review and repair provenance remains in source-art/guided-reading-remediation/2026-11-09 and source-art/world-discovery/remediation/2026-11-09. The separate additive nonfiction review covers fifty new A–E books and 440 pages, their teaching prompts, factual sources, all 490 final illustrations, fifty references and fifty delivery covers. Complete scorecards, independent ordered image reviews and exact automated narration evidence are retained in source-art/world-discovery/cohorts/21-30. The resulting runtime contains 447 books and 3,941 pages; preservation checks retain all earlier books and review rows. The November 10 audit directly reread all447 current manuscripts and replaced five overly narrow or abstract World Discovery topics with People Power, Vehicles That Fly, Gasoline and Electric Cars, Transport Through Time, and Different Countries, Different Places. The five complete replacement manuscripts, oral preparation/discussion, all51 finished illustrations, five references and five delivery cards received separate direct and independent review; exact current-byte narration screening and versioned repair evidence are under source-art/world-discovery/remediation/2026-11-10. Independent public levels are B/C/D/E/D; stable production slots, catalogue membership and all other manuscripts remain unchanged. Historical reading evidence is separated from current-topic progress. Current-byte visual, narration and reader gates enforce readiness separately; automated recognition and signal checks are not human listening. No classroom or physical-device observation is claimed. The November 11 transport repair structurally rewrites only Transport Through Time around power and carrying purposes across past, present and tested future vehicles. Its exact202word manuscript, independent E calibration, complete41/48 editorial scorecard, twelve native reference/cover/page assets and current512px card have separately bound independent evidence under source-art/world-discovery/remediation/2026-11-11/transport-complete-book-review.json. Current required narration reconciles584 exact screened bindings with1279 historically approved reuses; the52 fresh screening rows retain their raw43/9 reports and do not imply human listening. All446 other runtime books, the other49 cohort manuscripts/reviews and historical media evidence remain exact. The delivery repair addresses an old offline worker serving obsolete images; rendered-reader, PDF and production verification remain separate release checks.",
  reviewer: "Editorial and source review",
  claim: "All 445 graded books and their 3,917 reading pages have current editorial review. The two shared stories have their own exact manuscript contracts. Decodable books retain the tested letter, sound and exception-word prerequisites. The current visual gate pins each image to its scene. The current narration gate binds exact text, voice and file identity. Automated signal, recognition and browser checks establish their named evidence. Teacher observation and classroom outcomes are separate."
});

// Additive shared-story reviews do not refresh or approve changes to the
// existing graded corpus. Audio truth remains enforced by its separate gate.
export const guidedReadingSharedStoryReviews = Object.freeze([Object.freeze({
  "bookId": "bright-ideas-20",
  "contentStatus": "approved",
  "manuscriptSha256": "670fc3df5f9ac2ae65faf13d75b18784d17b68df53c653233205abaa3927c741",
  "expectedPages": 12,
  "readingPlacement": "App H; shared reading for interest ages 5–9; no independent decoding level",
  "reviewEvidence": "November 9 complete twelve-page reread and ordered image review after concrete ESL repairs to water movement, pipe repair and the separate cable route. The shared reading contract pins this exact revised manuscript and supported placement. Matching Leda narration was decoded and independently transcribed; media acceptance and browser checks remain separately recorded."
}), Object.freeze({
  bookId: MISSING_SANDWICH_BOOK_ID,
  contentStatus: "approved",
  manuscriptSha256: MISSING_SANDWICH_MANUSCRIPT_SHA256,
  expectedPages: 12,
  readingPlacement: "Shared reading for interest ages 5–7; no independent A/B/C decoding claim",
  reviewEvidence: "The approved 411-word storyboard is preserved exactly in twelve pages; all twelve final page images and the cover have current direct visual-review records.",
  visualManifest: "public/guided-reading/science/missing-sandwich/manifest.json",
  narrationManifest: "public/audio/production/en-US/meadow_science/missing-sandwich/manifest.json"
})]);

// Current compact Story Quest editorial and media review. Scores are bounded
// editorial judgments, not child-outcome or human-listening evidence.
export const storyQuestPolicyReviews = Object.freeze([
  {
    "id": "mw_ra_c_01_pip_stone_loud_thing",
    "sourceFingerprint": "8cae4a8f6aa20fee5bf553b68c53ff4a28433d46c003a70a7cee8ca9bd3b5af0",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 3,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 3,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Find the huge croak and reunite a little frog with its family.",
    "summary": "Wet prints lead to a shallow crossing. A shaking reed points to a log. Stone has to stop calling so Pip can hear the answer.",
    "rewriteActions": [
      "Each crossing has a second decision about how to find the family. Carrying, bridging, calling and balancing change how the family meets."
    ],
    "illustrationActions": [
      "Checked the thumb against the rock, the finger against the log and the frog’s return from the root after the loud call."
    ],
    "routeEvidence": {
      "completeRoutes": 8,
      "pageNodes": 31,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 31,
      "images": 31,
      "imageTextMatches": 31,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 31,
      "exactTextMappings": 31,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 31,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mw_ra_c_02_fern_wren_walking_garden",
    "sourceFingerprint": "6be9b5d0bbbb3ea0407956f1a2308dca1a7785adb4d807de0ed9777caa0d2a3b",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 4,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Get three runaway pots home and lift the drooping leaves. In The Midnight Knock, find what wakes a moth.",
    "summary": "The cauldron can lead a parade or carry a fourth passenger. Fern can walk backwards or sing the pots to sleep. Which feet remain changes who answers the first knock.",
    "rewriteActions": [
      "All eight Garden routes pay off a different use of the original rule. In the next episode the reader can trace a sound or a shadow, then quiet the gate or move the moth."
    ],
    "illustrationActions": [
      "Checked all four homecomings, the foot count after washing, the two opening responses at midnight and the four shelters. Corrected the bare pots, the acorn, the hat and the wedge."
    ],
    "routeEvidence": {
      "completeRoutes": 16,
      "pageNodes": 77,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 77,
      "images": 77,
      "imageTextMatches": 77,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 77,
      "exactTextMappings": 77,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 77,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mw_ra_c_03_luna_burrow_star_shell_door",
    "sourceFingerprint": "0b85c2c9f67084481f8d49e38b05b64aea65763861d9fc1ee5ae7c7e2b1bc358",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 3,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 3,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Reach the hidden room with a snapped shell and follow the clues inside.",
    "summary": "A reflection or a mark in the dust helps Burrow orient the shell. The view from above, the wings, the lit tunnel and the star on the floor each reward a different search.",
    "rewriteActions": [
      "Kept the missing point visible through repair. Made the tunnel and stream support different clues on both sides of the door."
    ],
    "illustrationActions": [
      "Checked shell orientation, the two pieces, the star-shaped recess and the placement of the lit trails."
    ],
    "routeEvidence": {
      "completeRoutes": 6,
      "pageNodes": 29,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 29,
      "images": 29,
      "imageTextMatches": 29,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 29,
      "exactTextMappings": 29,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 29,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mw_ra_c_04_dewdrop_flint_lost_glow",
    "sourceFingerprint": "c237ae5e119bf7f9c46f1beb682e788e3579c38aa460f23e6d4a02d167a67167",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 3,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 3,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Bring running water back and give the little glow a quiet place.",
    "summary": "A loud call and a dead lantern send the friends back to the blockage. At the cave or bank they must find a way to move water without frightening the glow.",
    "rewriteActions": [
      "Made the channel fork pay off at the cave and gave the soft moss a second use at the bank."
    ],
    "illustrationActions": [
      "Removed premature appearances of the glow and relit lanterns. Checked the lever, the quiet pool, the current under the root, the leaf raft and the nook."
    ],
    "routeEvidence": {
      "completeRoutes": 8,
      "pageNodes": 28,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 28,
      "images": 28,
      "imageTextMatches": 28,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 28,
      "exactTextMappings": 28,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 28,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "dp_ra_b_01_chompy_big_lunch_hunt",
    "sourceFingerprint": "e62e1e0f8605e62b5a00e4632d2e08b48aca1e9ec17196dbdce4f92e4dc53b4b",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Give each friend something to eat before the picnic falls apart.",
    "summary": "Grumpy turns down a berry. Chompy can ask Sunny to bring slices or go after a whole melon. If he finds Sunny first, Bouncy spills the fruit and the friends have to wash it.",
    "rewriteActions": [
      "Gave the rolling melon to Grumpy to stop with his tail. At the spill, children can choose a leaf bowl or a rinsing line that ends in a berry slide."
    ],
    "illustrationActions": [
      "Checked the split after the tail stop, the four leaves in Grumpy’s mouth, and the last berry on the slide. The green leaf basket belongs to this picnic."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 26,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 26,
      "images": 26,
      "imageTextMatches": 26,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 26,
      "exactTextMappings": 26,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 26,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "dp_ra_b_02_sunnys_rainy_day_rescue",
    "sourceFingerprint": "1c4f0f1aa9d2e61979ff9117b56a3e8474338d005753ac7590ff703ebfa2a1ff",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Get all three friends out of the rain and dry Dozy’s pillow so he can nap.",
    "summary": "The exposed rock leaves everyone wet. A broad leaf channels the leak until they patch the roof. On the direct cave route the leaf cup overflows, so Grumpy looks up to find the cause.",
    "rewriteActions": [
      "Kept the pillow wet until sunlight reaches it on both routes. Children decide between two forms of shade or choose whether Sunny and Grumpy rest or float a boat."
    ],
    "illustrationActions": [
      "Checked the blue star pillow, roof leaves, angle of the slide and direction of sunlight. The final leaf can stand in the beam or cover Dozy’s eyes."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 24,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 24,
      "images": 24,
      "imageTextMatches": 24,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 24,
      "exactTextMappings": 24,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 24,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "dp_ra_b_03_grumpy_almost_good_day",
    "sourceFingerprint": "d032cabf60eb679003659deb358ec3fa1609c7cbb9cb0a1980639adc2f378e78",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Find Grumpy a quiet place to sleep after a twig pokes him.",
    "summary": "The twig springs up when he lifts his foot. Sunny can help him shift it or point out soft moss. A dry-looking patch by the stream gives Grumpy a cold surprise.",
    "rewriteActions": [
      "Kept the dry-grass test in the water routes. Chompy can give Grumpy space or join him for a splash. On the bank, Grumpy helps Fancy rebuild the tower he knocked down."
    ],
    "illustrationActions": [
      "Checked the trapped twig and raised foot, the rear foot in water, then the flat base and free-standing stone tower. Fancy’s plates stay pointed and Grumpy’s club tail stays away from the rebuilt stack."
    ],
    "routeEvidence": {
      "completeRoutes": 5,
      "pageNodes": 29,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 29,
      "images": 29,
      "imageTextMatches": 29,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 29,
      "exactTextMappings": 29,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 29,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "dp_ra_b_04_bouncy_big_bounce",
    "sourceFingerprint": "2035a684d8a38c0f16aa24c1976e7b985fb155b894a2000fd14ced4f49e8e1cd",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Get berries down from a high branch and share them at a picnic.",
    "summary": "One big bounce scatters the fruit. Smaller bounces let Chompy catch it. The first trip needs a cleanup and the second takes Bouncy past sleeping Dozy.",
    "rewriteActions": [
      "Made the leaf ramp fail uphill and work as a tray in the stream. Bouncy can step round the pebble, steady one last loose berry or hand off the basket. Waking Dozy changes who comes to lunch."
    ],
    "illustrationActions": [
      "Checked the woven basket, handle, last rolling berry, Bouncy’s green feet and separate springs. Dozy’s pillow stays in the cave when he joins the picnic."
    ],
    "routeEvidence": {
      "completeRoutes": 5,
      "pageNodes": 28,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 28,
      "images": 28,
      "imageTextMatches": 28,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 28,
      "exactTextMappings": 28,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 28,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "dp_ra_b_05_shys_snail_shade",
    "sourceFingerprint": "f232090988d23f9c3bd6307a91759d899857301523a558afd99e16016243ecb3",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 4,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Help the snail cross hot sand to reach shade.",
    "summary": "A leaf tips, then works as a sunshade on the moss path. A twig rolls, then steadies a piece of bark on the path to the log.",
    "rewriteActions": [
      "Connected each first attempt to a different material and shelter. Children can bend down, raise a fern, step back or build a little bark ramp."
    ],
    "illustrationActions": [
      "Checked feelers, damp moss, bare gap, the uneven bark and the twig at its edge. The silver trail climbs the ramp in the log-door ending and the shell disappears into fern shade in the tunnel ending."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 24,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 24,
      "images": 24,
      "imageTextMatches": 24,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 24,
      "exactTextMappings": 24,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 24,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "story_quest_short_a_sam_pam_01",
    "sourceFingerprint": "69ad77e294bbbaebed89c814ca84e93e518fb1220a1b70d32f3520a81be444c1",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 3,
      "goal": 4,
      "causality": 4,
      "obstacle": 3,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Free the map from the sleeping cat so the family can decide where to spend the day.",
    "summary": "Tapping the paper fails. A pat draws the cat to Pam and her lunch bag. Tapping the mat moves the cat onto a soft seat. Both routes recover the map before an explicit stay or go choice.",
    "rewriteActions": [
      "Kept the short-a code and declared common words. The pat route can end in shared jam. The mat route can end in a garden nap. Either route can end with the cat in its carrier in the van."
    ],
    "illustrationActions": [
      "Checked the sleeping cat, Pam’s bag, Sam lifting the map and the jam picnic against the lawn sequence. The lunch bag stays on the table until Pam picks it up."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 13,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 13,
      "images": 13,
      "imageTextMatches": 13,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 13,
      "exactTextMappings": 13,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 13,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mp_ra_a_01_muddy_splashy_missing_hat",
    "sourceFingerprint": "737519ac633ca7a488cbbe08ef64cf7f4ad4754c2fec25e6882a9d8ffd21f034",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 3,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Find Clucky’s hat and get it dry enough to return.",
    "summary": "The wrong red object becomes a useful tool. The clean stick supports the muddy hat after washing. The leaf makes a better fan when the wet brim keeps dripping.",
    "rewriteActions": [
      "Gave each search its own second problem, solution and two outcomes. Clucky gets the dry hat before it goes on a stand or on Muddy. Splashy can splash or wear the leaf."
    ],
    "illustrationActions": [
      "Checked the forked stick under the dripping hat and the red leaf in Splashy’s wing. Kept the muddy stick out of the pond search. The wet hat rests on a stool while Splashy works."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 19,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 19,
      "images": 19,
      "imageTextMatches": 19,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 19,
      "exactTextMappings": 19,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 19,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mp_ra_a_02_shy_cuddly_quiet_adventure",
    "sourceFingerprint": "f7c85392417a018ffebaa881d6e3f7512068b06229f1845e6db04e39988791de",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 3,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Give Shy a way to greet Cuddly without another scare.",
    "summary": "Cuddly steps back after a loud greeting. Shy can take one step and pause or wave across the grass. Both friends wait for the other’s response.",
    "rewriteActions": [
      "Kept the hug and the quiet rest on Shy’s terms. A full wave route ends with a reciprocal greeting across the gap."
    ],
    "illustrationActions": [
      "Compared Shy’s lifted foot with the pause and checked the two paws in sequence. Cuddly stays seated. The wave ending preserves the space between them."
    ],
    "routeEvidence": {
      "completeRoutes": 3,
      "pageNodes": 12,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 12,
      "images": 12,
      "imageTextMatches": 12,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 12,
      "exactTextMappings": 12,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 12,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mp_ra_a_03_bouncy_speedy_fast_map",
    "sourceFingerprint": "c6992a76b456950ee3ffc1c53055b37f4ebff7737b4a098553ae2a738939ac9b",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 3,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Recover the map and use it to reach Tiny at the oak.",
    "summary": "A high leap reveals the oak. A low catch reveals a gap in the fence. Both journeys reach Tiny by following a different clue.",
    "rewriteActions": [
      "After the jump, the friends follow the old route and choose berries or home. After the run, Tiny can mark the shortcut or guide the friends home from Speedy’s back."
    ],
    "illustrationActions": [
      "Checked Bouncy’s two spring legs, Speedy’s recovered map, the opening in the fence, the three landmarks and Tiny’s pencil mark or ride."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 18,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 18,
      "images": 18,
      "imageTextMatches": 18,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 18,
      "exactTextMappings": 18,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 18,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  },
  {
    "id": "mp_ra_a_04_brave_tiny_big_little_rescue",
    "sourceFingerprint": "f2ed6e47abf4216583ec5f6de45d2c36afe66b0483ea85c66057e092b7d009e8",
    "status": "approved",
    "reviewer": "Codex manuscript, route and visual review",
    "reviewedAt": "2026-12-12",
    "scores": {
      "character": 4,
      "goal": 4,
      "causality": 4,
      "obstacle": 3,
      "agency": 4,
      "ending": 4,
      "language": 4,
      "voice": 3,
      "delight": 4,
      "canon": 3,
      "illustration": 3,
      "audio": 3
    },
    "mandatoryViolations": [],
    "targetGoal": "Get Brave and the red hat out of the flowerpot and return the hat to Clucky.",
    "summary": "Woolly tips the pot onto hay so Brave can roll the hat to Tiny. With the pot upright, Tiny pulls the hat up by the red thread first. Brave can then climb the thick rope.",
    "rewriteActions": [
      "Separated the rescue methods through both returns and all four endings. The feathers become gifts or mark the drop. Brave can wear the hat alone or share it with Tiny."
    ],
    "illustrationActions": [
      "Checked the tipped pot and rolled hat separately from the upright pot route. The red thread lifts only the hat. The thick rope runs from the pot to the fence. Exactly two feathers mark the rim."
    ],
    "routeEvidence": {
      "completeRoutes": 4,
      "pageNodes": 16,
      "method": "Traversed every finite choice path through Finish, excluding replay. Includes both inherited openings where applicable."
    },
    "pageEvidence": {
      "pages": 16,
      "images": 16,
      "imageTextMatches": 16,
      "method": "Reviewed scene sequences against the manuscript, the route-specific outcome and visible clues. Additional close-ups are optional."
    },
    "audioEvidence": {
      "pages": 16,
      "exactTextMappings": 16,
      "pendingExactTextMappings": 0,
      "pendingListeningValidation": 16,
      "voice": "en-US-Chirp3-HD-Leda",
      "format": "MP3 128 kbps from 24 kHz LINEAR16 source",
      "provenance": "src/content/storyQuestNarrationManifest.generated.json",
      "method": "Exact utterance lookup, file hash and decoded signal checks. Includes choices, exploration, word support and endings.",
      "limitation": "No complete listening review or classroom observation is claimed."
    }
  }
].map(review => Object.freeze(review)));

export const actionSongPolicyReviews = Object.freeze([Object.freeze({
  id: "hop-and-stop",
  format: "song",
  policyVersion: STORY_CONTENT_POLICY_VERSION,
  sourceFingerprint: "72a2409792e77343968c89c33652babe7ca9cb1abe4099e876ed642d205c93f8",
  status: "approved",
  reviewer: "Codex editorial, direct visual and automated media review",
  reviewedAt: "2026-11-02",
  readingPlacement: "Read Together; supported language, without an independent decoding level",
  pageEvidence: Object.freeze({ pages: 8, concept: "Compare hop/stop and up/down; pause for a butterfly, then resume after it clears Speedy's face." }),
  lyricsEvidence: Object.freeze({ lines: 20, performedWordingChecked: true, humanListening: false }),
  gameEvidence: Object.freeze({ rounds: 8, targets: Object.freeze(["hop", "stop", "up", "down"]), scored: false, learnerWrites: false }),
  evidence: "docs/product/HOP_AND_STOP.md"
})]);

export const storyContentReviewRegistry = Object.freeze({
  policyVersion: STORY_CONTENT_POLICY_VERSION,
  guidedReadingBaseline: guidedReadingPolicyBaseline,
  guidedReadingSharedStories: guidedReadingSharedStoryReviews,
  storyQuests: storyQuestPolicyReviews,
  actionSongs: actionSongPolicyReviews,
  futureFormats: Object.freeze({
    animation: "Hop and Stop is registered with its matching action-song unit",
    poem: "No active items registered",
    song: "Registered in actionSongs",
    audioStory: "No active items registered",
    comic: "No active items registered",
    play: "No active items registered"
  })
});
