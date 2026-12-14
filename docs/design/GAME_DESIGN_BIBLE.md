# LiteracyPath game design bible

Current planned upgrades: [all 22 games plus Sound Seekers](GAMEPLAY_GRAPHICS_LEARNING_UPGRADE_PLAN.md). This supplies the 10 September product-owner changes, including real 3D turning racing, actual platforming/climbing and restored adventure pacing. Planned behaviour must not be represented as already implemented. Where older presentation prescriptions conflict with those explicit requests, the new plan governs future changes; current learning/evidence rules remain in force.

Status: canonical product standard
Scope: every child-facing game, mini-game, world, map and game-like reward surface
Companion standards: [Game Visual and Playability Production Guide](GAME_VISUAL_PLAYABILITY_PRODUCTION_GUIDE.md), [Question Design Bible](../content/QUESTION_DESIGN_BIBLE.md), [Learning Policy](LEARNING_POLICY.md), [Child Surface Rules](CHILD_SURFACE_RULES.md), [Sound Seekers Release Bible](../SOUND_SEEKERS_RELEASE_BIBLE.md)

This document separates **research-backed requirements** from **LiteracyPath product decisions**. A product decision may be stricter than the research floor. It may not weaken accessibility, learning integrity, child safety or privacy.

## Arcade gameplay preservation

The product owner restored the continuous Arcade engines on 2026-09-10. Preserve each game's movement, aiming, catching, steering and real-time play. Fix learning validity and accessibility inside that gameplay; do not replace it with staged select/confirm rounds or a shared practice shell without an explicit request to change the game.

## My trip and free choice

The optional picnic connects Letter Garden, Burrow Builders, Sentence Express and Lantern Lagoon. It reads existing progress and the current island. A player-built crossing must span flowing water with open landings. Undoing it restores the story state too. Free building, picnic placement, sound practice and card recall grant no extra stars, learning evidence or placement. Keep the complete catalogue available and respect teacher-selected games. Show a card again only after its Word Match board is completed.

Mill Valley is another optional route through Burrow Builders, Letter Leap
and Word Rescue. Its map reads existing game saves. The mill gate closes one
edge of the water network, so the wheel, seedlings and map must agree after
digging, turning, undoing and returning. A trip never unlocks a restricted game.

Use a deliberate language decision to choose return practice. A missed jump,
dropped catch, racing line, rally or rhythm result cannot make a word harder
or change a child's literacy record. Keep the Sound Racer ghost local. Staging
a Lagoon scene, reading a finished Grove story and trying a bonus repair are
rehearsals. Keep them separate from scored turns and listening evidence.
Preserve existing decks when resuming a journey created before the story or
station sequence was introduced.

## Automatic completion and input continuity

Completing the literacy task completes its game task. After a short readable feedback beat, advance automatically: no bell, whistle, GO tap, duplicate built-word gate, or finish-flag walk may be required after the answer is settled. Replay, next outing and exit remain explicit choices at natural stopping points. Preserve the existing save/recovery transaction before changing outings.

Sentence Express is the explicit product-owner exception: its three stages are
choose the capital engine, build and repair the sentence, then **Send the train!**
The final labelled button becomes available only when the existing sentence
completion predicate passes. It cannot award extra learning credit or require
another answer. Keep the instruction and replay beside the current choices,
and keep the assembled sentence left to right during departure.

Arrow and WASD movement continues after clicking in-game controls. Enter/Space retain the focused button action; typing fields, inactive surfaces and modal dialogs keep their native keys. Opening a game and dismissing help/pause return focus to the playfield.

## Arcade saved journeys

The 22 September 2026 Arcade upgrade extends all thirteen Arcade games into twelve saved outings per selected difficulty. The runtime authority is `src/utils/arcadeJourneys.js`; individual mechanics, routes and evidence boundaries are recorded in `src/components/learn/games/shared/arcadeVerticalSliceBriefs.js`.

The 1 October source additions register **Drum Trail** (whole-word oral syllable
counting) and **Lantern Lagoon** (literal sentence/scene comprehension), each
with twelve bounded saved outings. Their individual version 1.0 briefs declare
the actual retained-illustration renderer, learning generator, support modes and
named checks. This registration extends the source catalogue to 24 games and
the flagship journey registry to 15; it is not a gameplay-quality or release
approval. The thirteen historical version 2.0 records below retain their scope.

For these additions, a whole-word or whole-sentence replay is judged by actual
audio delivery at the response. Mission help, an answer model, retry or missing
resume-support history remains supported practice. Lantern reading compatibility
uses the same confirmed child-specific EL code-through-cycle context as Books;
game difficulty, class recommendation and practice completions do not establish
taught code. Unknown context keeps supported listening/read-together reachable.
Mutable answer/support snapshots stay device-local in the existing learner scope
and participate in reset/deletion; they are stripped from queued progress and
ignored from stale cloud payloads. Immutable completed practice records continue
through the existing scoped sync and settled save receipt. No new learner
identifier, microphone input, external service or network destination is added.

The 3 October owner direction uses picture and whole-word audio before a
response. No target word is printed in prompts, captions, retry messages,
image fallback text or the picture itself. Two wrong attempts unlock partial
spelling help (for example **ck for sock); completed words may be named.
Reading answer choices and starting words in word-change tasks remain visible
because they are the task materials. Explicit sound introductions remain teaching.
Drum Trail uses presentation version 3, records wordVisible false at response,
and retains separately measured picture/audio delivery. Its repeated-error
syllable model uses drum beats and dots without a printed word to copy.

