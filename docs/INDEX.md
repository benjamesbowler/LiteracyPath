# LiteracyPath documentation

This folder contains current product standards and operating references. The running
application, its imported modules, and its automated tests are the final authority.
A dated document must never override current code.

## Start here

- [Product vision](architecture/PRODUCT_VISION.md)
- [Repository rules](../AGENTS.md)
- [Shared agent context](brain/START-HERE.md)
- [Agent workflow and skill discovery](engineering/AGENT_WORKFLOW.md)
- [Task verification gates](verification/TASK_GATES.md)
- [Public site delivery](engineering/PUBLIC_SITE_DELIVERY.md) — crawler-safe metadata, missing-page recovery and reproducible UI image renditions.
- [Shared public media storage](engineering/SHARED_MEDIA_STORAGE.md) — strictly free static hosting, immutable versions, safe local fallback and rollback.
- [Continuous QA pass-by-exception decision](brain/decisions/2026-08-21-continuous-qa-pass-by-exception.md)
- [Agent task brief](brain/AGENT_TASK_BRIEF.md)
- [Instructional standards](instructional/instructional_standards.md)
- [Current-system cleanup record](CURRENT_SYSTEM_CLEANUP_2026-07-31.md)
- [**The Reporting Bible**](reporting/REPORTING_BIBLE.md) — governing: what we report, to whom, and what we refuse to report

## Reporting

- [The Reporting Bible](reporting/REPORTING_BIBLE.md) — **GOVERNING.** Overrides any other document or
  code comment on reporting. Its numbers live in `src/policy/reportingBible.js`.
- [Multilingual learner language reporting](reporting/MLL_LANGUAGE_REPORTING.md) — the WIDA-aligned MLL
  module. Note "EL" in this codebase means EL Education, not English Learner.
- [Reporting audit 2026-08-06](reporting/REPORTING_AUDIT_2026-08-06.md) — every surface and export
  against the bible, severity-ranked, with what is still open.

## Current learning and assessment rules

