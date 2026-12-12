import { useEffect, useRef, useState } from "react";
import { Play, ArrowCounterClockwise, Stop } from "@phosphor-icons/react";
import "./StoryQuestMotion.css";

// A silent insert is a close-up of the action. The actual story illustration
// remains in place, including after a failed download or interrupted playback.
export function StoryQuestMotion({ page, action, suspended }) {
  const clip = action?.motion || page?.motion;
  return clip ? <MotionInsert key={clip} clip={clip} suspended={suspended} /> : null;
}

function MotionInsert({ clip, suspended }) {
  const video = useRef(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [state, setState] = useState("ready");
  const playing = state === "playing";
  const label = playing ? "Stop scene" : state === "ready" ? "Play scene" : "See it again";
  useEffect(() => {
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() { setMotionAllowed(!pref.matches); }
    update();
    pref.addEventListener("change", update);
    return () => pref.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const player = video.current;
    let live = true;
    function stop() { if (live) setState("seen"); }
    if (!motionAllowed || suspended || document.hidden || !player) {
      stop();
      return;
    }
    const observer = new ResizeObserver(() => {
      if (!player.getClientRects().length) stop();
    });
    observer.observe(player);
    document.addEventListener("visibilitychange", stop);
    window.addEventListener("pagehide", stop);
    player.play().catch(stop);
    return () => {
      live = false;
      observer.disconnect();
      player.pause();
      document.removeEventListener("visibilitychange", stop);
      window.removeEventListener("pagehide", stop);
    };
  }, [playing, suspended, motionAllowed]);
  if (!motionAllowed) return null;
  const Icon = playing ? Stop : state === "ready" ? Play : ArrowCounterClockwise;
  return <>
    {playing && <video className="quest-motion-film" ref={video}
      muted playsInline disablePictureInPicture aria-hidden="true"
      onEnded={() => setState("seen")} onError={() => setState("seen")}
      src={`/story-motion/${clip}.mp4`} />}
    <button className="quest-motion-launch" type="button" aria-label={label}
      title={label} disabled={suspended && !playing}
      onClick={() => setState(playing ? "seen" : "playing")}>
      <Icon size={23} weight="fill" aria-hidden="true" />
    </button>
  </>;
}