The Games page keeps the full roster on one page, grouped under Arcade and
Phonics games. Picture cards expand to fill the available gallery width and
height, with uncropped artwork above complete game names. The full 27-game
catalogue fits without scrolling at laptop and tablet sizes. Small
phones keep readable, reachable cards in one continuous gallery. All 27 menu
images use the square, text-free illustration set in
public/images/learn-games/menu; its manifest records prompts and provenance.

### Three physical Arcade additions — 3 October 2026

The owner approved the [three concept designs](arcade-concepts-2026-10-03/README.md)
and requested parallel implementation. **Tower Tumble**, **Rally Pals** and
**Burrow Builders** extend the catalogue to 27 and the saved journey registry
to 18. Their specific runtime contracts are in `physicalArcadeBriefs.js`,
composed into the existing vertical-slice registry. Independently placed authored
scenery and directional character/action atlases surround editable physical
platforms, courts and construction pieces. The shared character renderer is
`physicalPalArt.js`; the physical geometry remains in `physicalArcadeWorld.js`
and each engine. Original source art, exact generation prompts, atlas bounds
and runtime hashes are retained under `source-art/arcade/physical-worlds/`.
Its manifest records the current visual verification status.

Menu grouping is a separate presentation field: sixteen games appear under
Arcade and eleven under Phonics games. Drum Trail and Lantern Lagoon move into
Phonics while retaining their original Daily Challenge, eligibility and journey
contracts. Existing sample/entitlement rules remain authoritative.

Tower combines real ladders, jumping, mallet collisions, demolition and nine
word rescues over three towers. Rally combines six untimed sound serves with
continuous tennis returns and independent movement/aim. Builder combines six
blueprints with snapped, editable island construction and free building. Motor
performance never creates a learning response or mastery claim. A chosen
linguistic action records actual cue delivery and support at activation.

Following the owner's 4 October play review, fresh Builder islands start with
clear building banks and a small upstream crossing. Children create the houses,
gardens and fences themselves. Required reading landmarks remain; existing
saved builds are preserved. New sessions open on the editable island with
direct tap-to-build and Remove, visible Undo and optional word kits. See the
[Burrow Builders implementation](BURROW_BUILDERS_IMPLEMENTATION.md) for the
construction, interaction and save contracts.

Each addition follows the canonical difficulty worlds: Easy uses Meadow Pals
with Bouncy, Medium uses Dino Pals with Chompy, and Hard uses Moonwood with Pip.
This changes the playable character, background, vegetation, buildings and
props. Tower varies mills, fossil scaffolds and lantern workshops; Rally varies
meadow clubs, prehistoric courts and moonlit clubs; Builder varies meadow homes,
fern-and-fossil settlements and glowing forest villages. The three routes or
venues inside a world remain distinct. `physicalArcadeThemes.js` resolves the
same authoritative difficulty mapping as the rest of the product.

All three use the existing scoped save receipt and twelve outings per literacy
band. Bounded mutable motor/world/support snapshots stay in device-local
`practiceSession`, participate in learner cleanup, and are excluded from cloud
payloads. Completed immutable practice records retain content version, seed,
outing and the actual first responses/assisted repairs. Builder retains its
validated creative world when starting a fresh learning seed; prior answers
cannot carry forward as fresh credit. No new child identifier or service exists.

Their high-tier visuals, playable fallbacks, controls, completed outings and
pause/resume paths require direct browser verification. Device emulation and
automated play do not establish physical-iPad or classroom evidence.

Following the owner's 4 October review, Tower Tumble has three visible motor
lives. Actual unprotected barrel contact costs one life and returns the hero to
a safe ledge; a brief visible recovery window prevents repeated contact losses.
Zero-life Retry restores motor lives while preserving the current word, built
sounds and immutable learning/support history. Each new word changes actual
platform widths/offsets, ladders, shortcuts, lift and tokens in both renderers;
retry and resume keep that word's layout. The persistent picture/Hear cue leaves
hazards running. Only the explicitly opened Reach bricks panel rests them while
the child chooses, before the selected traversal resumes normal hazards.

Keep the current literacy band when choosing the next outing. Fresh seeds and game-specific route/content families provide replay variation. Spell & Skate has three ten-word banks per difficulty; SoundKeys uses three eight-word bands per performance; Rocket Run covers all ten target rounds. Existing longer ladders remain intact. These are saved journeys with natural stopping points, not compulsory hour-long sessions. Duration depends on the learner and must not be asserted from stage counts alone.

A trail stamp is a completion/continuity fact, never a mastery claim. Save it with the existing settled literacy receipt before showing continuation. An unfinished checkpoint retains chapter, difficulty, stage and content seed. Replay cannot duplicate a stamp; failed saving must remain recoverable before changing the engine. Completing all twelve gives a clear journey milestone and permits fresh replay.

### Journey data minimisation review

The only new stored values are a bounded set of completed chapter indices (0–11) under each existing game/difficulty record and an optional bounded chapter index in its existing checkpoint. No new identifier, child text, recording, service, analytics event or network destination is introduced. Existing learner scope, progress sync, reset, export/deletion and access controls continue to own these values. Merge uses the existing monotonic union of achievements; checkpoint ownership remains local. Scope/failed-save/merge tests exercise these boundaries. Art downloads happen at build time and contain no learner data; delivered artwork is same-origin.

## Immediate activity access

Games, assessments, Cycle Practice and phonics activities accept input without compulsory instruction cards, demonstrations, narration completion or get-ready countdowns. Keep help and replay accessible without covering the playfield. A learner can begin while instructions play. Actual audio-delivery evidence remains truthful; do not claim an unheard target was delivered. Pause, save recovery and loading essential question media remain distinct from instruction gates.

## 1. The non-negotiable promise

