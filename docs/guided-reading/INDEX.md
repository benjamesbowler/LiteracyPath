# Guided Reading

The live book modules are the authority:

- `src/data/guidedReadingBooks.js`
- `src/data/guidedReadingRegenBooks.js`
- `src/data/guidedStoryBooks.js`
- `src/data/firstFactsActualLevelABooks.js`
- `src/data/guidedReadingBridgeBooks.js`
- `src/data/guidedReadingSmallStepsBooks.js`
- `src/data/guidedReadingNextStepsBooks.js`
- `src/data/guidedReadingBrightIdeasBooks.js`
- `src/data/guidedReadingWorldDiscoveryBooks.js`
- `src/data/guidedReadingBookMetadata.js`
- `src/data/guidedReadingDiscussionPrompts.js`
- `src/data/meadowPalsScienceBooks.js`
- `src/data/meadowPalsScienceNarration.js`
- `src/data/readingRoomBooks.js`
- `src/data/readingRoomEditorial.js`
- `src/data/readingRoomNarration.js`

The registered catalogue contains 1,000 books and 8,365 pages, with 125 books
at each App level A–H. There are 500 fiction and 500 nonfiction titles.
Local registration does not establish deployment, entitlement or availability
to a particular learner.

The 553 additions in [the reading room manuscripts](../../src/content/reading-room/books.json)
keep their Home IDs, page order, text and illustration descriptions.
[Look Closely](reading-room/look-closely.md) adds 283 nonfiction books.
The 270 stories follow the existing series and two new settings,
[Bell Quay](reading-room/BELL_QUAY.md) and [Daisybank Garden](reading-room/daisybank-garden.md).
World Discovery stories share a shelf with the numbered nonfiction cohorts
while preserving the membership of each published cohort.

For a revision, review the full manuscript against its series guide, update
the matching level, discussion, audio and illustration evidence and rebuild
the catalogue and cover index. The web reader uses lossless WebP pages
and shares existing matching recordings. The separate offline Home package
has its own build, signature and device checks.

Every book uses one public **App level A–H**, assigned by full-manuscript
editorial review. The [reading-level authority](READING_LEVELS_AND_TEXT_MEASURES.md)
owns the rubric, cross-collection calibration, exact-text reviews, public
metadata and verified Lexile provenance. Public shelves, readers, shared and
assigned reading, daily missions and reports all use this system. Unknown or
changed manuscripts show App level pending, with no guessed fallback.

Reading mode and phonics prerequisites remain explicit: decodable,
predictable/levelled and supported read-together describe different reading
tasks. Existing A/B/C fields remain internal compatibility inputs for practice
layout and old progress; they must not appear as a competing public book scale.
Public level calibration does not change learner placement or historical results.

Child library cards use content-addressed 512px delivery copies of their approved
canonical cover art. Build them with `node tools/buildGuidedReadingCoverRenditions.mjs`
after changing source covers. The generated delivery manifest records source and
output hashes; integrity tests reject stale copies. Deleted art is filtered before
delivery selection, repaired-source revisions cannot use a stale copy, and failures
retain the same book's canonical/page/title fallback. Reader illustrations remain
full resolution. The delivery manifest does not redefine book or artwork authority.

The eight pages of *Mud on a Rug* also offer full-resolution AVIF images.
Supported readers preload and display the same AVIF files; the original
WebP remains the fallback. Rebuild these content-addressed copies with
`node tools/buildGuidedReadingPageRenditions.mjs` after changing the approved art.

Each shelf card also names its reading mode: **Decodable**,
**Predictable / Levelled**, or **Supported Read-Together**. The letter level is
not a claim that one book is all three.

Small Steps adds 20 original decodable books (150 story pages), ordered after
Cycles 10–24. Its [content Bible](SMALL_STEPS_CONTENT_BIBLE.md) governs the
reviewed word code, explicit exception words, character canon and media quality.
The teacher sees prerequisites; a cycle label is not a learner assessment.

The next 50 books are governed by the [Foundations expansion Bible](FOUNDATIONS_EXPANSION_CONTENT_BIBLE.md):
30 cumulative decodable Next Steps books and 20 leveled Bright Ideas books.
Their manuscript, phonics and media requirements remain distinct. Exact visual
decisions are recorded in the [expansion review](foundations-expansion-visual-review.json).
Release verification is recorded separately; an active local module alone is
not a deployment claim.

World Discovery contains 150 locally registered predictable/levelled books:
30 A, 30 B, 29 C, 32 D and 29 E. The first 100 retain their original topic profile;
the fifty books in cohort `21-30` add distinct nonfiction inquiries across ten
declared strands. Its 1,320 reading pages, 150 covers, exact Leda narration and
unscored teacher discussion support are governed by
the [World Discovery content Bible](WORLD_DISCOVERY_CONTENT_BIBLE.md). Full-text
level reviews remain separate from image inspection and narration evidence.
The [9 November ESL and image audit handoff](WORLD_DISCOVERY_ESL_AUDIT_HANDOFF.md)
records the earlier 397-book review and its remediation evidence, including the
first two World Discovery cohorts. It remains historical evidence, not a new
publication or media approval for the fifty additions.

