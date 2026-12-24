# Sound Seekers current product Bible

The child entry is the expanded rounded 3D adventure with Bouncy. On 30 September
2026 the owner requested all app audit repairs followed by the complete campaign
expansion. This extends the approved 15 September storybook direction; it does
not reinstate the former pixel game. The existing Woodland Homecoming remains a
separately selectable chapter with its own saved progress.

## Campaign and current owners

The forty canonical curriculum anchors in `src/data/questSequence.js` map into
thirty authored places: ten in Sunny Meadow Farm, ten in Sunny Hollow and ten in
Moonwood. `v3/content/campaign.js` owns those places, five main missions and two
optional missions per place: 150 main and 60 optional missions. The campaign has
210 authored mission packs. Forty anchors are not forty stage IDs. Main missions
follow their declared prerequisites; extras never gate the ending. Twenty hours
is a content and pacing target, not a measured child duration. No timer, waiting
or repeated-answer quota manufactures it.

`SoundSeekersRoute.jsx` owns the full-screen portal, focus containment, learner
identity and return boundary. Its default `rounded/RoundedCampaign.jsx` mounts
`campaignWorld.js`, `campaignWorldLayouts.js`, `campaignRestorations.js` and
`CampaignActivity.jsx`. The route offers free keyboard/touch movement, branched
paths, nearby encounter entry, optional carry/use discoveries and operating
objects. The Find action walks along a collision-safe route; it never opens an
encounter automatically. Places provides direct motor assistance to the same
missions. Finishing a mission returns control to exploration, without forcing
the next mission open. Each completed main mission leaves its exact authored
repair; a finale or optional action cannot stand in for the other four repairs.

Assisted travel shows the selected Pal or object throughout the walk,
with collision-aligned route dots and a destination ring. Arrival still requires
the explicit Help, Pick it up, Put it here or Use it action. Optional object cues
yield space to mission beacons and controls. Places also exposes those objects
for direct travel. These cues read public world state only and never grant
learning evidence. Stop walking, manual movement, pause and loss of focus clear
the selected route and its cues together.

Every place also has an optional trail through three or four authored markers.
Walking through the current marker lights the next one. Find the next trail
marker offers the same physical route in single legs for motor assistance.
Reaching the lookout saves one narrative discovery for that place. Partial
trail progress now survives re-entry through ordered narrative discovery
receipts in the existing learner scope. The final lookout still has its original
receipt. Each main repair at the Hollow Tree adds a blossom to its garland. Trail markers, jumps and landings never record literacy responses or
unlock missions. The ground route stays available in both scene qualities.

Each place has its own optional eight-note tune. Land on the three spring
stones and explore five stretches of road in any order. A player can steer
and jump, tap a visible note or use Find a note (N) to walk and jump to one.
Assisted takeoffs use the same collision and landing rules as manual jumps.
A press just before landing queues the next jump. A completed tune brings a
butterfly and can be replayed. Partial and complete collections use narrative
discoveries in the existing learner scope. Neither notes nor replays change
lesson evidence, mission availability or repair counts.

A second press on the ascent adds a spin. Near a Pal, Bouncy can play an
eight-note duet in four jumps. Each landing earns a musical reply. This
optional interaction is local to the scene and never collects trail notes,
records answers or unlocks a repair.

The original geometry in campaignCountryside.js and campaignSongView.js supplies
the layered hills, ground cover, flowers, notes, landing effects and butterfly.
The three garden palettes live with the visual tokens. Simple scenery keeps
every collectible and its controls. Sound uses the existing effects channel.
Each place warms its own Pal models, portraits and Bouncy for offline return.
Check all places and both scenery levels with tests/unit/soundSeekersSong.test.js
and exercise collection, interruption, restoration and the return to a Pal with
tests/release/sound-seekers-song.spec.js.

Space and the on-screen Jump control both launch Bouncy using the same fixed
movement steps. Three raised stepping stones at each entrance provide optional
practice. The camera uses bounded look-ahead during ordinary movement and a
steady view with gentle movement enabled. Pausing or losing focus settles the
jump and releases held inputs. Completing an authored main mission shows the
earned repair count and offers a collision-checked trip to see the installed
part. The player chooses when to make that trip or start another mission.
The illustrated entrance preloads the scene without drawing hidden frames.
Tree batches cull by area, and scenery changes refresh static world shadows.
Bouncy and the canonical residents keep their moving contact shadows.

