# Adventure Map games

Current product contract, 2 October 2026. Scope: the child Adventure Map,
its practice stations and Cycle Quest across all 27 cycles. This implements the
product owner's requested simple, spoken, picture-supported games and replaces
the retired distinct-mechanics design and implementation plan.

## Map front door

The current front door fills the shell’s available viewport with an overhead
illustrated atlas. Meadow Farm, Dinosaur Valley and Moonwood each retain their
nine existing cycle identities, landmark names and progress states. There is
one continuation button. A teacher assignment comes first, then an accessible
interrupted visit, then the next unearned cycle. Inspecting another place
preserves progression and the classroom lock.
Sample access keeps each entitled cycle at its authored landmark. Finishing
the sample leads back to Home. Finishing the full map offers More Word Match.

Place buttons show information on mouse hover, keyboard focus/activation or a
native touch tap. Escape, the close button and an outside pointer dismiss the
information box. On compact screens the atlas pans within its own bounded
scroll area, initially placing the current stop above the floating controls.
Touch-to-mouse hover cannot move a centered marker out from under the finger.
Reduced motion keeps the same usable controls and artwork.

The decorative Guide stays beside the current placed stop. Its measured
position avoids every numbered control, destination label and fixed map
overlay, including after compact panning and resizing. Numbered controls
remain above decoration. Guide placement never changes the authored route
coordinates, landmark names, progress eligibility or continuation action.

`src/data/adventureMapAtlas.js` owns the version3 artwork, coordinates and
details. `src/data/mapStops.js` shares that geometry with the admin editor and
Cycle Quest. Both aspect ratios show the same27place names in the same order,
using six registered clean cartoon maps. Version3 configuration/cache keys
prevent earlier coordinates from being applied to the new pixels. No hosted
configuration or progress schema was changed. Current native sources, prompts,
references, dimensions and hashes are in
`source-art/maps/clean-cartoon/manifest.json`; rebuild with
`node tools/buildAdventureMapArt.mjs --check`. The earlier design manifest is
historical generation provenance only.

The nine illustrated practice games in the Arcade are a separate surface;
their current contract is `docs/design/PHONICS_PRACTICE_OVERHAUL.md`.

## Child experience

The child hears one short direction, makes the learning decision directly and
gets immediate feedback. A correct response moves on automatically. An incorrect
response gives a supported retry; it never requires a separate Check, Open,
Hide, Reveal or Run button. Matching pairs and searches keep completed finds.
Every activity has a visible Listen control, short written direction, large
response targets, progress and a Stop action.

| Game | Learning action | Active mechanic |
| --- | --- | --- |
| Letter Match | Match the upper-case letter to its lower-case partner, or the reverse. | `letterPair` |
| Sound Match | Hear a sound and tap its letter or letter team. | `soundChoice` |
| Picture Sounds | Match a first sound, final sound, ending chunk or heard whole word to a picture. | `sceneHunt` |
| Word Match | Hear a taught sight word or reviewed CVC word and tap its printed form, interleaved with short word-pair boards. | `sightWordChoice`, `wordMemory` |
| Letter Find | Find every requested big and small letter in a mixed grid. | `letterGrid` |
| Missing Letters | Complete the first, middle or final letter of a pictured, spoken CVC word. | `missingLetter` |
| Rhyme Time | Choose two pictured words that rhyme. | `rhymePair` |
| Picture Words | Hear two pictured word parts and choose the compound word they make. | `compoundPicture` |
| Picture Search | Find all matching initial-sound objects in a large illustrated scene. | `pictureSearch` |

The familiar letter, picture, card and word objects are the play medium. The
world art supplies setting, while warm opaque boards protect letter and picture
legibility. Card turns, retained check marks, specific feedback and short success
effects communicate the result; colour alone does not. Non-essential motion
respects reduced motion. Pointer, touch and keyboard use the same buttons;
there are no drag, timing, steering or typing requirements.

## Short visits and recovery

`buildStationRounds` supplies the complete inventory. New practice visits
sample up to eight boards through `buildStationVisit`. Cycle Quest retains
the complete check. Existing interrupted boards retain their full order,
seed, response, teaching state and progress, including when the learner
opens an extra game. An unsupported saved version must stay untouched.

The main route covers visual letter recognition, heard sounds, pictured
sounds and printed words. Either Letter Match or Letter Find can satisfy
the visual stop. Later combined stations cover the same route through
Pattern, Chain, Spell and Hunt. Completed stops count toward the route.
Extras retain their rewards. The locked check names a remaining stop.
Previously earned stars and older four-game unlocks remain valid.

