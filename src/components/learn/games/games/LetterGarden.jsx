import { GardenEncore } from "./ValleyEncore.jsx";
import { AdventureGame } from "./AdventureGame.jsx";
import { useMemo, useState } from "react";
import { getChildWordAsset } from "../../../../data/childAssets.js";
import { CAST } from "../../../../features/soundSeekers/v3/content/cast.js";
import { WordPicture, PhonicsTargetHint } from "./PhonicsPlayShared.jsx";
import { useRecordedPracticeCue } from "../shared/useRecordedPracticeCue.js";
import { buildPhonicsGardenRounds } from "./phonicsBuildingRounds.js";
import "./phonics-building.css";

function Flower({ grown, kind = "sunflower" }) {
  const petals = kind === "rose" || kind === "poppy" ? "#e992a2" : kind === "bluebell" ? "#aaa0e4" : kind === "daisy" ? "#fff8e7" : "#ffdb76";
  const tree = /tree|bush/.test(kind);
  return <svg className={`pb-flower${grown ? " is-grown" : ""}`} viewBox="0 0 160 180" aria-hidden="true">
    <path d="M80 168Q70 105 82 61" fill="none" stroke="#44774a" strokeWidth="10" strokeLinecap="round" />
    <path d="M78 133Q19 151 25 105Q66 100 78 133M82 110Q130 131 137 84Q96 80 82 110" fill="#73a858" stroke="#44774a" strokeWidth="3" />
    {tree ? <><path d="M29 97Q3 45 41 29Q70 4 103 28Q148 30 135 83Q145 119 90 119Q43 128 29 97" fill="#73a858" stroke="#44774a" strokeWidth="3" />{[44,76,107,68].map((x,i)=><circle key={i} cx={x} cy={49+i*13} r="10" fill="#e992a2" />)}</> : <>{[0, 60, 120, 180, 240, 300].map(angle => <ellipse key={angle} cx="80" cy="29" rx="18" ry="29" transform={`rotate(${angle} 80 62)`} fill={petals} stroke="#d8a24c" strokeWidth="2" />)}<circle cx="80" cy="62" r="22" fill="#9b6339" /><circle cx="74" cy="57" r="3" fill="#fff0ae" /></>}
  </svg>;
}

function gardenClue(word) {
  return ({
    rope: "A thick cord", rode: "Went by bike", song: "Music with words", sing: "Use your voice",
    spot: "A small mark", spit: "Water in your mouth", chin: "Below your mouth", roof: "Top of a house", room: "Part of a house",
    pound: "Hit hard", sound: "What you hear", chick: "A baby bird", check: "Look carefully", trail: "A path",
    jet: "A fast plane", bat: "A flying animal", dot: "A tiny spot", cap: "Wear it",
    tap: "Water comes out", top: "It spins", tin: "Metal can", mug: "A cup", mat: "On the floor",
    fig: "A fruit", game: "Time to play",
    hide: "Keep out of sight", hike: "A long walk", feed: "Give food", shade: "Out of the sun",
    munch: "Eat with a crunch", sharp: "With a fine point", share: "Give some", short: "Not long", shout: "Call loudly",
    wishes: "Hopes", point: "Show with a finger", story: "A tale", strong: "Can lift a lot",
    glow: "Give a soft light", blow: "Puff out air", light: "It helps you see", shake: "Move it quickly",
    cheek: "Side of a face", cheer: "Clap and call out", charm: "Tiny piece of jewellery", chart: "A display of facts",
    fort: "A den to play in", chip: "A crunchy snack", chop: "Cut up food", paint: "A tin of colour",
    gave: "Handed over", form: "A shape", hive: "A home for bees", sand: "On a beach", bull: "A big farm animal",
    boom: "A loud noise", chap: "A man", carp: "A kind of fish", feel: "Touch", wish: "A hope",
    woof: "A dog’s bark", fishes: "Tries to catch fish", strung: "Put on a thread", drain: "Water runs down it",
    shoot: "A new sprout", shark: "A big fish", chard: "Leafy greens", cheep: "A chick’s call", store: "A shop"
  })[word] || "Grow";
}

