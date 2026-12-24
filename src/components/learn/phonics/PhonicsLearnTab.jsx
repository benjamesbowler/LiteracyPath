import { Suspense, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { useChildPages } from "../../../hooks/useChildPages.js";
import { useChildBrowseMedia, useCompactChildBrowse } from "../../../hooks/useCompactChildBrowse.js";
import { getAllLetters } from "../../../data/phonicsLessons.js";
import { cvcWordFamilies } from "../../../data/cvcWordFamilies.js";
import "../../activities/woodland-activity.css";
import "./woodland-letters.css";
import "./cvc/word-workshop.css";
import { stopCueAudio } from "../../../utils/audio/cuePlayer.js";
import { loadCvcProgress, saveCvcProgress, recordCvcCompletion } from "../../../utils/cvcProgress";
import { loadPhonicsProgress, loadPhonicsProgressRecords, savePhonicsProgress, recordPhonicsCompletion } from "../../../utils/phonicsProgress";
import { getLetterPracticeProgress } from "../../../utils/letterPracticeProgress.js";
import { mergePracticeProgressRecords } from "../../../utils/practiceCompletionRecords.js";
import { PhonicsAlphabetPicker } from "./PhonicsAlphabetPicker";
import { CvcLearningFlow } from "./cvc/CvcLearningFlow";
import { WorkshopFamilyPicker } from "./cvc/WorkshopFamilyPicker";
import { PhonicsLearningFlow } from "./PhonicsLearningFlow";
import { lazyWithRetry } from "../../../utils/lazyWithRetry";

const GameArcadeHub = lazyWithRetry(() => import("../games/GameArcadeHub").then(module => ({
  default: module.GameArcadeHub
})));
const ALPHABET = getAllLetters();

function getInitialIsland() {
  try {
    const wantsGame = window.localStorage.getItem("lp-open-game");
    const wantsArcade = window.localStorage.getItem("lp-open-arcade");
    if (wantsArcade) window.localStorage.removeItem("lp-open-arcade");
    return wantsGame || wantsArcade ? "games" : "letters";
  } catch {
    return "letters";
  }
}

function IslandIcon({ type }) {
  if (type === "games") {
    return (
      <svg aria-hidden="true" viewBox="0 0 64 64" focusable="false">
        <rect x="10" y="22" width="44" height="28" rx="10" />
        <path d="M23 36h10M28 31v10" />
        <circle cx="42" cy="34" r="2.8" />
        <circle cx="48" cy="40" r="2.8" />
        <path d="M24 22c0-8 16-8 16 0" />
      </svg>
    );
  }

  if (type === "words") {
    return (
      <svg aria-hidden="true" viewBox="0 0 64 64" focusable="false">
        <path d="M18 44c2-11 10-18 22-18s18 7 20 18" />
        <path d="M23 26c1-8 7-13 15-13s14 5 15 13" />
        <rect x="11" y="40" width="12" height="12" rx="3" />
        <rect x="26" y="40" width="12" height="12" rx="3" />
        <rect x="41" y="40" width="12" height="12" rx="3" />
      </svg>
    );
  }

  return <span aria-hidden="true">Aa</span>;
}

function PhonicsLearnContent({
  initialIsland = "",
  initialStep = 1,
  lockedToLetters = false,
  lockedGameId = null,
  onLockedGameAvailabilityChange = null,
  teachingCycleId = "",
  currentCycleId = "",
  recommendedSkill = "",
  confirmedPlacement = null,
  progressScopeKey = "default"
}) {
  const exactGameLock = lockedGameId !== null;
  const [activeLetter, setActiveLetter] = useState(null);
  useEffect(() => () => stopCueAudio(), [activeLetter]);
  const [activeFamily, setActiveFamily] = useState(null);
  const [activeIsland, setActiveIsland] = useState(() => (
    exactGameLock ? "games" : initialIsland || getInitialIsland()
  ));
  const [progress, setProgress] = useState(() => loadPhonicsProgress(progressScopeKey));
  const [letterRecords, setLetterRecords] = useState(() => loadPhonicsProgressRecords(progressScopeKey));
  const [cvcProgress, setCvcProgress] = useState(() => loadCvcProgress(progressScopeKey));
  const pickerRef = useRef(null);
  const shortLandscape = useCompactChildBrowse();
  const narrowLandscape = useChildBrowseMedia("(max-width: 470px) and (orientation: landscape)");
  const shortPhone = useChildBrowseMedia("(max-width: 650px) and (max-height: 520px)");
  const phonicsPages = useChildBrowseMedia("(max-width: 650px) and (max-height: 710px), (max-height: 510px)");
  const compactWordPages = useChildBrowseMedia("(max-width: 820px), (max-height: 550px)");
  const shortWordPages = useChildBrowseMedia("(max-height: 650px)");
  const letterPageSize = shortLandscape ? (narrowLandscape ? 8 : 12) : shortPhone ? 8 : phonicsPages ? 12 : ALPHABET.length;
  const familyPageSize = compactWordPages ? (shortLandscape || shortWordPages ? 2 : 4) : cvcWordFamilies.length;
  const letters = useChildPages(ALPHABET, letterPageSize);
  const families = useChildPages(cvcWordFamilies, familyPageSize);

  const letterPractice = Object.fromEntries(Object.entries(letterRecords).map(([letter, record]) => [letter, getLetterPracticeProgress(record)]));
  const practiceStatuses = Object.fromEntries(Object.entries(letterPractice).map(([letter, practice]) => [letter, practice.status]));
  const completedWordFamiliesCount = Object.values(cvcProgress).filter(status => status === "completed").length;

  useEffect(() => {
    function handleHydrated(event) {
      if (event.detail?.studentId !== progressScopeKey) return;
      setProgress(loadPhonicsProgress(progressScopeKey));
      setLetterRecords(loadPhonicsProgressRecords(progressScopeKey));
      setCvcProgress(loadCvcProgress(progressScopeKey));
    }

    window.addEventListener("lp-progress-hydrated", handleHydrated);
    return () => window.removeEventListener("lp-progress-hydrated", handleHydrated);
  }, [progressScopeKey]);

  function handleSelectLetter(letter) {
    const updated = {
      ...progress,
      [letter]: progress[letter] === "completed" ? "completed" : "inprogress"
    };
    setProgress(updated);
    savePhonicsProgress(progressScopeKey, updated);
    setLetterRecords(previous => ({ ...previous, [letter]: mergePracticeProgressRecords(previous[letter], updated[letter]) }));
    setActiveLetter(letter);
  }

  function handleSelectFamily(family) {
    const updated = {
      ...cvcProgress,
      [family.id]: cvcProgress[family.id] === "completed" ? "completed" : "inprogress"
    };
    setCvcProgress(updated);
    saveCvcProgress(progressScopeKey, updated);
    setActiveFamily(family);
  }

  function handleLetterComplete(letter, completion) {
    const result = recordPhonicsCompletion(progressScopeKey, letter, completion);
    if (result.localSaved || result.queued) {
      setProgress(previous => ({ ...previous, [letter]: "completed" }));
      setLetterRecords(previous => ({ ...previous, [letter]: mergePracticeProgressRecords(previous[letter], { v: 3, status: "completed", completions: [completion] }) }));
    }
    return result;
  }

  function handleFamilyComplete(family, completion) {
    const result = recordCvcCompletion(progressScopeKey, family.id, completion);
    if (result.localSaved || result.queued) setCvcProgress(previous => ({ ...previous, [family.id]: "completed" }));
    return result;
  }

  function handleBack() {
    const target = activeLetter || activeFamily?.id;
    if (activeLetter) letters.setPageIndex(Math.floor(ALPHABET.indexOf(activeLetter) / letterPageSize));
    if (activeFamily) families.setPageIndex(Math.floor(cvcWordFamilies.indexOf(activeFamily) / familyPageSize));
    setActiveLetter(null);
    setActiveFamily(null);
    if (target) requestAnimationFrame(() => {
      pickerRef.current?.querySelector(`[data-picker-key="${CSS.escape(target)}"]`)?.focus({ preventScroll: true });
    });
  }

  function handleIslandClick(island) {
    if (exactGameLock && island !== "games") return;
    if (lockedToLetters && island !== "letters") return;
    setActiveIsland(island);
  }

  if (activeLetter) {
    return (
      <PhonicsLearningFlow
        key={`${progressScopeKey}:${activeLetter}`}
        letter={activeLetter}
        initialStep={initialStep}
        progressScopeKey={progressScopeKey}
        progressRecord={letterRecords[activeLetter]}
        reviewLetters={Object.keys(progress).filter(letter => progress[letter] === "completed")}
        onBack={handleBack}
        onComplete={completion => handleLetterComplete(activeLetter, completion)}
        onExit={handleBack}
      />
    );
  }

  if (activeFamily) {
    return (
      <CvcLearningFlow
        key={`${progressScopeKey}:${activeFamily.id}`}
        family={activeFamily}
        progress={cvcProgress}
        progressScopeKey={progressScopeKey}
        initialStep={initialStep}
        onBack={handleBack}
        onComplete={completion => handleFamilyComplete(activeFamily, completion)}
        onExit={handleBack}
      />
    );
  }

  if (activeIsland === "games") {
    return (
      <div className="phonics-arcade-surface">
        <Suspense fallback={<div className="phonics-arcade-loading">Loading games...</div>}>
          <GameArcadeHub
            currentCycleId={currentCycleId || teachingCycleId}
            confirmedPlacement={confirmedPlacement}
            recommendedSkill={recommendedSkill}
            lockedGameId={lockedGameId}
            onLockedGameAvailabilityChange={onLockedGameAvailabilityChange}
            progressScopeKey={progressScopeKey}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div ref={pickerRef} className="phonics-island-view woodland-activity woodland-letters woodland-letters-picker">
      <div className="phonics-island-switcher" aria-label="Choose Learn area" data-child-choices="">
        <button
          className={`phonics-island-card ${activeIsland === "letters" ? "active" : ""}`}
          onClick={() => handleIslandClick("letters")}
          type="button"
          aria-label="Letters"
        >
          <IslandIcon type="letters" />
          <span className="phonics-island-label">
            <span>Letters</span>
            <small>Five rounds for each letter</small>
          </span>
        </button>
        {!lockedToLetters && (
          <button
            className={`phonics-island-card ${activeIsland === "words" ? "active" : ""}`}
            onClick={() => handleIslandClick("words")}
            type="button"
            aria-label="Words"
          >
            <IslandIcon type="words" />
            <span className="phonics-island-label">
              <span>Words</span>
              <small>{`${completedWordFamiliesCount} families complete`}</small>
            </span>
          </button>
        )}
      </div>

      {activeIsland === "words" ? (
        <WorkshopFamilyPicker
          pages={families}
          progress={cvcProgress}
          onSelectFamily={handleSelectFamily}
        />
      ) : (
        <PhonicsAlphabetPicker
          pages={letters}
          progress={practiceStatuses}
          rounds={letterPractice}
          teachingCycleId={teachingCycleId}
          confirmedPlacement={confirmedPlacement}
          onSelectLetter={handleSelectLetter}
        />
      )}
    </div>
  );
}

export function PhonicsLearnTab(props) {
  return <MotionConfig reducedMotion="user"><PhonicsLearnContent key={props.progressScopeKey || "default"} {...props} /></MotionConfig>;
}