Students and classes can tap to hear a sound when it helps explain a page.
The [page selections](../../src/utils/guidedReading/readingSounds.js) use each
book's original page numbers. Keep clues anonymous and leave quiet moments
alone. The clips were generated with Sound, trimmed and levelled for playback.
Counted sounds reuse the same take, including the two and three drops in
*Tiny Holes in a Pot*. The open and damped examples in *Stop the Drum* use
different decay times from one recording.

Keep new clips in `public/audio/reading-effects/guided-reading/`. This path
keeps them outside Home activity packs, Quest's audio list and offline warmup.
Only a tap requests a clip. Narration, page changes and exit stop playback.
Sound buttons never change a reading record. Run
`node --test tests/unit/guidedReadingSounds.test.js` for file and size checks
and `node tools/checkGuidedReadingSoundPages.mjs` to exercise the selected
pages in both iPad orientations and play every distinct recording.

The [10 November topic replacements](WORLD_DISCOVERY_TOPIC_REPLACEMENTS_2026-11-10.md)
record five broader ESL discovery manuscripts and their exact current media
reviews. [Edition history](BOOK_EDITION_HISTORY.md) preserves prior results and
starts separate progress for those replacement topics.

The [Transport Through Time repair](TRANSPORT_THROUGH_TIME_REPAIR_2026-11-11.md)
adds the requested past, present and future vehicle coverage and prevents an
older offline image cache from substituting pictures from the previous text.

The [11 November library suitability audit](LIBRARY_SUITABILITY_AUDIT_2026-11-11.md)
covers the active catalogue and Cycle Shorts, and records the illustration,
wording and matching narration repairs.

**The Case of the Missing Sandwich** is a twelve-page Meadow Pals science
read-aloud for interest ages 5–7. Its `READ_ALOUD` placement appears as
**Read Together**, has no independent A/B/C decoding claim, and does not change
a learner's graded-reading placement or level-completion milestones. Its
approved manuscript is fingerprinted in `src/data/meadowPalsScienceBooks.js`.
The exact-page character manifest uses Leda for narration, Muddy's established
Algieba voice for Muddy's dialogue, and Splashy's established Laomedeia voice
for Splashy's dialogue. Every requested word is checked against its intended
speaker; existing Leda-only books retain their current clearance and checks.
The twelve distinct images and separate cover are verified against
`public/guided-reading/science/missing-sandwich/manifest.json`.

Production status on 2026-09-13: twelve page recordings, the title recording and
47 word clips are generated. The pages total 206 seconds. All 60 files pass
decoding, signal and hash checks; page text and ordered character assignments
match the approved manuscript. Independent offline transcription caught and
prompted replacement of two invented dialogue continuations. Tapping **Pffft**
replays Muddy's exact raspberry from page 10; the other 46 new word clips use
Leda. The adapter restricts that character-voice exception to this sound word.
Automated speech evidence is distinct from direct human listening. The book's
review is registered in `src/content/storyContentReviews.js`; existing reviewed
image-conversion and cache-version metadata have been reconciled with their
unchanged source reviews.

Scored Guided Reading quizzes are retired. Finishing a book records completion,
not comprehension. In teacher mode only, a book may expose one optional oral
prompt and one optional visual prompt with private listen-for/look-for guidance.
These prompts are unscored discussion support and never appear in the child
reader.

Page visits save the bookmark, including a visit to the final page. **Finish
book** credits the current reading once. **Read again** starts on page one,
and leaving partway through a reread keeps its bookmark. Historical records
without an explicit completion flag may infer completion from full page
coverage. Teacher reports identify that evidence as inferred.

Whole-class books, child science read-alouds and full-screen reading use the
compact picture-book presentation. The illustration and medium-sized text fill
the reading area below one top transport bar, which contains narration,
pause/resume, page navigation and Exit. The last forward action becomes
**Finish book**. **More** holds line focus and the teacher's optional discussion
support in a dismissible overlay, without reducing the book's space. Pictures
retain their full composition; squarer tablets place the illustration above
the text. A warm, bounded spread centres the illustration and text, and the
title remains visible alongside page progress at tablet widths. Whole-class
reading uses natural inline word spacing, as read-aloud stories do; individual
graded-reading practice retains its larger word targets. Small screens keep
longer text scrollable. Teacher conferences and
synchronized marking retain their dedicated teaching controls.

The Willow Street release authorities are:

- `docs/guided-reading/WILLOW_STREET_CONTENT_BIBLE.md`
- `docs/guided-reading/WILLOW_STREET_VISUAL_CONTINUITY.md`
- `docs/guided-reading/willow-street-illustrated-media-manifest.json`
- `docs/guided-reading/willow-street-photoreal-media-manifest.json`
- `docs/guided-reading/willow-street-cartoon-media-manifest.json`
- `docs/guided-reading/willow-street-visual-review.json`
- `npm run check:guided-reading-discussion-prompts`
- `npm run check:guided-reading-story-bible`
- `npm run check:guided-reading-visual-alignment`

