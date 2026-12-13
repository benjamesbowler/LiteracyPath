import { mockChoices } from "./literacyMockPlanner.js";

// Describe what each item asked the child to do. A recorded direction alone
// does not turn a print task into a listening task. Do not reconstruct missing
// history or change the eligibility, correctness or demand of a response.
function responseTask(row) {
  const q = row.itemSnapshot || {};
  const mode = q.modality || q.literacyModality;
  const access = q.passageAccess || row.passageAccess;
  const cues = q.requiredAudioCues || [];
  const named = q.choices?.some(c => c.audioPath && row.audioDelivery?.[c.audioPath] === "completed")
    || cues.some(c => c.role === "choice");
  const pictured = q.image || q.choices?.some(c => c.image) || q.evidenceModality?.includes("image");
  const mixed = q.oralLanguageAccess || q.passageAudioUsed || q.evidenceModality === "audio+text"
    || ["audio+text", "text_and_audio"].includes(access)
    || (q.passage && q.displayPassageDuringResponse === true && mode === "listening");
  const heard = mode === "listening" || access === "audio_only" || mode === "audio"
    || q.evidenceModality?.includes("audio") || cues.some(c => c.role === "passage");
  // Some alphabet tasks store "recognition" even though the target is only heard.
  const spokenSpelling = q.format === "build_word" && q.alphabetSpelling && !pictured
    && cues.some(c => c.role === "target_word");
  if (mode === "dictation" || spokenSpelling) return "Spelling from dictation";
  if (pictured) return heard || named || mixed ? "Picture with spoken content" : "Picture with print or another cue";
  if (mixed || q.evidenceModality === "audio+print") return "Print with spoken content";
  if (heard) return "Listening without pictures";
  if (named) return "Spoken options without pictures";
  if (q.passage && row.domainId === "reading" && mode === "reading"
    && (q.evidenceModality === "text" || access === "text_only")) return "Reading a printed passage";
  if (mode === "reading" || ["text", "print"].includes(q.evidenceModality)) return "Other print tasks";
  return "Other or unrecorded task format";
}

export function literacyMockResponseProfile(pupil) {
  const tasks = new Map();
  const orders = new Map();
  const plan = pupil.run?.plan;
  for (const row of pupil.responses) {
    if (row.classification !== "independent") continue;
    const label = responseTask(row);
    tasks.set(label, (tasks.get(label) || 0) + 1);

    // Use the learner renderer’s seeded order, never the stored catalogue
    // index. Only reproduce a single, exact selection in the current edition.
    const q = row.itemSnapshot;
    if (pupil.contentVersion !== "literacy-mock-v18" || !q || q.contentVersion !== pupil.contentVersion
      || typeof plan?.seed !== "string" || !plan.seed.trim() || !plan.itemIds?.includes(row.questionId)
      || q.format !== "choice" || q.answerMode !== "exact" || q.id !== row.questionId
      || !Array.isArray(q.choices) || q.choices.length < 2 || q.choices.some(c => !c?.id)) continue;
    const ids = mockChoices(q, plan.seed).map(c => c.id);
    const index = ids.indexOf(row.selected);
    const correct = ids.indexOf(q.answer);
    if (index < 0 || correct < 0 || new Set(ids).size !== ids.length || (index === correct) !== row.isCorrect) continue;
    if (!orders.has(ids.length)) orders.set(ids.length, {
      size: ids.length, total: 0, selected: ids.map(() => 0), keys: ids.map(() => 0)
    });
    const order = orders.get(ids.length);
    order.total++;
    order.selected[index]++;
    order.keys[correct]++;
  }
  return { tasks: [...tasks].map(([label, count]) => ({ label, count })), orders: [...orders.values()] };
}
