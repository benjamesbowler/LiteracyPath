import { isValidFirstSoundChoice } from "../../data/cycleSoundWords.js";
import ActivityButton from "../ActivityButton.jsx";
import { withRepairedImageVersion } from "../../utils/repairedImageVersion.js";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SpeakerIcon } from "../elQuest/AdventureRoundFrame.jsx";
import CycleTraceActivity from "./CycleTraceActivity.jsx";

export function CycleIcon({ name, ...props }) {
  const paths = {
    star: "m12 2 3 6.1 6.7 1-4.8 4.7 1.1 6.7-6-3.2-6 3.2 1.1-6.7L2.3 9.1 6.7-1Z",
    play: "m8 4 13 8-13 8Z",
    pause: "M8 5v14M16 5v14",
    home: "m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    retry: "M4 10a8 8 0 1 1 1 8M4 4v6h6",
    tick: "m5 12 4 4L19 6",
    sentence: "M8 5 3 10H1v4h2l5 5ZM12 6h4m4 0h2M12 12h10M12 18h2m4 0h4",
    word: "M8 5 3 10H1v4h2l5 5ZM12 12h10",
  };
  return <svg viewBox="0 0 24 24" fill={name === "star" || name === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name] || paths.star} /></svg>;
}

const PictureRevision = createContext(0);

function Picture({ src, word, onFailure, className = "" }) {
  const revision = useContext(PictureRevision);
  return <img key={`${src}:${revision}`} className={`cycle-picture ${className}`} src={withRepairedImageVersion(src)} alt={word || ""} draggable="false" data-assessment-media-kind="evidence" data-assessment-media-role="picture" onError={onFailure} />;
}

function HearPicture({ choice, disabled, onHear }) {
  return <ActivityButton type="button" className="cycle-picture-hear wa-audio" aria-label={`Hear ${choice.label || choice.value}`} disabled={disabled} data-audio-action="replay" onClick={() => onHear?.(choice.audio, choice.label || choice.value)}><SpeakerIcon /></ActivityButton>;
}

function ContextReplays({ disabled, onReplayPart }) {
  return <div className="cycle-context-replays" role="group" aria-label="Listen again">
    {["sentence", "word"].map(part => (
      <ActivityButton key={part} type="button" className="cycle-picture-hear wa-audio" data-audio-action="replay"
        data-context-part={part} aria-label={`Hear the ${part}`} disabled={disabled} onClick={() => onReplayPart(part)}>
        <CycleIcon name={part} />
        <span>{part === "sentence" ? "Sentence" : "Word"}</span>
      </ActivityButton>
    ))}
  </div>;
}

