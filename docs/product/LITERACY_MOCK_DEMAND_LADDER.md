# Adaptive Literacy Test: actual task demand

## V18 follow-up

V18 retains the V17 pacing and adds a stop before a fourth consecutive
independent miss on one operation at the same step above the floor.
The report keeps the actual observations and describes teacher follow-up.
It awards no lower-step success, placement or mastery. The writing edits
test the boundary from the other side by locating the first word of the
second thought. The child must keep any dependent clause with its main clause.

Within vocabulary band 2, the V17 and V18 selectors prefer a level 1
comparison or picture sort before a three-pair reading match until the
learner independently relates word meanings correctly. The offline pool
retains a starter comparison where available. This preference breaks ties
within the requested band and leaves the anchor and stop rules unchanged.

## Area returns in V17

The V16 estimate still guides the whole sitting. Two independent misses
in the same area cap the next task there at the last anchor where reachable.
Two successes set a preferred minimum. A later return to a difficult area
can require an easier intervening task. The router works back from upcoming
slots on the current schedule, preserving the two-point movement limit.
The first task in a pair must be able to lead into the next area on its
own because a stop decision can remove the second task. At the five-letter
limit, evaluate the demand for Print before applying the cross-area movement
limit. A harder neighbouring task alone cannot unlock navigation.
A new independent answer can change this plan. Help, familiar tasks and
skips never count toward a streak. The estimate and transition tasks do
not assign a level to any other area. Reports still need direct evidence.

## Pace across the sitting — V16

The test starts at Starter and uses the eight-area schedule below, with paired
questions and a rotating opening area. The question limit is 15, 25, or 40.
Each area has its own reporting and stopping evidence.

The router starts its challenge estimate at the opening item's anchor and
updates it using the sitting's independent answers in order. A correct answer
raises the estimate and an incorrect one lowers it. Each update is typically
three eighths of an anchor point and ranges from one to five eighths. A success
above the current estimate or an error below it carries more weight. A single
answer can leave the next question at the same demand. Help, familiarity, and
skips leave the estimate in place. A failed media file uses exact-task repair
and spends no answer slot.

The next scheduled area selects the anchor closest to the estimate, within two
anchor points of the last question shown. Ties favor less movement, then the
lower anchor. The router retains the estimate across different areas even when
their ladders have gaps. The browser and database replay the same history,
including later support classifications, while keeping a question already on
screen. The estimate is internal. Reports show the actual tasks and independent
responses in each area. After five distinct letter-name or case tasks, Print
can continue with a navigation task when the pooled estimate reaches that demand.

