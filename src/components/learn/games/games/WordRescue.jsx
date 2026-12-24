import { useEffect, useMemo, useRef, useState } from "react";
import { RescueEncore } from "./ValleyEncore.jsx";
import { AdventureGame } from "./AdventureGame.jsx";

import { rescueChoices, plankContrast } from "./recognitionContrasts.js";
import { useRecordedPracticeCue } from "../shared/useRecordedPracticeCue.js";
import "./phonics-recognition-overhaul.css";

import "./mill-crossing.css";

const PLACES = ["Mill", "Ferry", "Ropes"];

function SlidingPlank({ word, target, wrong, solved, disabled, gap, choose }) {
  const drag = useRef(null);
  const moved = useRef(false);
  function reset(button, socket) {
    drag.current = null;
    button.style.removeProperty("transform");
    button.classList.remove("is-sliding");
    socket?.classList.remove("is-aimed");
  }
  const buttonRef = useRef();
  useEffect(() => {
    if (disabled) reset(buttonRef.current, gap.current);
  }, [disabled, gap]);
  function slide(event) {
    const origin = drag.current;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (!moved.current && Math.hypot(dx, dy) < 9) return;
    moved.current = true;
    const rect = gap.current.getBoundingClientRect();
    const inside = event.clientX >= rect.left - 14 && event.clientX <= rect.right + 14 &&
      event.clientY >= rect.top - 14 && event.clientY <= rect.bottom + 14;
    gap.current.classList.toggle("is-aimed", inside);
    event.currentTarget.classList.add("is-sliding");
    event.currentTarget.style.transform = `translate(${dx}px,${dy}px) scale(.8)`;
    return inside;
  }
  return <button type="button" ref={buttonRef} className={`pr-answer-plank${wrong ? " is-wrong" : ""}${solved && word === target ? " is-chosen" : ""}`}
    disabled={disabled} data-aw="pickup" data-value={word} aria-label={`Read ${word} plank`}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0 || disabled) return;
      moved.current = false;
      drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={slide}
    onPointerUp={event => {
      if (event.pointerId !== drag.current?.id) return;
      const dropped = slide(event);
      reset(event.currentTarget, gap.current);
      if (dropped) choose(word);
    }}
    onLostPointerCapture={event => {
      if (event.pointerId === drag.current?.id) {
        moved.current = true;
        reset(event.currentTarget, gap.current);
      }
    }}
    onClick={event => { if (event.detail === 0 || !moved.current) choose(word); }}>
    <span>{wrong ? [...word].map((letter, i) => target[i] === letter ? letter : <mark key={i}>{letter}</mark>) : word}</span>
  </button>;
}