The October 27 presentation pass keeps authored route widths, centre lines and
walking rules. Roads share the ground texture and fade into its palette at their
shoulders; terminal paint rounds only within already walkable ground. Ground
texture contrast is calmer. One instanced contact-shadow layer grounds Bouncy
and exact approved resident models in both scene qualities. The shared arcade
pixel-density policy remains active after state, quality and viewport changes.

Woolly, Splashy and Clucky use their existing approved model and animation clips.
Each resident appears once. The model walks to a selected mission, faces
nearby Bouncy, greets arrivals and celebrates a newly completed repair. Restored receipts do not replay celebrations.
Visible models and faceted beacons have native controls for keyboard and touch.
Pause freezes reactions. Gentle movement settles attention without animation.
Presentation reads geometry and existing receipts only. It cannot choose
answers, change difficulty or create learning evidence.

### Physical play and side trips

`campaignBodies.js` owns the space occupied by Bouncy and each moving Pal.
The player's centre, resident bodies and effective radii are on the same
ground plane as the trees, stands, rocks, water and restored crossings.
A jump keeps a body solid. When the map changes, preserve the learner's
position and give the Pal a free greeting point. Test manual contact from
multiple directions and the guided routes with actual bodies present.
`campaignActing.js` poses the rig after clip playback. The sole projections
in `campaignContactShadows.js` follow those poses in both detail modes.

Explore opens the current place's side trip, My treehouse, music and a
choice of local companion. The companion follows between encounters.
`campaignTrips.js` holds one route per place. The arrows and WASD steer.
Guide me travels to one stop. A second press, manual steering or pausing
cancels guidance. Press E or the visible action to operate a station.
`campaignExcursion.js` uses the existing renderer and cast. The route can
be left at any time. Return restores the player's field position.

At Hollow Tree the mat repair opens the curved crossing. In Root Run,
fetch the pail, fit the plank, collect water, bring soap and ring the
bell. Muddy splashes Bouncy. A fully repaired Hollow Tree also opens
the direct bath celebration. The three world finales keep their cumulative
reading tasks. At places 10, 20 and 30, the side trip lights the arch
and all five main repairs light the inner stars. The festival is also
available directly after all five repairs.

The controller accepts ordered `outdoor-N` receipts and one `hideaway`
coin per place in the scoped narrative discoveries. Partial routes resume
at a saved stop. Completed routes can be played again. One star per main
repair, finished side trip or coin unlocks outfit and furniture choices.
Stars never expire or get spent. Presentation settings store choices.
None of these optional actions adds a literacy response, unlocks another
place, changes difficulty or awards a repair. Continue to offer Places
and the illustrated playfield when WebGL is unavailable.

### Movement and interaction

Movement follows the current Game Design Bible: left/right steering at the
lower left, independent forward/back controls at the lower right and the
nearby contextual action between the thumb zones. Held pointers combine;
releasing or cancelling one finger leaves the other active. Lost capture,
pause, visibility loss and departure clear held movement. A short tap uses
the same bounded collision steps as continuous movement. Controls are 72px
on roomy iPads and retain the 56px floor on smaller or shorter viewports.

`campaignChallenges.js` and `campaignInstructions.js` remain the single teaching
and judging authority. Twelve authored activity families use sound introductions,
sound/letter choices, oral or read sorting, ordered sound-piece construction,
message construction and spoken object placement. The rounded activity presents
the exact semantic choices, distinct repeated pieces and canonical art, with
specific retries, undo where appropriate, replay and labelled support. Correct
completion advances automatically. The controller alone receives private answer
keys; canvas motion, movement assistance and optional discoveries never judge
literacy. Failed picture media offers deliberate supported text recovery.

The October interaction upgrade uses `campaignPlayfield.js` as the family-action
inventory. The response controls are the physical targets in the playfield:
stones, bubbles, bridge pieces, landings, deliveries, baskets, docks, carriages,
workshop parts, garden placements, lantern finds and story decisions. Dragging
and tapping send the same existing semantic action. Cancelled drops, carrying
and opening lanterns are motor actions, with no answer, teaching or completion
credit. Lanterns reveal before a deliberate selection. Layouts derive from the
saved beat identity, never the key; public settled pieces and receipts drive
Bouncy's movement and the repair display. Keyboard and direct tap retain parity.

