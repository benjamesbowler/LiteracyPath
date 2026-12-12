import { useContext, useEffect, useRef, useState } from "react";
import "../../styles/learning-response.css";
import { LetterNameReplay } from "./letterNameReplay.js";
import { learningModelPart } from "../../utils/learningResponseAdapters.js";

export function LearningTeachingCard({ episode, explanation, image, word, passage, onGuided, onGuidedStep, onReplay, onLeave, disabled = false }) {
  const nameReplay = useContext(LetterNameReplay);
  const cardRef = useRef(null);
  const headingRef = useRef(null);
  const values = Array.isArray(episode.expected) ? episode.expected : [episode.expected];
  const parts = values.map(value => learningModelPart(value, episode.question));
  const sourceLetter = episode.question.mechanicId === "letterPair" ? episode.question.modelForm : "";
  const actionRef = useRef(null);
  const [matched, setMatched] = useState(() => {
    if (Number.isInteger(episode.guidedCursor)) return episode.guidedCursor;
    if (episode.question.mechanicId !== "wordBuild" || !Array.isArray(episode.responses.at(-1)?.selected)) return 0;
    const built = episode.responses.at(-1).selected;
    const firstDifference = values.findIndex((value, index) => String(value) !== String(built[index]));
    return firstDifference < 0 ? 0 : firstDifference;
  });
  useEffect(() => { onReplay?.();
    // The parent keys this card by presentation phase. Replay once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      // Replacing the answer board must leave keyboard and screen-reader
      // users at the new explanation, without choosing its modeled answer.
      headingRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [episode.id, episode.phase]);
  useEffect(() => { if (matched > 0 && !disabled) actionRef.current?.focus(); }, [matched, disabled]);
  const place = index => {
    if (disabled || index !== matched) return;
    if (onGuidedStep?.(index) === false) return;
    setMatched(index + 1);
    if (index + 1 === parts.length) onGuided(episode.expected);
  };
  return <section ref={cardRef} className="learning-teaching-card" data-learning-phase={episode.phase} data-learning-episode={episode.id} aria-labelledby="learning-teaching-title">
    <p className="learning-teaching-kicker">{episode.phase === "finish_teaching" ? "Let's practise together" : "Learn together"}</p>
    <h2 ref={headingRef} id="learning-teaching-title" tabIndex={-1}>Look, listen, then match</h2>
    {image && <img className="learning-teaching-picture" src={image} alt={word || "The question picture"} />}
    {passage && <p className="learning-teaching-passage">{passage}</p>}
    <p className="learning-teaching-explanation">{explanation}</p>
    <div className="learning-teaching-example">
      {sourceLetter && nameReplay}
      <div className="learning-teaching-model" aria-label="Worked example">{sourceLetter && <><span>{sourceLetter}</span><span aria-hidden="true">→</span></>}{parts.map((part, index) => <span key={index}>{part.image && <img src={part.image} alt="" />}{part.label}</span>)}</div>
      {onReplay && <button className="learning-teaching-replay" type="button" onClick={onReplay} disabled={disabled}>Hear it again</button>}
    </div>
    <p className="learning-teaching-instruction">Match this example.</p>
    <div className="learning-guided-parts">{parts.map((part, index) => <button key={index} ref={index === matched ? actionRef : null} className="learning-guided-action" type="button" data-guided-model="" disabled={disabled || index !== matched} onClick={() => place(index)}
      aria-label={`Match ${part.label}`} aria-pressed={index < matched}>{part.image && <img src={part.image} alt="" />}<span>{part.label}</span>{index < matched && <span aria-hidden="true">✓</span>}</button>)}</div>
    {onLeave && <button className="learning-teaching-leave" type="button" onClick={onLeave}>Try something else</button>}
  </section>;
}
