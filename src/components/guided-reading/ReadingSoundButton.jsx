import { useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { useIsPresent } from "framer-motion";
import { SpeakerHigh, Stop } from "@phosphor-icons/react";
import { applyLearnerAudioIntensity } from "../../accessibility/learnerAccessibility.js";

// Source page numbers survive excerpts and page retirements. The quiet pages
// stay quiet. No effects are part of the narration or the reading record.
const drum = { label: "Tap the drum", file: "open-drum.mp3" };
const bell = { label: "Ring the bell", file: "doorbell.mp3" };
const sounds = {
  "world-discovery-a-25": {
    1: drum, 3: drum, 4: { label: "Hear it stop", file: "damped-drum.mp3" }, 7: drum, 8: drum
  },
  "world-discovery-a-26": { 5: bell, 8: bell }
};

export default function ReadingSoundButton({ bookId, pageNumber, ...props }) {
  const cue = sounds[bookId]?.[pageNumber];
  return cue ? <SoundControl {...props} cue={cue} /> : null;
}

function SoundControl({ ref, cue, narrating, beforePlay }) {
  const present = useIsPresent();
  const audioRef = useRef(null);
  const [state, setState] = useState("idle");

  function stop() {
    const audio = audioRef.current;
    if (!audio) return;
    audioRef.current = null;
    audio.pause();
    setState("idle");
  }

  useImperativeHandle(ref, () => ({ stop }), []);
  useLayoutEffect(() => () => {
    audioRef.current?.pause();
    audioRef.current = null;
  }, []);

  function toggle() {
    if (audioRef.current) return stop();
    if (!present || narrating || !beforePlay()) return;
    const audio = new Audio();
    audioRef.current = audio;
    const failed = () => {
      if (audioRef.current !== audio) return;
      stop();
      setState("failed");
    };
    const finished = () => { if (audioRef.current === audio) stop(); };
    audio.onended = finished;
    audio.onpause = () => audio.error ? failed() : finished();
    audio.onerror = failed;
    audio.volume = applyLearnerAudioIntensity(1);
    audio.src = "/audio/reading-effects/" + cue.file;
    setState("playing");
    audio.play().catch(failed);
  }

  const playing = state === "playing";
  const Icon = playing ? Stop : SpeakerHigh;
  return (
    <button className="lp-button lp-button-secondary guided-picture-sound" type="button"
      disabled={!present || narrating} onClick={toggle}>
      <Icon aria-hidden="true" weight="fill" size={20} />
      <span aria-live="polite">{playing ? "Stop sound" : state === "failed" ? "Try sound again" : cue.label}</span>
    </button>
  );
}