`CampaignLearningScene.jsx` keeps those objects and the frozen original choices
visible inside the shared `LearningPracticeTask` response owner. A wrong answer
retains its original response and partial word; requested help is labelled as
support. Guided multi-part models save their exact cursor. Fresh transfer uses
the same construct and format with new eligible semantic content, and remains
supported practice. Four bounded reserve packs improve availability without
changing an unfinished authored pack. Encoding keeps its target hidden and
offers a partial hint after repeated mistakes. Independent reading stimuli
retain their declared silent or spoken modality.
Supported sentence construction retains its written message model when voice
delivery fails; spelling construction still conceals its target.

Choice generation follows the Question Design Bible: three strong options by
default, four when all three distractors are diagnostic. Opening letter-to-sound
items offer four distinct committed isolated phoneme recordings from their own
curricular anchor; oral foils carry no printed spelling or teaching credit.
Sound-to-letter choices use only this mission's explicit introductions and the
learner's already-taught code. The first two-letter printed tasks therefore keep
their legitimate two-choice exception. Word recognition prioritises nearby taught
phoneme sequences and excludes homophones. Word construction offers up to three
distinct recorded distractor pieces from actually taught code, retaining every
required repeated piece; a workshop also retains the original marked part within
four choices. Authored three-destination oral scenes and two-bin sound sorts keep
their exact semantics. More choices do not add teaching events or mastery claims.

These pools apply to newly built attempts and explicit replays. An unfinished
saved round retains its original options, IDs, private key, mistakes, assistance
and evidence, including earlier two-choice auditory rounds. Resuming or refreshing
teaching media never regenerates a saved question or rewrites historical responses.

The October 28 beginner vocabulary review changes the spoken /y/ teaching anchor
from yak to yawn. Its existing recorded word and inspected yawning picture support
the oral introduction; the action scene is not admitted to clean-object answer
cards, and the anchor does not claim independently decodable status. Its explicit
pronunciation matches the pinned CMU reference. The former yak pronunciation and
meaning remain resolvable for historical teaching records. Familiar oral anchors
must not depend on niche vocabulary merely to illustrate an easy initial sound;
later explicitly taught vocabulary keeps its declared curriculum scope.

## Art, audio and access

The Blender Bouncy is the golden spring-legged lamb. The shared campaign and
Woodland model uses sculpted fleece, rounded wool curls, a broad red scarf
and two thicker satin-silver coils. Bouncy, Woolly, Clucky and Splashy use
first-party GLBs and authored animation clips, with editable source and hashes
in the demo character provenance. The other 30 named residents use local
skinned models generated with `demos/sound-seekers/source/build_campaign_pals.py`.
Their hashes, sizes and triangle counts are in `assets/pals/manifest.json` under
the same demo. The HUD and illustrated trail retain the original portraits.
Do not present
unrelated placeholder models as a named resident. Three world palettes and the
thirty place layouts, problem objects and repairs share this book-world direction.
Simpler scenery and gentle motion preserve paths, controls and learning content.

All twelve activity families use the exploration renderer for a 3D scene in
`campaignDiorama.js`. In that scene, measured native buttons position the
physical targets. The character, props and water respond to public actions.
The renderer keeps printed letters and words accessible in the DOM.
When 3D is unavailable, the illustrated playfield uses the registered portraits,
landscapes and painted prop atlases. CSS positions and animates these images.
`campaignSceneArt.generated.json` retains exact source paths and natural aspect
ratios. `tools/soundSeekersQuestionArt/landscape-source.json` records the three
painted landscape variants and their generation prompt.
Later-world activity scenery reuses the owned Fossil Canyon and Lantern Forest
paintings through `campaignPlayfieldLandscape`; their retired playable runtime
is not imported. Offline warming resolves the same authored landscape selector.
Exploration uses a closer camera and collision-checked work objects near the
residents. Walking retains elapsed time through fixed collision steps when
rendering slows, with at most fifteen steps after a quarter-second hitch.
Automatic travel rechecks each waypoint within those steps; it cannot skip a
corner or claim a mission arrival without the existing nearby gate.
Twelve short owned physical sound effects have byte-level source
provenance in `tools/soundSeekersQuestionArt/action-sounds.json`; the bounded
effects bus does not interrupt speech or claim instructional delivery.
Question choices, carried-object cues, worked examples and eligible fresh spatial
practice use the same exact
committed painted scene selected by `rounded/campaignQuestionArt.js`. Spatial
choices depict the carried object in every proposed position. For 3D choices,
`campaignRelief.js` uses the exact alpha contour and original colour texture
to shape a two-sided relief. The full composition stays registered, including
holes, count, handedness and relative size. The renderer never
constructs a meaningful picture from primitive shapes or dotted target markers.
`tools/soundSeekersQuestionArt/sources.json` records source illustrations and
generation prompts; its builder composites owned raster artwork into the complete
question corpus with common framing and explicit semantic attributes. A missing
source, clipped scene or indistinguishable choice set fails verification. Image
loading errors retain deliberate retry and supported access, without a shape fallback.
Bridge planks, collected objects and other repairs project already-settled public
state; a wrong answer or replay cannot advance the artwork. Undo and restoration
show the exact remaining repair. Scenery never reads a private answer key or
changes progress, scoring or teaching. Motion pauses with the activity and tab,
and gentle movement removes flights while retaining the settled result. Buttons,
slots and support use the shared blue interface roles; natural foliage stays green.
Written supported introductions stay visible throughout the result dwell,
including after Pause/Resume, without changing their recorded exposure type.