function ChoiceActivity({ round, disabled, onCommit, onHear, onReplayPart, onMediaFailure, supportLevel, assessment, audioUnavailable, onInteraction }) {
  const [selected, setSelected] = useState(null);
  const [showWord, setShowWord] = useState(false);
  const lock = useRef(false);
  const pictureNamesUsed = useRef(false);
  const pictureChoice = round.mechanicId === "pictureSound" || round.mechanicId === "rhymeMatch" || round.variant === "wordParts";
  const rhyme = round.mechanicId === "rhymeMatch";
  const spellingTransfer = round.variant === "spellingTransfer";
  const spelling = spellingTransfer || round.variant === "longVowelSpelling" || round.variant === "supplementalSpelling";
  const isCorrect = choice => String(choice.value) === String(round.answer) || isValidFirstSoundChoice(round, choice.value);
  const select = choice => {
    if (disabled || lock.current) return;
    lock.current = true;
    setSelected(choice.value);
    const supportUsed = spellingTransfer ? [showWord ? "word_model" : "partial_word_model"]
      : pictureNamesUsed.current ? ["picture_name_replay"] : [];
    if (onCommit({ correct: isCorrect(choice), selected: choice.value, evidence: { supportLevel, ...(supportUsed.length ? { independent: false, supportUsed } : {}) } }) === false) {
      lock.current = false; setSelected(null);
    }
  };
  return <div className={`cycle-choice-play cycle-choice-play--${round.mechanicId}`}>
    {spelling ? <div className="cycle-picture-model cycle-vowel-model">
        {spellingTransfer && !showWord && selected !== round.answer
          ? <strong className="cycle-vowel-word" aria-label={`${round.wordBeforeGap} missing letters ${round.wordAfterGap}`.trim()}>{round.wordBeforeGap}<span className="cycle-spelling-gap" aria-hidden="true" />{round.wordAfterGap}</strong>
          : <strong className="cycle-vowel-word">{spellingTransfer ? round.targetWord : round.model}</strong>}
        {round.actionBase && !assessment && <span>Action word: {round.actionBase}</span>}
        <ActivityButton type="button" className="cycle-picture-hear wa-audio" aria-label={spellingTransfer ? "Hear the word" : `Hear ${round.targetWord}`} disabled={disabled} data-audio-action="replay" onClick={() => onHear?.(round.audio, round.targetWord)}><SpeakerIcon /></ActivityButton>
        {spellingTransfer && audioUnavailable && !showWord && <ActivityButton type="button" className="cycle-spelling-word-help" disabled={disabled} onClick={() => { onInteraction?.(); setShowWord(true); }}>Read the word</ActivityButton>}
      </div> : round.mechanicId === "pictureSound" ? round.variant === 'wordMeaning' ? null : <div className="cycle-sound-sun" aria-label={`Find the ${round.targetGrapheme} sound`}><span>{round.targetGrapheme}</span><SpeakerIcon /></div> :
      <div className={`cycle-picture-model${rhyme ? " cycle-picture-model--rhyme" : ""}`}>
        <Picture src={round.image} word={round.imageWord || round.targetWord} onFailure={onMediaFailure} />
        {round.mechanicId === "letterMatch" && round.variant !== "wordListen" && <span className="cycle-model-letter" aria-hidden="true">{round.variant === "letterCase" ? round.model : "?"}</span>}
        {round.contextText ? <ContextReplays disabled={disabled} onReplayPart={onReplayPart} />
          : <ActivityButton type="button" className="cycle-picture-hear wa-audio" aria-label={`Hear ${round.targetWord}`} disabled={disabled} data-audio-action="replay" onClick={() => onHear?.(round.audio, round.targetWord)}><SpeakerIcon /></ActivityButton>}
        {rhyme && <div className="cycle-rhyme-link" aria-hidden="true">↔</div>}
      </div>}
    <div className={`cycle-play-choices${spelling ? " cycle-vowel-choices" : ""}`} role="group" aria-label={pictureChoice ? "Choose a picture" : round.variant === "wordListen" ? "Choose a word" : spelling ? (round.variant === "longVowelSpelling" ? "Choose a vowel spelling" : "Choose a spelling") : "Choose a letter"}>
      {round.choices.map(choice => <div className="cycle-choice-wrap" key={choice.id || choice.value}>
        <ActivityButton type="button" className={`cycle-answer wa-choice ${pictureChoice ? "cycle-answer--picture" : round.variant === "wordListen" ? "cycle-answer--word" : "cycle-answer--letter"}${supportLevel >= 2 && isCorrect(choice) ? " cycle-answer--hint" : ""}`} aria-label={choice.label || String(choice.value)} aria-pressed={selected === choice.value} disabled={disabled || selected !== null} onClick={() => select(choice)}>
          {pictureChoice ? <Picture src={choice.image} word={choice.label} onFailure={onMediaFailure} /> : <span>{choice.label || choice.value}</span>}
          <span className="cycle-choice-marker" aria-hidden="true">{selected === choice.value && <CycleIcon name={isCorrect(choice) ? "tick" : "retry"} />}</span>
        </ActivityButton>
        {pictureChoice && <HearPicture choice={choice} disabled={disabled} onHear={(...args) => { if (round.variant === 'wordMeaning') pictureNamesUsed.current = true; onHear?.(...args); }} />}
      </div>)}
    </div>
  </div>;
}

