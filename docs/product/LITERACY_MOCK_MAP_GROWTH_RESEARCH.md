# MAP Growth Reading fidelity review

Reviewed December 3, 2026. This comparison uses NWEA's public sample items,
instructional-area documents and psychometric research. The product scope and
current behavior are defined in the [session contract](LITERACY_MOCK_SESSIONS.md)
and [demand ladder](LITERACY_MOCK_DEMAND_LADDER.md).

## Which assessment the mock prepares for

| Design | MAP Growth Reading K–2 | MAP Growth Reading 2–5 |
| --- | --- | --- |
| Learners and content | Emerging readers. The Common Core form covers foundational skills, literature and informational text, vocabulary, and language and writing. NWEA's International framework also includes fiction and poetry, nonfiction, vocabulary and literary devices, writing and language. | Readers who can independently read connected text. Literary and informational comprehension and vocabulary. Language Usage 2+ is a separate assessment. |
| Audio and passage access | Recorded questions with support determined by the skill. A listening passage can be audio-only. An independent-reading passage stays in print without passage narration. | Reading is independent by default, with designated text-to-speech available as an accommodation. More items share a passage. The NWEA pilot deliberately used four items per shared passage on its 2–5 forms. |
| Approximate length | 43 questions, about 40 minutes in the help summary. | 40–43 questions, about 45–60 minutes in the help summary. |