export function RiversideRescueStage({ rounds, state, isSoundEnabled }) {
  const task = rounds[state.index] || rounds.at(-1);
  const socket = useRef(null);
  const [places, setPlaces] = useState(() => state.worldSnapshot?.places || [0, 1, 2, 0, 1, 2]);
  const place = places[Math.floor(state.index / 6)] || 0;
  const choices = useMemo(() => {
    const boards = rescueChoices(task, rounds, state.index);
    return [...boards.slice(place), ...boards.slice(0, place)];
  }, [task, rounds, state.index, place]);
  const [carried, setCarried] = useState("");
  const [walkX, setWalkX] = useState(() => state.worldSnapshot?.prIndex === state.index ? state.worldSnapshot.prWalkX ?? 16 : 16);
  const [lastWrong, setLastWrong] = useState(() => state.worldSnapshot?.prIndex === state.index ? state.worldSnapshot.prWrong || "" : "");
  const motion = useRef(0);
  const answeredRef = useRef(false);
  const startedRef = useRef(state.index);
  const finishRef = useRef(false);
  const { canHear, replay, unavailable, delivered } = useRecordedPracticeCue(task.word, isSoundEnabled && !state.paused, true, state.ownReplay);
  const spokenCueAvailable = canHear && !unavailable;
  const solved = state.planks > state.index;
  const bridge = Math.floor(state.index / 6);
  const bridgeStart = bridge * 6;
  const bridgeRounds = rounds.slice(bridgeStart, bridgeStart + 6);
  const built = Math.max(0, Math.min(bridgeRounds.length, state.planks - bridgeStart));
  const currentIndex = state.index;
  const onWorldSnapshot = state.onWorldSnapshot;

  useEffect(() => {
    if (startedRef.current === state.index) return;
    startedRef.current = state.index;
    setCarried("");
    setLastWrong("");
    setWalkX(16);
    motion.current = 0;
    answeredRef.current = false;
  }, [state.index]);
  useEffect(() => {
    onWorldSnapshot?.({ prIndex: currentIndex, prWalkX: walkX, prWrong: lastWrong, places });
  }, [currentIndex, onWorldSnapshot, walkX, lastWrong, places]);
  useEffect(() => {
    if (state.paused || solved) motion.current = 0;
  }, [state.paused, solved]);
  useEffect(() => {
    let frame, previous;
    const tick = now => {
      const elapsed = previous == null ? 0 : Math.min(.05, (now - previous) / 1000);
      previous = now;
      if (!state.paused && !solved && motion.current) setWalkX(x => Math.max(7, Math.min(35, x + motion.current * elapsed * 30)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state.paused, solved]);
  useEffect(() => {
    const release = () => { motion.current = 0; };
    const keyup = event => { if (["ArrowLeft", "ArrowRight", "a", "A", "d", "D"].includes(event.key)) release(); };
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", release);
    return () => { window.removeEventListener("keyup", keyup); window.removeEventListener("blur", release); };
  }, []);
  useEffect(() => {
    if (state.arrivalReady && !state.paused && !finishRef.current) {
      finishRef.current = true;
      state.finish();
    }
  }, [state]);

  function choose(word) {
    if (state.paused || solved || state.arrivalReady || answeredRef.current) return;
    answeredRef.current = word === task.word;
    setLastWrong(word === task.word ? "" : word);
    setCarried(word === task.word ? word : "");
    state.choose(word, spokenCueAvailable, !spokenCueAvailable ? "unavailable" : delivered ? "delivered" : "requested", replay);
  }
  function move(direction) {
    if (!state.paused && !solved) motion.current = direction;
  }
  const wrong = lastWrong;
  return <section className={`pr-game pr-rescue${state.paused ? " pr-paused" : ""}`} data-aw-mode="rescue"
    data-aw-index={state.index} data-built={state.planks} data-engine-paused={Boolean(state.paused)} tabIndex={0} aria-label="Word Rescue river trail"
    onKeyDown={event => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) return;
      if (["ArrowLeft", "a", "A", "ArrowRight", "d", "D"].includes(event.key)) {
        event.preventDefault();
        move(["ArrowLeft", "a", "A"].includes(event.key) ? -1 : 1);
      }
    }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) motion.current = 0; }}>
    <header className="pr-objective">
      <button type="button" className="pr-replay" disabled={!canHear || state.paused} aria-label="Hear target word" onClick={() => state.replayTarget(replay)}>
        <svg viewBox="0 0 32 32" width="35" height="35" fill="currentColor" aria-hidden="true"><path d="M2 11H8L16 5V27L8 21H2Z"/><path d="M21 11Q26 16 21 21M25 6Q34 16 25 26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
      </button>
      <div><strong>{spokenCueAvailable ? "Find the word" : `Match “${task.word}”`}</strong></div>
    </header>
    <div className={`pr-riverside pr-river-${place}`} data-aw="world">
      <div className="pr-bridge-sign">{PLACES[place]} {bridge + 1}/6
        <span aria-hidden="true">{bridgeRounds.map((item, i) => <i className={i < built ? "filled" : ""} key={i} />)}</span>
      </div>
      {bridge < places.length - 1 && <button type="button" className="pr-next-place" disabled={state.paused || solved}
        onClick={() => setPlaces(old => old.map((id, i) => i === bridge + 1 ? (id + 1) % PLACES.length : id))}>
        Next · {PLACES[places[bridge + 1]]} ↻
      </button>}
      {place > 0 && <svg className="pr-landing" aria-hidden="true" viewBox="0 0 1000 650" preserveAspectRatio="none">
        {place === 1 ? <g stroke="#55331c" strokeWidth="4" strokeLinejoin="round">
          <path d="M460 403V329" /><path d="M467 333L521 390H467Z" fill="#fff7c9" /><path d="M454 353L419 390H454Z" fill="#ff8c56" />
          <path d="M398 398Q452 409 531 398L513 423H417Z" fill="#f6ba57" /></g> :
          <g stroke="#703d23" strokeWidth="7" fill="none">{[0,1].map(side => <g key={side} transform={side ? "translate(1000 0) scale(-1 1)" : ""}>
            <path d="M84 360V264Q264 317 403 244V313M146 280V340M365 263V308" />
          </g>)}</g>}
      </svg>}
      <div className="pr-left-bank" aria-hidden="true" /><div className="pr-right-bank" aria-hidden="true" />
      <div ref={socket} className={`pr-word-bridge${solved ? " is-laid" : ""}`} aria-label={`${built} of ${bridgeRounds.length} planks in this bridge`}>
        {bridgeRounds.map((item, index) => <span hidden={!solved || index !== built - 1} key={index} className={`pr-bridge-plank${index < built ? " is-built" : ""}`}
          data-aw="bridge" data-solid={index < built} aria-label={index < built ? `Built plank ${item.word}` : "Missing plank"}>{index < built ? item.word : ""}</span>)}
      </div>
      <div className={`pr-rescue-hero${solved ? " is-delivering" : ""}`} style={{ left: `${solved ? 45 : walkX}%` }} aria-hidden="true">
        <i />{carried && <span className="pr-carried-word">{carried}</span>}
      </div>
      <div className={`pr-rescue-friend${built === bridgeRounds.length ? " is-safe" : ""}`} style={{ left: `${87 - built * 4}%` }} aria-hidden="true"><i /></div>
      <div className="pr-plank-rack" role="group" aria-label="Choose the matching word plank">
        {choices.map(word => <SlidingPlank key={`${state.index}-${word}`} word={word} target={task.word} wrong={word === wrong}
          solved={solved} disabled={state.paused || solved || state.arrivalReady} gap={socket} choose={choose} />)}
      </div>
    </div>
    <footer className="pr-rescue-footer">
      <button type="button" className="pr-walk" aria-label="Walk left" disabled={state.paused || solved}
        onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); move(-1); }}
        onPointerUp={() => move(0)} onPointerCancel={() => move(0)} onLostPointerCapture={() => move(0)}
        onClick={() => { if (!state.paused && !solved) setWalkX(x => Math.max(7, x - 5)); }}>←</button>
      <p className="pr-feedback" role="status" data-aw="feedback">{solved ? `${task.word}! The word matches and the bridge grows.`
        : wrong ? `That says ${wrong}. ${spokenCueAvailable ? "Hear it again. Check the marked letters." : `Match “${task.word}”. ${plankContrast(task.word, wrong)}`}`
          : "Tap a plank or slide it to the gap."}</p>
      <button type="button" className="pr-walk" aria-label="Walk right" disabled={state.paused || solved}
        onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); move(1); }}
        onPointerUp={() => move(0)} onPointerCancel={() => move(0)} onLostPointerCapture={() => move(0)}
        onClick={() => { if (!state.paused && !solved) setWalkX(x => Math.min(35, x + 5)); }}>→</button>
    </footer>
  </section>;
}

const stages = { rescue: RiversideRescueStage };
export default function WordRescue(props) {
  return <AdventureGame Review={RescueEncore} {...props} title="Word Rescue" mode="rescue" stageComponents={stages} />;
}
