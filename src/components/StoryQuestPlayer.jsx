/* eslint-disable react-hooks/set-state-in-effect -- LEGACY-LINT: pre-strict-rules file; new code must not add violations. */
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowBendDownRight, ArrowRight, BookOpen, BookmarkSimple, Ear, Eye, Flower, Footprints, HandHeart, HandTap, Hourglass, MoonStars, Sparkle, TreePalm } from "@phosphor-icons/react";
import { questWorldId } from "../policy/childLibraryPolicy.js";
import { preloadMediaSet } from "../utils/preloadMedia.js";
import { resolveStoryQuestResume } from "../utils/storyQuestProgress.js";
import { encodeStoryQuestCheckpoint, encodeStoryQuestPath, isStoryQuestEnding, readStoryQuestCheckpoint, storyQuestNextEpisodeStart, storyQuestPathLibrary, storyQuestPrintedTargets, storyQuestReplayOption, storyQuestReplayQuestion } from "../utils/storyQuestRoutes.js";
import { getLedaInstructionAudioPath } from "../data/ledaProductionAudio.js";
import { getStoryQuestLedaAudioPath, getStoryQuestPageAudioUrl } from "../data/storyQuestLedaAudio.js";
import {
  addBrowserFullscreenListener,
  exitBrowserFullscreen,
  getBrowserFullscreenElement,
  requestBrowserFullscreen
} from "../utils/browserFullscreen.js";
import { STOP_CHILD_AUDIO_EVENT } from "../utils/audio/childAudioLifecycle.js";
import { spellingAudioPaths, wordSrc } from "../utils/questAudio.js";
import { storyQuestDecisionText, storyQuestEndingCountText, storyQuestEndingText, storyQuestPlayText } from "../data/storyQuestReaderCopy.js";
import { StoryQuestMotion } from "./StoryQuestMotion.jsx";
import { StoryQuestPaths } from "./StoryQuestPaths.jsx";
import { StoryQuestSpeaker } from "./StoryQuestSpeaker.jsx";
import { ImmersiveReader } from "./guided-reading/ImmersiveReader.jsx";
import "./StoryQuestPlayer.css";

function tokenizeStoryQuestLine(line = "") {
  return String(line).match(/\S+|\s+/g) || [];
}

function StoryQuestText({ lines, onHearWord }) {
  const [focusedWord, setFocusedWord] = useState(0);
  let wordIndex = 0;
  function moveWordFocus(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const words = [...event.currentTarget.closest(".story-quest-text").querySelectorAll(".story-quest-word")];
    const current = words.indexOf(event.currentTarget);
    const next = event.key === "Home" ? 0 : event.key === "End" ? words.length - 1
      : Math.max(0, Math.min(words.length - 1, current + (event.key === "ArrowRight" ? 1 : -1)));
    words[next]?.focus();
  }
  return (
    <div className="story-quest-text">
      {lines.map((line, lineIndex) => (
        <p key={lineIndex} aria-label={line}>
          {tokenizeStoryQuestLine(line).map((token, tokenIndex) => {
            if (!/[A-Za-z]/.test(token)) return <span key={tokenIndex}>{token}</span>;
            const index = wordIndex++;
            return <button
              aria-label={`Hear ${token.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "")}`}
              aria-describedby="story-quest-keyboard-hint"
              className="story-quest-word" key={tokenIndex} type="button"
              tabIndex={index === focusedWord ? 0 : -1}
              onFocus={() => setFocusedWord(index)} onKeyDown={moveWordFocus}
              onClick={() => onHearWord(token)}
            >{token}</button>;
          })}
        </p>
      ))}
      <span className="story-quest-word-hint">Tap a word to hear it.</span>
      <span className="story-quest-keyboard-hint" id="story-quest-keyboard-hint">Use left and right arrows to choose a word, then Enter to hear it. Tab moves to the next story control.</span>
    </div>
  );
}

