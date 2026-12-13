import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { newSoundBeatAssembly, chooseSoundBeatPart } from "../../../../utils/soundBeatAssembly.js";
import { soundBeatLadder } from "../../../../utils/soundBeatTracks.js";
import { hasRecordedSpeech, speak, speakWord } from "../../../../utils/learnGamesAudio.js";
import { speakSoundBeatSentence } from "../../../../utils/audio/soundBeatSpeech.js";
import { CAST } from "../../../../features/soundSeekers/v3/content/cast.js";
import { SOUND_BEAT_CAST } from "./soundBeatPerformanceArt.js";
import Ps1ArcadeGame from "./Ps1ArcadeGame.jsx";
import './SoundBeatGame.css';

// A new arrangement can revisit a missed sequence without playing the
// timing challenge or changing its saved performance.
function SoundBeatRemix({ evidence, difficulty, seed, sound }) {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState(0);
  const [turn, setTurn] = useState(0);
  const [build, setBuild] = useState(null);
  const audio = useRef(null);
  useEffect(() => () => audio.current?.abort(), [sound]);
  const rows = [...(evidence.assemblies || [])].sort((a,b) => b.mistakes - a.mistakes);
  if (!rows.length) return null;
  const row = rows[turn];
  const item = soundBeatLadder(difficulty, seed)[row.stage]?.items.find(task => task.word === row.word);
  if (!item) return null;
  const current = build || newSoundBeatAssembly(item, row.stage, seed + 1);
  const remaining = current.order.slice();
  for (const part of current.prefix) remaining.splice(remaining.indexOf(part), 1);
  const band = Object.values(SOUND_BEAT_CAST)[group];
  function place(part) {
    const next = chooseSoundBeatPart(item, current, part);
    setBuild(next);
    if (sound && next.prefix.length === item.beats.length) {
      audio.current?.abort();
      audio.current = new AbortController();
      const options = { signal: audio.current.signal };
      if (item.unit === "words") void speakSoundBeatSentence(item, options, { hasRecordedSpeech, speak, speakWord });
      else void speakWord(item.word, options);
    }
  }
  return <section className="lg-beat-remix">
    <button type="button" aria-expanded={open} onClick={() => { audio.current?.abort(); setOpen(!open); }}>{open ? "Close remix" : "Remix a phrase"}</button>
    {open && <div>
      <button type="button" onClick={() => setGroup((group + 1) % 3)}>Change band</button>
      <div className="lg-remix-row">{band.map((id, i) => <img key={id} className={current.prefix.length && (current.prefix.length - 1) % 2 === i ? "is-playing" : ""} src={CAST[id].sprite} alt={CAST[id].name} />)}
        <output>{current.prefix.join(item.unit === "words" ? " " : "") || "?"}</output>
      </div>
      <div className="lg-remix-row">{remaining.map((part, i) => <button type="button" key={i} onClick={() => place(part)}>{part}</button>)}</div>
      <p>{current.first[current.prefix.length] ? "Try a different part." : remaining.length ? "Build “" + item.word + "” with your band." : "Phrase complete!"}</p>
      <button type="button" onClick={() => { audio.current?.abort(); setBuild(null); setTurn((turn + 1) % rows.length); }}>Next phrase</button>
    </div>}
  </section>;
}

export default function SoundBeatGame({
  onEngineReady,
  practiceReviewHost,
  onComplete,
  isSoundEnabled = true,
  isMusicEnabled = false,
  ...props
}) {

  const engineRef = useRef(null);
  const [performance, setPerformance] = useState(null);

  const handleEngineReady = useCallback(api => {
    engineRef.current = api;
    onEngineReady?.(api);
  }, [onEngineReady]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", minHeight: 0 }}>
      <Ps1ArcadeGame
        kind="sound-beat"
        {...props}
        onComplete={(stars, score, total, evidence) => {
          setPerformance(evidence);
          onComplete?.(stars, score, total, evidence);
        }}
        isSoundEnabled={isSoundEnabled}
        isMusicEnabled={isMusicEnabled}
        onEngineReady={handleEngineReady}
      />
      {practiceReviewHost && performance && createPortal(<SoundBeatRemix evidence={performance} difficulty={props.difficulty} seed={props.sessionSeed || 0} sound={isSoundEnabled} />, practiceReviewHost)}
    </div>
  );
}
