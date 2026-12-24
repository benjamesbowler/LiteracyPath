# Cycle Practice

Cycle Practice is spoken, pictured practice for children learning English who
cannot yet read instructions independently. Its current runtime is
`src/components/cycle-practice/CyclePracticePage.jsx`; its curriculum and
question source is `cyclePracticeContent.js` in the same directory. It no
longer uses the Adventure Map's memory, gate, poem or confirmation mechanics.

All cycle pickers, presentations and live session labels call Cycle 27
"Word and sound review". Its stored cycle assignment remains cycle-27.

The Cycles whole-class activity for Cycles 16–20 opens on the week's long-vowel
spellings using the examples in `longVowelCycles.js`. The original whole-class
activities are available as earlier review. Assigned practice teaches each
spelling in a real word alongside cumulative review. Cycle Check samples each
taught spelling using the declared `long_vowel_spelling_identification`
construct. Cycle 16 teaches `-all` separately from Long A. Learners whose
assigned spelling list has changed start the revised practice deck with
earlier evidence and elapsed time retained. An already-started Cycle Check
keeps its original questions. Completed results and attempts waiting to save
keep their original records.

Cycles 21–24 and 26 also model the contextual spellings in
`cycleSpellingExtensions.js`. Learners hear the sound or ending and its
example word before selecting the spelling in that word. The taught core
activities and earlier review remain in the deck and check. Whole-class Cycles
offers the additional spellings as a separate option, and the worksheet studio
can generate an A4 pack for each of these five extensions.

In assigned practice for Cycles 16–24 and 26, two additional turns follow
modeled pattern recognition. Children hear a different recorded word and tap
the missing spelling in its partly written form. The complete word appears
after a correct response, or as an optional reading model if the audio fails.
These turns are supported spelling practice, are excluded from Cycle Check and
do not replace coverage of the taught spellings. Cycles 22, 23 and 26 use
`cycle-play-spelling-transfer-2026-12`. Pupils with an earlier compatible
practice pass finish it before starting a pass with transfer turns.

## Learning through play

All 27 numbered cycles use the taught sounds, patterns and words from
`elSkillsBlockCycles.js`. Full interleaved decks provide distinct learning tasks before any replay.
Every previously taught phoneme remains in the practice decks, interleaved with current sounds; only the assigned targets define Cycle Check coverage. Pictured examples rotate across the existing reviewed, recorded vocabulary rather than repeatedly using the first noun in each sound bank. Earlier taught content supplies spaced review; choices and answer positions vary. Review cycles retain all their
assigned mappings. A missing picture offers reload without recording a literacy error. Instruction playback and audio failure never lock the response controls.

| Activity | Child's action | Learning evidence |
| --- | --- | --- |
| Sound Safari | Match a heard sound, ending, or whole word to a picture | Sound discrimination or explicitly identified oral vocabulary matching |
| Letter Friends | Match a heard sound, letter case, or spoken word | Grapheme–phoneme matching, visual letter identity, or auditory word recognition |
| Rhyme Picnic | Join a pictured word to a rhyming picture | Oral rhyme recognition, with picture-name replay available |
| Word Workshop | Build a word, or fill its one missing letter | Taught-code encoding, supported partial spelling, or high-frequency word copying |
| Sound Delivery | Sort three objects into persistent sound baskets, or match a spoken word to beat dots | First/final sound or ending classification and spoken syllable counting; dragging is optional |
| Rainbow Writing | Follow a large letter trail with a finger or pointer | Supported formation practice, never independent handwriting mastery |

High-frequency words stay visible while the child learns to build them.
Each word is modeled and copied before its recognition task appears. A spoken
sentence connects the target to a meaningful pictured object. These are
supported learning opportunities and are excluded from the independent check.
A separate practiced task asks children to match a spoken high-frequency word
to its printed form without a model. This checks auditory word recognition,
not independent decoding, with a meaningful context picture.
Practice revisits earlier high-frequency words as well as the current words.
Cycle 4 introduces models and recognition for all eight words from Cycles 1–4
within the first 36 activities. Clear taught CVC words also receive spoken-word
recognition without a visible answer model. Sound Safari includes first sounds
and a smaller amount of final-sound practice. Rhyming is capped at six tasks
per deck, and spoken beat counting at four. Compound deletion, two-step word
changes and poems are absent from active practice and checks.
The child never has to hide a word, recall an interface instruction, or press a
button to check an answer, letter, or drawing.

