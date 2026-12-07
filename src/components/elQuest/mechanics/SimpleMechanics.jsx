import ActivityButton from '../../ActivityButton.jsx';
import { useEffect, useRef, useState } from "react";
import { SpeakerHigh, Check, X, ArrowCounterClockwise, Star } from "@phosphor-icons/react";
import { resolveScenePicture } from "./codeMechanicState.js";
import { collectTarget, createCollection, createMemory, flipMemoryCard, resetMemoryMiss, chooseSimpleAnswer } from "./simpleMechanicState.js";
import { playStarChime } from "../../../utils/audio/gameSfx.js";
import { triggerTactileFeedback } from "../../../utils/tactileFeedback.js";
import "../../../styles/adventure-simple-games.css";

function Picture({ word, image, className = "" }) {
  const source = image || resolveScenePicture(word);
  return source ? <img className={className} src={withRepairedImageVersion(source)} alt="" draggable="false" /> : <span className="am-simple-picture-label">{word}</span>;
}

function HearWord({ word, disabled, onRequestObjectAudio }) {
  return <ActivityButton className="am-simple-hear wa-audio" type="button" disabled={disabled} aria-label={`Hear ${word}`} onClick={() => onRequestObjectAudio?.(word)}><SpeakerHigh size={22} weight="fill" aria-hidden="true" /><span>Hear</span></ActivityButton>;
}

function FindCount({ found, total, label = "found" }) {
  return <p className="am-simple-count" role="status" aria-live="polite"><Check size={22} weight="bold" aria-hidden="true" />{found} / {total} {label}</p>;
}

export function LetterGridMechanic({ round, disabled, supportLevel, onCommit, reducedMotion }) {
  const [state, setState] = useState(createCollection);
  const current = useRef(state);
  function find(id) {
    if (disabled) return;
    const result = collectTarget(current.current, round, id, supportLevel);
    if (result.state === current.current) return;
    current.current = result.state;
    setState(result.state);
    if (result.outcome) onCommit?.(result.outcome);
    else { triggerTactileFeedback(); playStarChime(); }
  }
  return <section className="am-simple am-letter-grid" data-mechanic-stage="letter-grid" data-reduced-motion={Boolean(reducedMotion)} aria-label="Find the letters">
    <div className="am-simple-target-letters" aria-label="Letters to find">{round.targetLetters.map(letter => <span key={letter}>{letter.toUpperCase()} {letter.toLowerCase()}</span>)}</div>
    <div className="am-letter-grid__cells" role="group" aria-label="Letter grid">{round.cells.map(cell => {
      const found = state.found.includes(cell.id);
      return <ActivityButton key={cell.id} type="button" data-cell-id={cell.id} data-find-state={found ? "found" : state.wrong === cell.id ? "retry" : "ready"} aria-label={`${cell.letter}, letter ${round.cells.indexOf(cell) + 1}`} aria-pressed={found} disabled={disabled || found} onClick={() => find(cell.id)}><span>{cell.letter}</span>{found && <Check weight="bold" aria-hidden="true" />}</ActivityButton>;
    })}</div>
    <FindCount found={state.found.length} total={round.cells.filter(cell => cell.matches).length} />
  </section>;
}

export function PictureSearchMechanic({ round, disabled, supportLevel, onCommit, onRequestObjectAudio, reducedMotion }) {
  const [state, setState] = useState(createCollection);
  const current = useRef(state);
  const pictureNamesUsed = useRef(false);
  const scene = round.mechanicId === "pictureSearch";
  const vowelHunt = round.variant === "longVowelHunt";
  function find(object) {
    if (disabled) return;
    const result = collectTarget(current.current, round, String(object.id ?? object.word), supportLevel);
    if (result.state === current.current) return;
    current.current = result.state;
    setState(result.state);
    if (result.outcome) onCommit?.({ ...result.outcome, evidence: { ...result.outcome.evidence, ...(pictureNamesUsed.current ? { independent: false, supportUsed: ['picture_name_replay'] } : {}) } });
    else { triggerTactileFeedback(); playStarChime(); }
  }
  return <section className={`am-simple ${scene ? "am-picture-search" : "am-picture-sounds"}`} data-mechanic-stage={scene ? "picture-search" : "scene-hunt"} data-hunt-state={state.complete ? "complete" : "searching"} data-reduced-motion={Boolean(reducedMotion)} aria-label={scene ? "Find pictures in the scene" : "Find the matching pictures"}>
    <div className="am-picture-target"><span>{vowelHunt ? round.topic : round.variant === 'wordMeaning' ? 'Listen and find' : round.soundPosition === 'ending' ? "Ends with" : "Starts with"}</span>{round.targetGrapheme && !vowelHunt && <strong>{round.targetGrapheme}</strong>}<FindCount found={state.found.length} total={round.objects.filter(object => object.matches).length} /></div>
    <div className={scene ? "am-picture-search__scene" : "am-picture-sounds__choices"} role="group" aria-label="Picture words">
      {round.objects.map(object => {
        const id = String(object.id ?? object.word);
        const found = state.found.includes(id);
        return <div key={id} className={scene ? "am-picture-search__object" : "am-simple-picture-card"}>
          <ActivityButton className="am-simple-picture-choice wa-choice" type="button" aria-label={`Choose ${object.word}`} aria-pressed={found} data-scene-word={object.word} data-find-state={found ? "found" : state.wrong === id ? "retry" : "ready"} disabled={disabled || found} onClick={() => find(object)}><Picture word={object.word} image={object.image} />{found && <Check className="am-simple-found" weight="bold" aria-hidden="true" />}</ActivityButton>
          <HearWord word={object.word} disabled={disabled} onRequestObjectAudio={word => { if (round.variant === 'wordMeaning') pictureNamesUsed.current = true; onRequestObjectAudio?.(word); }} />
        </div>;
      })}
    </div>
  </section>;
}