function WordBuild({ round, disabled, feedbackPending, onCommit, onHear, onReplayPart, onMediaFailure, supportLevel, onStep }) {
  const expected = Array.isArray(round.answer) ? round.answer : (round.letters || round.graphemes || [...String(round.answer || round.targetWord)]);
  const changing = round.variant === "wordChange";
  const completing = round.variant === "wordComplete";
  const [built, setBuilt] = useState(() => changing ? [...round.beforeLetters] : completing ? [...round.initialLetters] : []);
  const [changeSlot, setChangeSlot] = useState(null);
  const nextIndex = changing ? changeSlot : completing ? round.missingIndex : built.length;
  const [miss, setMiss] = useState(null);
  const locked = useRef(false);
  const model = round.modelWord || (round.variant === "highFrequency" ? round.targetWord : "");
  const completionEvidence = completing ? { independent: false, supportUsed: ['partial_spelling_model'], missingIndex: round.missingIndex } : {};
  useEffect(() => {
    if (feedbackPending || !locked.current) return;
    locked.current = false;
    setMiss(null);
  }, [feedbackPending]);
  const place = choice => {
    if (disabled || locked.current || miss !== null || (changing && changeSlot === null)) return;
    const value = String(choice.value);
    if (value !== String(expected[nextIndex]) || (changing && nextIndex !== round.changeIndex)) {
      locked.current = true;
      setMiss(value);
      const accepted = onCommit({ correct: false, selected: changing || completing ? built.map((letter, index) => index === nextIndex ? value : letter) : [...built, value], evidence: { supportLevel, ...completionEvidence, ...(model ? { independent: false, supportUsed: ["visible_word_model"] } : {}) } });
      if (accepted === false) { locked.current = false; setMiss(null); }
      return;
    }
    const next = changing || completing ? built.map((letter, index) => index === nextIndex ? value : letter) : [...built, value];
    setBuilt(next);
    onStep?.(choice.audio);
    if (next.length === expected.length && next.every(Boolean)) {
      locked.current = true;
      const accepted = onCommit({ correct: true, selected: next, evidence: { supportLevel, ...completionEvidence, ...(model ? { independent: false, supportUsed: ["visible_word_model"] } : {}) } });
      if (accepted === false) { locked.current = false; setBuilt(built); }
    }
  };
  return <div className="cycle-word-workshop">
    <div className="cycle-build-target">
      {changing && <div className="cycle-before-word"><Picture src={round.beforeImage} word={round.beforeWord} onFailure={onMediaFailure} /><span>{round.beforeWord}</span></div>}
      {changing && <CycleIcon name="arrow" className="cycle-change-arrow" />}
      <Picture src={round.image} word={round.imageWord || round.targetWord} onFailure={onMediaFailure} />
      {model && <strong className="cycle-copy-model" aria-label={`Word model ${model}`}>{model}</strong>}
      {round.contextText ? <ContextReplays disabled={disabled} onReplayPart={onReplayPart} />
        : <ActivityButton type="button" className="cycle-picture-hear wa-audio" aria-label={`Hear ${round.targetWord}`} disabled={disabled} data-audio-action="replay" onClick={() => onHear?.(round.audio, round.targetWord)}><SpeakerIcon /></ActivityButton>}
    </div>
    <div className="cycle-word-train wa-slots" role="group" aria-label="Word you are building">
      {expected.map((_, index) => <div key={index} className={`cycle-word-car${index === nextIndex ? " cycle-word-car--next" : ""}${built[index] ? " cycle-word-car--filled" : ""}`} aria-label={`Letter ${index + 1}: ${built[index] || "empty"}`}><span>{changing ? <ActivityButton type="button" className={`cycle-change-letter${supportLevel >= 2 && index === round.changeIndex ? " cycle-answer--hint" : ""}`} aria-label={`Change letter ${index + 1}: ${built[index]}`} aria-pressed={changeSlot === index} disabled={disabled || miss !== null} onClick={() => { setChangeSlot(index); onStep?.(); }}>{built[index]}</ActivityButton> : built[index] || ""}</span></div>)}
    </div>
    <div className="cycle-letter-bank" role="group" aria-label="Letters to build the word">
      {round.choices.map(choice => <ActivityButton type="button" key={choice.id || choice.value} className={`cycle-letter-block wa-choice${supportLevel >= 2 && String(choice.value) === String(expected[changing ? round.changeIndex : nextIndex]) ? " cycle-answer--hint" : ""}`} disabled={disabled || miss !== null || (changing && changeSlot === null)} onClick={() => place(choice)} aria-label={`Add ${choice.label || choice.value}`}><span>{choice.label || choice.value}</span></ActivityButton>)}
    </div>
  </div>;
}

