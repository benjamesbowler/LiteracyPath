import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCyclePresentation,
  presentationCycleOptions,
  presentationLessonTiming,
  PRESENTATION_DAYS
} from "../../src/utils/present/presentationBuilder.js";

test("launcher and daily deck agree on timings derived from every generated slide", () => {
  const cycles = presentationCycleOptions().filter(cycle => cycle.type !== "assessment");
  for (const cycle of cycles) for (const { value: day } of PRESENTATION_DAYS) {
    const deck = buildCyclePresentation(cycle.id, { day });
    const { slides, timing } = deck.manifest;
    const estimate = items => Math.round(items.reduce((seconds, item) =>
      seconds + item.responseTurns * timing.responseSeconds + timing.transitionSeconds, 0) / 6) / 10;
    assert.deepEqual(presentationLessonTiming(cycle.id, day), timing);
    assert.equal(deck.lessonPlan.timing, timing);
    const {focus, objective} = deck.lessonPlan;
    assert.ok(objective?.trim());
    if (day === "friday") assert.match(objective, /Weekly review/);
    else if (focus) assert.ok(objective.includes(focus));
    else {
      const ending = slides.find(slide => slide.patternFocus)?.patternFocus;
      if (ending) assert.ok(objective.includes("-" + ending));
      else assert.match(objective, /Review letters/);
      assert.ok(deck.html.includes(objective));
    }
    assert.equal(timing.budgetMinutes, day === "friday" ? 30 : 20);
    assert.equal(timing.estimatedMinutes, estimate(slides));
    assert.equal(timing.priorityEstimatedMinutes, estimate(slides.filter(item => item.priority === "core")));
    assert.equal(timing.observedMinutes, null);
    const priority = slides.filter(item => item.priority === "core");
    const turns = priority.reduce((sum, item) => sum + item.responseTurns, 0);
    assert.equal(timing.priorityResponseTurns, turns);
    assert.equal(timing.extraThinkingSeconds, 2);
    assert.equal(timing.priorityWithWaitSeconds, turns * 14 + priority.length * 20);
    assert.ok(timing.priorityWithWaitSeconds <= timing.budgetMinutes * 60, cycle.id + " " + day);
    for (const kind of ["p-syllable", "p-rhyming"]) {
      const rounds = deck.slideIndex.filter(item => item.cls === kind);
      if (rounds.length) {
        assert.equal(rounds.length, 3);
        assert.equal(rounds[0].priority, "core");
      }
    }
    for (const item of slides.filter(item => ["letter-formation", "grapheme-phoneme", "spelling-extension",
      "round-up", "supported-reading-comprehension", "cumulative-retrieval"].includes(item.construct))) {
      assert.equal(item.priority, "core");
    }
    assert.ok(priority.some(item => item.block === "blend"));
    const sort = slides.find(item => item.construct === "initial-phoneme" && item.priority === "extra");
    if (sort) {
      assert.equal(day, "tuesday");
      assert.ok(priority.filter(item => item.construct === "letter-formation").length >= 8);
      assert.ok(priority.some(item => item.construct === "encoding"));
    }

    const reading = slides.filter(item => item.block === "reading");
    const readingBlock = deck.lessonPlan.blocks.find(item => item.id === "reading");
    assert.equal(readingBlock.minutes, day === "friday" ? 12 : 7);
    assert.equal(readingBlock.estimatedMinutes, estimate(reading));
    assert.equal(reading.filter(item => item.construct === "supported-reading-comprehension").length, 4);
    assert.ok(reading.filter(item => item.construct === "supported-reading-comprehension").every(item => item.priority === "core"));

    assert.ok(timing.priorityEstimatedMinutes <= timing.budgetMinutes, cycle.id + " " + day);
    assert.equal(timing.extraSlideCount, slides.filter(item => item.priority === "extra").length);
    if (day !== "friday") {
      for (const extra of slides.filter(item => item.priority === "extra")) {
        assert.ok(["decoding","rhyme-recognition","syllable-counting","initial-phoneme","supported-sentence-ordering","weekly-retrieval"].includes(extra.construct), extra.construct);
      }
      continue;
    }
    assert.ok(timing.priorityEstimatedMinutes < timing.estimatedMinutes);
    assert.equal(timing.extraSlideCount, slides.filter(item => item.priority === "extra").length);
    for (const kind of ["p-word-build", "p-picture-match"]) {
      assert.deepEqual(deck.slideIndex.filter(item => item.cls === kind).map(item => slides[item.index].priority),
        ["core", "extra", "extra"]);
    }
    assert.equal(reading.filter(item => item.reread && item.priority === "extra").length, 2);
  }
});