export function SightWordChoiceMechanic({ round, disabled, supportLevel, onCommit, reducedMotion }) {
  const [selected, setSelected] = useState("");
  const committed = useRef(false);
  function choose(word) {
    if (disabled || committed.current) return;
    const outcome = chooseSimpleAnswer(round, word, supportLevel);
    committed.current = outcome.correct;
    setSelected(word);
    onCommit?.(outcome);
  }
  return <section className="am-simple am-word-choice" data-mechanic-stage="sight-word-choice" data-reduced-motion={Boolean(reducedMotion)} aria-label="Find the word you hear">
    <div className="am-word-choice__words" role="group" aria-label="Choose a word">{round.choices.map(word => {
      const state = selected === word ? word === round.answer ? "correct" : "retry" : "ready";
      return <ActivityButton key={word} type="button" aria-label={`Choose ${word}`} aria-pressed={selected === word} data-answer-state={state} disabled={disabled || selected === round.answer} onClick={() => choose(word)}><span>{word}</span>{state === "correct" && <Check className="am-simple-found" weight="bold" aria-hidden="true" />}{state === "retry" && <X className="am-simple-miss" weight="bold" aria-hidden="true" />}</ActivityButton>;
    })}</div>
  </section>;
}

export function WordMemoryMechanic({ round, disabled, supportLevel, onCommit, onRequestObjectAudio, reducedMotion }) {
  const [state, setState] = useState(createMemory);
  const current = useRef(state);
  useEffect(() => {
    if (!state.mismatch) return undefined;
    const timer = window.setTimeout(() => { current.current = resetMemoryMiss(current.current); setState(current.current); }, 1100);
    return () => window.clearTimeout(timer);
  }, [state.mismatch]);
  function flip(id) {
    if (disabled) return;
    const before = current.current;
    const result = flipMemoryCard(before, round, id, supportLevel);
    if (result.state === before) return;
    current.current = result.state;
    setState(result.state);
    onRequestObjectAudio?.(round.cards.find(card => card.id === id).word);
    if (result.outcome) onCommit?.(result.outcome);
    else if (result.state.matched.length > before.matched.length) playStarChime();
    triggerTactileFeedback();
  }
  return <section className="am-simple am-word-memory" data-mechanic-stage="word-memory" data-reduced-motion={Boolean(reducedMotion)} aria-label="Find matching word cards">
    <div className="am-word-memory__cards" role="group" aria-label="Hidden word cards">{round.cards.map((card, index) => {
      const matched = state.matched.includes(card.id);
      const faceUp = matched || state.open.includes(card.id);
      return <ActivityButton key={card.id} className="am-word-memory__card" type="button" style={{ '--word-fit-units': Math.max(1, card.word.length * 0.55) }} data-card-id={card.id} data-card-state={matched ? "matched" : faceUp ? "open" : "hidden"} disabled={disabled || matched || state.mismatch} aria-label={faceUp ? `${card.word}, card ${index + 1}${matched ? ", matched" : ""}` : `Turn over card ${index + 1}`} onClick={() => flip(card.id)}>{faceUp ? <span>{card.word}</span> : <Star size={42} weight="duotone" aria-hidden="true" />}{matched && <Check weight="bold" className="am-simple-found" aria-hidden="true" />}</ActivityButton>;
    })}</div>
    <FindCount found={state.matched.length / 2} total={round.cards.length / 2} label="pairs" />
  </section>;
}