- [Skills assessment authoring standard](skills-assessment-rebuild/AUTHORING_STANDARDS.md)
- [Skills assessment mastery standard](skills-assessment-rebuild/MASTERY_SYSTEM.md)
- [Current skills assessment validity audit and remediation plan](skills-assessment-rebuild/CURRENT_VALIDITY_AUDIT_AND_REMEDIATION.md)
- [High-frequency word expansion review](skills-assessment-rebuild/HFW_DEPTH_REVIEW_2026-09-28.md)
- [Question blueprints](skills-assessment-rebuild/BLUEPRINTS_PHONOLOGICAL.md)
- [Question design bible](content/QUESTION_DESIGN_BIBLE.md)
- [Reading Comprehension](product/READING_COMPREHENSION.md) — 172 original passages, saved class completion checks, full-screen teaching/practice, ESL scene/comic pictures, colouring printables and private teacher guides.
- [Worksheet design bible](content/WORKSHEET_DESIGN_BIBLE.md) — cycle-matched print studio, character colouring, picture puzzles, writing progression and separate teacher answers.
- [Present teaching lessons](PRESENT_REDESIGN_2026-07-28.md) — 15–20 minute Monday–Thursday lessons and 30-minute Friday review across 27 cycles; useful ESL sentences, grammar/punctuation, visible feedback, current-week and rotating older review, Sentence Detective, What’s Missing?, 15-second Sentence Mix-Up, two weekly syllable activities, two rhyme activities (three rounds each with cumulative review) and two hidden sight-word games, spelling and separate letter-case tracing
- [Learning policy](design/LEARNING_POLICY.md)
- [Assessment media evidence](design/ASSESSMENT_MEDIA_EVIDENCE.md)
- [App illustration style standard](design/ILLUSTRATION_STYLE_STANDARD.md) — bold clean cartoons, crisp outlines, flat colors/cel shading; supersedes painterly, watercolor, daubed and embossed illustration briefs.
- [Clean cartoon artwork completion](design/CLEAN_CARTOON_REFRESH_CHECKPOINT.md) — completed images, current source authorities, exact review/retention scope and release boundaries.
- [Book language and image logic review](design/IMAGE_LOGIC_AND_BOOK_LANGUAGE_REVIEW_2026-11-05.md) — complete runtime book and app-image coverage, physical logic repairs, exact review evidence and acceptance limits.
- [Six teacher-administered assessments and EL benchmark suite](EL_ALIGNED_BENCHMARK_ASSESSMENT_SUITE_2026-07-21.md) — current forms, protected pupil display, diagnostic evidence and draft compatibility
- [Cycle Shorts](guided-reading/CYCLE_SHORTS.md) — 27 illustrated Meadow Farm read-together passages and 81 questions, shared by Present endings and the Guided Reading collection.
- [Guided Reading](guided-reading/INDEX.md)
- [Water and Forces](product/WATER_AND_FORCES.md) — one teacher-led read-together sequence, an observation activity and A4 print materials.
- [Hop and Stop](product/HOP_AND_STOP.md) — original Bouncy and Speedy song, supported reader and unscored picture-action activity; Books entry requires the complete verified media pack.
- [Small Steps decodable readers](guided-reading/SMALL_STEPS_CONTENT_BIBLE.md) — cumulative code, exact exception words, original character canon and production requirements
- [Foundations expansion](guided-reading/FOUNDATIONS_EXPANSION_CONTENT_BIBLE.md) — 30 cumulative decodable and 20 distinctly labeled leveled books, phonics prerequisites, teaching support and media requirements
- [World Discovery](guided-reading/WORLD_DISCOVERY_CONTENT_BIBLE.md) — 150 locally registered books, including 50 new nonfiction inquiries, original cast, explicit topic profiles and complete factual/illustration/narration requirements; production deployment is a separate verification
- [World Discovery cohort registration](guided-reading/WORLD_DISCOVERY_COHORT_REGISTRATION.md) — three locally active cohorts, exact source/media evidence, preservation of prior books and the remaining release requirements
- [Complete Guided Reading ESL and image audit](guided-reading/WORLD_DISCOVERY_ESL_AUDIT_HANDOFF.md) — 397-book coverage, concrete ESL and continuity repairs, exact installed-image provenance and verification boundaries.
- [World Discovery topic replacements](guided-reading/WORLD_DISCOVERY_TOPIC_REPLACEMENTS_2026-11-10.md) — five broader ESL discovery topics after a 447-book text audit, independent levels, exact media evidence and preserved edition history.
- [App reading levels and text measures](guided-reading/READING_LEVELS_AND_TEXT_MEASURES.md) — single public A–H book system, calibrated full-text reviews, shared metadata and verified Lexile provenance
- [Story and Story Quest bible](content/STORY_AND_STORY_QUEST_BIBLE.md)
- [Story writing standard](content/STORY_BIBLE_PART_1_WRITING.md)
- [Little Literacy Guides SEL Books 1-10](content/sel-books/README.md)
- [Story canon](content/STORY_BIBLE_PART_2_CANON.md)
- Story Quest routes for [Early and Meadow](content/references/story-quests/meadow-branching.md), [Dino](content/references/story-quests/dino-branching.md) and [Moonwood](content/references/story-quests/moonwood-branching.md)
- [Story Quest production contract](content/STORY_QUEST_PRODUCTION.md)

The Skills assessment has one current progression threshold: the 70% phase rule in
`src/content/blueprints/skillBlueprints.js`. Publication is controlled by the ten
automated v3 gates. There is no personal approval switch, legacy-bank fallback,
random-guess percentage, or separate 80%, 85%, or 90% assessment pass rule.

During the current beta, content and media are accepted under continuous human
review unless a defect is reported. Quarantined pairings remain excluded
immediately. Missing review metadata is not a publication queue.

## Product design

- [Learn Letters](product/LEARN_LETTERS.md) — five saved rounds per letter, uppercase and lowercase tracing, varied picture/sound practice and cumulative review
- [Cycle Practice](product/CYCLE_PRACTICE.md) — cumulative word recognition and phonics, shared reviewed CVC pictures, varied replay, automatic feedback and teacher-assigned sessions
- [Adventure Map games](product/ADVENTURE_MAP.md) — ten simple spoken letter, word and picture games; focused mixed quests, optional rhyme and current audio/learning contracts
- [Adventure map art sources](../source-art/maps/clean-cartoon/manifest.json) — six clean cartoon maps; shared27place names and version3 geometry in `src/data/adventureMapAtlas.js`; the earlier design manifest is historical provenance.
- [Nine phonics practice games](design/PHONICS_PRACTICE_OVERHAUL.md) — current direct-play worlds, declared constructs, saved outings and response evidence