`demos/sound-seekers/src/audio.js` owns one unlocked Web Audio context, ordered
recorded playback, cancellation, retry and a bounded decoded working set. Existing
campaign Leda recordings, isolated word and phoneme recordings are reused through
same-origin catalogues. Speech synthesis is not a fallback. Teaching exposure is
credited only after the complete still-current recording sequence, or explicitly
labelled visual support. Option replay does not choose an answer. Pause, exit,
new input and content change cancel obsolete cues. Muted play has a visual support
path. Music is off by default. `campaignScore.js` supplies one original
round per world with arrangements for exploration, travel and home.
The shared audio owner stops the loop for speech, lessons, pause, mute,
hidden pages and exit. Verify the game remains playable in silence.

The owner's 7 October listening review accepted the standard contextual masters
for schwa, ear_lax, ed_id and ure_no_y. once_onset reuses the unchanged approved
/w/ cue; all three generated letter-name takes were rejected and are absent from
the runtime. The [contextual review record](audio/SOUND_SEEKERS_CONTEXTUAL_UNIT_REVIEW.md)
and public `audio/phonemes/reviewed/contextual-source.json` own the exact reviewed
hashes, source provenance and grown-up disclosure. The 22 affected pronunciation
blockers are resolved; unrelated unreviewed cues still fail the existing gate.

`assetUrls.js` packages owned demo media as hashed same-origin assets. The offline
worker caches requested models and bounded active-mission audio; it does not warm
the entire campaign. A first visit still needs an online load and worker control.
Do not claim a place or recording is downloaded before it has actually been cached.
Canonical model requests retry one transient network or service failure within
the existing loading deadline. Leaving the place cancels pending retry work.
Missing or corrupt models retain the existing supported fallback; retries never
substitute a different character or silently change asset identity.
`campaignQuestionArtOffline.js` adds the exact pictured choices and scene media
for that active saved mission. It never downloads the entire question-image bank
or reads private answer keys. Fresh practice retains the shared learning-response
owner and freezes its pictured options when any image fails, with deliberate retry.

## Progress, participation and privacy

`v3/campaignStorage.js` is the canonical storage owner. It retains immutable packs,
choice order, partial pieces, attempts, mistakes, support, current place, scoped
3D position, observed activity time and exact completion. Local-only try-out saves
never queue cloud writes. The public try-out retains its memory-only boundary and
labels progress as just for the visit. Authenticated learners use the existing
`sound_seekers_v3` row, compatibility transport, hydration, reset and conflict
rules; no new database schema or permissions are required. Newer, unreadable or
conflicting saves are preserved and blocked from replacement. A failed local save
cannot silently advance or exit an unfinished task.

Earlier campaign choices and evidence are retained. Old stop completion supplies
narrative anchors only; it does not fabricate new mission completion or relabel a
historical hero as Bouncy. New rounded positions have an explicit coordinate basis;
old pixel coordinates cannot teleport a new scene. Game discoveries merge as
narrative rewards, separate from formative responses and assessment mastery.

`rounded/campaignSummary.js` owns Home and teacher participation projections.
Home counts thirty places and 150 main adventures; the sixty extras stay optional.
Missing progress is unavailable, not an invented zero. Teacher projections contain
only completion/attempt identifiers, place and an explicit participation cache;
no checkpoint challenges, answer keys or raw response bodies. Exact response IDs
supply totals. A sync timestamp is not recent play; the date is labelled Last
reported practice answer. Sound Seekers is formative practice, never an automatic
assessment or mastery decision. Learner deletion and teacher reset include both
the campaign and the separate Woodland checkpoint.