function GardenBed({ rounds, state, isSoundEnabled }) {
  const round = rounds[state.index], solved = state.grown.some(item => item.id === round.id);
  const [wrongLetter, setWrongLetter] = useState(() => state.worldSnapshot?.gardenHintIndex === state.index
    ? state.worldSnapshot?.gardenWrongLetter || "" : "");
  const [mistakes, setMistakes] = useState(() => state.worldSnapshot?.gardenHintIndex === state.index ? state.worldSnapshot.gardenHintMistakes || 0 : 0);
  const { canHear, replay } = useRecordedPracticeCue(round.word, isSoundEnabled && !state.paused, true, state.ownReplay);
  const letters = solved ? [...round.word] : [...round.sourceWord];
  const seeds = useMemo(() => {
    const expected = round.word[round.changeIndex], old = round.sourceWord[round.changeIndex];
    // Preserve the order of the valid seeds from older, alphabet-padded
    // saved banks. Only a reviewed third spelling can add a third seed.
    const chosen = new Set([expected, old, round.contrastWord?.[round.changeIndex]]);
    return round.bank.filter(letter => chosen.has(letter));
  }, [round]);
  const keep = [round.sourceWord.slice(0, round.changeIndex), round.sourceWord.slice(round.changeIndex + 1)].filter(Boolean).join(" and ");
  const wrong = !solved && seeds.includes(wrongLetter) && wrongLetter !== round.word[round.changeIndex]
    ? `You picked ${wrongLetter}. Keep ${keep}. Try ${round.changeIndex === 0 ? "the first sound" : "letter " + (round.changeIndex + 1)} again.` : "";
  const comparison = wrong && (wrongLetter === round.sourceWord[round.changeIndex] ? round.sourceWord : round.contrastWord);
  const prior = comparison || round.sourceWord;
  function plant(letter) {
    if (state.paused || solved) return;
    if (letter !== round.word[round.changeIndex]) {
      setWrongLetter(letter);
      setMistakes(mistakes + 1);
      state.onWorldSnapshot?.({ ...state.worldSnapshot, gardenHintIndex: state.index, gardenHintMistakes: mistakes + 1, gardenWrongLetter: letter });
    }
    state.pickLetter(letter);
  }
  return <section className={`pb-stage pb-garden${solved ? " is-grown" : ""}${state.paused ? " is-paused" : ""}`} data-building-game="garden" data-aw-mode="garden" data-aw-index={state.index} data-target={round.word} data-source={round.sourceWord} data-change-index={round.changeIndex} data-built={state.grown.length}>
    <header className="pb-hud">
      <div><strong>Change a letter in {round.sourceWord}</strong><p>Tap a seed for the highlighted letter.</p></div>
      <span className="pb-progress" aria-label={`${state.grown.length} of ${rounds.length} completed`}>{state.grown.length}/{rounds.length}</span>
      <button type="button" className="pb-replay" disabled={state.paused || !canHear} onClick={replay} aria-label="Hear target word"><span aria-hidden="true">♪</span></button>
    </header>
    <div className="pb-world">
      <div className="pb-garden-guide"><img src={CAST.woolly.heroSprite || CAST.woolly.sprite} alt={CAST.woolly.name} draggable="false" /></div>
      <div className="pb-garden-pictures has-comparison">
        <div className="pb-garden-choice">
          <span>{comparison ? "You made" : "Before"}</span>
          {getChildWordAsset(prior)?.image ? <WordPicture key={prior} word={prior} /> : <small>{gardenClue(prior)}</small>}
          <strong>{prior}</strong>
        </div>
        <div className="pb-garden-goal"><span>{!solved ? gardenClue(round.word) : "Grown"}</span><WordPicture key={round.word} word={round.word} answerNeutral={!solved} />{solved && <strong>{round.word}</strong>}<PhonicsTargetHint word={round.word} mistakes={mistakes} solved={solved} /></div>
      </div>
      <div className="pb-word-bed">
        <div className="pb-garden-row" role="group" aria-label="Word garden"><div className="pb-garden-letters">{letters.map((letter, index) => <span className={`pb-garden-letter${index === round.changeIndex ? " is-changing" : ""}${solved ? " is-solved" : ""}`} key={index} aria-label={`${index === round.changeIndex ? "Change " : ""}letter ${index + 1}: ${letter}`}>{letter}<span className="pb-letter-marker" aria-hidden="true">{index === round.changeIndex ? solved ? "✓" : "↓" : ""}</span></span>)}</div><Flower grown={solved} kind={round.flower} /></div>
        <div className="pb-piece-bank pb-seed-bank" role="group" aria-label="Letter seeds">{seeds.map(letter => <button type="button" key={letter} className="pb-tile pb-seed" data-seed={letter} disabled={state.paused || solved} onClick={() => plant(letter)} aria-label={`Plant ${letter}`}>{letter}<span aria-hidden="true">✦</span></button>)}</div>
      </div>
      <div className="pb-grown-garden" aria-label="Plants grown">{state.grown.filter(item => solved || item.word !== round.word).slice(-5).map(item => <div key={item.id}><Flower grown kind={item.flower} /><span>{item.word}</span></div>)}</div>
    </div>
    <p className="pb-feedback" role="status" aria-live="polite">{solved ? `${round.sourceWord} becomes ${round.word}! Your flower is growing.` : wrong || `Keep the other letters. Change letter ${round.changeIndex + 1} to match the picture.`}</p>
  </section>;
}

export function LetterGardenStage(props) {
  // A new word owns its own feedback and seeds; a previous error cannot leak
  // into the next bed or into a restored later checkpoint.
  return <GardenBed key={props.rounds[props.state.index].id} {...props} />;
}

export default function LetterGarden(props) {
  return <AdventureGame Review={GardenEncore} {...props} title="Letter Garden" mode="garden" stageComponents={{ garden: LetterGardenStage }} roundBuilders={{ garden: buildPhonicsGardenRounds }} />;
}