- [Teacher-controlled Student Sessions](product/STUDENT_SESSIONS.md) — whole-class or selected-student iPad focus sessions for targeted Skills checks, exact books and games, plus Reading Library, Letters Practice, and existing synchronized Guided Reading
- [Student welcome guide](product/STUDENT_WELCOME_GUIDE.md) — first-login orientation, lightweight reminders, replayable Help, spoken guidance, and focus-session suppression
- [School-linked parent area](product/PARENT_AREA_SPEC.md) — guardian access, released family reports, privacy boundary and seeded preview; Family Bridge is retired
- [Blue interface and simpler Hollow](design/BLUE_UI_AND_SIMPLE_HOLLOW.md) — native catalogue layouts, eight visible Home objects, shared navigation art and retained economy
- [Navigation object provenance](../public/images/navigation/manifest.json) — separate transparent WebP exports; teaching glyphs remain live text
- [Simple task flows](design/SIMPLE_UI_AND_TASK_FLOWS.md) — five teacher task entries, explicit audiences, shared session stages with separate protocols, saved-history and exact family-preview flows, current-cycle precedence and complete child exploration
- [Child surface rules](design/CHILD_SURFACE_RULES.md)
- [Original 22-game upgrade programme](design/GAMEPLAY_GRAPHICS_LEARNING_UPGRADE_PLAN.md) — gameplay, graphics, learning, reported defects and per-game acceptance for the original catalogue plus Sound Seekers; subsequent additions use the current game briefs and Bible
- [Rhyme Pop cue follow-up](../source-art/app-clean-cartoon/rhyme-v2-cues/manifest.json) — eleven clean replacements after exhaustive 70-target audit; exact sources and reproducible deliveries.
- [Game menu delivery manifest](../public/images/learn-games/menu/manifest.json) and [current menu sources](../source-art/app-clean-cartoon/game-menu/manifest.json) — all27 text-free clean cartoon icons; `tools/buildGameMenuArt.mjs --check` reproduces the reviewed bytes.
- [Registered Guide and equipment sources](../source-art/companions/README.md) — canonical bodies, portraits and true-alpha equipment composition; rebuild with `tools/buildCompanionArtwork.mjs`.
- [Hollow item sources](../source-art/hollow/items-clean-cartoon/manifest.json) —47 selected decoration/egg/growth images plus4 retained expansion icons; reproduce with `tools/buildHollowItemArt.mjs --check` and regenerate decoration bounds after pixel changes.
- [Game design bible](design/GAME_DESIGN_BIBLE.md) — current split-thumb iPad control placement and motor forgiveness — preserves original Arcade gameplay, including Sound Beat rhythm; Sentence Express uses engine, sentence and labelled departure stages; instruction playback never blocks activity input
- [Word Climb production upgrade](design/WORD_CLIMB_IMPLEMENTATION.md) — three authored climbing worlds, paced physical routes, recorded beginning sounds and scoped legacy/recovery evidence
- [Sentence Express production upgrade](design/SENTENCE_EXPRESS_IMPLEMENTATION.md) — authored railway worlds, explicit Send, supported printed-sentence practice, recorded readback and scoped recovery evidence
- [Word Bridge production upgrade](design/WORD_BRIDGE_IMPLEMENTATION.md) — authored construction, ordered printed models, physical pieces and saved crossings
- [Rocket Run implementation](design/ROCKET_RUN_IMPLEMENTATION.md) — restored three-lane rocket game, onset selection, iPad rendering and retained courier production provenance
- [Sound Safari production upgrade](design/SOUND_SAFARI_IMPLEMENTATION.md) — authored habitats, moving sound catches, picture and recorded-word cues
- [Sentence Grove production upgrade](design/SENTENCE_GROVE_IMPLEMENTATION.md) — authored rover worlds, mixed printed language repairs and tool contact
- [Arcade saved journeys](design/GAME_DESIGN_BIBLE.md#arcade-saved-journeys) — twelve saved outings per Arcade game, replay variation and scoped continuity data
- [Word Match progression](design/GAME_DESIGN_BIBLE.md#word-match-progression) — cycle-ordered matching, four-pair boards and frequency-ordered continuation
- [Game visual and playability production guide](design/GAME_VISUAL_PLAYABILITY_PRODUCTION_GUIDE.md) — agent workflow for authored visual, asset, audio, performance and evidence quality
- [Three Arcade concept mockups](design/arcade-concepts-2026-10-03/README.md) — approved design reference for the physical platformer, tennis and construction games; the review board and screen artwork remain concept artifacts
- [Physical Arcade contracts](../src/components/learn/games/shared/physicalArcadeBriefs.js) — actual gameplay, learning/evidence, fallback and scoped persistence contracts for all three additions
- [Physical Arcade art manifest](../source-art/arcade/physical-worlds/manifest.json) — original character/action atlases, independently placed scenery, scene material kits and current visual verification status
- [Arcade learning picture sources](../source-art/arcade/cue-images/README.md) — text-free word cues, supported sentence scenes, original prompts, selected derivatives and reproducible encoding
- [Sound Beat concert implementation](design/SOUND_BEAT_IMPLEMENTATION.md) — three authored concert worlds, real input contacts, complete ten-section performances and owned recorded-cue practice
- [SoundKeys band implementation](design/SOUNDKEYS_IMPLEMENTATION.md) — eight canonical performers across three authored venues, real instrument contacts, complete 24-word performances and retained cue/save recovery
- [Rhyme Pop festival implementation](design/RHYME_POP_IMPLEMENTATION.md) — three original launcher festivals, physical first collisions, complete 24/30/30 family outings and fixed-choice recorded-cue recovery
- [Letter Leap platforming implementation](design/LETTER_LEAP_IMPLEMENTATION.md) — three authored platform worlds, persistent individual pickups, complete spelling trails and scoped recovery
- [Tower Tumble implementation](design/TOWER_TUMBLE_IMPLEMENTATION.md) — scaffold physics, nine rescues, authored content, resume validation and named checks
- [Rally Pals implementation](design/RALLY_PALS_IMPLEMENTATION.md) — continuous tennis, match/co-op/target modes, themed courts and bounded evidence
- [Burrow Builders implementation](design/BURROW_BUILDERS_IMPLEMENTATION.md) — tap-to-build islands, optional word kits, camera controls, accessible map and save recovery
- [Meadow Pals animation production bible](design/ANIMATION_PRODUCTION_BIBLE.md)
- [Student emphasis budget](design/STUDENT_EMPHASIS_BUDGET.md)
- [Little Literacy Guides design system](LITTLE_LITERACY_GUIDES_DESIGN_SYSTEM.md) — includes the shared Woodland activity presentation for assessments, Adventure Map, Cycle Practice and Letters
- [Teacher UI primitives](teacher/UI_PRIMITIVES.md)
- [Teacher state matrix](teacher/STATE_MATRIX.md)
- [Teacher parity matrix](teacher/PARITY_MATRIX.md) — current capability destinations after Teach, direct class/student Reports and session-workspace consolidation; retained expert actions and access boundaries
- [App copy standard](APP_COPY_STANDARD_2026-07-25.md)

## Current product bibles

- [Sound Seekers release bible](SOUND_SEEKERS_RELEASE_BIBLE.md) — current rounded 3D campaign: 30 places, 150 main and 60 optional missions covering 40 curriculum anchors; approved character assets, scoped saves, formative evidence and verification boundaries
- [Current Sound Seekers V2 background deliveries](../source-art/sound-seekers/v2-current-delivery.json) — current clean replacements joined to immutable historical source/generation receipts.
- [Sound Seekers question-art sources](../tools/soundSeekersQuestionArt/sources.json) — clean cartoon source atlas registration and generation prompts; rebuild with `node tools/soundSeekersQuestionArt/build.mjs`.
- [Sound Seekers curriculum matrix](SOUND_SEEKERS_CURRICULUM_MECHANIC_MATRIX.md)
- [Sound Seekers 3D woodland chapter](../demos/sound-seekers/CHAPTER_ONE.md) — separately selectable Woodland Homecoming preserving the approved storybook direction; five projects, five interaction families and 120 contextual rounds with separate local/cloud checkpoints. Its 30–40-minute target awaits child-paced observation.
- [Phoneme recording standard](audio/PHONEME_RECORDING_STANDARD.md)
- [Shared game curriculum](GAME_CURRICULUM_FRAMEWORK_2026-07-06.md)
- [Sound Seekers world blueprint](SOUND_SEEKERS_WORLD_V2_BLUEPRINT.md) — retained v2 design/compatibility reference; the release bible defines the current child route
- [3D asset library](3D_ASSET_LIBRARY.md)

## Product plans

- [MAP preparation sources and historical evidence](product/MAP_PREPARATION.md) — retired standalone practice/rehearsal entry; preserves authored content provenance and historical exposure/reporting contracts. New MAP work uses the full teacher-launched Mock MAP below.
- [Teacher-controlled Adaptive Literacy Test](product/LITERACY_MOCK_SESSIONS.md) — current 15/25/40-question K–2 Mock MAP, V17 catalogue, audio and area-specific pacing for projected and pupil tests.
- [Actual task-demand ladder](product/LITERACY_MOCK_DEMAND_LADDER.md) — authored demand and evidence-based pacing across all eight literacy areas.
- [MAP Growth fidelity review](product/LITERACY_MOCK_MAP_GROWTH_RESEARCH.md) — primary NWEA sources, public question types, V15 bank audit and the rationale for V16.
- [Literacy mock illustration provenance](../source-art/assessment/literacy-mock/provenance.json) — exact original prompt, preserved source identity, WebP delivery hash and 23-object cell mapping.
- [Adaptive progress checks](product/PROGRESS_CHECKS.md) — implemented separate literacy tracks, correctness-adaptive ordinal routing, scoped saved evidence and descriptive reports. The [design proposal](design/ADAPTIVE_PROGRESS_TEST_PLAN.md) retains future calibration and pilot work.
- [Learning response system](design/LEARNING_RESPONSE_SYSTEM_PLAN.md) — implemented immutable first response, worked example and fresh transfer task; the integration matrix records each mechanic's evidence boundary.
- [Sound Seekers three-world adventure](design/SOUND_SEEKERS_THREE_WORLD_ADVENTURE_PLAN.md) — retained campaign authoring plan; the release Bible owns the expanded rounded presentation and current route. See also the [preserved campaign reference](SOUND_SEEKERS_CAMPAIGN_REFERENCE.md).
- [Public free tier spec](product/FREE_TIER_SPEC.md) — email + password, two children, ~20% of the
  content, no parent reporting. Spec only; no code.
## Operations, research, legal and security

- [Startup download checks](../tools/checkFirstLoadNetwork.mjs) and [offline cache checks](../tools/checkQuestOffline.mjs) — measured production shells, offline sign-in and on-demand Quest executable warming; [cache manifest generation](../tools/viteQuestOfflinePlugin.mjs) uses the final emitted asset graph after CSS-only JavaScript removal.

- [Recovery](ops/RECOVERY_RUNBOOK.md), [retention](ops/RETENTION_RUNBOOK.md), and [data rights](ops/DATA_RIGHTS_RUNBOOK.md)
- [Admin app usage exports](ops/APP_USAGE_INSIGHTS_RUNBOOK.md) — on-demand complete snapshots, source coverage, pseudonymous downloads and exploratory question review
- [Research pack](research/README.md)
- [Legal and procurement pack](legal/README.md)
- [Dependency exception policy](security/DEPENDENCY_EXCEPTIONS.md)
- [Security release gates](security/SECURITY_RELEASE_GATES.md)
- [Accessibility audit program](accessibility/MANUAL_AUDIT_PROGRAM.md)

Research protocols, legal drafts, and operational policies serve their named scopes.
They are not learner progression rules and cannot publish assessment content.

## Documentation hygiene

Do not restore retired audits, generated review inventories, dated handoff prompts,
preview evidence, release scorecards, or historical media requests. If a standard
changes, edit the current standard in place. If the app and a document disagree,
correct or delete the document.

- [Blue interface and simpler Hollow](design/BLUE_UI_AND_SIMPLE_HOLLOW.md) — owner-approved 30 September 2026 chrome and disclosure direction.
