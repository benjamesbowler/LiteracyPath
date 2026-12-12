import { useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise, ArrowLeft, ArrowRight, BookOpen, SpeakerHigh, Stop, X } from "@phosphor-icons/react";
import { getStoryQuestPageAudioUrl } from "../data/storyQuestLedaAudio.js";
import { storyQuestRetell } from "../utils/storyQuestRoutes.js";
import "./StoryQuestPaths.css";

// Each spread belongs to one completed path. Turning the pages here never
// changes the reader's bookmark. Only choosing a scene starts another read.
export function StoryQuestPaths({ paths, pages, episode, firstTitle, onClose, onRevisit, onEpisode, speechPath, playAudio, stopAudio, playing, audioError }) {
  const dialog = useRef(null);
  const [position, setPosition] = useState(0);
  const [mode, setMode] = useState("path");
  const [compared, setCompared] = useState(0);
  const path = paths[position];
  const { moments, decisions, ending } = storyQuestRetell(path, pages);
  const others = [...new Set(paths.map(other => pages.get(other.at(-1))).filter(page => page !== ending))];
  const comparing = mode === "compare";
  const telling = mode === "tell";
  const photos = comparing ? [ending, others[compared]] : telling ? moments : null;
  const index = comparing ? compared : position;
  const count = comparing ? others.length : paths.length;
  const otherTitle = ending.episode === 2 ? firstTitle : episode?.title;
  const title = comparing ? "What changed?" : telling ? "Tell the story" : "My paths";
  const narration = (photos ? photos.map(getStoryQuestPageAudioUrl) : [
    ending.endingTitle, ...decisions.map(({ label }) => label), "Tell the story",
    others.length > 0 && "What changed?", "Last choice", "Read my path", otherTitle
  ].map(speechPath)).filter(Boolean);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function turnPage(delta) {
    stopAudio();
    const next = (index + delta + count) % count;
    if (comparing) setCompared(next);
    else {
      setPosition(next);
      setCompared(0);
    }
  }

  function changeMode(next) {
    stopAudio();
    setMode(next);
  }

  return (
    <dialog className="story-quest-paths" aria-labelledby="story-quest-paths-title" ref={dialog}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="quest-paths-header">
        <h2 id="story-quest-paths-title">{title}</h2>
        <button type="button" aria-label={playing ? "Stop audio" : photos ? "Hear the story" : "Hear the choices"}
          disabled={!playing && !narration.length} onClick={playing ? stopAudio : () => playAudio(narration)}>
          {playing ? <Stop size={22} weight="fill" aria-hidden="true" /> : <SpeakerHigh size={22} weight="fill" aria-hidden="true" />}
        </button>
        <button type="button" aria-label="Close" onClick={onClose}><X weight="bold" size={22} aria-hidden="true" /></button>
      </div>
      <div className="quest-paths-paging">
        {count > 1 && <button type="button" aria-label="Previous path" onClick={() => turnPage(-1)}><ArrowLeft size={21} aria-hidden="true" /></button>}
        <div className="quest-paths-name" aria-live="polite">
          <strong>{comparing ? others[compared].endingTitle : ending.endingTitle}</strong>
          {count > 1 && <span>{index + 1} / {count}</span>}
        </div>
        {count > 1 && <button type="button" aria-label="Next path" onClick={() => turnPage(1)}><ArrowRight size={21} aria-hidden="true" /></button>}
      </div>
      <div className="quest-path-pictures" data-view={mode}>
        {photos ? photos.map((scene, order) => (
          <button key={scene.id} type="button" disabled={!getStoryQuestPageAudioUrl(scene)} onClick={() => playAudio([getStoryQuestPageAudioUrl(scene)])}
            aria-label={`Hear ${scene.endingTitle || scene.text.join(" ")}`}>
            <img alt={scene.imageAlt} src={scene.imageUrl} />
            <span><SpeakerHigh size={20} weight="fill" aria-hidden="true" /> {comparing ? scene.endingTitle : order + 1}</span>
          </button>
        )) : decisions.map(({ index: step, label }) => (
          <button key={path[step]} type="button" onClick={() => onRevisit(path, step)}
            aria-label={`Scene ${step + 1}, ${label}`}>
            <img alt={pages.get(path[step]).imageAlt} src={pages.get(path[step]).imageUrl} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      {audioError && <span className="story-quest-audio-error" role="status">{audioError}</span>}
      <div className="quest-path-tools">
        {photos ? (
          <button type="button" onClick={() => changeMode("path")}>My paths</button>
        ) : (
          <>
            <button type="button" onClick={() => changeMode("tell")}>Tell the story</button>
            {others.length > 0 && <button type="button" onClick={() => changeMode("compare")}>What changed?</button>}
            {decisions.length > 0 && <button type="button" onClick={() => onRevisit(path, decisions.at(-1).index)}>
              <ArrowCounterClockwise weight="bold" size={18} aria-hidden="true" />Last choice
            </button>}
          </>
        )}
      </div>
      <div className="quest-path-footer">
        <button type="button" onClick={() => onRevisit(path, 0, true)}>
          <BookOpen size={21} weight="duotone" aria-hidden="true" />Read my path
        </button>
        {otherTitle && (
          <button type="button" onClick={() => onEpisode(ending)}>{otherTitle}</button>
        )}
      </div>
    </dialog>
  );
}