function StoryQuestImage({ src, title, alt, action }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageBounds, setImageBounds] = useState(null);
  const imageRef = useRef(null);
  const target = action?.target;
  const showFocus = Boolean(target);

  useEffect(() => {
    const image = imageRef.current;
    if (!image || imageFailed || !showFocus) return;

    function measure() {
      if (!image.naturalWidth || !image.naturalHeight) return;
      const scale = Math.min(image.clientWidth / image.naturalWidth, image.clientHeight / image.naturalHeight);
      setImageBounds({
        width: image.naturalWidth * scale,
        height: image.naturalHeight * scale
      });
    }

    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(image);
    image.addEventListener("load", measure);
    measure();
    return () => {
      observer?.disconnect();
      image.removeEventListener("load", measure);
    };
  }, [imageFailed, showFocus]);

  if (!src || imageFailed) {
    return (
      <div className="story-quest-image-placeholder" role="img" aria-label={`Illustration placeholder for ${title}`}>
        <span>{title}</span>
      </div>
    );
  }

  return <>
    <img
      alt={alt || title}
      className="story-quest-image"
      decoding="async"
      fetchPriority="high"
      loading="eager"
      onError={() => setImageFailed(true)}
      ref={imageRef}
      src={src}
    />
    {target && imageBounds && (
      <span className="story-quest-illustration-focus" key={action.label} aria-hidden="true"
        style={{
          left: `calc(50% + ${(target[0] / 100 - 0.5) * imageBounds.width}px)`,
          top: `calc(50% + ${(target[1] / 100 - 0.5) * imageBounds.height}px)`
        }}
      />
    )}
  </>;
}

function speechPath(text) {
  if (!text) return "";
  return getStoryQuestLedaAudioPath(text) || getLedaInstructionAudioPath(text);
}

const ACTION_ICONS = { look: Eye, listen: Ear, help: HandHeart, move: Footprints, wait: Hourglass, touch: HandTap };

// The recipe is a reversible illustration in Fern’s book. The rhythm has
// no clock or wrong answer. Neither interaction writes to story progress.
function ExperimentDetail({ recipe, first, waiting }) {
  return (
    <svg className="quest-experiment" aria-hidden="true" viewBox="0 0 70 58"
      stroke="#241f48" strokeWidth="3" strokeLinejoin="round">
      {recipe ? <>
        <g className={first ? "quest-feet-grow" : "quest-feet-hide"}>
          <path fill="#c584fc" d="M21 33v10q-15 1-11 11h21V33M50 33v10q15 1 11 11H40V33" />
        </g>
        <path fill="#67c875" d="M35 18Q11 18 10 3Q33 3 35 18Q38 2 57 3Q58 16 35 18Z" />
        <path fill="#e47846" d="M13 20h44l-5 20H18Z"/>
        <rect fill="#ffbb66" x="8" y="16" width="54" height="9" rx="3"/>
      </> : <>
        <path fill="#565989" d="M16 25C-15 65 85 65 54 25Z"/>
        <ellipse fill="#242344" stroke="#8688bb" cx="35" cy="25" rx="22" ry="6"/>
        <circle className="quest-tink" cx="24" cy="10" r="7" fill="#ffbf39"/>
        <circle className={waiting ? "" : "quest-tink"} cx="47" cy="10" r="7" fill={waiting ? "white" : "#ffbf39"}/>
      </>}
    </svg>
  );
}

function SceneActions({ play, active, imageUrl, onHear, onAct }) {
  const instructions = storyQuestPlayText(play);
  const [waiting, setWaiting] = useState(false);
  const first = active === play.actions[0];
  const reveal = waiting ? "Tink! Tap once more." : active?.reveal;
  function tryAction(action) {
    setWaiting(play.experiment === "rhythm" && action === play.actions[0] && !waiting);
    onAct(action);
  }

  return (
    <section className="story-quest-play" aria-label="Explore the scene">
      <div className="story-quest-play-head">
        <HandTap size={22} weight="duotone" aria-hidden="true" />
        <p>{play.prompt}</p>
        <button className="story-quest-hear" type="button" aria-label="Hear the scene actions"
          onClick={() => onHear(instructions)} disabled={!speechPath(instructions)}><StoryQuestSpeaker /></button>
      </div>
      <div className="story-quest-play-actions">
        {play.actions.map(action => {
          const Icon = ACTION_ICONS[action.icon];
          return (
            <button className="story-quest-play-action" key={action.label} type="button"
              aria-pressed={action === active}
              onClick={() => tryAction(action)}>
              <Icon size={22} weight="duotone" aria-hidden="true" />
              {action.label}
            </button>
          );
        })}
      </div>
      <div className="story-quest-play-feedback" aria-live="polite">
        {active && (
          <div className="story-quest-play-reveal" key={active.label + String(waiting)}>
            {play.experiment ? (
              <ExperimentDetail recipe={play.experiment === "recipe"} first={first} waiting={waiting} />
            ) : <Sparkle size={20} weight="fill" aria-hidden="true" />}
            {!play.experiment && active.target && (
              <span className="story-quest-play-detail" aria-hidden="true">
                <img src={imageUrl} alt="" style={{ transform: `translate(-${active.target[0]}%, -${active.target[1]}%)` }} />
              </span>
            )}
            <p>{reveal}</p>
            <button className="story-quest-hear" type="button" aria-label="Hear what you found"
              onClick={() => onHear(reveal)} disabled={!speechPath(reveal)}><StoryQuestSpeaker /></button>
          </div>
        )}
      </div>
    </section>
  );
}

