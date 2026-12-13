import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LEDA_WORD_AUDIO } from "../../data/generated/ledaWordAudio.generated.js";
import { normalizeLedaAudioText } from "../../data/normalizeLedaAudioText.js";
import { playCueAudio, stopCueAudio } from "../../utils/audio/cuePlayer.js";
import { answerTransferItem } from "../../utils/transfer/scoreTransferEvidence.js";
import {
  beginTransferMission,
  saveTransferMissionStep
} from "../../policy/transferMissionPolicy.js";
import { logStudentActivity, queueProgressSave } from "../../utils/progressSync.js";
import { localProgressStorageKey } from "../../utils/progressKeys.js";
import { TransferMissionResult } from "./TransferMissionResult.jsx";
import "../../styles/transfer-missions.css";

export function TransferMissionRunner({ mission, scopeKey, progress, onProgress, onComplete, onClose }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const [started] = useState(() => beginTransferMission(progress, mission));
  const [practiceHelp, setPracticeHelp] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const opened = useRef(false);
  const finished = progress.completed.includes(mission.id);
  const resumed = progress.active?.missionId === mission.id
    && progress.active.contentVersion === mission.contentVersion;
  const currentProgress = resumed ? progress : started;
  const { pending, itemResults, rehearsed } = currentProgress.active;
  const index = itemResults.length;
  const item = rehearsed ? mission.items[index] : mission.mechanicRehearsal;
  const showingModel = rehearsed ? Boolean(pending?.firstResponse) : practiceHelp;

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const previouslyFocused = document.activeElement;
    const background = [...document.body.children].filter(element => element !== dialog);
    const backgroundState = background.map(element => ({ element, inert: element.inert, ariaHidden: element.getAttribute("aria-hidden") }));
    background.forEach(element => { element.inert = true; element.setAttribute("aria-hidden", "true"); });
    const focusable = () => [...dialog.querySelectorAll("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")];
    if (finished) (focusable()[0] || dialog).focus();
    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;
      const controls = focusable();
      if (!controls.length) { event.preventDefault(); dialog.focus(); return; }
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
    }
    dialog.addEventListener("keydown", onKeyDown);
    return () => {
      dialog.removeEventListener("keydown", onKeyDown);
      backgroundState.forEach(({ element, inert, ariaHidden }) => {
        element.inert = inert;
        if (ariaHidden === null) element.removeAttribute("aria-hidden"); else element.setAttribute("aria-hidden", ariaHidden);
      });
      const returnTarget = previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected
        ? previouslyFocused : document.querySelector("[data-child-primary]");
      returnTarget?.focus();
    };
  }, [finished]);

  useEffect(() => {
    if (finished) return;
    if (showingModel) dialogRef.current?.querySelector("[data-worked-answer]")?.focus();
    else dialogRef.current?.querySelector("h2")?.focus();
  }, [finished, item, showingModel]);

  useEffect(() => () => stopCueAudio(), []);

  const persist = useCallback(next => {
    try {
      window.localStorage.setItem(
        localProgressStorageKey("transfer_missions", scopeKey),
        JSON.stringify(next)
      );
    } catch {
      // The cloud queue remains the recoverable copy when local storage is unavailable.
    }
    queueProgressSave("transfer_missions", "__all__", next, { scopeKey });
    onProgress?.(next);
  }, [scopeKey, onProgress]);

  // Even leaving the rehearsal is one offer. StrictMode replays mount effects.
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    if (!finished && !resumed) persist(started);
  }, [finished, resumed, started, persist]);

  function hearWord() {
    setAudioFailed(false);
    if (rehearsed && !pending?.wordCueRequested) {
      persist(saveTransferMissionStep(currentProgress, mission, {
        rehearsed, itemResults,
        pending: { ...pending, itemId: item.id, wordCueRequested: true }
      }));
    }
    playCueAudio(LEDA_WORD_AUDIO[normalizeLedaAudioText(item.completedWord)], {
      onUnavailable: () => setAudioFailed(true)
    });
  }

  function choose(response) {
    stopCueAudio();
    setAudioFailed(false);
    if (!rehearsed) {
      if (response !== item.answer) {
        setPracticeHelp(true);
        return;
      }
      persist(saveTransferMissionStep(currentProgress, mission, { rehearsed: true, itemResults: [] }));
      return;
    }
    const next = answerTransferItem(currentProgress, mission, response);
    persist(next.progress);
    if (next.evidence) {
      logStudentActivity("transfer_missions", mission.id, "completed", next.evidence);
      onComplete?.(next.progress);
    }
  }

  const overlay = (
    <div ref={dialogRef} tabIndex={-1} className="transfer-overlay" role="dialog" aria-modal="true"
      aria-label={finished ? "Transfer mission result" : undefined}
      aria-labelledby={finished ? undefined : "transfer-runner-title"}>
      {finished ? <TransferMissionResult mission={mission} onClose={onClose} /> : (
        <section className="transfer-runner">
          <header>
            <button type="button" onClick={onClose}>Leave for now</button>
            <span>{rehearsed ? `Step ${index + 1} of ${mission.items.length}` : "Practice first"}</span>
          </header>
          <p>{rehearsed ? mission.instruction : "Let’s try one together. This one doesn’t count."}</p>
          <h2 id="transfer-runner-title" tabIndex={-1}>{item.prompt}</h2>
          {item.listen && <button className="transfer-listen" type="button" onClick={hearWord}>Hear the word</button>}
          <div className="transfer-choices">
            {item.choices.map(choice => (
              <button key={choice} type="button"
                disabled={showingModel && choice !== item.answer}
                data-worked-answer={showingModel && choice === item.answer ? "" : undefined}
                aria-describedby={showingModel && choice === item.answer ? "transfer-feedback" : undefined}
                onClick={() => choose(choice)}>{choice}</button>
            ))}
          </div>
          <div role="status" id="transfer-feedback" className={showingModel ? "transfer-feedback" : ""}>
            {showingModel && item.incorrectFeedback}
            {audioFailed && <p>Read the clue or try the sound again.</p>}
          </div>
        </section>
      )}
    </div>
  );
  return typeof document === "undefined" ? overlay : createPortal(overlay, document.body);
}