export function MissingLetterMechanic({ round, disabled, supportLevel, onCommit, onRequestObjectAudio, reducedMotion }) {
  const [selected, setSelected] = useState("");
  const committed = useRef(false);
  function choose(choice) {
    if (disabled || committed.current) return;
    const outcome = chooseSimpleAnswer(round, choice, supportLevel);
    committed.current = outcome.correct;
    setSelected(choice);
    onCommit?.(outcome);
  }
  return <section className="am-simple am-missing-letter" data-mechanic-stage="missing-letter" data-missing-position={round.missingPosition} data-reduced-motion={Boolean(reducedMotion)} aria-label={`Find the ${round.missingPosition === "start" ? "first" : round.missingPosition === 'middle' ? 'middle' : "last"} sound`}>
    <div className="am-missing-letter__model"><div className="am-missing-letter__picture"><Picture word={round.word} image={round.image} /><HearWord word={round.word} disabled={disabled} onRequestObjectAudio={onRequestObjectAudio} /></div><div className="am-missing-letter__word wa-slots" aria-label="Word with a missing letter">{(round.graphemes || [...round.word]).map((letter, index) => <span key={index} data-letter-slot={index === round.missingIndex ? "missing" : "given"} data-answer-state={index === round.missingIndex && selected ? selected === round.missingGrapheme ? "correct" : "retry" : "ready"}>{index === round.missingIndex ? selected || "?" : letter}</span>)}</div></div>
    <div className="am-simple-letter-choices" role="group" aria-label="Choose the missing letter">{round.choices.map(choice => <ActivityButton key={choice} className="wa-choice" type="button" aria-pressed={selected === choice} disabled={disabled || selected === round.missingGrapheme} onClick={() => choose(choice)}>{choice}</ActivityButton>)}</div>
  </section>;
}

export function PictureWordChoiceMechanic({ round, disabled, supportLevel, onCommit, onRequestObjectAudio, reducedMotion }) {
  const [selected, setSelected] = useState([]);
  const current = useRef([]);
  const committed = useRef(false);
  const pair = round.mechanicId === "rhymePair";
  const compound = round.mechanicId === "compoundPicture";
  const complete = selected.length > 0 && chooseSimpleAnswer(round, pair ? selected : selected[0]).correct;
  const attempted = pair ? selected.length === 2 : selected.length === 1;
  function choose(word) {
    if (disabled || committed.current) return;
    const previous = current.current.length < 2 ? current.current : [];
    const next = pair ? previous.includes(word) ? [] : [...previous, word] : [word];
    current.current = next;
    setSelected(next);
    if (pair && next.length < 2) { triggerTactileFeedback(); onRequestObjectAudio?.(word); return; }
    const outcome = chooseSimpleAnswer(round, pair ? next : word, supportLevel);
    committed.current = outcome.correct;
    onCommit?.(outcome);
  }
  return <section className={`am-simple am-picture-words ${compound ? "am-compound-pictures" : "am-rhymes"}`} data-mechanic-stage={compound ? "compound-picture" : "rhyme-pair"} data-reduced-motion={Boolean(reducedMotion)} aria-label={compound ? "Join the picture words" : "Choose two rhyming words"}>
    {compound && <div className="am-compound-pictures__parts" aria-label="Two word parts">{round.parts.map((part, index) => <div className="am-compound-pictures__part" key={part.word}>{index > 0 && <span className="am-compound-plus" aria-hidden="true">+</span>}<div><Picture word={part.word} image={part.image} /><HearWord word={part.word} disabled={disabled} onRequestObjectAudio={onRequestObjectAudio} /></div></div>)}</div>}
    <div className="am-picture-words__choices" role="group" aria-label={pair ? "Pick two pictures" : "Choose a picture"}>{round.choices.map(word => <div className="am-simple-picture-card" key={word}><ActivityButton className="am-simple-picture-choice wa-choice" type="button" aria-label={`Choose ${word}`} aria-pressed={selected.includes(word)} data-answer-state={selected.includes(word) ? complete ? "correct" : attempted ? "retry" : "selected" : "ready"} disabled={disabled || complete} onClick={() => choose(word)}><Picture word={word} image={round.objects?.find(object => object.word === word)?.image} /><span>{word}</span>{selected.includes(word) && (complete ? <Check className="am-simple-found" weight="bold" aria-hidden="true" /> : attempted ? <X className="am-simple-miss" weight="bold" aria-hidden="true" /> : <span className="am-simple-selected" aria-hidden="true">1</span>)}</ActivityButton><HearWord word={word} disabled={disabled} onRequestObjectAudio={onRequestObjectAudio} /></div>)}</div>
    {pair && <p className="am-simple-count" role="status">{selected.length === 1 ? "Choose one more." : "Find two that rhyme."}{selected.length === 1 && <ActivityButton type="button" aria-label="Choose the pair again" className="am-simple-reset" disabled={disabled} onClick={() => { current.current = []; setSelected([]); }}><ArrowCounterClockwise size={22} aria-hidden="true" /></ActivityButton>}</p>}
  </section>;
}
import { withRepairedImageVersion } from "../../../utils/repairedImageVersion.js";
