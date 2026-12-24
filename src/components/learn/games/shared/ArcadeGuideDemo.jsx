import { useEffect, useState } from 'react';
import { ArrowClockwise, ArrowLeft, ArrowRight, Check, HandTap, Keyboard, Pause, Play } from '@phosphor-icons/react';
import { getArcadeCuePicture } from '../../../../data/arcadeCuePictures.js';
import { withRepairedImageVersion } from '../../../../utils/repairedImageVersion.js';
import './arcadeGuideDemo.css';

function piecePicture(id, piece) {
  if (id === 'lantern-lagoon') return `/images/arcade/lantern-lagoon/rabbit-${piece}.webp`;
  if (['rocket-run', 'word-climb', 'sound-racer', 'rhyme-pop'].includes(id)) {
    return withRepairedImageVersion(getArcadeCuePicture(piece).image);
  }
  return null;
}

// Only the illustration has a clock. A manual step always takes ownership,
// even when the learner has stopped part way through automatic playback.
export default function ArcadeGuideDemo({ game, example }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = example.frames.length - 1;
  const current = example.frames[frame];
  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => {
      setFrame(frame + 1);
      if (frame + 1 === last) setPlaying(false);
    }, example.frameMilliseconds ?? 1400);
    return () => window.clearTimeout(timer);
  }, [frame, playing, last, example.frameMilliseconds]);

  function step(delta) {
    if (frame + delta < 0 || frame + delta > last) return;
    setPlaying(false);
    setFrame(frame + delta);
  }

  const PlayIcon = playing ? Pause : frame === last ? ArrowClockwise : Play;
  return <section className="lg-action-demo" aria-label={`${game.title} example`} data-demo-kind={example.kind} data-demo-frame={frame}>
    <header className="lg-demo-goal">
      <img src={game.menuArt} alt="" />
      <span>Example <b>{frame + 1} / {last + 1}</b></span>
      <strong>{example.target}</strong>
    </header>
    <ol className="lg-demo-pieces" aria-label="Example pieces">
      {example.pieces.map((piece, index) => {
        const picture = piecePicture(game.id, piece);
        const marked = current.marked.includes(index);
        const pointing = current.point === index;
        return <li key={piece} data-marked={marked} data-point={pointing}>
          {picture && <img src={picture} alt="" />}
          {piece}
          {marked && <Check aria-hidden="true" weight="bold"/>}
          {pointing && !marked && <HandTap aria-hidden="true" weight="fill"/>}
        </li>;
      })}
    </ol>
    <section className="lg-demo-step" role="status" aria-atomic="true">
      <span>{current.caption}</span>
      <span className="lg-demo-actions">
        <span><HandTap size={22} aria-label="Touch" />{current.touch}</span>
        <span><Keyboard size={23} aria-label="Keyboard" /><kbd>{current.keys}</kbd></span>
      </span>
    </section>
    <footer className="lg-demo-controls">
      <button type="button" aria-label="Previous step" aria-disabled={!frame} onClick={() => step(-1)}><ArrowLeft weight="bold" size={23}/></button>
      <button type="button" className="lg-demo-play" onClick={() => {
        if (!playing && frame === last) setFrame(0);
        setPlaying(!playing);
      }}>
        <PlayIcon weight="fill" size={20} aria-hidden="true" />
        {playing ? 'Pause' : frame === last ? 'Replay' : frame ? 'Continue' : 'Show me'}
      </button>
      <button type="button" aria-label="Next step" aria-disabled={frame === last} onClick={() => step(1)}><ArrowRight weight="bold" size={23}/></button>
    </footer>
  </section>;
}