The editorial craft evidence used to revise those manuscripts is:

- [`HUMAN_WRITING_EVIDENCE_DATABASE.json`](./HUMAN_WRITING_EVIDENCE_DATABASE.json)

It contains short, source-bounded examples of actual human-written children's-book
language, each analysed for a transferable craft move and rewrite lesson. It is not
a manuscript source or a bank of wording to imitate. `npm run
check:guided-reading-writing-evidence` enforces the 100-example floor, source and
quotation limits, A/B/C coverage, and fiction/nonfiction coverage.

Every readable word and page narration must resolve through the current production
audio paths. Continuous reading follows the displayed page order. **Follow
along** is available across the runtime library and starts off when a book opens.
When enabled, it highlights the spoken sentence in page and whole-book narration.
It reads the media clock on each paint during playback, holds during pauses,
clears between timed sentences and on stop, and scrolls the text panel as needed
without moving keyboard focus. **Line focus** remains available for manual use.

[Sentence timings](../../src/data/guidedReadingSentenceTimings.js) use the source
page number and seconds in the original recording, before playback-rate changes
or page-turn pauses. For new or revised pages, split the exact text with
`splitGuidedReadingSentences`, resolve the production MP3, and measure the decoded
duration in milliseconds. Align its transcript to speech and check the
edges against audible speech, including quiet consonants and gaps. Earlier
editions used offline wav2vec2. The 553 additions use offline Whisper
alignment for multi-sentence pages and 10 ms speech and pause analysis on
all pages. Record each interval as an inclusive start
and exclusive end, with the text, audio path and SHA-256 of the file. Run
`node --test tests/unit/guidedReadingSentenceTimings.test.js` with media present
and inspect playback in iPad emulation. If text, path or sentence structure no
longer matches at runtime, narration retains the steady page-text cue.

Child publication follows continuous pass-by-exception review and is controlled by
the app-admin role. A missing row or `approved` row is accepted. A `quarantined`
row has a required repair note and removes the book immediately until the repair is
kept accepted. If the quarantine service is unavailable, authenticated libraries
fail closed rather than risk restoring a reported defect. The current authority is:

- `supabase/migrations/20260803120000_guided_reading_publication_gate.sql`
- `supabase/migrations/20260821224000_continuous_guided_reading_review.sql`
- `src/data/guidedReadingPublication.js`
- `src/components/admin/GuidedReadingReviewPanel.jsx`
- the child and shared-reading filters wired through `src/components/AppSurface.jsx`

This is a role-based content publication decision. It does not depend on a named
person, an automated quality score, or a historical approval record.

Teacher-led shared reading is part of the current Guided Reading runtime. Its
authoritative implementation is:

- `supabase/migrations/20260801090000_synced_guided_reading.sql` for the frozen
  session, opaque-token polling, presence, marking, retention and deletion rules
- `src/data/readingSession.js` for the six reviewed RPC calls
- `src/hooks/useReadingSessionFollower.js` and
  `src/hooks/useReadingSessionHost.js` for the follower and host state machines
- `src/components/guided-reading/ReadingSessionSetup.jsx`,
  `ReadingSessionBar.jsx`, and `src/components/StudentReadingFollower.jsx` for
  the teacher and child surfaces

The child token remains opaque. Student devices poll at one-second cadence while
visible; no Realtime, WebSocket, broadcast, or peer-to-peer path is authoritative.
The teacher's frozen page-number list is the only page-alignment source during a
session. Only books not currently quarantined can start a new child-followed shared-reading session.
The shared-reading protocol version changes only for an incompatible frozen-session
contract; ordinary app deployments do not invalidate an active class session.

Import receipts, contact sheets, text-revision queues, audio inventories, replacement
manifests, and provider-specific handoff reports are retired. They must not be restored
or used to override the live book modules.

[Cycle Shorts](CYCLE_SHORTS.md) is a separate supported-reading collection in Guided Reading, with one weekly Meadow Farm passage and its questions also closing each daily Present. It does not add calibrated A–H books or reading-mastery evidence.

## Printable books

Open a book in the teacher library and choose **Download PDF**. **A5 pages**
prints the front cover, story and back cover in reading order. **A4 folded
booklet** arranges two pages per side in folding order. Print the A4 file in
landscape at actual size, double-sided, with short-edge flipping. Keep the
sheets in order and fold them in half.

Print covers use the reviewed illustration for the current title and the
current App level. The back cover shows the reading mode, frequent words from
the manuscript, phonics examples, and any reviewed reading preparation. All
books carry `Copyright © 2026 Literacy Guide`. The PDF embeds the app's
OFL-licensed Andika typeface from the TrueType versions of its existing web
fonts. The app generates the PDF on request from current published pages and
illustrations.
