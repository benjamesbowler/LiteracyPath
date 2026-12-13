const practice = {
  unfamiliar_word: "You tried three words.",
  controlled_sentence: "You tried three sentences.",
  connected_text: "You tried three little stories."
};

export function TransferMissionResult({ mission, onClose }) {
  return (
    <section className="transfer-result">
      <h2>{practice[mission.context]}</h2>
      <p>Practice is done. Your level stays the same.</p>
      <button type="button" onClick={onClose}>Back home</button>
    </section>
  );
}