Practice looks back over the three most recent available cycle checks.
A difficulty on two recorded checks takes priority over a single miss.
An independent success on that same task and target retires the suggestion.
Picture recognition cannot clear a print or sound-to-letter difficulty.
Supported attempts may suggest practice. Only distinct dated misses from
verified map checks trigger a teacher follow-up with another-day guidance. When the child confuses b and w, Sound Match offers
the pair if both have been taught and Picture Sounds prioritises a matching
initial sound when available. The check and its stars remain separate from
these practice opportunities. A child can choose another game at any time.
On an unlocked Letter Match finish, an optional shortcut uses a matched
letter in a taught Missing Letters word or a Picture Sounds example.
Held visits, the normal next station and Stop for now remain available.

Home uses the same map continuation. Daily book and Arcade choices stay
with the learner for the day while still eligible. An interrupted book
comes first. A targeted suggestion requires confirmed printed vocabulary,
the taught cycles and full access. A sound match must also appear in a
regular word at the relevant position in an eligible decodable text. When no eligible match exists Home
offers book choice. A completed shelf does not establish a reading level.

## Curriculum and evidence

- Printed phonics choices and CVC words use code taught by the selected cycle.
  Cycle 1 offers Letter Find once and omits Missing Letters until a CVC word
  is taught. Older Cycle 1 `build` links still open Letter Find. The shared
  picture pool retains the programme's exclusions for ambiguous or unsuitable
  basic picture labels, including unfamiliar names such as vulture, narwhal,
  quiver and thimble. The shared filter covers targets and every picture
  distractor; the existing spoken, illustrated yawn example keeps Y
  picture review available alongside yo-yo. CVC pictures are pinned to reviewed,
  text-free artwork so they do not
  print the answer. A containing letter does not establish a word's initial
  sound; a consonant cluster containing the target sound cannot be a wrong
  initial-sound choice.
- Sight words follow the separately taught high-frequency-word strand. Matching
  a sight word does not prove mastery of all phonics patterns inside it. The
  pronoun I keeps its correct capital form on matching cards.
- Rhymes are authored sound families, not guesses from final spelling. Rhyme
  and compound vocabulary is pictured and spoken; its richer vocabulary does
  not become independent decoding evidence.
- Rhyming is an optional three-question game with positive instructions only.
  Picture Words is also optional. Automatic station progression follows the
  core sound, letter and word games; it does not require either side activity.
  There are no poem or negative-rhyme questions. Picture Words uses the current
  `compound` station ID; old `poem` links open that same compound-word game.
  Saved completion under the old ID is retained without restoring poem content.
- New levels practise both cases of the new letters and retain earlier taught
  targets in eligible games. Cycle 2 introduces Tt/Ss and reviews Aa/Mm. Current
  targets and earlier review are interleaved early; a long bank does not push
  new letters to the end. Letter Match includes both cases in its inventory.
  Each letter occurs on one search grid, at most three times in either case.
- Choices, examples, rhyme families and compound targets vary under a recorded
  run seed. The same target and activity format appears at most three times
  per outing. Changed pictures or answer slots do not bypass that limit. Hidden
  cards have opaque identifiers and do not expose their word in the accessible
  name until turned over. Opening the station menu does not consume the play
  seed or repeatedly build all of the games.
- A search completes only after every matching object or letter is found.
  Wrong choices record misses; already found targets remain. A card cannot
  pair with itself and mismatches turn back over automatically.
- Cycle Quest focuses on sound and word recognition, retaining assigned targets
  plus earlier review without compulsory rhyme, compound or memory rounds.
  Cycles 1–4 revisit every taught high-frequency word and phonics target. Cycle 4
  therefore includes all eight words and eight sounds. The Word Match inventory
  offers two recognition opportunities per word and two short matching boards.
  Later cycles retain current targets and rotating earlier words. Cycles 25–27
  include sound teams and endings in Sound and Letter Match as well as letter grids.
  Cycles 16–20 follow the shared A, I, O, U and E long-vowel lessons. Vowel
  Spellings asks which letters spell the sound in a recorded and printed word.
  Long Vowel Pictures asks learners to hear the vowel anywhere in the picture
  word. The station opens with the current vowel and mixes in a spoken word,
  a final phoneme, an ending chunk and beginning sounds with only one eligible picture
  (such as short u in umbrella). Picture Search reviews the other beginning
  sounds. Word Match uses recorded long-vowel words alongside earlier reading
  practice. The mixed Cycle Quest visits every spelling in the current lesson
  alongside its sight words and cumulative review.
  Sound Match also uses recorded and printed words for the supplemental
  spellings in Cycles 21–24. Children identify vowel spellings in Cycles
  21, 22 and 24 and the ending in Cycle 23. Sound and Letter Match in Cycle
  26 applies the same ending activity to -tion. These rounds join Cycle Quest
  alongside the existing sound, spelling and sight-word targets.
  First-attempt evidence and support remain separate from eventual completion.