`cyclePracticeSessionBlueprint` reports each cycle's unique tasks, response
actions, activity and construct coverage, taught/review content, and planning
allowances. These allowances size the content bank; they are not measured child
timings or enforced waits. The actual active-time gate is independent of the
estimate. Inactive, hidden and paused intervals do not satisfy it.

## Instruction and feedback

Activities open ready for input. Every question plays its short recorded instruction and exact target automatically when browser audio permission allows it. The
persistent speaker replays the same cue. For a high-frequency word, Sentence
plays the example in context and Word plays its isolated recording. A replay
of either part cannot stand in for delivery of the full cue. After the complete
cue plays, answering during Sentence or Word replay retains that evidence. If a required
recording fails, a child may still answer. Only a successful full replay before
answering restores eligibility for independent listening evidence.

Picture choices keep the complete illustration inside a white rounded card.
The illustration and its surrounding card accept the same touch.
Picture speakers name unfamiliar
objects, removing non-target vocabulary barriers. Recorded wording and the
visible caption come from `cyclePracticeAudioScripts.js` and its generated
Leda manifest. No device speech synthesis or live generation service is used.
Children can respond while narration plays, or continue if it cannot play. Replay remains available without a launch card or a listen-first gate. Actual audio delivery is retained: an early response never fabricates delivered-audio evidence or an independent listening score. Loaded pictures remain necessary for picture-based responses; a picture that fails or stalls for 15 seconds offers Reload pictures without adding an attempt or erasing accepted word parts.

Responses validate automatically. In picture, spelling and word-building
practice, a first error is saved with the pupil’s answer. The pupil works
through an example and tries a fresh question on the same skill when one is
available. The record identifies this work as supported. In word building,
the first response includes the letters the pupil placed before the error.
Pausing and resuming preserves letters already placed on an open word.
Correct responses receive spoken and visual feedback before the next turn.
Repeated taps create a single response.
Completed sorting pictures sit on a separate shelf below each sound basket,
clear of its permanent letter and speaker. In Cycle Check, an incorrect first
classification stays in the record while the shelf shows the corrected match.

Six completed activities fill a star trail. Rewards acknowledge completed
learning actions and supported effort; they do not confer assessment mastery,
change the reporting denominator, or depend on speed.

## Writing tolerance

`cycleTraceRules.js` is the single tracing rule source. The visible guide is a
wide corridor; either direction, out-of-order strokes, shortened endpoints,
wobble and several finger lifts are accepted. Coverage is checked separately
for every letter in a team. Taps and unrelated scribbles cannot complete a
letter. Partial useful ink survives a retry. Completion happens on finger
release; erasing and visual demonstrations are optional. The accessible
stroke-building alternative records its assistance. All guided tracing is
supported evidence.

## Session and results

### Teacher-led class practice

Teach → **Cycles · Class practice** opens the original cycle activity renderer
with a teacher-chosen cycle and activity. It uses `buildCyclePracticePlan` in
practice mode. The teacher can replay, retry, reveal a model, revisit a question
or move on manually. Sorting retains its completed pictures when the teacher
continues to the next object. No student session, practice clock, Cycle Check,
answer record or progress write is created. The assigned learner session below
keeps its separate timing, coverage and reporting contract. Correct answers use
green feedback with a tick and text; incorrect answers use red feedback with a
retry symbol and text, following the owner's whole-class feedback direction.

### Learner sessions

The existing teacher-assigned cycle, foreground active-practice clock,
30-minute practice minimum, pause/resume, local recovery, immutable final
payload and retry-save behavior remain in force. The teacher's safety expiry
starts at 60 minutes to leave room for active practice and the short check.
Cycle Check requires both at least 1,800 seconds of active
practice and completed coverage of every assigned sound and high-frequency word,
all six activity families, a little rhyme and syllable counting, and the cycle
applicable letter-case work. At least 36 distinct semantic
tasks must be completed. Repeated IDs, changed distractors and reshuffled answers
do not manufacture distinct tasks. Finishing the current activity then
automatically starts Cycle Check.
There is no child-facing Start Check or answer-confirmation button.

