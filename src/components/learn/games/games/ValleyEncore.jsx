import { useEffect, useMemo, useRef, useState } from "react";
import { WORD_MATCH_WORDS } from "../../../../utils/wordMatchProgression.js";
import { popWordLabel } from "../../../../utils/recognitionPractice.js";
import { CAST } from "../../../../features/soundSeekers/v3/content/cast.js";
import { cancelSpeech, hasRecordedSpeech, speak, speakWord } from "../../../../utils/learnGamesAudio.js";
import { stopCueAudio } from "../../../../utils/audio/cuePlayer.js";
import { WordPicture } from "./PhonicsPlayShared.jsx";
import { blendChoicePicture, blendFamilyChoices, shuffleBuildingChoices } from "./phonicsBuildingRounds.js";
import { readValleyChoice, rememberValleyChoice, gardenRows } from "./valleyPractice.js";
import { wordMatchExample, wordMatchRecording } from "./wordMatchExamples.js";
import { rescueChoices } from "./recognitionContrasts.js";
import { hopPhrases } from "./sentencePhrasing.js";
import "./valley-encore.css";

// These activities receive the completed deck only. No score, completion,
// assisted retry or session callbacks cross into free play.
function Encore({ title, children, onClose }) {
  const [open, setOpen] = useState(false);
  return <section className="ve-encore">
    <button type="button" aria-expanded={open} onClick={() => {
      if (open) { onClose?.(); cancelSpeech(); stopCueAudio(); }
      setOpen(!open);
    }}>{open ? "Close practice" : title}</button>
    {open && <div className="ve-play">{children}</div>}
  </section>;
}

export function BlendEncore({ state, choiceKey, sound }) {
  const [index, setIndex] = useState(0);
  const [word, setWord] = useState("");
  const mission = state.missions[index];
  const [seen, setSeen] = useState(() => readValleyChoice(choiceKey, state.missions.map(item => item.rime)));
  function tryWord(value) {
    setWord(value);
    const next = [...new Set([...seen, mission.rime])];
    rememberValleyChoice(choiceKey, next);
    setSeen(next);
    if (sound) void speakWord(value);
  }
  return <Encore title="Try more beginnings">
    <button type="button" onClick={() => { setWord(""); setIndex((index + 1) % state.missions.length); }}>Change ending ↻</button>
    <small>{seen.length} endings explored</small>
    <div className="ve-join" aria-live="polite">
      <b key={word}>{word.slice(0, -mission.rime.length) || "?"}</b><b>{mission.rime}</b>
      <span>{word && <img key={word} alt={word} src={blendChoicePicture(word)} />}</span>
    </div>
    <div>{blendFamilyChoices(mission).map(value =>
      <button key={value} type="button" onClick={() => tryWord(value)}>{value.slice(0, -mission.rime.length)}</button>)}</div>
  </Encore>;
}

