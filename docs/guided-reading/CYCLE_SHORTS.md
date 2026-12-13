# Cycle Shorts

There is one Sunny Meadow Farm supported-reading passage per teaching cycle,
with three unscored, four-choice comprehension questions and exact sentence
evidence. Each of the 135 weekday Present decks ends with the same week's
complete story followed by its three questions. The story-specific picture and
complete passage remain visible with each question. In [Present](../PRESENT_REDESIGN_2026-07-28.md)
and its PowerPoint, Monday shows the four choices. On later days, invite a
spoken answer and ask for a clue before showing choices. Vary the option order
by day and show the answer with its evidence after discussion. The recorded
passage, questions and evidence stay the same. The added ending uses the existing reading block; actual
classroom duration remains unmeasured.

Children open **Books → Cycle Shorts**. Teachers open **Guided Reading → Cycle
Shorts**. The collection reuses the comprehension workspace, including exact
Leda narration, optional word marks, full-screen paging, student retry and
private teacher answer/evidence reveals. Existing assignment locks still hide
the child doorway. No independent book level, hosted result, score, stars or
mastery is assigned. These are supported reading resources rather than new
A–H catalogue books or synchronized class sessions.

`src/content/cycle-shorts/passages.js` owns the 27-week selection and new text.
An actual reading tick or response records a device-local encounter for
that pupil, source passage and exact text. Teacher preview has its own
scope. Choices stay with their original activity. A return invites an
unscored discussion using a fresh story clue. Five daily teaching purposes
and the Wednesday spelling examples for weeks 18 and 19 live in
`src/content/comprehension/rereads.js`. The extra lines stay separate from
the narrated manuscript.

Eight existing passage and question sets are reused verbatim. The selections
are `muddy-pot-lid` (14), `muddy-gate` (16), `muddy-bench-picnic` (17),
`muddy-cone-stack` (18), `muddy-cardboard-tube` (19), `muddy-ten-eggs` (20),
`muddy-ring` (23) and `muddy-mat` (25). They use their exact existing Leda
recordings and color editions of their story illustrations. The other 19
passages have original classroom comics showing their story events. Present
shows the same picture on the reading slide and all three question slides.
Guided Reading uses the same source-text-checked picture resolver, replacing
the old character-only portrait. Pictures provide supported ESL comprehension, not independent decoding
evidence. A failed image offers retry while the complete text remains available. All remain
in Sunny Meadow Farm; no Dino or Moonwood cast is introduced.

The first five stories have 15–24 words; later stories remain under 50 words.
Authored focus examples appear in their stories. Current and cumulative sight
words come from `elSkillsBlockCycles.js`. Bold/marked words show sound examples
and familiar sight words; sound examples can still need adult decoding help.
Present emphasis respects its Monday/Tuesday sound and Wednesday/Thursday
sight-word introduction schedule. Guided Reading uses the full week's words.
Cycles 16, 17 and 20 mark examples from the week's assigned spellings:
*gate*, *day* and *all*; *right*; and *each* and *need*. Present marks a
sound example after the class has met that spelling. The reused stories in
Cycles 18 and 19 use familiar sight-word marks and supported comprehension.
All five stories retain their original questions, recordings and art.
Support words and character names remain explicit. Neither emphasis nor a
cycle number promises complete independent decodability.

The exact titles, stories, question prompts and atomic answer clips use the
existing generator, with a separate output family to avoid changing the
172-passage comprehension bank or its audio provenance:

```sh
node tools/generateComprehensionLedaAudio.mjs --cycle-shorts --plan
node tools/generateComprehensionLedaAudio.mjs --cycle-shorts
node tools/generateComprehensionLedaAudio.mjs --cycle-shorts --check
node tools/checkComprehensionLedaAudio.mjs --cycle-shorts
node tools/generateAudioManifest.js
node --test tests/unit/cycleShorts.test.js
npx playwright test tests/release/cycle-shorts.spec.js --project=desktop
```

Generated signal and browser receipts live in ignored `.artifacts/cycle-shorts/`.
They do not establish human listening, physical-iPad or observed classroom use.
When a revision changes the narration path for a story, question or answer,
the generator retains the prior path, exact text and byte hash in
`compatibilityClips`. Cached Present and Guided Reading lessons can use their
original recordings.

The existing Linux visual-baseline workflow has a `cycle-shorts` scope. It refreshes only the six Books baselines, then verifies Books, comprehension and the Cycle Shorts flow. It runs no database setup or hosted-data writes and does not claim the unrelated whole-product device matrix passed.

Visual-baseline runners and the shared CI browser job are pinned to Ubuntu 24.04. The November 2026 `ubuntu-latest` runner moved to 26.04, which the locked Playwright 1.60.0 dependency installer rejects before any tests run. The pin keeps native Linux capture on a supported runtime.

`tools/authoring/cycleShortPictures.mjs` owns exact scene panels and generation
prompts. `docs/content/cycle-short-images/provenance.json` records source and
accepted asset hashes, character reference, tool and actual visual inspection.
`tools/generateCycleShortPictures.mjs <sources.json>` encodes accepted built-in
image outputs and derives lean runtime metadata. The `--check` command
decodes all 27 active story pictures and checks the text, prompts, references,
and bytes. The reused passages retain their comprehension picture provenance.
New story pictures are
stored under `/images/comprehension/cycle-shorts/`. The earlier Cycle 16–18
comics stay at their released paths for cached lessons and retain their
generation provenance.

Cycles 6, 7 and 24 retain their illustrated sequences after the November 11
wording revisions. The provenance file keeps the original generation text and
prompts, with a separate review of each revised story against its installed
image. `node tools/generateCycleShortPictures.mjs --sync-reviewed` verifies
those bindings and writes the current picture lookup from the existing files.

`docs/content/cycle-short-images/reused-passage-color.provenance.json` records
the eight Cycle Shorts color editions, the exact passages and reference
illustrations used to create them, and the review of each installed asset.
The same `--sync-reviewed` and `--check` commands validate the color editions
and their generated runtime lookup.

## 12 December 2026 edition

The ant steps from a hoof to a leaf in Cycle 1. The raised edge of the mat
in Cycle 2 sets up the flat mat after the rolling log in Cycle 5. The pink
cup in Cycle 22 stays full after the drain clears. The Cycle 24 comic
continues the orange string and low branch of Cycle 23. Its new URL ends in
`-branch.webp`. The previous comic remains a registered image reference
and serves older clients. Clucky spots the apple before helping in Cycle 27.
The six manuscripts, linked evidence and 18 changed narration clips are
versioned together. Keep the historical compatibility recordings for cached
passages. Check the prompt, references and retained image reviews with
`node tools/generateCycleShortPictures.mjs --check`.