- Scores and stars remain practice evidence. This surface does not set EL
  placement, formal Secure judgements or oral-reading fluency.

Exact teacher cycle assignments are retained. Ordinary map progression, saved stars,
learner identity and the classroom lock remain in the existing progress and
session systems. A first visit starts with the current progress schema so its
first earned star and completed station survive saving and reload. An unfinished station resumes its saved boards in their original order.
Reopening a completed station keeps its earlier responses and records the new
run separately. The latest completed Cycle Quest retains the exact item, target, response, format and
support in its existing progress document. An initial error is retained after
a correct retry; legacy progress without item evidence is not reconstructed
from today's question bank. No progress reset or new service is introduced.

## Recorded directions

When two recordings are available, the speech bubble sits beside the
instruction and repeats the complete direction and cue. In Letter Match the
speaker beside the model names just that letter. The name remains available
while the teaching example is open. Replaying either control retains focus,
the original answer and the current board.

`adventureRoundAudio.js` defines one current instruction plan per mechanic.
The instruction plays automatically on entry and on the next question, and
Listen repeats it. Initial autoplay rejection retries on the next gesture;
controls stay usable. Spoken instructions remain independent of music settings.
Rhyme and compound choices have recorded names. Hidden word cards are named
only after being turned over. Audio-required independent evidence depends on
actual completed target playback, without delaying input.

The retired generator applied a fade-out from time zero, making 23 referenced
recordings effectively silent while browser play events still succeeded. The
generator now fades the actual end, checks decoded signal levels and emits new
filenames for the repaired directions so cached silent files cannot persist.
`generateAdventureMapInstructionAudio.mjs --check` and the instruction-audio
unit tests check the current recordings; browser tests use actual media decoding
and playback as well as interruption/replay checks. Browser speech is not a
fallback for phonemes or instructions.

## Current sources and verification

- Rounds and media: `src/components/elQuest/elQuestEngine.js`; shared reviewed
  CVC pictures: `src/data/cycleWordBuildInventory.js`.
- Shared sound examples: `src/data/cycleSoundWords.js`; taught-letter parsing
  and repetition limits: `src/utils/cyclePracticeVariation.js`.
- Render selection: `src/components/elQuest/mechanics/adventureMechanics.jsx`.
- Responses: `CodeMechanics.jsx`, `SimpleMechanics.jsx` and their pure state modules.
- Evidence/coaching: `src/components/elQuest/adventureRunState.js`.
- Child layout: `AdventureRoundFrame.jsx` and `src/styles/adventure-simple-games.css`.
- Unit coverage: Adventure Map code, simple-state, registry, curriculum, instruction
  audio, Cycle Quest, run state, progress and focus-lock suites.
- Browser coverage: Adventure Map distinct mechanics, recovery, simple layouts,
  spoken instructions, cumulative review/replay, responsive letter choices and
  session-lock suites.

Automated rules, actual browser play, visual review, native audio signal/playback,
hosted delivery, human listening, physical-device use and child observation are
different evidence classes. A browser-sized iPad view is not a physical iPad or
classroom observation. The current beta follows the Game Design Bible and
continuous-QA policy; no unknown manual evidence is presented as a pass.

## Content depth and transfer

Picture Sounds now separates first sounds, final phonemes, ending chunks and
whole-word vocabulary into explicitly labelled tasks. Its oral vocabulary is
pictured and recorded; it does not introduce untaught decoding. Naming an
answer picture is retained as support. The station remains available in
Cycles 25–27 so later review also includes vocabulary and final-sound transfer.
Shared pronunciation exceptions exclude false-negative silent-letter and
accent-dependent alternatives. X's /ks/ ending is a chunk; its final /s/ and
qu's initial /k/ are overlaps for distractor exclusion, not equivalent units.

Missing Letters draws from all 38 reviewed CVC words when their code is taught.
Each word offers initial, medial and final positions, with a maximum of four
words and 12 decisions in an outing. A medial contrast requires two taught
vowels. Given letters are retained in the evidence context: a first unprompted
choice can be independent single-letter completion, never free whole-word
encoding. Actual hints and repeated attempts remain supported.
Word Match adds up to six heard-CVC-to-print decisions, choosing the closest
available taught sound/letter contrast; the existing sight-word strand remains
separate and the full check is bounded at 33 rounds. First/middle/last coaching
and vocabulary feedback describe the actual task. No confirmation controls,
new placement rules or compulsory optional wordplay are introduced.

`cycleLearningDepth.test.js` verifies these families across all 27 cycles;
`cycle-learning-depth.spec.js` exercises touch retry and automatic advancement
in both tablet orientations. Browser audio doubles establish delivery-state
behaviour, not human listening quality or physical-device performance.
