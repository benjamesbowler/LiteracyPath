import { TRANSFER_CONTEXTS } from "../../content/transfer/transferContextPolicy.js";

export function TransferMissionCard({ mission, onStart }) {
  if (!mission) return null;
  return (
    <section className="transfer-card" aria-labelledby="transfer-card-title">
      <div>
        <span>{TRANSFER_CONTEXTS[mission.context].label}</span>
        <h2 id="transfer-card-title">Try a new challenge</h2>
        <p>{mission.instruction}</p>
        <small>Try one together, then three on your own. Your level stays the same.</small>
      </div>
      <button type="button" onClick={onStart}>Start practice</button>
    </section>
  );
}