A LiteracyPath game must be a good game and a valid learning activity at the same time. Movement, collecting, speed or visual celebration are not evidence of literacy learning. The action that advances the game must require the child to perceive, recall, discriminate, build, read or apply the target knowledge.

Every playable task therefore has this chain:

1. one observable learning objective;
2. one clear child goal;
3. an action that directly demonstrates the objective;
4. immediate, specific feedback;
5. a supported retry;
6. progress that reflects the demonstrated skill, not time spent or button speed.

If any link is missing, the activity is decoration around a quiz or movement around an answer, not an integrated learning game.

## 2. Research basis

- Digital games can improve learning, but outcomes depend on design rather than the presence of a game wrapper. The Clark, Tanner-Smith and Killingsworth meta-analysis is the baseline evidence for using game mechanics deliberately: [Digital Games, Design, and Learning](https://doi.org/10.3102/0034654315582065).
- Serious games work better when paired with instructional support and repeated play; entertainment alone is not the mechanism: [Wouters et al., 2013](https://doi.org/10.1037/a0031311).
- Feedback should reduce the gap between current and intended performance and should answer “Where am I going?”, “How am I going?” and “Where to next?”: [Hattie and Timperley, 2007](https://doi.org/10.3102/003465430298487) and [Shute, 2008](https://doi.org/10.3102/0034654307313795).
- Learning interfaces must manage essential processing and remove extraneous processing. Signalling, segmenting and coordinated words/pictures are preferable to redundant noise: [Mayer and Moreno, 2003](https://doi.org/10.1207/S15326985EP3801_6) and [Sweller et al., 2019](https://doi.org/10.1007/s10648-019-09465-5).
- Motivation is best supported through competence, autonomy and relatedness rather than pressure or arbitrary reward schedules: [Niemiec and Ryan, 2009](https://doi.org/10.1177/1477878509104318).
- WCAG 2.2 is the accessibility floor. It requires alternatives to complex pointer gestures, pointer cancellation, non-text contrast, control over non-essential motion and a minimum target size; the enhanced target criterion is 44 by 44 CSS pixels: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced).
- Children’s touch performance is not adult touch performance. In a 30-child study (ages 4–10), movement time improved with age and drag-and-drop was slower than tapping for children aged 4–6; the authors caution against applying adult Fitts-law assumptions unchanged: [Yadav et al., 2021](https://doi.org/10.1002/hbe2.305). Research with children aged 2–3 shows that some direct multi-touch gestures are feasible, but it does not establish a universal target-size rule: [Nacher et al., 2015](https://doi.org/10.1016/j.ijhcs.2014.08.004). LiteracyPath’s 56-pixel floor below is therefore a conservative product decision, not a value claimed by either study.
- UNICEF’s RITEC framework identifies safety, inclusion, autonomy, emotions, competence, relationships, creativity and identity as dimensions of children’s wellbeing in digital play: [RITEC Design Toolbox](https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox).
- Child privacy must be high by default, data collection minimised, geolocation off, and nudges must not encourage children to surrender privacy: [ICO Children’s Code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/). The United States baseline is [FTC COPPA guidance](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions).

## 3. Educational mechanic standard

### Required

- Name the construct before designing the mechanic: for example, “select the grapheme that represents the heard /sh/ phoneme,” not “collect letters.”
- The correct action must be impossible through a stable visual giveaway, unchanged position, elimination artefact or repeated answer slot.
- When a question advances, every choice object is cleared and rebuilt. Position, order and distractors must not reveal the answer.
- Distractors must be plausible for the precise skill but clearly wrong under the prompt. Apply the Question Design Bible ambiguity and distractor rules.
- Ordered spelling displays persistent slots at the top of the play area. The child sees completed parts and the next empty slot.
- A wrong attempt names what was selected, explains the relevant contrast in child language, replays the cue when helpful, and permits another attempt without punishment.
- Difficulty changes the literacy demand first. Faster hazards, smaller targets or tighter timing may never be the main distinction between Levels 1 and 2.
- Easy word choices must use familiar beginner vocabulary in the prompt, correct answer and every distractor. Short spelling alone does not make words such as ebb, vat or zinc easy. Rocket Run, Sound Racer and Word Climb share the reviewed `BEGINNER_SOUND_GAME_WORDS` boundary; shortages and recorded-audio repairs stay within that boundary instead of falling back to unrestricted words. Keep legitimate later taught-code targets in their own difficulty bands. Rocket Run and Sound Racer use new content versions for regenerated plans; Word Climb retains the exact bank in its saved session.

### Forbidden

- movement-only completion presented as learning evidence;
- one replacement tile while old distractors remain;
- “wait for a flash” or another event that is not visibly and reliably signalled;
- shapes, colours or symbols with no taught literacy meaning;
- ambiguous phoneme/grapheme units such as asking for “same ending” when one option matches the last letter and another matches a multi-letter rime;
- correctness determined by reaction time, steering precision or device performance when the target is literacy.

## 4. Goal, instruction and feedback

- One primary instruction is available as play begins. Narration runs alongside enabled controls; it never gates input.
- Instruction text and audio must describe the exact current action. “Build the word” is not valid when the task is “Find /m/.”
- A replay control remains visible during play. Audio is never the only carrier of essential information.
- Prompts use a verb plus target: “Find /m/,” “Build cat,” “Choose the sentence that matches the picture.”
- Correct feedback says what made the answer correct. Incorrect feedback says why it did not match and what to attend to next.
- No extra confirmation screen is inserted when the next question can begin automatically after a readable feedback beat.
- Celebration is brief, proportionate and interruptible. Non-essential animation lasting more than five seconds must be pausable or disabled, following [WCAG Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

## 5. Controls and iPad layout

LiteracyPath product decision: the preschool touch target is **56 by 56 CSS pixels minimum**, stricter than the 44-pixel WCAG enhanced target. There must be at least 8 pixels of clear separation between adjacent primary controls.

- When movement needs forward, climb, jump or another independent action, left/right steering lives at the lower left and the forward/action controls at the lower right. Actions needed together must be reachable with different thumbs.
- If only left/right steering is required, place left at the lower left and right at the lower right. Do not add an unnecessary forward button.
- Use at least 72-pixel primary motor controls on roomy iPad viewports; retain the 56-pixel floor and separation on smaller/shorter screens. Direct answer taps remain on the answer.
- This layout follows the owner's 30 September 2026 direction and [Apple's handheld interface guidance](https://developer.apple.com/videos/play/meet-with-apple/243/) and [Microsoft's control placement guidance](https://learn.microsoft.com/en-us/gaming/gdk/docs/features/common/game-streaming/building-touch-layouts/game-streaming-tak-designers-guide).
- Controls respect safe-area insets and remain within the visible game frame at 320px landscape height and standard iPad landscape/portrait sizes.
- A held pointer keeps the action active; pointer-up, pointer-cancel and lost-pointer-capture always release it.
- A tap produces a visible response even if released before the next animation frame.
- Keyboard, pointer and touch reach the same gameplay actions. Arrow keys and WASD support movement; Space/Enter activates the primary action where applicable.
- No required action is drag-only, multi-finger-only, motion-only or hover-only.
- Controls have accessible names that describe the action, not the icon.
- The game must not page-scroll, zoom or select text during intentional control use.

## 6. World and route integrity

- The collision route, actor route, camera route and painted road are one coordinate system.
- A visible path is traversable. An invisible path may not constrain a child away from the painted road.
- Characters, answer objects, gates and pickups sit on walkable ground, never water, lava, scenery or a decorative island unless that location is deliberately reachable.
- Every object has a gameplay or storytelling purpose. Completed answer tiles, collision markers and debug squares are removed immediately.
- Maps use clear landmarks and readable spatial hierarchy. The playable route must remain legible beneath characters and effects.
- Environment motion supports place—water ripples, foliage sways, lights flicker—but does not obscure literacy objects and honours reduced motion.

## 7. Visual and character standard

- Use the app’s book characters and world canon. Generic substitute monsters are not shippable avatars.
- Character silhouette, proportions, expression and palette remain recognisable at game scale.
- Wearables are composable transparent layers anchored per character body and per slot. Back, head, neck and held items can be equipped simultaneously; one pre-rendered outfit may not replace another slot.
- Layer order is coherent: back items behind the body; head/neck items above the body; held items in front and beside the hand.
- Visual depth uses contour, value grouping, contact shadow, overlap and restrained atmospheric effects. Blur and glow do not substitute for readable form.
- Text is never baked into generated scenery or item art.
- Colour is not the sole indicator of target, status or correctness. Selected and correct states also use shape, outline, label, motion or icon.

### Current mechanics and systems reference

Rocket Run is the current reference implementation for learning/game integration,
shared lifecycle, controls, quality tiers and fallback in a visually intensive
LiteracyPath game. It is not an evergreen aesthetic ceiling or proof that the
current rendered art meets the [Game Visual and Playability Production Guide](GAME_VISUAL_PLAYABILITY_PRODUCTION_GUIDE.md).
The mechanic chooses the medium, and every substantially changed game must meet
the production guide in the areas that apply to it.

- The learning action and the game action are one action. In Rocket Run, steering to a word is the beginning-sound decision; the learning is not an interruption laid over the game.
- A production-ready scene has coherent art direction across the player, track, authored scenery, lighting, atmosphere, interface and effects. Owned production assets replace placeholder geometry when the device can render them reliably.
- Camera motion, depth, contact shadows, particles, sound and score feedback must make input feel immediate without obscuring words or becoming the source of correctness.
- Touch, keyboard, audio, pause, resume, onboarding, recovery and completion must be finished parts of the experience, not browser defaults around the game.
- Quality tiers must reduce scenery, shadows, particles and pixel density before they reduce legibility or input response. A failed decorative asset load falls back to a complete playable scene.
- Reduced-motion mode must keep the route and feedback readable while removing non-essential intensity.
- A visually simpler literacy game may use flat illustration, stop-motion, cards or physical-feeling type. It is premium when those choices are authored, coherent and responsive—not when it imitates Rocket Run's genre.

## 8. Motivation, rewards and replay

- Rewards acknowledge demonstrated learning, effortful retry, discovery or meaningful creation.
- Optional exploration never blocks the next lesson.
- Children can choose an avatar, route or cosmetic without changing assessment validity.
- No streak anxiety, loot boxes, variable-ratio purchases, countdown pressure, shame, loss aversion or pay-to-progress.
- A replay changes arrangement or application while preserving the learning objective; repeating an identical answer pattern is not replayability.
- Each fresh game run receives new content randomness. Seeded engines retain
  that seed in their existing per-game/difficulty checkpoint; Continue restores
  the same unfinished content, while Replay and Start over create a fresh run.
  Shuffle equivalent curriculum bands without scrambling ordered word parts.
  Longer outings keep natural stopping points; do not impose waiting time to
  manufacture an hour of play. `gameReplay.test.js` covers the full catalogue.
- Progress is recoverable and resumable. Exiting a game does not erase earned learning evidence.

### Word Match progression

Sight Word Memory in Phonics/Arcade introduces high-frequency words in the
fixed 27-cycle order, then the remaining reviewed words in Fry frequency
order. `wordMatchProgression.js` derives the sequence from the current cycle
and HFW banks; `fryWordFrequency.js` supplies frequency ranks only. Every
board has eight cards (four pairs). Card positions shuffle on replay, while
the words keep their curriculum position. Completed practice receipts advance
the sequence across outings and difficulty changes; replay does not advance it.

Adventure Map Word Match keeps current and earlier taught words in cycle
order, with eight cards in every board. Cycle 1 repeats its two taught words
to make four pairs. Once all 27 cycles are complete, More Word Match at the
last stop continues through the frequency sequence. Teacher-assigned exact
cycles retain their cycle vocabulary. `wordMatchNextBoard` is a forward-only
practice cursor in the existing cycle progress record; it adds no identity,
personal information, service or data destination. Pair matching remains
supported visual-word practice, never an assessment or phonics-mastery claim.

`wordMatchProgression.test.js` and `word-match-cycles.spec.js` exercise the
sequence, continuation, four-pair boards, replay and saved progress.

## 9. Safety, privacy and wellbeing

- No ads, behavioural profiling, geolocation, public leaderboards, open chat or child free-text sharing.
- Collect only data necessary for learning continuity and teacher reporting. Retention and access follow the legal/privacy standards.
- Privacy settings are high by default. Adult gates protect external links and account/privacy actions.
- Avoid dark patterns and persuasive prompts that trade data, attention or spending for belonging or progress.
- Representation must be inclusive without stereotyping; customisation supports identity without ranking bodies, cultures or abilities.
- Provide a clear pause/exit path and a natural stopping point after each short learning loop.

## 10. Shipping gates

Assess every applicable gate and record `PASS`, `FAIL`, `UNKNOWN` or `NOT
APPLICABLE`. A recorded failure blocks the affected release or claim. An
unknown is not a pass and cannot support the corresponding claim; under the
current [continuous-QA decision](../brain/decisions/2026-08-21-continuous-qa-pass-by-exception.md),
missing human, device or observation metadata alone does not block a beta
release. Explicit user qualifiers can still require that exact evidence, and a
reported critical or major defect remains quarantined until corrected and
retested.

1. **Construct gate:** objective, prompt, correct response and evidence chain documented.
2. **Ambiguity gate:** one correct answer under the shown and spoken prompt; distractors independently audited.
3. **Fresh-choice gate:** all choices rebuild after each answered item; no position or elimination giveaway.
4. **Control gate:** keyboard, pointer and touch parity; 56px targets; cancellation; safe areas; portrait and landscape.
5. **Route gate:** screenshots show player, residents, choices and gates on the visible road at start, middle and end of each world.
6. **Audio gate:** automatic instruction and replay match the current mechanic word for word; captions/text carry the same meaning.
7. **Accessibility gate:** reduced motion, contrast, focus, semantic fallback and non-audio/non-colour cues verified.
8. **Performance gate:** no input lock, stuck movement or materially dropped interaction frames on the supported low-power profile.
9. **Privacy gate:** no new data field, network call, identifier or external service without the privacy review.
10. **Child-play gate:** when observed through the
    [recurring observation programme](../research/RECURRING_OBSERVATION_PROGRAM.md),
    a child can state the goal after the instruction and recover from a first
    wrong answer without adult explanation. Agents do not run ad hoc child tests.

Automated checks prove deterministic logic and layout invariants. Browser checks prove rendered behaviour. A real iPad check remains required before claiming physical-device readiness; desktop emulation is evidence, not a substitute for the hardware.

## 11. Authoring record for each game

Every new or substantially changed game records:

- game and version;
- age/reading band;
- target construct and non-target demands;
- input methods and control map;
- level ladder;
- prompt/audio script;
- answer/distractor generator and ambiguity proof;
- feedback for first and repeated error;
- reward logic;
- reduced-motion and no-audio behaviour;
- data written or transmitted;
- named automated and browser checks;
- physical-device result when available.

If a field is unknown, mark it unknown. Do not convert an untested assumption into “pass.”

### Vertical-slice brief contract

Before a new flagship game—or a substantial change to one—moves beyond its first complete playable slice, write one machine-readable brief using `arcadeVerticalSliceBriefs.js`. The brief turns an ambitious creative prompt into an inspectable product contract. It must name the player promise, learning action, complete moment-to-moment loop, prompt and replay script, control parity, curriculum-first difficulty ladder, game-feel and forgiveness decisions, world/route rules, pause/checkpoint/completion behaviour, accessibility fallbacks, low-power behaviour, privacy footprint and the exact automated/browser/hardware evidence.

`validateGameVerticalSliceBrief()` is the structural gate. It rejects missing fields, touch targets below 56 CSS pixels, incomplete pointer-release handling, movement counted as evidence, pressure-led difficulty, undeclared identifiers/services and physical-device claims that are not explicitly `pass`, `fail` or `unknown`. Passing it means the brief is complete enough to review; it does not replace runtime, screenshot, browser or child-play evidence.

Letter Leap 2.0 is the reference brief. It records the real 0.12-second coyote window, 0.14-second jump buffer, catch-up queue, production-audio replay, checkpoint path and still-unknown physical-iPad result. `premiumGameStandard.test.js` checks the brief, named evidence files and implementation anchors so the plan cannot silently drift away from the playable slice.

### Rocket Run reference record

- **Age/reading band:** early readers practising taught initial sounds.
- **Target construct:** decide whether a spoken and printed word begins with the shown target grapheme/phoneme.
- **Non-target demands:** choose one of three lanes; hazards are supportive game pressure and never decide literacy correctness.
- **Controls:** tap left/right screen regions, swipe, Arrow Left/Right, or A/D. The game pauses for the app exit prompt, hidden tabs and WebGL context loss.
- **Level ladder:** completion-paced rounds move from common single-letter onsets towards later sounds and digraphs according to the selected difficulty. Difficulty changes the word/sound demand before hazard pressure.
- **Prompt/audio:** “Catch the [target] words.” The target is shown, spoken and replayed after the first trusted iPad user gesture; easy mode also speaks incoming words.
- **Generator/ambiguity proof:** `rocketRunRounds.js` builds unique correct words and distractors with a different onset sound; its full target set is exercised by `rocketRunRounds.test.js`.
- **Feedback:** a correct catch repeats the word and celebrates it; a wrong catch names the word and its actual onset; missed correct words return with support instead of disappearing.
- **Reward:** score, combo, sector progress and stars reflect correct catches and recovery. Cosmetic motion does not create learning evidence.
- **Reduced motion/no audio:** reduced motion selects the low rendering tier and quiets non-essential movement; all essential cues remain printed when sound is off.
- **Data:** normal local/cloud game progress only—score, stars, completed words and resumable round checkpoint. No new identifier, profile or network service.
- **Automated checks:** `rocketRunRounds.test.js`, `premiumGameStandard.test.js`, `gameCheckpoints.test.js`, and the all-games iPad activity viewport browser check.
- **Physical-device result:** unknown until the changed build is exercised on a real supported iPad; browser emulation is not recorded as a physical-device pass.

### Arcade examples and physical feedback

Open Mission guide and press Show me to follow a three-step example. Pause, replay or move one step at a time with the arrow buttons. The illustrations use separate examples and show touch and keyboard actions. They do not consume a prompt, edit a save or award evidence. The 16 Arcade titles and two Phonics journeys share this control. See `arcadeGuideExamples.js`, `ArcadeGuideDemo.jsx` and `tests/release/arcade-guide-demo.spec.js`.

- Rocket Run, Letter Leap, Word Climb and Word Bridge show changes along the route through orbital landmarks, canopy movement, lanterns and fitted planks.
- Sound Racer and Spell & Skate add optional steering challenges. Tower Tumble carries barrels through drops. Rally Pals marks the ball’s landing. Burrow Builders shows how placing or undoing a dam changes the river.
- Sound Beat and SoundKeys show contact at the timing rail and keys. Rhyme Pop shows the path of the shot. Sound Safari responds to the player in each habitat.
- Sentence Grove keeps the rover outside intact trunks. Sentence Express separates platform and train. Reel & Read shows where the line touches the water.

### Flagship arcade records

The thirteen records below document intended version 2.0 contracts and mechanic
decisions. Shared automated checks assert named structure, prose fields and
selected implementation anchors; they do not prove that all thirteen contracts
or mechanics work end to end, and they do not certify the games against the
composed-scene, motion, human-listening, physical-device or child-play evidence
in the Game Visual and Playability Production Guide. Letter Leap, Word Climb,
Word Bridge, Sound Beat and Sound Racer retain the detailed reference briefs;
the complete source journey registry also receives structural brief checks.
These checks are distinct from gameplay-quality approval. The records share
these product decisions: progress contains only the existing
score, stars, completed-item count and resumable checkpoint; no new identifier or
network service is introduced; sound-off preserves a non-audio goal, choice and
feedback path without accidentally leaking a hidden answer; any game that
intentionally changes to model-supported reconstruction labels that support mode;
reduced motion removes or slows decorative intensity without changing the answer
rule; and a completed run ends with a scored debrief and an explicit **Back to
Arcade** action. Their shared automated coverage is `premiumGameStandard.test.js`,
`gameSurfaces.test.js`, `gameCheckpoints.test.js`, `gameAudioLifecycle.test.js`
and the all-games activity-viewport browser check. Physical-device result remains
unknown until each changed build is exercised on a real supported iPad.

#### Rocket Run 2.0

- **Age/reading band and construct:** early readers decide whether a word begins with the shown and spoken target sound. Lane steering and flight scenery are non-target demands.
- **Controls:** Left/Right or A/D, tap-side steering and swipe share one cancellation-safe release rule; focused chrome controls keep their native keyboard behaviour.
- **Level ladder and prompt/audio:** ten curriculum-ramped targets retain a visible grapheme, an approved phoneme cue and a replay action throughout each run.
- **Generator and ambiguity:** exact target-sound pools handle short vowels, hard c/g and unvoiced th; distractors use the shared phonetic-onset classifier so alternate spellings cannot become false negatives.
- **Feedback and reward:** correct catches reinforce the target sound, wrong catches name the word's real onset, and missed targets return without turning vehicle handling into literacy evidence.

#### Letter Leap 2.0

- **Age/reading band and construct:** early readers encode spoken words by collecting their graphemes in order; later levels extend to words within sentences. Platform movement is the non-target demand.
- **Controls:** Left/Right or A/D moves; Up/W/Space jumps; held touch controls use pointer cancellation and lost-capture release.
- **Level ladder and prompt/audio:** ten difficulty-led stages move from short taught words to longer words and sentence legs. The active word stays hidden; a reviewed picture and the actual matching recorded word identify it. Sentence context masks the target and future words. Persistent slots show only collected letters and the next empty position; a partial hint appears after two wrong contacts. When neither cue is available, an exploration message keeps movement available without showing the answer. Bouncy, Chompy and Pip inhabit the authored Meadow, Dino and Moonwood worlds.
- **Generator and ambiguity:** `letterLeapEncodingContent.js` preserves the ordered curriculum ladder and supplies the recorded STUMP/ROCKET replacements and reviewed context cues. Only physical contact with the next required grapheme advances the word. Only that collected object disappears; its uncollected neighbour stays at its original coordinate as an inactive token and cannot create a new response. Future banks retain their authored coordinates. Old paired-format saves restore the uncollected neighbour from genuine accepted history without adding answer rows. Varied rooms include head-bump brick and reward boxes, and final completed spelling automatically finishes the outing. Ladder, learning, cue, contact and scoped-session tests preserve these boundaries.
- **Feedback and reward:** a wrong collision leaves the next slot visible; difficult stages re-enter the catch-up queue without removing completed-word evidence. Literacy stars reflect ordered spelling rather than falls or survival time.

#### Word Climb 2.0

- **Age/reading band and construct:** early readers identify which printed word begins with the shown and spoken target phoneme. Jumping and steering through the climbing world are non-target motor demands; reading evidence is recorded only at a matching-word landing.
- **Controls:** word leaves support tap/click, Tab/Shift+Tab and Enter/Space; selecting a leaf launches the same gravity-based jump as keyboard controls. Left/Right and held touch lean controls adjust the airborne character. Solid leaves preserve earned height, and the camera follows the ascent. Short varied approaches show the upcoming equivalent word choices; travel no longer imposes a long wait between literacy decisions.
- **Level ladder and prompt/audio:** authored onset and vocabulary sets change with difficulty while the target, exact instruction, three choices and current climb count remain visible. A 56-pixel replay control uses the current local production-audio library when available.
- **Generator and ambiguity:** `wordClimbLevels.js` supplies fresh equal-position word sets with one valid onset match; `wordClimbLevels.test.js` and `word-climb-premium.spec.js` exercise the choice, feedback, pause, checkpoint and completion contracts.
- **Feedback and reward:** a correct word names the matching onset and advances the climb; a wrong word names its actual onset while every choice and the target remain available for immediate retry. Motor falls use the safety vine to recover to the last earned shelf without adding a reading error; pause and saved checkpoints preserve the physical ascent.

#### Sound Racer 2.0

- **Age/reading band and construct:** early readers discriminate whether a word begins with the target grapheme/phoneme. Kart steering and track hazards are non-target demands.
- **Controls:** Left/Right or A/D and held touch steering turn the kart heading on a closed circuit. Short taps nudge steering; release stops steering input. The road, collision boundary, progress checkpoints and chase camera use the same world geometry. Soft road alignment follows bends while preserving lateral steering; guardrails protect against repeated off-road resets. Bounded simulation steps preserve pacing through occasional slow frames.
- **Level ladder and prompt/audio:** ten tracks change the onset demand and world before raising track pressure. The live opening keeps the target visible beside a 56-pixel replay action; the optional mission guide explains the controls.
- **Generator and ambiguity:** `soundRacerTracks.js` rebuilds each gate set with exact-sound correct pools and sound-distinct distractors; the shared phonetic-onset classifier covers soft c, silent letters and other live alternate spellings. `soundRacerTracks.test.js` covers multiple seeds, track bands and tutorial rules.
- **Feedback and reward:** wrong gates name the mismatch and missed correct gates return. Obstacles affect the kart and race score only; sound accuracy and stars follow caught word choices, not vehicle speed or collisions.

#### Word Bridge 2.0

- **Age/reading band and construct:** early readers practise supported grapheme matching and ordered reconstruction from picture/audio cues. This is not recorded as independent encoding; horizontal movement, carrying and placement are non-target demands.
- **Controls:** Left/Right or A/D moves; Space/Enter/E/Up picks or drops; touch controls and the replay control meet the 56-pixel floor.
- **Level ladder and prompt/audio:** ten levels progress from word building to longer ordered constructions. Persistent bridge slots show completed parts and the next empty position.
- **Generator and ambiguity:** `wordBridgeLevels.js` supplies a complete fresh tile bank per target; `wordBridgeLevels.test.js` verifies the ordered solution and distractors.
- **Feedback and reward:** a misplaced tile is returned without removing the clue. Bridge progress, score and stars reflect correctly placed language parts.

#### Sound Beat 2.0

- In Sound Beat, tap one of the four pads or press D, F, J or K when the corresponding note reaches the timing rail. Space, Enter or Arrow Up provides assistance. Tapping scenery does nothing. Completing the sequence blends automatically.
- Missed words return with slower timing and wider hit windows. No extra blend confirmation is required after the sound sequence. Pause shifts the note schedule so hidden time cannot create misses.
- Rhythm scores and completed performances describe supported practice, not independent literacy mastery. Preserve the rhythm mechanic rather than substituting untimed multiple-choice pads.
- The word picture, recorded cues, replay, music preference and ten-track curriculum remain part of the game. Browser coverage is `arcade-gameplay-restoration.spec.js` and `sound-beat-replay.spec.js`.

#### Rhyme Pop 2.0

- **Age/reading band and construct:** early readers identify words sharing the cued rime. Aiming the launcher is the non-target demand.
- **Controls:** pointer/touch aims and fires; Left/Right or A/D cycles a visible, non-answer-revealing keyboard focus ring; Space/Enter/Up and the blue Fire button launch from the measured mouth. First swept collision, wall banks and interception preserve the physical game. Focused native controls retain their own activation keys.
- **Level ladder and prompt/audio:** 24 Easy or 30 Medium/Hard families each require six distinct accepted rhymes through three wind acts. The cue uses a text-free picture and whole-word replay; its spelling appears only after family completion. Printed balloons are reading choices. Later levels widen vocabulary and distractor closeness rather than shrinking targets.
- **Generator and ambiguity:** `rhymePopV2Levels.js` preserves the full `rhymePopLevels.js` ladder with scoped recorded equivalents; their bank tests check rime membership, counts and uniqueness. Meadow/Bouncy, Dino/Chompy and Moonwood/Pip each have an original venue, launcher kit and registered contact/recovery/finale poses.
- **Feedback and reward:** hits queue actual recorded names. A wrong rhyme teaches the spoken contrast while retaining the exact choice identities, slots and accepted prefix; two deliberate errors add an ending-sound hint. Motor misses/interceptions create no literacy answer. Immutable first responses, assisted retries and actual target-end receipts describe supported practice, never mastery. See [the current implementation and verification](RHYME_POP_IMPLEMENTATION.md).

#### Sound Safari 2.0

- **Age/reading band and construct:** early readers segment a spoken word into its ordered sounds. Moving the net is the non-target demand.
- **Controls:** Arrow keys or W/A/S/D move the net; Space/Enter catches; pointer/touch positions and catches directly.
- **Level ladder and prompt/audio:** the field guide keeps the word and next sound readable. Later levels conceal more support and introduce longer sound sequences.
- **Generator and ambiguity:** `soundSafariRounds.js` builds a fresh critter field for every step; `soundSafariRounds.test.js` checks capture order, uniqueness and presented stars.
- **Feedback and reward:** the first error names the selected sound; support increases without revealing later answers. Progress records ordered sounds completed.

#### Reel & Read 2.0

- **Age/reading band and construct:** developing readers apply word-part, meaning and morphology knowledge. Boat steering and casting are non-target demands.
- **Controls:** Left/Right or A/D steers; Space/Enter/E/Up/Down casts; drag and held touch buttons provide direct alternatives.
- **Level ladder and prompt/audio:** ten levels per difficulty mix word parts, meaning matches and morphology; ordered constructions retain visible catch slots.
- **Generator and ambiguity:** `reelReadLevels.js` proves every catch against the current rule and expected order; `gameSurfaces.test.js` exercises all three task types and distractors.
- **Feedback and reward:** a wrong fish explains why it does not fit while the clue remains. Score and stars count literacy catches, not steering precision.

#### Sentence Grove 2.0

- **Age/reading band and construct:** developing readers select the unique word or mark that repairs a sentence. Driving through the grove is the non-target demand.
- **Controls:** Arrow keys or W/A/S/D drive; Space/Enter/E cuts; touch movement and CUT controls meet the 56-pixel floor.
- **Level ladder and prompt/audio:** ten levels per difficulty each contain four repairs, for forty repairs per difficulty. They progress through capitals, end marks, vocabulary and grammar; the exact broken sentence stays printed. Replay is available only where an actual recording exists. The current count is defined by `starGalleryLadder` and `starGalleryLevel` in `src/utils/starGalleryRounds.js` and the live loop's `level.items`, rather than treating each level as one repair.
- **Generator and ambiguity:** `starGalleryRounds.js` supplies one valid repair per fresh tree set; `starGalleryRounds.test.js` verifies the rounds.
- **Feedback and reward:** a wrong tree names the choice and adds a specific repair hint. Score and stars follow sentences fixed.

#### Sentence Express 2.0

- **Age/reading band and construct:** developing readers reconstruct sentence order, capitals, missing words and punctuation. Train coupling is the non-target demand.
- **Controls:** Tab/Shift+Tab moves focus; Enter/Space or tap chooses cars and repairs. All primary repair, replay and continuation controls meet the 56-pixel floor and show keyboard focus.
- **Level ladder and prompt/audio:** ten stations per difficulty add engine capitals, rusty-word repairs, missing crates and caboose punctuation while preserving the full sentence goal.
- **Generator and ambiguity:** `sentenceExpressLevels.js` creates authored, uniquely solvable trains; `sentenceExpressLevels.test.js` checks level and fault integrity.
- **Feedback and reward:** a wrong part names the fault without clearing the train. Express departures, score and stars reflect completed sentence work.

#### Spell & Skate 2.0

- **Age/reading band and construct:** early to developing readers encode a spoken word with ordered graphemes, then recognise the completed word. Skating is the non-target demand.
- **Controls:** Five on-screen skating controls: forward, back, left, right and Jump / Trick, each at least 56 pixels. Arrow keys or W/A/S/D steer; forward builds speed automatically. Space/Enter shares the contextual action: ollie from the ground/ramp, grind beside a rail, pop out of a grind, or press again in the air for up to two visible spins. Extra tricks never reset gravity or grant literacy credit. Park banners have independently readable front and back faces.
- **Level ladder and prompt/audio:** ten levels per difficulty introduce single-letter spellings, digraphs, vowel teams and split digraphs before increasing movement pressure.
- **Generator and ambiguity:** `grammarGrindLevels.js` rebuilds three unique grapheme choices at every step and one correct final gate; `gameSurfaces.test.js` exercises every difficulty and repeated-error rule.
- **Feedback and reward:** the first miss teaches the contrast; a repeated miss points to the correct spelling. Score, combo and stars reflect completed word builds and recoveries.
- **Object contact:** a landing inside solid park furniture resolves the local
  overlap against all adjoining colliders. The next stationary frame must not
  reapply collision stun; movement, jumping and spelling choices remain usable.
  Motor recovery never clears earned spelling or adds a language mistake.

#### SoundKeys 2.0

- **Age/reading band and construct:** developing readers map taught sounds and graphemes into ordered word-building actions while the musical layer provides expression rather than evidence.
- **Controls:** computer keyboard, on-screen keys and supported MIDI input share the same token/control contract; focused app controls are isolated from global game keys.
- **Level ladder and prompt/audio:** curriculum-led targets keep the current build state, next action and available recorded cue visible; device input never changes the answer rule.
- **Generator and ambiguity:** the existing authored target sequence and shared input providers reject unsupported tokens and keep equivalent input sources behaviourally aligned.
- **Feedback and reward:** accepted units appear in order, specific correction preserves the target for retry, and music or animation rewards do not create literacy credit by themselves.