function SoundSort({ round, disabled, feedbackPending, assessment, onCommit, onHear, onMediaFailure, supportLevel, onSubtarget, priorResponses = [] }) {
  const objects = round.objects || [{ word: round.targetWord, image: round.image, audio: round.audio, answer: round.answer }];
  const [initialPlacements] = useState(() => {
    const restored = [];
    for (const item of objects.slice(0, -1)) {
      const response = priorResponses.find(record => record.itemKey === item.word && (assessment || record.evidence?.objectCorrect));
      if (!response) break;
      restored.push({ ...item, bin: item.answer, correct: response.evidence?.objectCorrect === true });
    }
    return restored;
  });
  const [objectIndex, setObjectIndex] = useState(initialPlacements.length);
  const [placements, setPlacements] = useState(initialPlacements);
  const [picked, setPicked] = useState(false);
  const [selected, setSelected] = useState(null);
  const [dragPosition, setDragPosition] = useState(null);
  const [hoveredBin, setHoveredBin] = useState(null);
  const object = objects[objectIndex];
  const drag = useRef(null);
  const lock = useRef(false);
  const pending = useRef(null);
  const subtargetCallback = useRef(onSubtarget);
  const cancelDrag = () => {
    const held = drag.current;
    drag.current = null;
    if (held?.element.hasPointerCapture?.(held.id)) held.element.releasePointerCapture(held.id);
    setDragPosition(null); setHoveredBin(null);
  };
  useEffect(() => {
    window.addEventListener("blur", cancelDrag);
    return () => window.removeEventListener("blur", cancelDrag);
  }, []);
  useEffect(() => {
    if (!disabled) return undefined;
    const held = drag.current;
    drag.current = null;
    if (held?.element.hasPointerCapture?.(held.id)) held.element.releasePointerCapture(held.id);
    const frame = requestAnimationFrame(() => { setDragPosition(null); setHoveredBin(null); });
    return () => cancelAnimationFrame(frame);
  }, [disabled]);
  useEffect(() => { subtargetCallback.current = onSubtarget; }, [onSubtarget]);
  useEffect(() => {
    if (round.objects) subtargetCallback.current?.(object);
  }, [round.id, round.objects, object]);
  useEffect(() => {
    if (feedbackPending || !pending.current) return;
    const step = pending.current;
    pending.current = null;
    if (step.advance) {
      // Keep the original scored choice in the record, while the completed
      // picture sits with its actual sound instead of teaching a wrong match.
      setPlacements(previous => [...previous, { ...step.object, bin: step.object.answer, correct: step.correct }]);
      setObjectIndex(index => index + 1);
    }
    setSelected(null); setPicked(false); lock.current = false;
  }, [feedbackPending]);
  const send = choice => {
    if (disabled || lock.current) return;
    lock.current = true; setSelected(choice.value);
    const correct = String(choice.value) === String(object.answer);
    const hasNext = objectIndex + 1 < objects.length;
    // A wrong practice answer stays on this object. A check records the first
    // classification and continues, without supplying a second scored try.
    pending.current = { advance: hasNext && (correct || assessment), object, bin: choice.value, correct };
    const accepted = onCommit({ correct, selected: choice.value, ...(round.objects ? { object, partial: hasNext } : {}), evidence: { supportLevel, objectIndex, objectCorrect: correct, classifiedObjects: placements.length + (correct ? 1 : 0) } });
    if (accepted === false) { pending.current = null; lock.current = false; setSelected(null); }
  };
  function release(event) {
    if (!drag.current || event.pointerId !== drag.current.id) return;
    const delta = Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y);
    cancelDrag();
    if (delta < 12) { setPicked(true); return; }
    const bin = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cycle-bin]");
    if (bin) {
      const choice = round.choices.find(row => String(row.value) === bin.getAttribute("data-cycle-bin"));
      if (choice) send(choice);
    } else setPicked(true);
  }
  function move(event) {
    if (!drag.current || event.pointerId !== drag.current.id || disabled) return;
    const delta = Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y);
    if (delta < 12) return;
    setDragPosition({ x: event.clientX, y: event.clientY });
    setHoveredBin(document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cycle-bin]")?.getAttribute("data-cycle-bin") || null);
  }
  return <div className={`cycle-sort-play${round.objects ? " cycle-sort-play--tray" : ""}`}>
    <div className="cycle-sort-tray">
      {round.objects && <div className="cycle-sort-waiting" aria-label="Pictures to sort">{objects.slice(objectIndex + 1).map(item => <Picture key={item.word} src={item.image} word={item.word} onFailure={onMediaFailure} />)}</div>}
      <div className={`cycle-sort-package${picked ? " cycle-sort-package--picked" : ""}`}>
        <button type="button" className="cycle-sort-picture" aria-label={`Pick up ${object.word}`} aria-pressed={picked} disabled={disabled || selected !== null} onClick={() => setPicked(true)}
          onPointerDown={event => { if (disabled || event.button !== 0 || event.isPrimary === false) return; drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, element: event.currentTarget }; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={move} onPointerUp={release} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}>
          <Picture src={object.image} word={object.word} onFailure={onMediaFailure} />
        </button>
        <ActivityButton type="button" className="cycle-picture-hear wa-audio" data-audio-action="replay" aria-label={`Hear ${object.word}`} disabled={disabled} onClick={() => onHear?.(object.audio, object.word)}><SpeakerIcon /></ActivityButton>
      </div>
    </div>
    <div className="cycle-sort-arrow" aria-hidden="true">↓</div>
    <div className="cycle-sort-bins" role="group" aria-label={round.variant === "syllableSort" ? "Word beats" : "Sound baskets"}>
      {round.choices.map(choice => <div className="cycle-sort-bin-wrap" key={choice.id || choice.value}>
        <div className="cycle-sort-bin-actions">
        <ActivityButton type="button" className={`cycle-sort-bin${hoveredBin === String(choice.value) ? " cycle-sort-bin--hovered" : ""}${supportLevel >= 2 && String(choice.value) === String(object.answer) ? " cycle-answer--hint" : ""}`} aria-label={`Put ${object.word} in ${choice.label || choice.value}`} aria-pressed={selected === choice.value} data-cycle-bin={String(choice.value)} disabled={disabled || selected !== null} onClick={() => send(choice)}>
          <span className="cycle-basket-handle" />
          <strong>{choice.beats ? <span className="cycle-beat-dots" aria-label={`${choice.beats} beats`}>{Array.from({ length: choice.beats }, (_, i) => <i key={i} />)}</span> : choice.label || choice.value}</strong>
          <span className="cycle-basket-weave" />
        </ActivityButton>
        <HearPicture choice={choice} disabled={disabled} onHear={onHear} />
        </div>
        {round.objects && <div className="cycle-sorted-pictures" aria-label={`Pictures with ${choice.label || choice.value}`}>
          {placements.filter(item => String(item.bin) === String(choice.value)).map(item => <Picture key={item.word} src={item.image} word={item.word} onFailure={onMediaFailure} />)}
        </div>}
      </div>)}
    </div>
    {dragPosition && createPortal(<img className="cycle-drag-picture" src={withRepairedImageVersion(object.image)} alt="" aria-hidden="true" style={{ left: dragPosition.x, top: dragPosition.y }} />, document.body)}
  </div>;
}

export function CycleActivityRenderer(props) {
  const { round } = props;
  const Activity = round.mechanicId === "letterTrace" ? CycleTraceActivity
    : round.mechanicId === "wordBuild" && round.variant !== "wordParts" ? WordBuild
      : round.mechanicId === "soundSort" ? SoundSort : ChoiceActivity;
  return <PictureRevision value={props.mediaRevision || 0}><Activity {...props} /></PictureRevision>;
}
