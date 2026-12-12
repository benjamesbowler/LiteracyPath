import { useMemo, useState } from "react";
import { skillTree } from "../../skillTree.js";
import { groupRosterLabels, cardTarget, groupSkillId, teachingExample } from "../../utils/groupTeaching.js";
import { groupFollowUp } from "../../utils/groupFollowUp.js";
import { groupCueSheet } from "../../utils/groupCueSheet.js";
import { openHtmlDocument } from "../../utils/openHtmlDocument.js";
import { localDateKey } from "../../utils/localDateKey.js";
import "./groupTeaching.css";

const practiceGames = {
  initial_sounds: "sound-safari", rhyming: "rhyme-pop", cvc_short_vowels: "cvc-word-builder",
  hfw_1_25: "sight-word-memory", hfw_26_50: "sight-word-memory",
  hfw_51_75: "pop-the-word", hfw_76_100: "pop-the-word",
  sentence_comprehension: "sentence-express"
};

function Practice({ client, plan, target, ids, onPrepare, onExample }) {
  const [resources, setResources] = useState(null);
  const [status, setStatus] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const example = teachingExample(plan.skillId, target);
  const ready = confirmed && ids.length > 0 && Boolean(onPrepare);
  async function load() {
    setStatus("Looking for current books…");
    try {
      const [{ groupBooks }, { GAME_LIST }] = await Promise.all([
        import("../../utils/groupResources.js"), import("../../data/learnGamesData.js")
      ]);
      const books = await groupBooks(client, plan.skillId, target);
      const game = GAME_LIST.find(row => !row.hidden && row.id === practiceGames[plan.skillId]);
      setResources({ books, game });
      setStatus(books.length ? "" : "No verified page match. Choose an example together.");
    } catch {
      setStatus("The library could not be checked. Try again before assigning a book.");
    }
  }
  function print() {
    const result = openHtmlDocument({ name: "teachingCards", autoPrint: true,
      html: groupCueSheet(plan.skillId, example, resources?.books[0], plan.checkOn) });
    setStatus(result.ok ? "" : "Allow the print window and try again.");
  }
  if (!example) return null;
  return <div className="group-tools">
    <strong>Teacher example · {example.cards.join(" · ")}</strong>
    {example.activity !== plan.activity && <p>{example.activity}</p>}
    <p>One minute to model, three to practise together and one for individual turns. Print uses this example and omits pupil details and private notes.</p>
    <div className="teacher-intervention-form-actions">
      {onExample && example.activity !== plan.activity &&
        <button type="button" className="lp-button lp-button-secondary" onClick={onExample}>Use this activity</button>}
      <button type="button" className="lp-button lp-button-secondary" disabled={!plan.checkOn} onClick={print}>Print teaching cards</button>
      {!resources && <button type="button" className="lp-button lp-button-secondary" onClick={load}
        disabled={status.startsWith("Looking")}>Find books and iPad practice</button>}
    </div>
    {status && <p role="status">{status}</p>}
    {resources && <>
      <p>Read the page first. A spelling match can sound different. Check the book level and any cycle prerequisites. Games practise the wider skill.</p>
      <label><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
        I have checked the activity for these pupils.</label>
      {resources.books.map(book => <div key={book.id}>
        <strong>{book.title} · {book.level}</strong>
        <p>{book.mode} · Page {book.page}</p>
        <p>“{book.text}”</p>
        <button type="button" className="lp-button lp-button-secondary" disabled={!ready}
          onClick={() => onPrepare(ids, { audience: "selected_students", target: "assigned_book", bookId: book.id })}>
          Prepare {book.title} on iPads
        </button>
      </div>)}
      {resources.game && <button type="button" className="lp-button lp-button-secondary" disabled={!ready}
        onClick={() => onPrepare(ids, { audience: "selected_students", target: "arcade_game", gameId: resources.game.id })}>
        Prepare {resources.game.title} on iPads
      </button>}
    </>}
  </div>;
}

function score(sample) {
  return sample ? sample.correct + "/" + sample.scored + " (" + localDateKey(new Date(sample.time)) + ")" : "no check";
}

export default function GroupTeachingTools({ plan, group, client, ids, rows, onPrepare, setDraft, classId, deliveredAt, history }) {
  const skill = skillTree.find(item => item.id === plan.skillId);
  const target = group ? (groupSkillId(group.skillId) === plan.skillId ? group.itemKey : "") : cardTarget(plan.activity);
  const labels = useMemo(() => groupRosterLabels(rows), [rows]);
  const samples = useMemo(() => groupFollowUp(history, classId, ids, plan.skillId, deliveredAt),
    [history, classId, ids, plan.skillId, deliveredAt]);
  const missing = ids.filter(id => !samples?.get(id)?.after);
  const due = samples && deliveredAt && plan.checkOn <= localDateKey() && missing.length > 0;
  return <section className="group-tools" aria-label="Group practice and independent check">
    {setDraft ? <>
      <div className="teacher-intervention-form-grid">
        <label><span>Independent Skills check</span>
          <select required value={plan.skillId || ""} onChange={event => {
            const skillId = event.target.value;
            setDraft(current => ({ ...current, skillId }));
          }}>
            <option value="">Choose the skill to check</option>
            {skillTree.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label><span>Check after teaching</span>
          <input required type="date" value={plan.checkOn || ""} min={plan.plannedFor}
            onChange={event => setDraft(current => ({ ...current, checkOn: event.target.value }))} />
        </label>
      </div>
      {plan.checkOn <= plan.plannedFor && <p role="alert">Choose a check date after the teaching day.</p>}
    </> : <>
      <strong>{due ? "Check due" : "Independent check"} · {skill.label} · {plan.checkOn}</strong>
      {!ids.length ? <p>The group has changed. Review the class list before preparing a session.</p> :
        !deliveredAt ? <p>Mark the group as taught before checking independently.</p> :
        !samples ? <p>Waiting for complete assessment history.</p> : <>
          <p>Latest independent answers before and after teaching. Different questions can affect the result.</p>
          <ul>{ids.map(id => {
            const result = samples.get(id);
            return <li key={id}>{labels.get(id)} · Before {score(result.before)} · After {score(result.after)}</li>;
          })}</ul>
          {missing.length > 0 && onPrepare && <button type="button" className="lp-button lp-button-secondary"
            onClick={() => onPrepare(missing, { target: "skills_assessment", purpose: "assess",
              audience: "selected_students", skillId: skill.id })}>Prepare independent check ({missing.length})</button>}
        </>}
    </>}
    {skill && <Practice key={JSON.stringify([ids, plan.skillId, target, plan.focus])} client={client}
      plan={plan} target={target} ids={ids} onPrepare={onPrepare}
      onExample={setDraft && (() => setDraft(current => ({ ...current, activity: teachingExample(plan.skillId, target).activity })))} />}
  </section>;
}