Cycle Check covers the taught sounds, high-frequency words and practiced
phonological constructs. It records one independent response per item or sorting object, then gives feedback and
moves on. Guided writing and visible-model HFW copying are not check items.
The short check fits within 24 questions. Cycle 19 checks `oo`, `ui`,
`ue` and the three assigned high-frequency words. Earlier letter-case
matching remains in practice. A review check omits a redundant question only when the remaining
questions still cover its assigned target and response construct.
The app records the check revision when a child enters the check, so a learner
resuming an older check finishes its original seeded questions.
At the handover, a new check saves a versioned snapshot of the words,
tasks and sound mappings encountered in completed practice, along with
the check seed. A different taught example can replace a familiar one only
with the same task, construct, sound position and spelling. Assigned word
recognition stays intact. Unseen inventory never counts as exposure.
Guided transfer provides no extra completion toward the 36-task minimum.

Sample version 2 can vary the spoken picture and taught distractors when
both directions of a case pair have already appeared. Matching the original
letter again keeps its semantic key and is still reported as a repeat. The
earlier version retains its original examples and distractors on resume.
Version 3 keeps all older snapshots replayable. A repeated letter case can
use a new spoken example when the practice pictures run out. A Cycle 2
builder can use *sat* after *mat* with the same four tiles. The final /z/
check can use *buzz* after *fizz*. The app names every picture in display
order on that item so a child hears the intended word for the bee.
Neither change adds a word to the practice deck or the assigned word list.
Earlier checks without a snapshot keep their original order. A newer or
unreadable snapshot is held for recovery. The on-screen teacher view
separates scored items using words from practice from another word with
the same mapping. The comparison comes from the client practice manifest.
Missing media and supported answers stay outside both score counts.

Cycle Check revision 5 excludes pictures with the same initial sound from
wrong answers, including words taught for their endings. This preserves
the order of existing sorting decks. A saved earlier check keeps its choices.
If two pictures start with the requested sound, either is accepted and the
feedback names the chosen picture. Completed responses stay unchanged.

The last response is frozen before saving; retrying a failed save resends that
same attempt. A saved result is announced only after the corresponding save
succeeds. Children see a brief completion celebration; teachers retain the
existing detailed results and support/media distinctions.

The reporting protocol remains `cycle-practice-v2`. Cycles without the new
spelling practice use `cycle-play-familiar-words-2026-10-28`. Change the activity revision when a future deck replacement makes
saved indexes or question identities incompatible. Old unfinished local sessions restart against the new deck
and retain their previous evidence locally. Frozen pending saves and completed
results remain unchanged. Sorting resumes from its recorded object responses.
The forward `cycle_practice_activity_audio_contract` migration extends the
existing saved-result validator with the new activities and required-audio rules.
Its token, ownership, duration and immutable-retry protections are unchanged.
The report retains exact question ids,
constructs, selected responses, audio-delivery evidence and support retained.
This is descriptive cycle practice, not formal Skills mastery or placement.

## Visual and access contract

The activity occupies the full available frame with compact controls, large
pictures and a short caption. Important controls retain at least 56 rendered pixels even inside the scaled child stage.
Keyboard activation reaches all tap actions; tracing has an explicit supported
keyboard alternative. Reduced motion removes decorative animation. Incorrect
and correct states use words, shape and icons as well as colour. Missing media
retains a visible replay/reload route and cannot silently turn into a text-only
question.
Finger and pen choices activate on release inside the same button, including a
small drift that a browser may otherwise mistake for scrolling. Cancellation,
lost capture, pause and lost focus discard the held gesture. Native keyboard
activation is retained and a browser's subsequent click cannot duplicate the
response. Dragging a sorting picture shows the carried object and destination.
On short landscape screens the instruction shares the top bar, and the model
and responses use a compact row. Feedback has its own footer. The complete
tracing pad and its tools remain visible together; the picture and sorting
destinations never require alternating scroll positions.

