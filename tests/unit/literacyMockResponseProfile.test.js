import test from "node:test";
import assert from "node:assert/strict";
import { literacyMockResponseProfile } from "../../src/utils/literacyMockResponseProfile.js";
import { mockChoices } from "../../src/utils/literacyMockPlanner.js";
import { LITERACY_MOCK_RUNTIME_V18 as bank } from "../../src/data/generated/literacyMockRuntimeV18.generated.js";

const row = q => ({ questionId: q.id, domainId: q.domainId, itemSnapshot: q, selected: q.answer, isCorrect: true, classification: "independent" });
const profile = (responses, seed = "seat-B") => literacyMockResponseProfile({ contentVersion: "literacy-mock-v18",
  run: { plan: { seed, itemIds: responses.map(r => r.questionId) } }, responses });
test("the complete published V18 bank separates text, spoken and pictured demands and reproduces the actual option order", t => {
  const rows = bank.map(row);
  const { tasks, orders } = profile(rows);
  assert.equal(tasks.reduce((n, v) => n + v.count, 0), bank.length);
  const read = tasks.find(task => task.label === "Reading a printed passage");
  assert.equal(read.count, 289);
  assert.equal(orders.reduce((n, v) => n + v.total, 0), bank.filter(q => q.format === "choice").length);
  for (const group of orders) assert.deepEqual(group.selected, group.keys);
  t.diagnostic(JSON.stringify(tasks));
});
test("alphabet spelling with a spoken target separates dictation from picture-supported spelling", () => {
  const spelling = bank.filter(q => q.format === "build_word" && q.alphabetSpelling
    && q.modality === "recognition" && q.requiredAudioCues.some(c => c.role === "target_word"));
  const spoken = spelling.filter(q => !q.image);
  const pictured = spelling.filter(q => q.image);
  assert.equal(spoken.length, 38);
  assert.deepEqual(profile(spoken.map(row)).tasks, [{ label: "Spelling from dictation", count: spoken.length }]);
  assert.deepEqual(profile(pictured.map(row)).tasks, [{ label: "Picture with spoken content", count: pictured.length }]);
});
test("position evidence requires the saved order and excludes help, repeats and unknown or mismatched answers", () => {
  const items = bank.filter(q => q.format === "choice" && q.choices.length === 4).slice(0, 8);
  const rows = items.map(q => {
    const selected = mockChoices(q, "seat-B")[0].id;
    return { ...row(q), selected, isCorrect: selected === q.answer };
  });
  const sample = profile(rows);
  assert.deepEqual(sample.orders[0].selected, [8, 0, 0, 0]);
  assert.notDeepEqual(sample.orders[0].keys, sample.orders[0].selected);
  assert.deepEqual(profile(rows, "").orders, []);
  assert.deepEqual(profile(rows.map(r => ({...r, selected: "absent"}))).orders, []);
  assert.deepEqual(profile(rows.map(r => ({...r, isCorrect: !r.isCorrect}))).orders, []);
  for (const classification of ["familiar", "supported", "media_failed", "incomplete", "content_invalid", "unscored"]) {
    assert.deepEqual(profile(rows.map(r => ({ ...r, classification }))), { tasks: [], orders: [] });
  }
});
test("the same printed passage with narration, a picture or missing access history is kept out of the print-only count", () => {
  const item = bank.find(q => q.domainId === "reading" && q.passage && q.evidenceModality === "text");
  const rows = [item, {...item, passageAudioUsed: true}, {...item, passageAccess: "audio_only"}, {...item, image: "photo"},
    {...item, evidenceModality: null, modality: null}, {...item, requiredAudioCues: [{role:"choice"}]}].map(row);
  const {tasks} = profile(rows);
  assert.equal(tasks.find(t => t.label === "Reading a printed passage").count, 1);
  assert.equal(tasks.length, 6);
});