test("explicit timing allowances update the estimates while preserving the nominal target", () => {
  const options = { day: "friday", planningBudgetMinutes: 25, timingAllowances: { responseSeconds: 15, transitionSeconds: 0 } };
  const deck = buildCyclePresentation("cycle-19", options);
  const { slides, timing } = deck.manifest;
  assert.equal(timing.nominalBudgetMinutes, 30);
  assert.equal(timing.budgetMinutes, 25);
  assert.equal(timing.transitionSeconds, 0);
  assert.equal(timing.estimatedMinutes, Math.round(slides.reduce((turns, item) => turns + item.responseTurns, 0) * 15 / 6) / 10);
  assert.deepEqual(presentationLessonTiming("cycle-19", options.day, options), timing);
});

import { getRuntimeGuidedReadingBooks } from '../../src/utils/guidedReading/runtimeBooks.js';
import { getElSkillsBlockCycle } from '../../src/data/elSkillsBlockCycles.js';
test('each paired teaching suggestion opens the named, published edition and has a book-specific purpose',()=>{
 const library = new Map(getRuntimeGuidedReadingBooks().map(book=>[book.id,book]));
 const purposes=new Map();
 for(let n=1;n<=27;n++){
  const plan=getElSkillsBlockCycle('cycle-'+n).guidedReadingRecommendations;
  for(const rec of [plan.fiction,plan.nonfiction]){
   const book=library.get(rec.bookId);
   assert.ok(book,rec.bookId);
   assert.equal(rec.title,book.title);
   assert.equal(rec.level,book.appReadingLevel,book.id);
   assert.ok(rec.reason.length>25);
   if(purposes.has(rec.reason))assert.equal(purposes.get(rec.reason),book.id);
   purposes.set(rec.reason,book.id);
  }
 }
 assert.equal(purposes.size,18);
});

test("discussion protects a minute for repairs at 18 seconds per response across all 135 lessons", () => {
  let count = 0;
  for (const { id } of presentationCycleOptions().filter(cycle => cycle.type !== "assessment")) {
    for (const { value: day } of PRESENTATION_DAYS) {
      const { slides, timing } = buildCyclePresentation(id, { day, discussion: true }).manifest;
      const original = buildCyclePresentation(id, { day }).manifest.slides;
      const label = id + " " + day;
      assert.deepEqual(presentationLessonTiming(id, day, { discussion: true }), timing, label);
      const core = slides.filter(s => s.priority === "core");
      const seconds = core.reduce((total, s) => total + s.responseTurns * 18 + 20, 0);
      assert.equal(seconds, timing.priorityWithWaitSeconds, label);
      assert.ok(seconds + 60 <= timing.budgetMinutes * 60, label);
      const prompts = items => items.map(s => [s.target, s.construct, s.responseTurns]);
      assert.deepEqual(prompts(slides), prompts(original), label);
      const protectedSlide = s => s.priority === "core" && (s.newTargets?.length || s.oralRound === 1 ||
        ["grapheme-phoneme", "long-vowel-spelling", "high-frequency-word", "spelling-extension",
         "cumulative-retrieval", "round-up", "encoding", "supported-reading-comprehension",
         "weekly-retrieval"].includes(s.construct) || s.letterCase === "lower");
      assert.deepEqual(prompts(slides.filter(protectedSlide)), prompts(original.filter(protectedSlide)), label);
      assert.ok(core.some(item => item.block === "blend"), label);
      const reading = core.filter(s => s.construct === "supported-shared-reading" && !s.reread);
      const language = core.filter(s => ["supported-basic-grammar", "supported-print-conventions"].includes(s.construct));
      assert.ok(reading.length, label);
      assert.deepEqual(reading.map(s => s.target), language.map(s => s.sourceCaption), label);
      assert.deepEqual(reading.map(s => s.imagePath), language.map(s => s.imagePath), label);
      assert.ok(core.slice(-4).every(s => s.construct === "supported-reading-comprehension"), label);
      count++;
    }
  }
  assert.equal(count, 135);
});