Reference properties: [Raz-Kids](https://www.raz-kids.com/main/aboutrazkids/)
provides modeled listening and self-paced child access; [Teach Your Monster to
Read](https://help.teachyourmonster.org/en/articles/5586062-what-areas-does-teach-your-monster-to-read-cover)
connects games to phonics, blending and word practice. These inform the design;
the overhaul makes no claim of measured equivalence to either platform.

## Verification

- Unit: `cyclePracticeContent`, `cyclePracticeAudio`, `cyclePracticeState`,
  `cyclePracticeReporting`, `cyclePracticeRecovery`, `cycleTraceRules`, and
  `cycleLearningDepth` tests.
- Browser: `cycle-practice-overhaul.spec.js`,
  `cycle-trace-activity.spec.js`, `cycle-practice-audio-layout.spec.js`, and
  `cycle-learning-depth.spec.js` for vocabulary and three-position completion.
- Touch and layout: `cycle-practice-touch.spec.js` exercises all 27 cycles,
  drift/cancellation, retained construction, sorting shelves, media recovery,
  every activity variant, and tablet/short-landscape geometry.
- Database: `tools/db/verifyCyclePracticeEvidence.mjs` applies all migrations in
  isolated PostgreSQL and exercises evidence validation plus all 27 actual
  cycle check payloads through the anonymous student-token boundary.
- Repository: unit suite, lint, build and repository hygiene.
- Direct visual and real recorded-audio delivery are checked in the running
  activity. Human listening quality, physical-iPad play and observed independent
  child play remain separate evidence; browser checks do not establish them.

## Varied practice and cumulative review

Cycle Practice and Adventure Map use the same authored sound-picture examples
in `src/data/cycleSoundWords.js`, reviewed CVC pictures in
`src/data/cycleWordBuildInventory.js`, and taught-letter parsing in
`src/utils/cyclePracticeVariation.js`. A changed picture, distractor or answer
position does not justify unlimited repetitions: each practice deck includes
at most three questions for the same target in the same format. Matching big
and small letters, hearing a sound, finding a picture, sorting, and tracing
remain distinct learning actions. A case-match direction appears once per
deck; retries after an error remain available as supported teaching.

The S/T cycle includes both Ss and Tt and revisits Aa and Mm. Every subsequent
cycle retains the previously taught targets in its eligible practice games.
New letter forms and earlier review appear in the opening activities. Map
letter grids include a letter on one board only, with at most three instances
of either case to find; the first cycle no longer offers the same grid under
two station names. Mixed Cycle Quests focus on sound and word recognition,
retaining the assigned targets and earlier review without compulsory rhyme,
compound or memory questions.

A fresh Cycle Practice session saves its own random seed. Reload continues the
same question; a new session or completed-deck replay selects and orders fresh
examples. The full authored inventory remains the authority for completed
coverage, so selecting a different replay cannot erase earlier work. Both
practice and Cycle Check exclude the programme's rejected basic picture labels
in `CYCLE_PICTURE_WORD_HOLDOUTS`, including vulture, narwhal, quiver and
thimble. The shared filter applies to targets and every distractor. Sorting
inventories are constructed in a stable order before seeded replay selection,
so every replay remains represented in the readiness coverage inventory.
Check selection is deterministic
for its seed and retains focus coverage, independent HFW recognition and the
existing evidence contract. Practice planning allowances are estimates, not
measured child playtime.

## Content depth and transfer

Every cycle now contains explicit heard-word-to-picture vocabulary practice,
using the same reviewed picture and recorded-word authorities. Same-sound
picture alternatives require attention to the whole word. Replaying a choice's
name records picture-name support. No target picture or printed answer appears
above those choices.

Reviewed CVC words also offer one missing initial, medial or final letter.
Medial-vowel contrasts start only when at least two vowels have been taught.
The two supplied letters remain visible after an error, and one correct tap
completes the item. This is partial-spelling practice, with that support retained;
it does not become independent whole-word encoding or enter Cycle Check.
Heard-word recognition prefers taught words differing in one sound or letter
position, rather than unrelated first-letter foils.

Seeded replay takes successive windows through each sound/format's example
bank before reusing an example. The three-per-format cap, low rhyme/beat share,
opening coverage, 30-minute requirement and short independent check remain.
Final-sound classification explicitly handles silent letters and accent
alternatives; /kw/ contains initial /k/ and /ks/ contains final /s/, so those
pictures cannot become false-negative distractors. X is labelled an ending
chunk, not a single final phoneme.
