import { TRANSFER_CONTEXTS } from "../../../content/transfer/transferContextPolicy.js";
import { TRANSFER_MISSIONS } from "../../../content/transfer/transferMissionRegistry.js";

const targets = {
  cvc_short_vowels: "Short vowels",
  digraphs: "Digraphs",
  blends: "Initial blends"
};

function Observation({ row }) {
  const mission = TRANSFER_MISSIONS.find(candidate =>
    candidate.id === row.missionId && candidate.contentVersion === row.contentVersion
  );
  const results = Array.isArray(row.itemResults) ? row.itemResults : [];
  const verified = mission && results.length === mission.items.length && results.every((result, index) => {
    const item = mission.items[index];
    return item.id === result?.itemId && item.choices.includes(result.firstResponse)
      && result.firstResponseCorrect === (result.firstResponse === item.answer);
  });
  const firstTry = results.filter(result => result?.firstResponseCorrect).length;
  const corrected = results.filter(result => result?.state === "correct_after_support").length;
  const requested = results.filter(result => result?.wordCueRequested).length;
  const date = Date.parse(row.completedAt);
  return (
    <li>
      <strong>{targets[row.targetKey] || "Transfer activity"}</strong>
      <span>{TRANSFER_CONTEXTS[row.context]?.label || "Context unavailable"}
        {Number.isFinite(date) && " · " + new Date(date).toLocaleDateString()}
      </span>
      {verified ? (
        <>
          <span>{firstTry} of {results.length} correct on the first try. {corrected} corrected with help.</span>
          {requested > 0 && <small>Word audio requested on {requested} of {results.length} items.</small>}
          {results.map((result, index) => {
            if (result.firstResponseCorrect) return null;
            const item = mission.items[index];
            return <small key={item.id}>For <strong>{item.completedWord || item.answer}</strong>, the first choice was “{result.firstResponse}”.</small>;
          })}
        </>
      ) : (
        <small>First choices unavailable for this record.
          {results.length > 0 && ` The saved result marked ${results.filter(item => item?.state === "correct").length} of ${results.length} correct.`}
        </small>
      )}
    </li>
  );
}

export function TransferEvidencePanel({ evidence = [] }) {
  return (
    <section className="transfer-evidence-panel">
      <h3>Transfer observations</h3>
      <p>These short practice tasks do not change mastery. Check a tricky spelling in another word before planning more practice.</p>
      {!evidence.length ? <p>No transfer samples yet.</p> : (
        <ul>{evidence.map(row => <Observation key={row.missionId + "-" + row.completedAt} row={row} />)}</ul>
      )}
    </section>
  );
}