The rounded checkpoint merge migration keeps the two existing pure, invoker
server helpers aligned with the client: action revisions preserve deliberate
Undo, listening delivery belongs to the current sort item, and narrative
discoveries/inventory merge without resurrecting a delivered object. This
compatibility update must be verified on the authorized target before releasing
the expanded client. It changes no learner rows, tables or permissions.

## Retained chapter and historical sources

`WoodlandChapter.jsx` continues to mount the complete five-project, 120-round
[Woodland Homecoming](../demos/sound-seekers/CHAPTER_ONE.md). It retains its independent
`woodland_homecoming_v1` cloud row, v2 checkpoint transport and exact local save.
It is selected from the campaign entrance; returning to it never consumes retired
assignments or replaces campaign progress.

The [campaign reference](SOUND_SEEKERS_CAMPAIGN_REFERENCE.md) preserves former
presentation details and reusable curriculum/media/save rules. The default child
route reuses its pure content and authority modules, not `SoundSeekersCampaign`,
`QuestRoot` or `QuestPixelWorld`. Vite rejects those old playable runtimes from the
normal live build. Isolated preview HTML entries are excluded from that build;
synthetic stage fixtures never belong to the child route or learning evidence.
No learner history, canonical artwork or editable approved model source is removed.

## Verification and release

Check the bodies, outings, acting and landscapes with the corresponding
`soundSeekers*.test.js` tests. The flagship Playwright cases exercise a
running jump into Muddy, a following Pal, mid-trip resume and decorating
the room without evidence. `tests/quest-offline/rounded-campaign.spec.js`
opens the wardrobe and an outing on a cold offline return.

Verify all thirty places and 210 mission entrances, collision-safe travel, actual
object discoveries, all 150 exact repairs and the ending. Exercise every mechanic
and family, wrong answers, repeated pieces, automatic completion, cue cancellation,
muted and failed-media recovery, pause/focus, keyboard/touch, small screens and
both scene qualities. Run actual continuous routes as well as pure whole-corpus
checks; fixture-unlocked places are not earned completion. Verify partial resume,
support retention, scope isolation, hydration/acknowledgement/reset/conflict,
Home totals, teacher privacy and controlled-worker offline recovery. Run the normal
production build and exact-commit hosted checks after a scoped Git release.

Keep automated, direct rendered, hosted, human listening, classroom duration and
physical iPad evidence separate. Tests of full recording delivery do not establish
human pronunciation review; software-rendered browser performance does not prove
physical school hardware. Never describe the twenty-hour target as measured play.

The 30 September release was verified at `literacy.guide`: implementation commit
`f51dd0807c13d923eefb7eee3feec35abd210103`, automatic deployment
`dpl_DcYBhzHaXjYBgm3EtQ3kjMopwRKR`, verified READY with the production alias.
The owner-approved pure helper update passed live synthetic Undo, current-item
hearing and narrative-inventory checks without changing learner rows or access.
The separate public try-out exercised the rendered world, real Find/Help route,
recorded teaching, native answer and Home/Carry on restoration at step 4 of 8;
all thirty places were visible across three worlds and no browser warnings or
errors were observed. Integrated checks covered 99 unique device-matrix cases,
16 native desktop/mobile routes and eight split-thumb control cases. Compact
proof, passing visual evidence and helper rollback definitions remain in ignored
`.artifacts/app-fixes-child`. Physical iPad performance, authenticated hosted
learner roundtrips, human listening and child-paced classroom duration are not
established by these checks.

The 7 October interaction upgrade was verified live at `literacy.guide` on
scoped release commit `e74954a0f36c574a77c181343ec24755bb73d079`, automatic production
deployment `dpl_UjwyLEpc5uxDy3MCNt6U6vXPiyq2` (READY with the production alias).
The compiled entry contains that exact release ID; all nineteen checked public
assets match the committed recordings, action effects, source ledger and
grown-up disclosure. Local checks passed all 5,341 unit tests and required
coverage, all 210 mission entrances, 630 sequential replay packs, all twelve
native families and the canonical Sound Seekers audio release gate. The live
public try-out verified real travel/Help, recorded teaching, frozen wrong-answer
guidance, automatic progression and Home/Carry on restoration at step 4 of 8.
Its hundred observed requests were GET, with no failed requests or console
warnings/errors; no hosted learner data was written. Compact receipts and live
screenshots remain in ignored `.artifacts/sound-seekers-upgrade`. The four
contextual standards have the owner's listening approval; this release does
not establish physical iPad performance or child-paced classroom duration.
