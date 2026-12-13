import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AdventureGame } from "./AdventureGame.jsx";
import { CAST } from "../../../../features/soundSeekers/v3/content/cast.js";
import { WordPicture, PhonicsTargetHint } from "./PhonicsPlayShared.jsx";
import { phonicsPictureClue } from "../../../../utils/phonicsPicturePrompts.js";
import { useRecordedPracticeCue } from "../shared/useRecordedPracticeCue.js";
import { buildFactoryOuting, factoryRetryFeedback, factoryChoiceRule } from "./sentenceWorkshopModel.js";
import { factoryParcelDelivery } from "./factoryParcelDelivery.js";
import "./phonics-sentence-worlds.css";

// Actions, quantities and relationships are easy to misname from still art.
const NEEDS_CONTEXT = new Set(["chat", "chop", "dig", "exit", "gap", "hop", "itch", "jump", "lap", "nap", "pup", "run", "shut", "sit", "thin", "think", "three", "under", "up", "wave", "yawn", "yell", "yum", "zero"]);

function SoundFactoryStage({ sort, state, isSoundEnabled }) {
  const item = sort.items[state.index] || sort.items.at(-1);
  const bins = [item.binA || sort.binA, item.binB || sort.binB];
  const [retry, setRetry] = useState(() => ({ index: state.worldSnapshot?.factoryRetryIndex, bin: state.worldSnapshot?.factoryRetryBin || "" }));
  const [mistakes, setMistakes] = useState(() => state.worldSnapshot?.factoryRetryIndex === state.index ? state.worldSnapshot?.factoryHintMistakes || 0 : 0);
  const { canHear, replay, unavailable, delivered } = useRecordedPracticeCue(item.word, isSoundEnabled && !state.paused, true, state.ownReplay);
  const busy = state.motion.phase !== "idle";
  const correct = state.motion.phase === "correct";
  const parcelAnchor = useRef(null), parcelRef = useRef(null), chutes = useRef({});
  const routes = useRef({});
  useLayoutEffect(() => {
    const anchor = parcelAnchor.current, parcel = parcelRef.current;
    if (!anchor || !parcel) return;
    const measure = () => {
      // The stationary wrapper remains measurable throughout the animation.
      const rect = anchor.getBoundingClientRect();
      const floor = anchor.parentElement.getBoundingClientRect();
      const x = rect.x - floor.x + rect.width / 2;
      const y = rect.y - floor.y + rect.height / 2;
      for (const [bin, chute] of Object.entries(chutes.current)) {
        if (!chute) continue;
        const delivery = factoryParcelDelivery(rect, chute.getBoundingClientRect(), chute.querySelector(".psw-chute-mouth")?.getBoundingClientRect());
        if (!delivery) continue;
        routes.current[bin]?.setAttribute("d", `M${x} ${y}l${delivery.x} ${delivery.y}`);
        if (correct && bin === state.motion.bin) {
          parcel.style.setProperty('--parcel-delivery-x', `${delivery.x}px`);
          parcel.style.setProperty('--parcel-delivery-y', `${delivery.y}px`);
        }
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(anchor); observer.observe(anchor.parentElement);
    Object.values(chutes.current).forEach(chute => { if (chute) observer.observe(chute); });
    return () => observer.disconnect();
  }, [correct, state.motion.bin, state.index]);
  const { arrivalReady, paused, finish } = state;
  // The parent result owner already waits for the readable word/audio result.
  // Completion needs no second Feed/Deliver action or running animation clock.
  useEffect(() => { if (arrivalReady && !paused) finish(); }, [arrivalReady, paused, finish]);
  const wrongBin = retry.index === state.index ? retry.bin : "";
  const feedback = correct ? `${item.word} starts with ${item.bin}. Parcel sorted!` : wrongBin ? factoryRetryFeedback(item.word, item.bin, wrongBin) : factoryChoiceRule(bins);
  function choose(bin) {
    state.sortItem(bin, !canHear || unavailable ? "unavailable" : delivered ? "delivered" : "requested");
    if (bin !== item.bin) {
      setRetry({ index: state.index, bin });
      const count = (retry.index === state.index ? mistakes : 0) + 1;
      setMistakes(count);
      state.onWorldSnapshot?.({ factoryRetryIndex: state.index, factoryRetryBin: bin, factoryHintMistakes: count });
    }
  }
  return <section className={`psw-game psw-factory${state.paused ? " is-paused" : ""}`} data-aw-mode="sort" data-aw-index={state.index} data-belt-phase={state.motion.phase} aria-label="Sound Sort Factory">
    <header className="psw-hud"><div><strong>Find the first letters</strong><span>{canHear && !unavailable ? "Listen, then choose a chute." : "Say the word. How does it start?"}</span></div><span className="psw-progress">Parcel {state.index + 1}/{sort.items.length}</span><button type="button" className="psw-replay" aria-label="Hear the word" disabled={!canHear || state.paused} onClick={() => state.ownReplay(replay())}>♪<span>Hear</span></button></header>
    <div className="psw-factory-floor">
      <img className="psw-factory-guide" onError={event => { event.currentTarget.hidden = true; }} src={CAST.chompy.sprite} alt="Chompy" draggable="false" />
      <div className="psw-parcel-belt" aria-hidden="true"><span /><span /><span /><span /><span /></div>
      <svg className="psw-pipes" aria-hidden="true">
        {bins.map(bin => <path key={bin} className={correct && bin === item.bin ? "is-routed" : ""} ref={node => { routes.current[bin] = node; }} pathLength="1" />)}
      </svg>
      {correct && <strong className="psw-letters"><mark>{item.bin}</mark>{item.word.slice(item.bin.length)}</strong>}
      <div className="psw-parcel-anchor" ref={parcelAnchor}><div ref={parcelRef} className={`psw-factory-parcel${correct ? " is-sorted" : wrongBin ? " is-rejected" : ""}`} data-aw="parcel" data-word={item.word}>
        <WordPicture word={item.word} answerNeutral={!correct} />
        {correct && <strong>{item.word}</strong>}<PhonicsTargetHint word={item.word} mistakes={retry.index === state.index ? mistakes : 0} solved={correct} /><small>{correct ? "✓ Sorted" : NEEDS_CONTEXT.has(item.word) ? phonicsPictureClue(item.word) : "Ready to sort"}</small>
      </div></div>
      <div className="psw-chute-bank" role="group" aria-label="Starting letter chutes">{bins.map((bin, index) => <button type="button" key={bin} ref={element => { chutes.current[bin] = element; }} className={`psw-factory-chute psw-chute-${index}${state.motion.bin === bin && correct ? " is-correct" : ""}${wrongBin === bin && !correct ? " is-wrong" : ""}`} data-aw="chute" data-bin={bin} aria-label={`Sort into ${bin} chute`} disabled={state.paused || busy || state.arrivalReady} onClick={() => choose(bin)}><i className="psw-lever" aria-hidden="true" /><strong>{bin}</strong><span>starts with {bin}</span><span className="psw-chute-mouth" aria-hidden="true" /><small>{state.motion.bin === bin && correct ? `✓ ${item.word} sorted` : "Tap to sort"}</small></button>)}</div>
      <div className="psw-output-belt" aria-label={`${state.index} parcels sorted`}>{sort.items.slice(Math.max(0, state.index - 6), state.index).filter(parcel => correct || parcel.word !== item.word).map((parcel, index) => <span key={`${state.index}:${index}`}>✓ {parcel.word}</span>)}</div>
    </div>
    <footer className="psw-feedback" role="status" data-aw="feedback" data-feedback-kind={correct ? "success" : wrongBin ? "retry" : "guide"}>{feedback}</footer>
  </section>;
}

export default function SoundSortFactory(props) {
  return <AdventureGame {...props} title="Sound Sort Factory" mode="sort" stageComponents={{ sort: SoundFactoryStage }} roundBuilders={{ sort: buildFactoryOuting }} />;
}