export function GardenEncore({ difficulty, choiceKey, sound }) {
  const rows = gardenRows[difficulty] || gardenRows.easy;
  const [index, setIndex] = useState(() => readValleyChoice(choiceKey, [0, 1, 2])[0] || 0);
  const [step, setStep] = useState(0);
  const [reading, setReading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const row = rows[index];
  const changed = row[0][1] !== row[1][1] ? 1 : 2;
  const slot = [...row[changed]].findIndex((letter, i) => letter !== row[changed - 1][i]);
  function plant(i) {
    if (step < 2 && i === step + 1) { setStep(i); rememberValleyChoice(choiceKey, [(index + 1) % rows.length]); }
    if (sound) void speakWord(row[i]);
  }
  return <Encore title="Grow another row">
    <div>{rows.map((words, i) => <button type="button" key={words[0]} aria-pressed={i === index}
      onClick={() => { setIndex(i); setStep(0); setFeedback(""); }}>Row {i + 1}</button>)}</div>
    <button type="button" onClick={() => setReading(!reading)}>{reading ? "Show pictures" : "Read without pictures"}</button>
    <div className="ve-row">{row.slice(0, step + 1).map((word, i) =>
      <button key={word} type="button" onClick={() => plant(i)}>{!reading && <WordPicture word={word} />}<span>{[...word].map((letter, j) =>
        i && letter !== row[i - 1][j] ? <mark key={j}>{letter}</mark> : letter)}</span></button>)}</div>
    {step < 2 ? <button type="button" onClick={() => plant(step + 1)}>Plant {row[step + 1]}</button>
      : <><p>Which step changed the {slot === 0 ? "first" : "middle"} sound?</p>
        <div>{[1,2].map(i => <button type="button" key={i} onClick={() => {
          setFeedback(row[i][slot] !== row[i - 1][slot] ? `${row[i-1][slot]} became ${row[i][slot]}.` : "Look at the other step.");
        }}>Step {i}</button>)}</div><output>{feedback}</output></>}
  </Encore>;
}

export function LanternEncore({ state, sound, choiceKey }) {
  const [previous] = useState(() => readValleyChoice(choiceKey, WORD_MATCH_WORDS.map(item => item.word))[0]);
  const words = useMemo(() => [...new Set([previous, ...state.cards.map(card => card.word)].filter(Boolean))], [state, previous]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState("show");
  const [tried, setTried] = useState("");
  const options = useMemo(() => shuffleBuildingChoices([0, 1, 2].map(offset => words[(index + offset) % words.length])), [words, index]);
  const word = words[index];
  const visit = (state.startBoard || 0) + Math.floor(index / 4) + 1;
  const line = (previous === word && wordMatchRecording(word, visit)) || wordMatchExample(word, visit) || wordMatchRecording(word, visit) || word;
  return <Encore title="Fly with Luna">
    <div className={`ve-window ve-${phase}`}><img src={CAST.luna.sprite} alt="Luna" />
      {phase === "show" ? word : phase === "found" ? line : "?"}</div>
    {phase === "show" ? <button type="button" onClick={() => setPhase("find")}>Hide the word</button>
      : phase === "find" ? <><p>Which word did Luna carry?</p><div>{options.map(option =>
        <button key={option} type="button" onClick={() => {
          if (option === word) {
            setPhase("found");
            rememberValleyChoice(choiceKey, [word]);
            if (sound && hasRecordedSpeech(line)) void speak(line);
          } else setTried(option);
        }}>{option}</button>)}</div>{tried && <output>That says {tried}. Try another window.</output>}</>
        : <button type="button" onClick={() => { setIndex((index + 1) % words.length); setPhase("show"); setTried(""); }}>Fly again</button>}
  </Encore>;
}

export function ParadeEncore({ state, sound, helper }) {
  const [start, setStart] = useState(0);
  const words = state.words.slice(start, start + 4);
  return <Encore title="Read the parade">
    <p>{["Boat", "Train", "Crown"][helper]} parade</p>
    <div>{words.map(word => <button type="button" key={word} onClick={() => { if (sound) void speakWord(word); }}>{popWordLabel(word)}</button>)}</div>
    <button type="button" onClick={() => setStart((start + 4) % state.words.length)}>Next float</button>
  </Encore>;
}

export function RescueEncore({ state, sound }) {
  const [landing, setLanding] = useState(0);
  const [word, setWord] = useState("");
  const mission = state.rescue[0];
  const planks = rescueChoices(mission, state.rescue, 0);
  return <Encore title="Try another crossing">
    <p>{landing === 0 ? "Ferry landing" : "Rope bridge"} · Match {mission.word}</p>
    <div>{[0,1,2].map(i => {
      const option = planks[(i + landing + 1) % planks.length];
      return <button type="button" key={option} onClick={() => {
        if (sound) void speakWord(option);
        setWord(option);
      }}>{option}</button>;
    })}</div>
    <output>{word && (word === mission.word ? "Across!" : `That says ${word}.`)}</output>
    <button type="button" onClick={() => { setLanding(1 - landing); setWord(""); }}>Change crossing</button>
  </Encore>;
}

export function HopEncore({ state, sound }) {
  const [index, setIndex] = useState(0);
  const [swap, setSwap] = useState(false);
  const parts = swap ? ["My pig", "can dig."] : hopPhrases(state.sentences[index], 0, false);
  const [active, setActive] = useState(-1);
  const turn = useRef(null);
  useEffect(() => () => turn.current?.abort(), [sound]);
  async function read(part, i) {
    turn.current?.abort();
    setActive(i);
    if (!sound) return;
    const controller = new AbortController();
    turn.current = controller;
    if (hasRecordedSpeech(part)) return speak(part);
    const words = part.replace(/[.,?!]/g, "").split(" ");
    if (!words.every(hasRecordedSpeech)) return;
    for (const word of words) {
      if (controller.signal.aborted) return;
      await speakWord(word, { signal: controller.signal });
    }
  }
  return <Encore title="Tap the phrases" onClose={() => turn.current?.abort()}>
    <div>{parts.map((part, i) => <button key={part} type="button" aria-pressed={active === i} onClick={() => read(part, i)}>{part}</button>)}</div>
    {state.sentences[index] === "My dog can dig." && <button type="button" onClick={() => { turn.current?.abort(); setActive(-1); setSwap(!swap); }}>Change animal</button>}
    <button type="button" onClick={() => { turn.current?.abort(); setActive(-1); setSwap(false); setIndex((index + 1) % state.sentences.length); }}>Next sentence</button>
  </Encore>;
}

export function GateEncore({ sound }) {
  const [speaker, setSpeaker] = useState(0);
  const [verb, setVerb] = useState(0);
  const [line, setLine] = useState("");
  const word = ["hop", "run", "sing"][verb];
  const pals = [CAST.luna, CAST.splashy];
  return <Encore title="Play at the gate">
    <div className={`ve-gate${line && !line.endsWith("?") ? " ve-move" : ""}`}>
      <img src={pals[speaker].sprite} alt={pals[speaker].name} />
      <output>{line.endsWith("?") ? "Yes, we can!" : line}</output>
      <img key={line} src={pals[1 - speaker].sprite} alt={pals[1 - speaker].name} />
    </div>
    <div>{[`We can ${word}.`, `Can we ${word}?`].map(text =>
      <button type="button" key={text} onClick={() => { setLine(text); if (sound && hasRecordedSpeech(text)) void speak(text); }}>{text}</button>)}</div>
    <div><button type="button" onClick={() => { setSpeaker(1 - speaker); setLine(""); }}>Swap parts</button>
      <button type="button" onClick={() => { setVerb((verb + 1) % 3); setLine(""); }}>New verb</button></div>
  </Encore>;
}
