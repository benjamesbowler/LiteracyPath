# Learn Letters

The round plan in `src/policy/letterPractice.js` owns the programme. All 26
letters have five saved rounds with three activities each: 130 rounds and 390
activity stages, five times the former 26 lessons and 78 stages. Rounds two
through five also require 72 correct practice responses per letter (1,872
across the alphabet). This is a content-volume guarantee; elapsed classroom
time depends on the child and has not been measured for the expanded version.

| Round | Tracing | Other activities |
| --- | --- | --- |
| Meet the letter | Uppercase | Original word listening and sound-picture matching |
| Little letters | Lowercase | Spoken-word picture choices and upper/lowercase pairs |
| Sound detective | Uppercase | Heard-sound letter choices and printed word beginnings/endings |
| Letter explorer | Lowercase | Picture choices and mixed practice |
| Letter champion | Uppercase | Two longer mixed activities |

The existing authored letter stroke bank supplies both cases. Each subpath
must meet the existing tracing coverage rule; a single tap cannot complete a
trace. The keyboard/switch stroke alternative remains available.

`src/data/letterPractice.js` builds choices from the active phonics lessons
and recorded audio. It varies target order and distractors on replay, keeps
saved seeds stable on resume, and mixes in letters the child has already
practised. X word tasks match its authored ending contract. C and K cannot
oppose each other in a heard /k/ question. Printed-word activities are named
as printed matching rather than independent sound identification.

New mixed sets alternate which letter is under review across the four
skills. Each eight-question set includes each skill on the chosen letter
and a previously practised letter when one is available. A saved deck keeps
its seed, review list and original schedule. A newer unsupported schedule
must stay untouched. The two recorded Q examples, queen and quilt, provide
supported practice only.

Directions start automatically, can be replayed, and never lock answer input.
After an error, the first answer stays saved. A visible worked example leads
to a fresh practice question, then returns to the original round. **Back to
question** reviews the saved answer; **Learn together** returns to the model.
Review never reopens the original choices or changes its evidence. Unavailable
audio offers a visible target and replay. These are supported practice
completions, not independent assessment or mastery evidence.

Letters has a scoped responsive practice board: large Andika letter choices,
complete picture choices, compact replay and one lesson scroll region. The
model and continuation stay above the persistent navigation; short screens
can scroll within the lesson without losing their place. Verification includes
all four choice modes and the wrong-answer/review/model/transfer/next-question
loop in `tests/release/letters-practice-fit.spec.js`.
The first round's printed picture matching uses the same board and review
controls; completing its model moves to the next authored word. Its original
answer and supported-practice status remain unchanged.

`src/utils/letterPracticeProgress.js` derives the five-round status from the
existing immutable phonics completion records. Old completed letters retain
one round of credit; repeated old events never become five rounds. New rounds
require three distinct step records. Letter completion on the picker and Home
requires all five distinct rounds. Existing Word Workshop prerequisites still
recognise the child's original taught-letter progress.

Completed rounds use the existing local/cloud progress queue. A learner-scoped
local checkpoint saves finished steps, question answers, and the practice seed
between rounds; partial tracing restarts its current stroke activity. Local
checkpoints participate in learner reset and privacy cleanup. Completing a
round provides the next round and a return to the letter picker.

## Word Workshop

The ten freely selectable families cover all five short vowels. The initial
29 words include net, wet and jet, then hen, pen and ten. On a return to a
completed family, children also hear and build run, vet or den in their
respective families. Pin and pen use the other vowel as a choice only after
both families have been completed. Existing checkpoints keep their original
words and tiles when the learner returns.

During construction, a missed sound leaves the correct prefix in place.
The first response stays in the record after a successful correction.
A failed recording can be replayed or the learner can continue with support.
Word Magic changes one sound at a time. Listening, building and changing
words all count as practice.

## Verification

`tests/unit/letterPractice.test.js` covers all letters, media,
volume, choice validity, replay and progress compatibility.
`tests/release/learn-letters-depth.spec.js` exercises the complete journey,
resume, errors, audio failure, pointer tracing, and tablet/phone rendering.
Run these alongside the applicable task gates and existing phonics regression.

`tests/unit/cvcWordFamilies.test.js` checks the authored units, return words
and vowel contrasts. `tests/release/cvc-progression-recovery.spec.js` checks
the short-e journey, recording playback, recovery and supported evidence.