function closeMoreMenuAndRun(event, action) {
  event.currentTarget.closest("details")?.removeAttribute("open");
  action();
}

function StoryQuestMoreMenu({ isFullscreen, onRestart, onPrevious, onToggleFullscreen, onPaths, episodeTitle, onEpisode }) {
  const menu = useRef(null);
  useEffect(() => {
    function dismiss(event) {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  return (
    <details className="story-quest-more-menu" ref={menu} onKeyDown={event => {
      if (event.key !== "Escape" || !menu.current.open) return;
      event.stopPropagation();
      menu.current.open = false;
      menu.current.querySelector("summary")?.focus();
    }}>
      <summary className="lp-button lp-button-secondary" aria-label="More story controls">
        More
      </summary>
      <div className="story-quest-more-actions" aria-label="More story controls" role="group">
        {onPaths && <button className="lp-button lp-button-secondary story-quest-menu-paths" type="button"
          onClick={event => closeMoreMenuAndRun(event, () => onPaths(event))}>My paths</button>}
        {episodeTitle && <button className="lp-button lp-button-secondary story-quest-menu-chapter" type="button"
          onClick={event => closeMoreMenuAndRun(event, onEpisode)}>{episodeTitle}</button>}
        {onPrevious && <button className="lp-button lp-button-secondary" type="button"
          onClick={event => closeMoreMenuAndRun(event, onPrevious)}>Previous scene</button>}
        <button
          className="lp-button lp-button-secondary"
          onClick={event => closeMoreMenuAndRun(event, onRestart)}
          type="button"
        >
          Start over
        </button>
        <button
          className="lp-button lp-button-secondary"
          onClick={event => closeMoreMenuAndRun(event, onToggleFullscreen)}
          type="button"
        >
          {isFullscreen ? "Exit full screen" : "Full screen"}
        </button>
      </div>
    </details>
  );
}

export function StoryQuestPlayer({
  quest,
  initialPageId = "",
  initialProgress = {},
  onComplete,
  onExit,
  onProgress,
  previewMode = false,
  unsaved = false
}) {
  const pageById = useMemo(() => {
    return new Map((quest?.pages || []).map(page => [page.id, page]));
  }, [quest]);

  const [{ paths: savedPaths, explored: savedScenes }] = useState(() => storyQuestPathLibrary(quest, initialProgress, pageById));
  const [paths, setPaths] = useState(savedPaths);
  const [showPaths, setShowPaths] = useState(false);
  const [{ pageId: currentPageId, history, guidedPath }, setRoute] = useState(() => {
    const resume = resolveStoryQuestResume(quest, initialProgress, initialPageId);
    const guide = readStoryQuestCheckpoint(initialProgress).guidedPath;
    const path = initialPageId && savedPaths.find(path => JSON.stringify(path) === JSON.stringify(guide)
      && [...resume.history, resume.pageId].every((id, index) => path[index] === id));
    return { ...resume, guidedPath: path || null };
  });
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewportFullscreen, setViewportFullscreen] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [sessionScenes, setSessionScenes] = useState([]);
  const [activeWordSupport, setActiveWordSupport] = useState(null);
  const [pane, setPane] = useState("read");
  const [sceneAction, setSceneAction] = useState(null);
  const pathsTriggerRef = useRef(null);
  const audioRef = useRef(null);
  const playerRef = useRef(null);
  const wordHelpRef = useRef(null);
  const headingRef = useRef(null);
  const endingHeadingRef = useRef(null);
  const previousPageRef = useRef(currentPageId);
  const wordSupportPlaybackTokenRef = useRef(0);

  const currentPage = pageById.get(currentPageId) || quest?.pages?.[0] || null;
  const activeWordCard = (quest?.wordCards || []).find(card => card.word?.toLowerCase() === activeWordSupport?.word?.toLowerCase());
  const currentAudioUrl = getStoryQuestPageAudioUrl(currentPage);
  const currentSceneNumber = history.length + 1;
  const endingPages = useMemo(() => [...pageById.values()].filter(isStoryQuestEnding), [pageById]);
  const foundEndingIds = [...new Set(paths.map(path => path.at(-1)))];
  const route = useMemo(() => [...history, currentPageId].filter(Boolean), [currentPageId, history]);
  const visitedPageIds = useMemo(() => new Set(route), [route]);
  const replayOption = isComplete
    ? storyQuestReplayOption(route, foundEndingIds, [...savedScenes, ...sessionScenes], pageById)
    : null;
  const replayFork = replayOption?.index ?? -1;
  const replayQuestion = storyQuestReplayQuestion(route, pageById, replayOption);
  const firstTitle = quest?.shortTitle || quest?.title;
  const inSequel = currentPage?.episode === 2;
  const episodeTitle = inSequel ? firstTitle : quest?.episode?.title;
  const world = questWorldId(quest);
  const WorldMark = { meadow: Flower, dino: TreePalm, moonwood: MoonStars }[world];
  const title = inSequel ? quest.episode.title : firstTitle;
  const initialWordSignature = (Array.isArray(initialProgress?.wordsFound)
    ? initialProgress.wordsFound
    : [])
    .map(word => String(word || "").trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .join("\u0000");
  const foundWords = useMemo(() => storyQuestPrintedTargets(
    quest, visitedPageIds, initialWordSignature ? initialWordSignature.split("\u0000") : []
  ), [initialWordSignature, quest, visitedPageIds]);
  const progressSnapshot = useMemo(() => {
    const checkpoint = {
      contentRevision: quest?.contentRevision || "",
      visitedPageIds: Array.from(visitedPageIds),
      routeFinished: false
    };
    return {
      ...checkpoint,
      lastPageId: currentPageId,
      targetWordCount: quest?.targetWords?.length || 0,
      visitedPageCount: visitedPageIds.size,
      wordsFound: foundWords,
      wordsFoundCount: foundWords.length,
      exploredSceneKeys: [...new Set([...savedScenes, ...route])].map(id => checkpoint.contentRevision + ":" + id),
      completedPaths: savedPaths.map(path => encodeStoryQuestPath(quest, path)),
      routeCheckpoint: encodeStoryQuestCheckpoint({ ...checkpoint, guidedPath })
    };
  }, [currentPageId, foundWords, guidedPath, quest, route, savedPaths, savedScenes, visitedPageIds]);

  useEffect(() => {
    if (!currentPageId || isComplete) return;
    onProgress?.(currentPageId, progressSnapshot);
  }, [currentPageId, isComplete, onProgress, progressSnapshot]);

  useEffect(() => {
    if (isComplete) endingHeadingRef.current?.focus({ preventScroll: true });
  }, [isComplete]);

  useEffect(() => {
    if (activeWordSupport && wordHelpRef.current && !wordHelpRef.current.open) {
      wordHelpRef.current.showModal();
    }
  }, [activeWordSupport]);

  useEffect(() => {
    setActiveWordSupport(null);
    setAudioError("");
    if (previousPageRef.current !== currentPageId) {
      headingRef.current?.focus({ preventScroll: true });
      previousPageRef.current = currentPageId;
    }
  }, [currentPageId]);

  useEffect(() => {
    const stopForRouteChange = () => {
      wordSupportPlaybackTokenRef.current += 1;
      const audio = audioRef.current;
      audioRef.current = null;
      audio?.pause();
      setIsAudioPlaying(false);
    };
    window.addEventListener(STOP_CHILD_AUDIO_EVENT, stopForRouteChange);
    return () => {
      window.removeEventListener(STOP_CHILD_AUDIO_EVENT, stopForRouteChange);
      wordSupportPlaybackTokenRef.current += 1;
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!currentPage) return;
    const nextPages = (currentPage.choices || [])
      .filter(choice => choice.nextPageId !== "end")
      .map(choice => pageById.get(choice.nextPageId))
      .filter(Boolean);
    void preloadMediaSet({
      images: [currentPage.imageUrl, ...nextPages.map(page => page.imageUrl)],
      audio: [currentAudioUrl, ...nextPages.map(getStoryQuestPageAudioUrl)]
    });
  }, [currentAudioUrl, currentPage, pageById]);

  useEffect(() => {
    if (!isComplete) return;
    const startPage = pageById.get(route[0]);
    if (!startPage) return;
    void preloadMediaSet({
      images: [startPage.imageUrl],
      audio: [getStoryQuestPageAudioUrl(startPage)]
    });
  }, [isComplete, pageById, route]);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    let wasFullscreen = false;

    function handleFullscreenChange() {
      const entered = getBrowserFullscreenElement(document) === playerRef.current;
      setIsFullscreen(entered);
      if (wasFullscreen && !entered) {
        requestAnimationFrame(() => playerRef.current?.querySelector(".story-quest-more-menu > summary")?.focus({ preventScroll: true }));
      }
      wasFullscreen = entered;
    }

    return addBrowserFullscreenListener(document, handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!viewportFullscreen) return undefined;
    const closeOnEscape = event => {
      if (event.key !== "Escape" || wordHelpRef.current?.open || showPaths) return;
      setViewportFullscreen(false);
      setIsFullscreen(false);
      requestAnimationFrame(() => playerRef.current?.querySelector(".story-quest-more-menu > summary")?.focus({ preventScroll: true }));
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [viewportFullscreen, showPaths]);

  function stopAudio() {
    wordSupportPlaybackTokenRef.current += 1;
    setIsAudioPlaying(false);
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current = null;
  }

  async function playWordSupportSequence(paths) {
    stopAudio();
    if (!paths.length) return;
    setAudioError("");
    const playbackToken = wordSupportPlaybackTokenRef.current;
    setIsAudioPlaying(true);

    for (const path of paths) {
      if (playbackToken !== wordSupportPlaybackTokenRef.current) return;
      const played = await new Promise(resolve => {
        const audio = new Audio(path);
        audioRef.current = audio;
        audio.playbackRate = 1;
        audio.onended = () => resolve(true);
        audio.onpause = () => resolve(false);
        audio.onerror = () => resolve(false);
        audio.play().catch(() => resolve(false));
      });
      if (!played && playbackToken === wordSupportPlaybackTokenRef.current) {
        setAudioError("That audio could not play. Tap to hear it again.");
        break;
      }
    }

    if (playbackToken === wordSupportPlaybackTokenRef.current) {
      audioRef.current = null;
      setIsAudioPlaying(false);
    }
  }

  function handleStoryWordClick(displayedWord) {
    const word = String(displayedWord || "").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
    if (!word) return;
    const path = getStoryQuestLedaAudioPath(word) || wordSrc(word);
    setActiveWordSupport({ word, audioAvailable: Boolean(path) });
    if (path) void playWordSupportSequence([path]);
  }

  function hearText(text) {
    const path = speechPath(text);
    if (path) void playWordSupportSequence([path]);
  }

  function replayAudio() {
    if (currentAudioUrl) void playWordSupportSequence([currentAudioUrl]);
  }

  function openPaths(event) {
    stopAudio();
    pathsTriggerRef.current = event.currentTarget.closest("details")?.querySelector("summary")
      || event.currentTarget;
    setShowPaths(true);
  }

  function closePaths() {
    stopAudio();
    setAudioError("");
    setShowPaths(false);
    requestAnimationFrame(() => pathsTriggerRef.current?.focus({ preventScroll: true }));
  }

  function revisit(path, step, guide = false) {
    stopAudio();
    setPane("read");
    setSceneAction(null);
    setActiveWordSupport(null);
    setShowPaths(false);
    setIsComplete(false);
    setRoute({ pageId: path[step], history: path.slice(0, step), guidedPath: guide ? path : null });
    if (path[step] === currentPageId) requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  }

  function restart() {
    revisit(route, 0);
  }

  function launchEpisode(ending) {
    const start = storyQuestNextEpisodeStart(quest, ending);
    if (pageById.has(start)) revisit([start], 0);
  }

  function goToPage(choice) {
    if (isComplete) return;
    const nextPageId = choice?.nextPageId;
    if (isStoryQuestEnding(currentPage) && choice?.label === "Read again") {
      restart();
      return;
    }
    if (nextPageId === "end") {
      stopAudio();
      setPane("choices");
      setIsComplete(true);
      const lastCompletedPath = encodeStoryQuestPath(quest, route);
      const completed = [route, ...paths.filter(path => encodeStoryQuestPath(quest, path) !== lastCompletedPath)];
      setPaths(completed);
      onComplete?.({
        ...progressSnapshot,
        routeFinished: true,
        routeCheckpoint: encodeStoryQuestCheckpoint({ ...progressSnapshot, routeFinished: true }),
        endingPageId: currentPageId,
        endingPageIds: [...new Set([...foundEndingIds, currentPageId])],
        completedPaths: completed.map(path => encodeStoryQuestPath(quest, path)),
        lastCompletedPath
      });
      return;
    }
    if (!pageById.has(nextPageId)) return;
    setSessionScenes(previous => previous.includes(nextPageId) ? previous : [...previous, nextPageId]);
    const following = guidedPath?.[route.length] === nextPageId;
    revisit(following ? guidedPath : [...route, nextPageId], route.length, following);
  }

  function goBack() {
    if (history.length) revisit(guidedPath || route, history.length - 1, Boolean(guidedPath));
  }

  async function toggleFullscreen() {
    if (viewportFullscreen) {
      setViewportFullscreen(false);
      setIsFullscreen(false);
      requestAnimationFrame(() => playerRef.current?.querySelector(".story-quest-more-menu > summary")?.focus({ preventScroll: true }));
      return;
    }
    const player = playerRef.current;
    if (!player || typeof document === "undefined") {
      setIsFullscreen(value => !value);
      return;
    }

    try {
      if (getBrowserFullscreenElement(document) === player) {
        await exitBrowserFullscreen(document);
      } else {
        const entered = await requestBrowserFullscreen(player);
        if (!entered) {
          setViewportFullscreen(true);
          setIsFullscreen(true);
        }
      }
    } catch (error) {
      console.warn("Story Quest fullscreen toggle unavailable.", error);
      setViewportFullscreen(true);
      setIsFullscreen(true);
    }
  }

  function exitReader() {
    stopAudio();
    setViewportFullscreen(false);
    setIsFullscreen(false);
    if (typeof document !== "undefined" && getBrowserFullscreenElement(document) === playerRef.current) {
      void exitBrowserFullscreen(document);
    }
    onExit?.();
  }

  if (!quest || !currentPage) {
    return (
      <section className="story-quest-player card">
        <h1>Story Quest</h1>
        <p>This story is not available yet.</p>
        {onExit && (
          <button className="lp-button lp-button-secondary" onClick={onExit} type="button">
            Back
          </button>
        )}
      </section>
    );
  }

  const decisionText = storyQuestDecisionText(currentPage);
  const soleChoice = currentPage.choices?.length === 1 ? currentPage.choices[0] : null;
  const decisionAudio = speechPath(decisionText);
  const endingCountText = storyQuestEndingCountText(foundEndingIds.length, endingPages.length);
  const endingAudio = isComplete ? [
    ...(replayQuestion && replayQuestion === currentPage.replayPrompt
      ? [storyQuestEndingText(currentPage)] : [currentPage.endingTitle, replayQuestion]),
    replayFork >= 0 && "Try another path",
    replayOption?.label,
    "Read again",
    onExit && "Choose a story",
    endingCountText, "My paths", episodeTitle
  ].map(speechPath).filter(Boolean) : [];
  const endingSpeaker = isComplete && (
    <button className="story-quest-hear" type="button" aria-label="Hear the ending options"
      onClick={() => playWordSupportSequence(endingAudio)} disabled={!endingAudio.length}><StoryQuestSpeaker /></button>
  );
  const narrationButton = (
    <button
      className={`lp-button lp-button-secondary story-quest-audio-button${isAudioPlaying ? " audio-feedback-playing" : ""}`}
      disabled={!currentAudioUrl && !isAudioPlaying}
      onClick={isAudioPlaying ? stopAudio : replayAudio}
      type="button"
      aria-label={isAudioPlaying ? "Stop audio" : "Hear the story"}
    >
      <StoryQuestSpeaker />
      <span className="story-quest-audio-label">
        {isAudioPlaying ? "Stop" : currentAudioUrl ? "Hear the story" : "Audio unavailable"}
      </span>
    </button>
  );

  return (
    <ImmersiveReader active={viewportFullscreen} className="story-quest-immersive-reader">
    <section
      className={["story-quest-player story-quest-reader", previewMode ? "story-quest-preview-reader" : "", isFullscreen ? "fullscreen" : "", isComplete ? "story-quest-reader-complete" : ""].filter(Boolean).join(" ")}
      ref={playerRef}
      aria-label={`${inSequel ? title : quest.title} ${isComplete ? "complete" : "Story Quest"}`}
      data-quest-world={world}
      data-page-id={currentPage.id}
      data-pane={pane}
    >
      <header className="story-quest-header">
        {onExit && <button className="lp-button lp-button-secondary" onClick={exitReader} type="button" aria-label="Back to Story Quests">Back</button>}
        <span className="story-quest-world-mark" aria-hidden="true"><WorldMark weight="duotone" size={32} /></span>
        <div className="story-quest-heading">
          <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
          <span className="story-quest-position" role="status">{isComplete ? "The end" : `Scene ${currentSceneNumber}`}</span>
          <span className="story-quest-header-hint">Tap a word to hear it.</span>
          {previewMode && <span className="story-quest-preview-badge">Read-only preview</span>}
          {unsaved && <span className="story-quest-preview-badge" role="status">Reading without saving</span>}
        </div>
        {!history.length && !isComplete && episodeTitle && (
          <button className="lp-button story-quest-open-chapter" type="button" onClick={() => launchEpisode(inSequel ? currentPage : null)}>
            <BookOpen size={21} weight="duotone" aria-hidden="true" />{episodeTitle}
          </button>
        )}
        {!isComplete && paths.length > 0 && (
          <button className="lp-button story-quest-open-paths" type="button" onClick={openPaths}>
            <BookmarkSimple weight="duotone" size={20} aria-hidden="true" />My paths
          </button>
        )}
        <div className="story-quest-header-audio">{narrationButton}</div>
        <StoryQuestMoreMenu isFullscreen={isFullscreen} onRestart={restart}
          onPaths={paths.length ? openPaths : null} episodeTitle={episodeTitle}
          onEpisode={() => launchEpisode(inSequel || isComplete ? currentPage : null)}
          onPrevious={history.length && !isComplete ? goBack : null} onToggleFullscreen={toggleFullscreen} />
      </header>

      <div className="story-quest-spread">
        <div className="story-quest-art-column">
          <div className="story-quest-image-stage" key={`image-${currentPage.id}`}>
            <StoryQuestImage src={currentPage.imageUrl} title={title} alt={currentPage.imageAlt} action={sceneAction} />
            <StoryQuestMotion page={currentPage} action={sceneAction} suspended={Boolean(activeWordSupport) || isAudioPlaying || showPaths} />
          </div>

          {currentPage.play && !isComplete && (
            <SceneActions key={`actions-${currentPage.id}`} play={currentPage.play} active={sceneAction} imageUrl={currentPage.imageUrl} onHear={hearText}
              onAct={action => { stopAudio(); setSceneAction(action); }} />
          )}
          {isComplete && (
            <section className="story-quest-endings" aria-label="Endings found">
              <div className="story-quest-endings-summary">
                <p>{endingCountText}</p>
                <button type="button" className="lp-button" onClick={openPaths}>
                  <BookmarkSimple size={20} weight="duotone" aria-hidden="true" />My paths
                </button>
              </div>
              {episodeTitle && (
                <button type="button" className="story-quest-choice-button" onClick={() => launchEpisode(currentPage)}>
                  {episodeTitle}<ArrowBendDownRight size={20} aria-hidden="true" />
                </button>
              )}
            </section>
          )}
        </div>

        <div className="story-quest-copy-column">
          <div className="story-quest-read-row">
            <div className="story-quest-inline-audio">{narrationButton}</div>
            <StoryQuestText key={currentPage.id} lines={currentPage.text || []} onHearWord={handleStoryWordClick} />
          </div>

          <div className="story-quest-decision" aria-label={isComplete ? "Read another story" : "Choose what happens next"}>
            {isComplete ? (
              <>
                <div className="story-quest-ending-label">
                  <BookOpen size={24} weight="duotone" aria-hidden="true" />
                  <h2 ref={endingHeadingRef} tabIndex={-1}>{currentPage.endingTitle || "The end"}</h2>
                  {!replayOption && endingSpeaker}
                </div>
                {replayOption && (
                  <div className="story-quest-decision-heading">
                    <p className="story-quest-choice-prompt">{replayQuestion}</p>
                    {endingSpeaker}
                  </div>
                )}
                {replayFork >= 0 && (
                  <button className="story-quest-choice-button story-quest-replay" type="button" onClick={() => revisit(route, replayFork)}>
                    <img src={pageById.get(route[replayFork]).imageUrl} alt="" />
                    <span>Try another path · {replayOption.label}</span>
                  </button>
                )}
                <div className="story-quest-choice-grid">
                  <button className="story-quest-choice-button" onClick={restart} type="button">Read again</button>
                  {onExit && <button className="story-quest-choice-button" onClick={exitReader} type="button">Choose a story</button>}
                </div>
              </>
            ) : (
              <>
                {currentPage.choices?.length > 1 && (
                  <div className="story-quest-decision-heading">
                    <p className="story-quest-choice-prompt">{currentPage.choicePrompt}</p>
                    <button className="story-quest-hear" type="button" onClick={() => hearText(decisionText)} disabled={!decisionAudio} aria-label="Hear the choices"><StoryQuestSpeaker /></button>
                  </div>
                )}
                <div className={`story-quest-choice-grid${currentPage.choices?.length === 1 ? " single" : ""}`}>
                  {(currentPage.choices || []).map(choice => (
                    <div className="story-quest-choice" key={`${currentPage.id}-${choice.label}`}>
                      <button className="story-quest-choice-button"
                        aria-description={guidedPath?.[route.length] === choice.nextPageId && currentPage.choices.length > 1 ? "My paths" : undefined}
                        disabled={choice.nextPageId !== "end" && !pageById.has(choice.nextPageId)} onClick={() => goToPage(choice)} type="button">
                        {guidedPath?.[route.length] === choice.nextPageId && currentPage.choices.length > 1 && (
                          <span className="story-quest-guide" aria-hidden="true"><BookmarkSimple weight="fill" size={20} />My paths</span>
                        )}
                        {choice.label}
                        {(choice.label === "Next" || currentPage.choices.length > 1) && (
                          <ArrowRight size={20} weight="bold" aria-hidden="true" />
                        )}
                      </button>
                      <button className="story-quest-hear" type="button" aria-label={`Hear choice: ${choice.label}`} onClick={() => hearText(choice.label)} disabled={!speechPath(choice.label)}><StoryQuestSpeaker /></button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <nav className="story-quest-panes" aria-label="This scene">
        <button type="button" aria-pressed={pane === "read"} onClick={() => setPane("read")}>Read</button>
        <button className="story-quest-picture-tab" type="button" aria-pressed={pane === "picture"} onClick={() => setPane("picture")}>Picture</button>
        {currentPage.play && !isComplete && (
          <button type="button" aria-pressed={pane === "explore"} onClick={() => setPane("explore")}>Explore</button>
        )}
        {isComplete && (
          <button type="button" aria-pressed={pane === "endings"} onClick={() => setPane("endings")}>Endings</button>
        )}
        {soleChoice && !isComplete ? (
          <button className="story-quest-pane-next" type="button" onClick={() => goToPage(soleChoice)}>{soleChoice.label}</button>
        ) : (
          <button className="story-quest-pane-next" type="button" aria-pressed={pane === "choices"}
            onClick={() => setPane("choices")}>{isComplete ? "Replay" : "Choose"}</button>
        )}
      </nav>

      {showPaths && (
        <StoryQuestPaths paths={paths} pages={pageById} episode={quest.episode} firstTitle={firstTitle}
          onClose={closePaths} onRevisit={revisit} onEpisode={launchEpisode}
          speechPath={speechPath} playAudio={playWordSupportSequence}
          playing={isAudioPlaying} audioError={audioError} stopAudio={stopAudio} />
      )}
      {!showPaths && audioError && <p className="story-quest-audio-error" role="status">{audioError}</p>}
      <dialog className="story-quest-word-dialog" aria-label="Word help" ref={wordHelpRef} onClose={() => { stopAudio(); setActiveWordSupport(null); }}>
        {activeWordSupport && (
          <div className="story-quest-word-support" role="group" aria-label={`Word help for ${activeWordSupport.word}`}>
            {activeWordCard && <img className="story-quest-word-picture" src={activeWordCard.imageUrl} alt={`Illustration of ${activeWordCard.word}`} />}
            <strong>{activeWordSupport.word}</strong>
            <button type="button" onClick={() => handleStoryWordClick(activeWordSupport.word)} disabled={!activeWordSupport.audioAvailable}>Hear the word</button>
            <button type="button" onClick={() => playWordSupportSequence(spellingAudioPaths(activeWordSupport.word))} disabled={!spellingAudioPaths(activeWordSupport.word).length}>Hear the letters</button>
            <button type="button" onClick={() => wordHelpRef.current?.close()}>Close word help</button>
          </div>
        )}
      </dialog>
    </section>
    </ImmersiveReader>
  );
}