The 2024–2025 NWEA technical report describes updating a student's ability
estimate across a test and using it alongside content requirements to select
items. The Literacy Guide estimate and pace settings are local design choices
on the authored scale below. A classroom response study would be needed to
calibrate item difficulty and assess how the pacing performs across learners.
[NWEA technical report, chapter 6](https://www.nwea.org/uploads/MAP-Growth-Technical-Report-2025.pdf#page=51)

## Reviewed questions and cross-skill anchors — V15 onward

The selector compares what the child must do after seeing or hearing the available clues. The shared editorial anchors below locate the tasks in each area's own sequence, from the entry task on the left to its ceiling on the right. They preserve distinctions that a fraction of a ladder misses. For example, tracking one letter in a printed word requires less independent work than spelling a whole dictated CVC word. Correct spelling can therefore lead to navigating a sentence boundary. An error on that same spelling can lead to finding a letter.

| Area | Anchors in local band order |
| --- | --- |
| Sounds in words | 0, 1, 2, 3, 5, 8 |
| Phonics | 0, 2, 3, 4, 5, 6, 8 |
| Print | 0, 1, 2, 4, 6 |
| Vocabulary | 0, 1, 2, 4, 6, 8 |
| Listening | 0, 1, 2, 4, 5, 6, 8 |
| Language | 0, 1, 2, 4, 6, 8 |
| Reading | 0, 1, 2, 4, 5, 6, 8 |
| Writing | 0, 1, 3, 4, 6, 8 |

V15 moves to the nearest strictly higher or lower anchor after each independent correct or incorrect answer. A supported, familiar or unscored answer holds the challenge of the first such question in that run. Each new area selects its closest task to that same anchor until independent evidence resumes. At an endpoint the next task can remain at that demand. Following a run of successes, the scheduler samples print before the child outgrows its strongest navigation task. When the next scheduled print question would lower the challenge, it draws from the other unfinished areas. After the available challenging areas are finished, a sitting may end before its selected maximum. Each report still describes only the areas and tasks actually answered.

The shared anchors are an editorial comparison of the stated literacy operations. Actual response difficulty varies with the learner. Establishing item difficulty on a common measurement scale would require learner response data and calibration.

## Earlier V14 sittings

V14 uses the same eight authored ladders through Teach and pupil devices. New mixed sittings use the `continuous-v1` routing policy. The first question starts at Starter. After each fresh independent answer, the next question moves one available step in the appropriate direction, even when the area changes. Pairs rotate across all eight areas, with the starting area set by the session. The sitting has a maximum of 15, 25 or 40 questions. Area-specific evidence and early stopping still govern reporting. [Current session contract](LITERACY_MOCK_SESSIONS.md)

Each area's ladder runs from zero to its authored ceiling. To move between areas, take the position of the question just answered on its ladder. Following independent success, choose the first destination step strictly above that position. Following an independent error, choose the first strictly below. At either endpoint, keep the endpoint when the requested direction has no further step. Following a supported, familiar or unscored response, use the nearest destination step, rounding an exact midpoint upward. For example, after a correct phonics question at step 2 of 6, move to print step 2 of 4. After an incorrect answer to the same phonics question, move to print step 1 of 4. These fractions order the available tasks for routing. A teacher report draws evidence for print only from actual print responses.

Earlier V14 assignments use the original paired-area policy. Each area starts at Starter and adjusts on the next visit to that area.

The device reserves fresh questions and media for several possible paths. If the usual set of future placeholders would exhaust a word or passage family, the device can reserve a different step in the same area for a future slot. Before a question is shown or scored, the actual demand must match the learner's answers. If no fresh item at that demand is available, saved responses are retained and the test reports the capacity limit.

## Historical starting and progression rules

V13 sittings use **V13 / areas-v6** after the teacher availability probe confirms
the current catalogue and session status RPC. During rollout, the client can
prepare V12 with its original schedule. This standard supplements the
[session contract](LITERACY_MOCK_SESSIONS.md) and
[Question Design Bible](../content/QUESTION_DESIGN_BIBLE.md).
`src/policy/literacyMockDemandV12.js` defines the literal classification
inherited by V13, and `src/policy/literacyMockProgressionV11.js` defines the
independent observations needed for progression. V13 inherits V12's reviewed
beginner vocabulary and four-choice operations with its own scored catalogue.

Every area begins independently at **First steps (0)**. Three consecutive fresh
independent correct answers are required to leave First steps; two are required
at every later demand. Two consecutive errors lower one demand. Single outcomes
hold; help and familiarity break the success streak. No answer changes another
area's route, and no route step jumps over a demand. A repeated success is an
observation of the named operation, not a calibrated learner level or mastery.
The table specifies what changes in the task, rather than the source's numeric
level. A new topic, a longer direction, an extra example of the same operation,
or a later word-list position is insufficient to promote an item.

| Area | First steps → Starter | Subsequent demands, in order |
| --- | --- | --- |
| Sounds in words | Compare familiar spoken initial sounds → compare final phonemes of recorded words, without letters | Compare spoken rimes → isolate the internal vowel across spoken words → blend three separately recorded phonemes → add, delete or substitute a phoneme |
| Phonics | Recognize a short familiar spoken word in print → discriminate complete CVC words | Construct a three-phoneme CVC word → construct a regular four-phoneme consonant blend → construct a five-letter split-vowel word retaining four phonemes and rejecting spare letters → construct five phonemes including a vowel team with spare graphemes → construct at least six phonemes across compound parts or a morpheme extension, retaining vowel teams and rejecting spare graphemes |
| Print | Match a recorded letter name → match capital and lowercase forms | Locate a letter within a word → locate a word within a sentence → navigate a line/sentence boundary or distinguish multiple complete sentences |
| Vocabulary | Distinguish pictures across broad categories → distinguish closely related objects | Relate word meanings → interpret one contextual occurrence → apply an affix against same-root alternatives → resolve competing true senses or correctly/incorrectly used occurrences of the same spelling |
| Listening | Identify one recorded word → identify a referent in a recorded sentence | Retrieve one explicit detail → resolve two before/after links when mention order conflicts → integrate two functions/stages against true partial accounts → infer a lesson from one mistake and repair → integrate two episodes, rejecting lessons true of only one |
| Language | Identify a pictured action against an object → distinguish it from other actions | Classify an individual word/form → interpret one clause → resolve a relationship across two clauses → retain quantification, negation or temporal scope when comparing restatements |
| Reading | Match a picture to a word with a distinct initial → decode a complete CVC word against close alternatives | Read and retrieve one detail → resolve two before/after links when mention order conflicts → integrate two functions/stages against true partial accounts → infer a lesson from one mistake and repair → integrate two episodes, rejecting lessons true of only one |
| Writing | Recognize a capitalised name → apply sentence-initial capitalisation | Construct/recognize one complete simple thought → separate two complete thoughts → organize three complete events → retain a dependent clause with its main clause or edit paragraph relevance |

These are authored curricular demands. Operations within an area have explicit
additional requirements; they are not interchangeable evidence of mastery.
The route is not an empirically calibrated item-response scale, and it cannot
guarantee that every child finds every task in a higher band harder. Reports
therefore retain area-specific accuracy, the actual sampled tasks and demand,
without RIT, percentile, grade-equivalence or an overall literacy level.

## V13 short-route scheduling and offline reserve

Each pass offers one question per unfinished area. The starting area rotates
between sittings using the session identifier, so the last area varies when
the question cap ends a pass. Early stopping releases the remaining slots
to unfinished areas. The browser and database preserve the answered prefix
and the current shown question through ordinary adaptation.

| Question cap | All-correct path |
| --- | --- |
| 15 | First Steps entry snapshot. Seven areas receive two questions and one area receives one. |
| 25 | Three First Steps questions in all eight areas, then one Starter question in the first area. |
| 40 | Three First Steps and two Starter questions in every area. |

An uneven response pattern can reach deeper demands where other areas finish
early. The same independent thresholds apply at every length. A question-cap
stop is unconfirmed. The V13 client reserves only demands reachable under the
selected cap and retains media alternatives matching the construct, access
conditions and source level where available. A required media failure has its
own unscored record and leaves the response slot available for a fresh exact-task
replacement. Earlier sittings retain their versioned schedule.

`20261122090000_literacy_mock_short_routing_v13.sql` adds the V13 schedule,
versioned preparation and readiness RPCs. The client and database coverage in
`literacyMockBalancedV13.test.js` and `literacyMockBalancedV13Sql.test.js` check
the rotating opening, uneven profiles, cap handling, exact media repair and
five fresh 40-question retakes with the V13 practice partition.

## Repeated observations and bounded length, V11 onward

An area ends after two independent correct ceiling observations, two independent
incorrect floor observations, or repeated lower success and two errors at the
next demand **followed by a fresh lower correct recheck**. The lower success
threshold is three at First steps and two elsewhere. Two consecutive supported,
familiar or unscored answers at the same demand stop that area unconfirmed.
Media failures spend no answer slot and exact-task repair retains demand.

Area budgets are sounds **15**, phonics **17**, print **13**, vocabulary **15**,
listening **17**, language **15**, reading **17**, writing **15**: **124 at most**.
The historical full-length all-correct path uses **108** answers and the
all-incorrect path uses **16**. A budget stop is unconfirmed. Print permits up
to five distinct lower-letter targets and a reversal there may stop unconfirmed
before a fresh lower recheck. The immutable shown/answered prefix and canonical
late-help rules below remain.

Every current `choice` item has exactly four distinct choices with one key and
three diagnostic distractors. Familiar relations such as **win–lose** use
simple alternatives such as **win–play, win–try, win–score**; difficult synonym
foils are removed. Corrected versions retain old semantic families, including
reverse forms of the same relation. New CVC, everyday pictured/spoken, action and name-capitalization banks
supply genuine new targets; cross-area variants share one semantic family.
Introductory directions say “word you hear” and “last sound”. Name-case
directions require exactly one initial capital, so an all-capital distractor
cannot also satisfy the instruction. Blocked artwork is excluded, including
the former table illustration and the unsafe bud reading candidate.

`literacyMockRetakesV12.test.js` exercises five same-child sittings for correct,
incorrect, reversal, alternating and uneven patterns at three seeds, with real
media, exact selected values, global freshness and offline byte/asset bounds.
A prolonged assisted First-steps path must also fit the retained offline pool.
`literacyMockPublicationV12Sql.test.js` verifies the forward publication; the
unchanged `literacyMockPublicationV11Sql.test.js` verifies canonical delivery,
retry receipts, late help, denied stale higher questions and teacher evidence.
Browser coverage must exercise complete child paths, reports, actual audio
ended/playing timing and four visible response controls.

Generate the new publication with `tools/generateBeginnerVocabularyQuarantine.mjs`
and `tools/generateLiteracyMockV12.mjs`. Apply the forward vocabulary review,
V12 schema and V12 catalogue migrations in timestamp order; the current RPC is
`teacher_prepare_literacy_mock_session_v12`. The original V11 generator,
migrations and RPC retain their historical contracts. These files and passing
local gates do not imply hosted application or physical-iPad acceptance.

## Historical V10 sound-demand safeguards

The V10 publication retains the historical boundary algorithm below and supplies 40
literal sound transformations. Each has three transformed options with the same
changed edge and phoneme count, plus the unchanged source word. Neither the new
edge, a matching source rime, nor a longest/shortest choice identifies the key.
The reviewed operation and retained source sounds must be combined. Operand
phonemes, exact recordings and semantic exposure identities are source data.

Four one-position blending comparisons and one middle-vowel comparison solvable
from its initial sound are excluded. The remaining blend contrasts require more
than one recorded position. Exact contextual withdrawals preserve historical
publications and original answers; V9's reduced ceiling stock no longer supports
its former five-retake expectation. V10 must pass that contract with actual
media and valid selected answers, without eligibility overrides.

Generate the historical V10 forward schema/catalogue with `tools/generateLiteracyMockV10.mjs`.
Apply `20261016184804_literacy_mock_boundary_v10.sql` before
`20261016184807_literacy_mock_catalogue_v10.sql`.
`teacher_prepare_literacy_mock_session_v10` prepares V10 sittings.
Previous preparation RPCs and every original publication remain available for
versioned retries; rejected source material is never readmitted for capacity.

## V9 repeated observations and bounded length

`src/policy/literacyMockBoundaryV9.js` is the shared policy authority. An area
finishes after two independent correct ceiling observations, two independent
incorrect floor observations, or at least two correct at one demand and two
incorrect at the immediately higher demand. These are repeated observations of
the named operations, not calibrated ability, mastery or evidence about every
unsampled skill. Reports retain exact tasks, outcomes and the stopping reason.

Two consecutive supported, familiar or otherwise non-independent answer slots
at the same demand finish that area **unconfirmed**, for an independent teacher
follow-up. They do not count as errors or confirmations. Media failures spend
no answer slot; repair retains the failed task and demand.

Maximum question budgets are sounds 8, phonics 9, print 8, vocabulary 8,
listening 9, language 8, reading 9 and writing 8: **67 at most**. Evidence can
finish areas earlier. The deterministic all-correct path has 58 answers and
the all-incorrect path 16, both complete across all eight areas. An early floor
slip can recover to two ceiling observations within the budget. Unresolved
patterns reaching a budget stay explicitly unconfirmed.

Print encounters at most five distinct letter-name/case targets per sitting;
if another lower-letter task would exceed that bound, stop unconfirmed. This
preserves five fresh retakes within the finite alphabet. Upper print work can
continue within its eight-question budget. Offline packs reserve six letters'
alternative name/case tasks, while every actual selection remains distinct.

Only unseen future slots can change. The response prefix and shown current
question stay frozen. Late answer assistance can remove a confirmation and
restore unused bounded slots while the run is active; it cannot reopen a
completed run. The server derives schedule, bands and stops from canonical
items and effective server-scored responses, not a child's confirmation claim.

V9 excludes the printed-vowel sounds substitution, capitalization-cued boundary
versions, unreviewed scope paraphrases, two accent-sensitive medial comparisons,
and the blocked table illustration. New oral, scope, boundary, construction,
action, first-word and paired comprehension sources supply actual replacements
and fresh retake stock. Starter listening passages are hidden in V9 snapshots.

Generate the forward schema/catalogue with `tools/generateLiteracyMockV9.mjs`.
Apply `20261016141521_literacy_mock_boundary_v9.sql` before
`20261016141524_literacy_mock_catalogue_v9.sql`. `teacher_prepare_literacy_mock_session_v9`
prepares new sittings; previous version RPCs and immutable publications remain.
The V9 regressions cover stopping, late help, same-task repair, receipt
replay, access denial and teacher reporting. The reduced valid V9 ceiling pool
now fails closed on further correct-path retakes; V11 owns the current
five-retake contract. The general
question-policy gate now audits the current adaptive bank explicitly.

## Admission rules and evidence

- The current route ignores the source `level` when classifying demand. Its published
  `adaptiveDemand` records the operation and required additional work.
- Simple initial-sound comparisons cannot enter the top sounds band. The
  highest rung requires an actual speech-sound transformation. Basic vowel
  letter identification and four-sound blending do not qualify for it.
- Letter matching stays letter matching; simple plurals stay single-word
  classification; concrete synonyms stay word relationships; sentence capitals
  stay sentence capitals. Source Level 2 cannot move any of these to the top.
- A four-letter short-vowel construction belongs before split vowels, not
  above vowel teams. New original dictated items use explicitly authored
  phoneme/grapheme tiles and two spare tiles. Existing exact recordings supply
  the target word; target pictures and spoken tile labels are excluded.
- Upper reading/listening require the reviewed paired comprehension task
  features. Fixed-only predecessor pools and long literal-recall items are not
  admitted as harder merely because of text length.
- Ambiguous book-role predecessors and numeric next-page tasks do not supply
  the print ceiling. Single-word spacing and letter-case tasks cannot be
  promoted there by their source level.
- Unclassified items remain available to their original published assessment;
  they are not forced into a current band. Unsampled skills remain unsampled.

## Publication and historical results

`src/data/literacyMockV6.js` combines the immutable V5 sources with 44 original
vowel-team construction items. It changes neither existing V1–V5 records nor
their keys, media, demand or saved answers. New V6 snapshots carry `areas-v2`.
The initial generator `tools/generateLiteracyMockV6.mjs` produces two forward migrations:
`20261015105406_literacy_mock_demand_v6.sql` and
`20261015105421_literacy_mock_catalogue_v6.sql`. Apply schema, then catalogue.
`teacher_prepare_literacy_mock_session_v6` retains the V6 preparation contract; historical
preparation retries retain their original version. Canonical hosted validation
uses the session's publication for item identity and next-demand checks.

## Required verification

Run the V6 demand unit tests, SQL publication/ownership/scoring tests and full
browser cases. Inspect literal prompts, all choices and the exact recorded
stimuli across every rung, including the new construction tiles. Verify fresh
offline reserves and media budgets, complete correct, incorrect, reversal,
alternating and uneven paths, reload/collection and teacher reports. Save
production-browser evidence separately from mocked browser regressions. A
passing band transition alone does not establish a valid demand increase.

V7 adds no question identities or recordings. It publishes separate `areas-v3` snapshots with temporal-link reasoning at comprehension band 3 and main-idea integration against two true partial accounts at band 4. This prevents simple first-mentioned-event retrieval or an obvious topic from supplying those middle rungs. `tools/generateLiteracyMockV7.mjs` owns its two forward migrations and `teacher_prepare_literacy_mock_session_v7` prepares new sittings. V1–V6 records remain immutable.

The applied V7 forward migrations are `20261015111510_literacy_mock_comprehension_demand_v7.sql` and `20261015111525_literacy_mock_catalogue_v7.sql`; their filenames match the hosted migration history.

## V8 material and retake inventory

`src/data/literacyMockV8.js` appends the three reviewed retake sources and a
neutral shape-matching tutorial. It preserves every older source record and
publishes separate demand snapshots. New paired reading/listening passages
and one-/two-episode extensions share exposure families. New contextual senses
and pictured/printed/spoken word targets also share explicit lexical identities;
additional versions do not inflate the independent target count.

The offline print reserve couples First steps and Starter variants of six true
letters for five actual questions. It retains every eligible exact-task repair
variant while actual selections, including supported answers, remain distinct.
The finite alphabet still limits additional sittings and repeated media failures.
Capacity exhaustion must preserve saved work and stop without inventing a score.

Run `literacyMockRetakesV8.test.js` for five sequential same-child sittings across
ten outcome paths and three seeds, including media bytes and tutorial assets.
Run `literacyMockRetakesV8Sql.test.js` for canonical offline delivery, five
same-child retakes per independent outcome pattern, collection and teacher
reports. Identity parity and legacy-plan compatibility have separate SQL
regressions. Exercise the finished media and same-child retakes in production;
local planning with unresolved cues is diagnostic evidence only.

`tools/generateLiteracyMockV8.mjs` owns the V8 forward schema/catalogue. Apply
schema before catalogue; `teacher_prepare_literacy_mock_session_v8` is the
teacher-owned preparation RPC. Historical retries continue to select their
original version. Never rewrite V1–V7 to update current material.
