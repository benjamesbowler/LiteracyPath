import { BlendEncore } from "./ValleyEncore.jsx";
import { ArcadePracticeGame } from "./ArcadePracticeGame.jsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { blendChoicePicture, blendFamilyChoices, buildPhonicsBlendMissions, shuffleBuildingChoices as shuffle } from "./phonicsBuildingRounds.js";
import { useLearningResult } from "../../../../hooks/useLearningResult.js";
import { LEARNING_PACE } from "../../../../utils/learningPace.js";
import { speakWord } from "../../../../utils/learnGamesAudio.js";
import { gameRandom } from "../../../../utils/gameReplay.js";
import { useRecordedPracticeCue } from "../shared/useRecordedPracticeCue.js";
import { useStageSnapshot, useResumeTransition } from "./phonicsSession.js";
import { practiceEvidence } from "./phonicsPlayModel.js";
import { readValleyChoice, rememberValleyChoice } from "./valleyPractice.js";
import { BuildingScene } from "./CVCWordBuilder.jsx";
import "./phonics-building.css";

export function BlendWorkshopStage({ scene, state, round, setRound, correct, setCorrect, addScore, miss, finish, isSoundEnabled, schedule, recordFirstResponse, recordAssistedRetry, paused, discovered, onDiscover, difficulty, resume, onSnapshot }) {
  const mission = state.missions[round];
  const targets = useMemo(() => mission.targets || [mission.word], [mission]);
  const { begin: holdResult, waitFor: ownReplay } = useLearningResult(paused);
  const [built, setBuilt] = useState(resume?.built || []);
  const [onset, setOnset] = useState(resume?.wrong || resume?.finished ? resume?.onset || "" : "");
  const [wrong, setWrong] = useState(resume?.wrong || "");
  const [hintMistakes, setHintMistakes] = useState(resume?.attempts || 0);
  const [heldTarget, setHeldTarget] = useState("");
  const [finished, setFinished] = useState(Boolean(resume?.finished));
  const busy = useRef(Boolean(resume?.finished)), attempts = useRef(resume?.attempts || 0), builtRef = useRef(built);
  const target = heldTarget || targets.find(word => !built.includes(word)) || targets.at(-1);
  const family = useMemo(() => blendFamilyChoices(mission), [mission]);
  const options = useMemo(() => {
    const existing = resume?.options?.map(item => typeof item === "string" ? item : item.grapheme);
    const savedWord = resume?.optionWord || targets.find(word => !resume?.built?.includes(word));
    if (savedWord === target && existing?.includes(target.slice(0, -mission.rime.length))
      && existing.every(onset => family.includes(onset + mission.rime))) return existing;
    const real = [...new Set(family.map(word => word.slice(0, -mission.rime.length)))];
    const random = state.sessionSeed ? gameRandom(`${state.sessionSeed}:${state.rerollKey || 0}:${round}:${target}:onset-bank`) : Math.random;
    // Every offered beginning must form an actual word with this rime.
    return shuffle(real, random);
  }, [family, target, targets, mission, resume, state.sessionSeed, state.rerollKey, round]);
  const preview = useRef(null);
  useEffect(() => () => preview.current?.abort(), [paused, isSoundEnabled, target]);
  const { canHear, replay } = useRecordedPracticeCue(target, isSoundEnabled && !paused, true, ownReplay);
  function join(part) {
    if (paused || busy.current) return;
    const word = part + mission.rime, accepted = word === target;
    preview.current?.abort();
    setOnset(part);
    recordFirstResponse({ ...practiceEvidence("onset_rime_construction", ["picture_cue", canHear ? "recorded_word_cue" : "picture_only", "visible_rime"]), game: "blend-family", round: `${round}:${builtRef.current.length}`, target, response: word, correct: accepted });
    if (!accepted) {
      attempts.current += 1; setHintMistakes(attempts.current); miss(); setWrong(family.includes(word) ? `${part} + ${mission.rime} makes ${word}. Try a different beginning.` : `Keep ${mission.rime}. Try a different beginning.`);
      if (isSoundEnabled && family.includes(word)) {
        const turn = new AbortController();
        preview.current = turn;
        void speakWord(word).then(() => { if (!turn.signal.aborted) return speakWord(target); });
      }
      return;
    }
    busy.current = true; setWrong(""); setHeldTarget(word);
    const next = [...builtRef.current, word]; builtRef.current = next; setBuilt(next);
    addScore(12); onDiscover({ id: `family-${round}-${word}`, word });
    if (attempts.current) recordAssistedRetry({ game: "blend-family", round: `${round}:${next.length - 1}`, target: word, attempts: attempts.current, supportUsed: ["rime_contrast", "reversible_onset"] });
    attempts.current = 0; setHintMistakes(0);
    const isLast = next.length >= targets.length;
    if (isLast) {
      setFinished(true);
      setCorrect(correct + 1);
      const visited = readValleyChoice(scene.choiceKey, state.missions.map(item => item.rime));
      rememberValleyChoice(scene.choiceKey, [...visited, mission.rime]);
    }
    holdResult(() => {
      if (isLast) { if (round + 1 >= state.total) finish(correct + 1); else setRound(round + 1); }
      else { setHeldTarget(""); setOnset(""); busy.current = false; }
    }, LEARNING_PACE.word, () => isSoundEnabled ? speakWord(word) : undefined);
  }
  useStageSnapshot(() => ({ onset, built, wrong, finished, options, optionWord: target, attempts: attempts.current }), onSnapshot);
  useResumeTransition(resume?.finished, () => round + 1 >= state.total ? finish(correct) : setRound(round + 1), schedule, LEARNING_PACE.word);
  return <BuildingScene kind="family" difficulty={difficulty} prompt={heldTarget ? `${heldTarget} built!` : "Build the word"} instruction={`Tap a beginning. Keep the ${mission.rime} ending.`} target={target} paused={paused} progress={correct} total={state.total} canHear={canHear} replay={() => { preview.current?.abort(); replay(); }} feedback={wrong || (heldTarget ? `${onset} + ${mission.rime} = ${heldTarget}!` : `Which beginning joins ${mission.rime} to match the clue?`)} collection={discovered} solved={Boolean(heldTarget)} mistakes={hintMistakes}>
    {wrong && family.includes(onset + mission.rime) && <div className="pb-family-display">
      <div className="pb-family-object is-built">
        <img key={onset + mission.rime} onError={event => { event.currentTarget.hidden = true; }} className="pp-word-picture" alt={onset + mission.rime} src={blendChoicePicture(onset + mission.rime)} draggable="false" />
        <strong>{onset + mission.rime}</strong>
      </div>
    </div>}
    <div className={`pb-workbench pb-blend-bench${heldTarget ? " is-joined" : ""}`}>
      <div className="pb-join-row"><span className="pb-onset-space" key={onset}>{onset || "?"}</span><span aria-hidden="true">+</span><strong className="pb-rime" data-rime={mission.rime}>{mission.rime}</strong><span aria-hidden="true">=</span><strong className="pb-blended-word">{heldTarget || "…"}</strong></div>
      <div className="pb-piece-bank" role="group" aria-label="Beginning sound tiles">{options.map(part => <button type="button" className="pb-tile" data-onset={part} key={part} disabled={paused || Boolean(heldTarget) || finished} onClick={() => join(part)} aria-label={`Join ${part} to ${mission.rime}`}>{part}</button>)}</div>
    </div>
  </BuildingScene>;
}

export default function BlendAndBuild(props) {
  return <ArcadePracticeGame Review={BlendEncore} {...props} title="Blend & Build" mode="family" stageComponents={{ family: BlendWorkshopStage }} roundBuilders={{ family: buildPhonicsBlendMissions }} />;
}