[NWEA Common Core instructional areas, pp. 2–5](https://www.nwea.org/uploads/CCSS_2025.pdf#page=2) ·
[NWEA International instructional areas, p. 5](https://www.nwea.org/uploads/NWEA-International_July_2025_Release.pdf#page=5) ·
[Second-grade transition guidance](https://teach.mapnwea.org/impl/SecondGradeTestGuidance.pdf#page=1) ·
[Content Proximity pilot results, p. 10](https://www.nwea.org/uploads/Content-Proximity-Project-and-Pilot-Study-Spring-2022-Research-Report.pdf#page=10) ·
[NWEA test descriptions](https://teach.mapnwea.org/impl/maphelp/Content/AboutMAP/Summary_TestTypes.htm)

Literacy Guide prepares learners for the K–2 form. Use the grade 2–5 form as
a reference for the transition to independent reading. Keep oral comprehension
and independent reading identifiable in the evidence. The 15-, 25- and
40-question caps give teachers classroom practice and evidence samples.

## What public sample items ask children to do

| Area | Tasks visible in released K–2 examples | Implication for original Mock MAP questions |
| --- | --- | --- |
| Foundations | Hear picture names and select rhymes, identify a word with a capital, hear a word and discriminate printed spellings, syllabify a word. | Use audio for the target sound or dictated word. Protect the printed discrimination. Choose pictures whose identities are clear when heard and seen. |
| Vocabulary | Identify a pictured category member, sort examples into a category, distinguish similar meanings and infer a meaning from what happens in a short scene. | Give a meaningful context clue. A direct glossary-like restatement or a keyed option that echoes a distinctive phrase can turn this into matching. |
| Comprehension | Listen for setting or event order, read a short account to find a shared detail, identify a main idea with narrower details as alternatives, and select factual statements. | Supply the entire relevant stimulus in the intended mode. For evidence selection, name the idea and use content-supported alternatives that can be ruled out by relevance, scope or purpose. |
| Language and writing | Place an object according to spoken position, construct a sentence, repair a misspelling with letter choices, order sentences into a paragraph, or select a revision to improve a draft. | Use construction and ordering when the operation is arranging or editing. Offer touch, keyboard and pick-and-place access without giving away the completed response. |

[NWEA Common Core RIT reference charts, Reading K–2, pp. 19–22](https://www.nwea.org/resource-center/resource/map-growth-rit-reference-charts-common-core/)

NWEA's technical report describes single choice, multiselect, selectable
text, drag-and-drop with a click-and-click alternative, click-and-pop, text
entry, item sets and composite questions across MAP Growth subjects and forms.
Its multiselect rule requires the complete correct set and its construction
rule requires every piece in the right location. These examples establish the
range of supported formats. They give no K–2 reading format frequency.
NWEA's practice player uses a short, fixed form to demonstrate interactions.
The public player returned a loading screen during this review. The reference
charts and published figures supplied the sample items used here.
[Technical report, §4.5](https://www.nwea.org/uploads/MAP-Growth-Technical-Report-2025.pdf#page=40) ·
[NWEA public practice test guidance](https://connection.nwea.org/articles/Knowledge/Practice-tests-for-MAP-Growth)

NWEA analyzes three contributors to reading demand. These are the complexity
of the passage, how much and what kind of evidence the task requires, and the
cognitive work of the response itself, including the quality of its
distractors. Two published grade 3 examples assess the same headings skill.
In the easier example, students choose a clear heading using the headings
alone. In the harder example, they sort three plausible headings by purpose
after interpreting evidence across the article. The texts are close in
Lexile measure (500L and 540L), while the published item difficulties differ
by 17 RIT points. The K–2 chart describes its own RIT examples as approximate,
with some items uncalibrated.
[NWEA item comparisons and difficulty analysis](https://connection.nwea.org/s/article/How-Standards-Learning-Statements-and-RIT-interconnect-for-MAP-Growth-Reading-assessments?language=en_US) ·
[NWEA Common Core reference charts](https://www.nwea.org/resource-center/resource/map-growth-rit-reference-charts-common-core/)

## Findings in the V15 Mock MAP bank

The baseline is the generated V15 runtime on `434da0a9d`. The inventory counted
each row marked `adaptiveMixedEligible`, including parallel reading and
listening versions. These are pool counts. The adaptive route changes which
formats and skills a learner encounters.

| Format | Items |
| --- | ---: |
| Single choice | 2,204 |
| Build word | 307 |
| Matching | 101 |
| Multiselect | 80 |
| Selectable text | 62 |
| Ordering | 30 |
| **Total** | **2,784** |

- **Sentence about a toy spring.** `mock.v4.context.spring.l1.v11` describes it
  as curled metal in the stimulus and uses those same two clues verbatim in
  the keyed definition. Context should establish the sense through what the
  spring does. This format has 26 single-occurrence contextual vocabulary
  items. The date, chest and patch examples also merit scrutiny for direct
  restatement. [V15 runtime bank](../../src/data/generated/literacyMockRuntimeV15.generated.js)
- **Lamps and arrows.** `mock.v8.comprehension.listening.main_idea.evening-route.b4.v11`
  and its independent-reading counterpart use a prompt about two details
  supporting an unnamed main idea. Both incorrect options concern facts absent
  from the stimulus. Selecting statements the passage mentions earns full
  credit. All 48 items using that generic prompt share the same two-mode
  template, with 24 listening and 24 reading. Review the complete stimulus,
  options and exact recordings together when correcting the construct.
  [V15 question transform](../../src/data/literacyMockReviewedComprehension.js)
- **Upper comprehension coverage.** All 236 band 5 and 6 reading or listening
  items ask for the lesson of one episode or a lesson shared across two
  episodes. Important K–2 practices such as using text features, explaining a
  character's action or comparing relevant ideas in nonfiction would broaden
  the range of operations available at comparable challenge.

## Adaptive pacing and evidence

NWEA begins from a prior MAP Growth score or a default for grade and subject.
After each response, its Bayesian update considers the response history to
date. Item selection combines estimated ability, content coverage and item
exposure. Its Enhanced Item Selection Algorithm gives weight to on-grade
content while drawing on adjacent and off-grade content as supported by the
estimated ability. The published report describes the method and reserves the
specific reward functions. NWEA field-tests and calibrates individual items.
On a calibrated Rasch scale a learner has about a fifty percent chance of
answering an item at their ability estimate. This relationship describes
calibrated items and ability estimates. Raw percentage correct in a short mock
cannot substitute for them.
[Technical report, §§4.4–4.5](https://www.nwea.org/uploads/MAP-Growth-Technical-Report-2025.pdf#page=39) ·
[§6.1, item selection](https://www.nwea.org/uploads/MAP-Growth-Technical-Report-2025.pdf#page=54) ·
[§8.1, score estimation](https://www.nwea.org/uploads/MAP-Growth-Technical-Report-2025.pdf#page=89) ·
[NWEA RIT scale explanation](https://connection.nwea.org/articles/Knowledge/What-is-the-RIT-scale)

V15 selected the next higher or lower authored anchor from the previous
scored response, rounding through gaps in the destination skill. After an
answer, the rounded question demand became the starting point for the next
decision. The comparison ran all eight starting rotations through
`literacyMockBoundarySchedule` with `reviewedLiteracyMockNextBand` for V15 and
`pacedLiteracyMockNextBand` for V16. It fed fresh independent scripted
responses and compared adjacent shown anchors until the scheduler stopped or
reached the 40-question cap. This simulation covered the authored bands.
Learner data and offline item availability were outside the simulation.

| Scripted responses | V15 results across eight openings | V16 results across eight openings |
| --- | --- | --- |
| Every answer correct | First reached anchor 8 at question 5 or 6. | First reached anchor 8 at questions 15–19. |
| Alternating correct and incorrect | 155 of 312 transitions moved at least two points. Largest move was three. Four rotations reached anchor 8. | 16 of 312 transitions moved two points. Largest move was two. All eight rotations stayed below anchor 8. |
| Three correct followed by three incorrect, repeated | 143 of 312 transitions moved at least two points. Largest move was three. | 18 of 312 transitions moved two points. Largest move was two. |

All eight areas were sampled by question 15 for these patterns in both
versions. The [paced routing unit tests](../../tests/unit/literacyMockPacedRouting.test.js)
exercise the bound, timing, coverage and preservation of eligible evidence.

The pacing repair uses a retained target and bounded adjustments grounded in
independent evidence. Keep the target stable through supported, familiar or
unscored responses. Prefer a nearby item in the planned area and keep its
actual demand within the movement bound. Judge the local policy on both soft
and sustained evidence, balanced coverage and runs near the floor or ceiling.
The [demand ladder](LITERACY_MOCK_DEMAND_LADDER.md) defines the implemented
limits. These are local editorial choices. Individual learner calibration
would require field data and empirical validation. Classroom reports describe
the operations and access conditions actually sampled.
