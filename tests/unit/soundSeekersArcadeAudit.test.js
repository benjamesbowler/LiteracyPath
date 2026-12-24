import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { speakWithBrowser } from "../../src/utils/audio/speakWithBrowser.js";
import { hasPhonicsAudioSource } from "../../src/hooks/usePhonicsAudio.js";
import { advanceSoundSafariWorld } from "../../src/components/learn/games/games/soundSafariSimulation.js";
import {
  getLedaInstructionAudioPath,
  getLedaWordAudioPath
} from "../../src/data/ledaProductionAudio.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

async function source(relativePath) {
  return readFile(resolve(ROOT, relativePath), "utf8");
}

test("gold voice policy stays recorded-only across shared phonics and login audio", async () => {
  assert.equal(speakWithBrowser("never synthesize this"), false);
  for (const digraph of ["wh", "ck", "ng"]) {
    assert.equal(hasPhonicsAudioSource(`/audio/phonemes/${digraph}.mp3`), true, `${digraph} needs recorded reinforcement`);
  }
  for (const reviewed of ["sh", "ch", "th-unvoiced", "th-voiced"]) {
    assert.equal(
      hasPhonicsAudioSource(`/audio/phonemes/reviewed/${reviewed}.mp3`),
      true,
      `${reviewed} must use its human-ear approved recording`
    );
  }
  assert.equal(hasPhonicsAudioSource(getLedaInstructionAudioPath("Great job")), true);
  assert.equal(hasPhonicsAudioSource(getLedaWordAudioPath("tap")), true);
  assert.equal(hasPhonicsAudioSource(getLedaInstructionAudioPath("Listen and find")), true);
  assert.equal(hasPhonicsAudioSource("generated:phoneme:a"), false);
  assert.equal(hasPhonicsAudioSource("/audio/phonemes/not-a-real-clip.mp3"), false);

  const [browserFallback, phonicsHook, loginFlow, stepTracer] = await Promise.all([
    source("src/utils/audio/speakWithBrowser.js"),
    source("src/hooks/usePhonicsAudio.js"),
    source("src/components/StudentLoginFlow.jsx"),
    source("src/components/learn/phonics/components/learning/StepTracer.jsx")
  ]);
  for (const [name, text] of Object.entries({ browserFallback, phonicsHook, loginFlow })) {
    assert.doesNotMatch(text, /SpeechSynthesisUtterance|createOscillator/, `${name} reintroduced synthetic speech`);
  }
  assert.match(phonicsHook, /AUDIO_PHONEME_PATHS\.has\(src\)/);
  assert.match(loginFlow, /STUDENT_LOGIN_VOICE_AUDIO\[key\]/);
  assert.match(loginFlow, /playCueAudio\(src/);
  assert.doesNotMatch(loginFlow, /speakWithBrowser/);
  assert.doesNotMatch(loginFlow, /\/audio\/ui\/voice\//);
  for (const text of [
    "Ask your teacher for the class code.",
    "Who are you?",
    "Tap your three secret pictures.",
    "That did not match.",
    "Try again",
    "Ask your teacher for help."
  ]) {
    assert.equal(
      hasPhonicsAudioSource(getLedaInstructionAudioPath(text) || getLedaWordAudioPath(text)),
      true,
      `login prompt must use recorded Leda audio: ${text}`
    );
  }
  const tracerInstructionSources = [
    ["Watch me first", "WATCH_ME_FIRST_AUDIO"],
    ["Start at the top", "START_AT_TOP_AUDIO"],
    ["Now you try", "NOW_YOU_TRY_AUDIO"]
  ];
  for (const [text, constantName] of tracerInstructionSources) {
    const src = getLedaInstructionAudioPath(text);
    assert.equal(hasPhonicsAudioSource(src), true, `tracer instruction ${src} must be manifest-backed`);
    assert.match(stepTracer, new RegExp(`${constantName} = getLedaInstructionAudioPath`));
  }
  assert.doesNotMatch(stepTracer, /usePhonicsAudio\(\s*""/, "tracer instructions still route an empty source into the audio hook");
  assert.match(stepTracer, /playCueSequence\(\[WATCH_ME_FIRST_AUDIO, START_AT_TOP_AUDIO\]/);
  assert.match(stepTracer, /playCueAudio\(NOW_YOU_TRY_AUDIO\)/);

  const productionFiles = [
    "src/components/guided-reading/GuidedReadingPage.jsx",
    "src/components/StudentLoginFlow.jsx",
    "src/hooks/usePhonicsAudio.js",
    "src/utils/audio/speakWithBrowser.js"
  ];
  for (const relativePath of productionFiles) {
    const text = await source(relativePath);
    assert.doesNotMatch(text, /SpeechSynthesisUtterance|speechSynthesis\.speak\(/, `${relativePath} reintroduced browser TTS`);
  }
});

test("Sound Racer retains its one-shot, cleanup, cache, static-overlay, and reduced-motion guards", async () => {
  const racer = await source("src/components/learn/games/games/SoundRacerGame.jsx");
  assert.match(racer, /function finishRun\(\) \{\s*if \(completionSent\) return;\s*completionSent = true;/);
  assert.match(racer, /if \(opts\.onComplete\) \{\s*opts\.onProgressUpdate\?\.\(levelCount, levelCount\);\s*opts\.onComplete\(stars, score, correct,\s*structuredClone\(evidence\)\);\s*return;/);
  assert.doesNotMatch(racer, /data-sr=["']done|Finish Sound Racer|doneButton/);
  assert.match(racer, /registerCleanup: cleanup => startupCleanups\.push\(cleanup\)/);
  assert.match(racer, /disposeRenderer\(renderer, \{ forceContextLoss: true \}\)/);
  assert.match(racer, /textureCanvasCache = new Map\(\)/);
  assert.match(racer, /textureCanvasCache\.get\(resolvedKey\)/);
  assert.match(racer, /for\(const canvas of textureCanvasCache\.values\(\)\)canvas\.width=canvas\.height=1/);
  assert.match(racer, /textureCanvasCache\.clear\(\)/);
  assert.match(racer, /if \(!pausedFrameRendered && !document\.hidden\)/);
  assert.match(racer, /renderFrame: \(\) => \{ if\(!paused && !document\.hidden\)renderPresentation\(0\); \}/);
  assert.match(racer, /const ambientMotionScale = reduceMotion \? 0\.2 : 1/);
  assert.match(racer, /getLedaInstructionAudioPath\("Great job"\)/);
  assert.doesNotMatch(racer, />S<\/span>[\s\S]*>sun<\/span>/);
});

test("Sound Safari reduces actual critter travel and follows live OS motion changes", async () => {
  const safari = await source("src/components/learn/games/games/SoundSafariArcadeGame.jsx");
  assert.match(safari, /let reduceMotion = motionQuery\?\.matches \?\? prefersReducedMotion\(\)/);
  assert.match(safari, /const syncReducedMotion = event => \{[\s\S]*reduceMotion = Boolean\(event\.matches\);[\s\S]*renderProfile = detectSafariRenderProfile\(reduceMotion\);[\s\S]*resize\(\);[\s\S]*\};/);
  assert.match(safari, /motionQuery\?\.addEventListener\?\.\("change", syncReducedMotion\)/);
  assert.match(safari, /motionQuery\?\.removeEventListener\?\.\("change", syncReducedMotion\)/);
  const state = { time: 0, pulse: 0, judgementT: 0, coachT: 0, countdown: 0,
    net: { x: 50, y: 50, targetX: 50, targetY: 50, angle: 0, swingT: 0 }, bursts: [],
    critters: [{ x: 50, y: 50, homeX: 50, homeY: 50, travelX: 40, travelY: 40,
      vx: 10, vy: 10, scareT: 0, phase: 0, speedScale: 1, moveStyle: 'drift' }] };
  const normal = structuredClone(state), reduced = structuredClone(state);
  advanceSoundSafariWorld(normal, .1, { height: 100 });
  advanceSoundSafariWorld(reduced, .1, { height: 100, reducedMotion: true });
  assert.ok(reduced.critters[0].x > 50 && reduced.critters[0].x < normal.critters[0].x);
  assert.ok(reduced.critters[0].y > 50 && reduced.critters[0].y < normal.critters[0].y);
  assert.match(safari, /advanceSoundSafariWorld\(state, dt, \{ height: h, reducedMotion: reduceMotion \}\)/);
  assert.match(safari, /function onPointerDown\(event\)[\s\S]*captureAt\(point\.x, point\.y\)/);
  assert.match(safari, /drawNet\(ctx, state, theme, w, h, images\.net\)/);
});

test("Sound Safari keeps cinematic grading behind crisp literacy surfaces and tiers decorative work", async () => {
  const safari = await source("src/components/learn/games/games/SoundSafariArcadeGame.jsx");
  assert.match(safari, /const SAFARI_RENDER_PROFILES = \{[\s\S]*pixelRatioCap: 1,[\s\S]*pixelRatioCap: 1\.5,[\s\S]*pixelRatioCap: 2/);
  assert.match(safari, /const cappedDpr = Math\.min\(size\.dpr, renderProfile\.pixelRatioCap\)/);
  assert.match(safari, /ctx\.imageSmoothingEnabled = true/);
  assert.doesNotMatch(safari, /ctx\.imageSmoothingEnabled = false/);
  assert.doesNotMatch(safari, /function drawScreenGrade/);
  assert.doesNotMatch(safari, /for \(let y = 0; y < h; y \+= (?:4|8)\)/);
  assert.match(safari, /drawSceneLighting\(ctx, w, h, activeTheme, renderProfile\);\s*drawSafari\(ctx, state, config, activeTheme, images, w, h, blenderWorld, reduceMotion, authoredView, captureMotion\);\s*drawHud/);
});

test("Sentence Express layers its world without grading over literacy controls", async () => {
  const css = await source("src/styles/sentence-express.css");
  assert.match(css, /\.sx-sky::before,[\s\S]*\.sx-sky::after/);
  for (const world of ["meadow", "dino", "moonwood"]) assert.ok(css.includes(`/images/learn-games/sentence-express/${world}-panorama.webp`));
  assert.match(css, /\.sx-scroll \.sx-landscape \{ animation: sx-route-pan/);
  assert.match(css, /animation: sx-follow-train 6\.5s/);
  assert.match(css, /\.sx-arrive \.sx-coupler/);
  assert.match(css, /\.sx-stage::after \{[\s\S]*z-index: 5/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.sx-motion-out \.sx-train \{ animation: none;/);
  assert.match(css, /@media \(update: slow\)/);
  for (const minimum of ["min-height: 56px", "width: 58px; height: 58px"]) {
    assert.match(css, new RegExp(minimum.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("Sentence Grove offers named hold-safe movement buttons as an alternative to drag steering", async () => {
  const grove = await source("src/components/learn/games/games/StarGalleryArcadeGame.jsx");
  for (const name of ["Move forward", "Move back", "Turn left", "Turn right", "Cut the nearby answer tree"]) {
    assert.match(grove, new RegExp(`aria-label="${name}"`));
  }
  assert.match(grove, /bindTouchButton\(nodes\.moveForward, "up"\)/);
  assert.match(grove, /bindTouchButton\(nodes\.moveBack, "down"\)/);
  assert.match(grove, /bindTouchButton\(nodes\.turnLeft, "left"\)/);
  assert.match(grove, /bindTouchButton\(nodes\.turnRight, "right"\)/);
  assert.match(grove, /addEventListener\("pointercancel", up\)/);
  assert.match(grove, /addEventListener\("lostpointercapture", up\)/);
});

test("Sentence Express keeps its current cue beside the choices and names both replay actions", async () => {
  const [express, expressCss] = await Promise.all([
    source("src/components/learn/games/games/SentenceExpressGame.jsx"),
    source("src/styles/sentence-express.css")
  ]);
  assert.match(express, /className="sx-objective" data-child-instruction/);
  assert.match(express, /className="sx-target">\{task === "build" && coveredModel === train\.id \? "Build it from memory\." : targetSentence\}/);
  assert.match(express, /aria-label=\{coveredModel === train\.id \? "Show sentence" : "Cover sentence"\}/);
  assert.match(express, /aria-label=\{isSoundEnabled \? "Hear the sentence again" : "Sentence replay unavailable while sound is off"\}/);
  assert.match(express, /"Instruction replay unavailable while sound is off" : "Hear the instruction again"/);
  assert.match(express, /className="sx-taskbar"[\s\S]*className="sx-workbench"/);
  assert.match(expressCss, /\.sx-yard \{[^}]*grid-template-rows: auto minmax\(0, 1fr\) auto/);
  assert.match(expressCss, /\.sx-replay \{[^}]*min-width: 56px; min-height: 56px/);
  assert.match(expressCss, /\.sx-stage, \.sx-mainline \{ overflow: clip/);
});

test("reported Arcade objectives and replay controls keep child-readable hierarchy", async () => {
  const [skate, grove, soundKeys, soundKeysCss, reel, racer] = await Promise.all([
    source("src/components/learn/games/games/GrammarGrindGame.jsx"),
    source("src/components/learn/games/games/StarGalleryArcadeGame.jsx"),
    source("src/components/learn/games/games/SoundKeysGame.jsx"),
    source("src/components/learn/games/games/SoundKeysGame.css"),
    source("src/components/learn/games/games/reelReadPresentation.jsx"),
    source("src/components/learn/games/games/SoundRacerGame.jsx")
  ]);

  assert.match(skate, /data-gg="prompt" data-child-instruction/);
  assert.match(skate, /data-gg="hear"[\s\S]*?min-height:56px[\s\S]*?font-size:1rem/);
  assert.match(skate, /setAttribute\("aria-label", getSound\(\) \? "Hear the word again" : "Sound off\. Turn on sound in game controls"\)/);


  assert.match(grove, /data-role="prompt" data-child-instruction/);
  assert.match(grove, /<button data-role="replay" type="button" aria-label="Hear the sentence again"/);
  assert.match(grove, /data-role="replay"[\s\S]*?min-width:220px;min-height:56px[\s\S]*?font-size:16px/);
  assert.match(grove, /nodes\.replay\.addEventListener\("click", event =>/);

  assert.match(soundKeys, /className="sk-picture-replay" aria-description=\{freePlay \|\| celebrating \? undefined : pictureDescription\} aria-label=\{isSoundEnabled \? 'Hear target word again' : 'Word replay unavailable while sound is off'\}/);
  assert.match(soundKeys, /disabled=\{!isSoundEnabled \|\| freePlay\}/);
  assert.match(soundKeys, /onClick=\{\(\) => \{ speak\(target\.id, false, \{ manual: true \}\); persistRef\.current\?\.\(\); field\.current\?\.focus/);
  assert.match(soundKeysCss, /min-width:56px;min-height:56px/);
  assert.match(soundKeysCss, /\.sk-picture-replay\{[^}]*font-size:16px!important/);


  const [reelCss, reelEngine] = await Promise.all([
    source("src/components/learn/games/games/ReelReadGame.css"),
    source("src/components/learn/games/games/reelReadEngine.js")
  ]);
  assert.match(reel, /className="rr-cue" data-child-instruction/);
  const reelReplay = reel.match(/<button\b[^>]*className="rr-hear"[\s\S]*?<\/button>/)?.[0] ?? "";
  assert.match(reelReplay, /aria-label=\{isSoundEnabled\s*\?\s*'Hear fishing clue again'\s*:\s*'Fishing clue unavailable while sound is off'\}/);
  assert.match(reelReplay, /disabled=\{!isSoundEnabled\}/);
  assert.match(reelReplay, /engine\.current\?\.replay\(\);focusPlay\(\)/);
  assert.match(reelCss, /\.rr-hear\{[^}]*width:64px;min-height:72px[^}]*font-size:16px/);
  assert.match(reelCss, /\.rr-hear\{[^}]*min-height:56px[^}]*width:56px/);
  assert.match(reelEngine, /replay\(\) \{ speakTarget\(true\);/);

  assert.match(racer, /data-sr="hear-target"[\s\S]*?min-width:56px;min-height:56px[\s\S]*?font:900 1rem\/1\.05/);
});

test("every 3D arcade surface re-probes quality on resize and motion changes", async () => {
  const files = [
    "src/components/learn/games/games/RocketRunGame.jsx",
    "src/components/learn/games/games/SoundRacerGame.jsx",
    "src/components/learn/games/games/StarGalleryArcadeGame.jsx",
    "src/components/learn/games/games/GrammarGrindGame.jsx"
  ];
  for (const relativePath of files) {
    const text = await source(relativePath);
    assert.match(text, /let qualityTier = detectQualityTier\(\)/, `${relativePath} freezes its initial tier`);
    assert.match(text, /function reassessQualityTier\(\)/, `${relativePath} lacks a live re-probe`);
    assert.match(text, /onResize:\s*(?:reassessQualityTier|handleResize|\(\)\s*=>[\s\S]{0,180}reassessQualityTier)/, `${relativePath} does not re-probe after resize`);
    if (/onResize:\s*handleResize/.test(text)) {
      assert.match(text, /const handleResize = \(\) => \{\s*reassessQualityTier\(\)/);
    }
    assert.match(text, /addEventListener\?\.\("change", syncMotionPreference\)/, `${relativePath} ignores a live motion change`);
    assert.match(text, /removeEventListener\?\.\("change", syncMotionPreference\)/, `${relativePath} leaks its motion probe`);
  }
});

test("shared confetti subscribes to live OS motion and cleans up", async () => {
  const confetti = await source("src/components/learn/games/shared/ConfettiCelebration.jsx");
  assert.match(confetti, /addEventListener\("change", syncReducedMotion\)/);
  assert.match(confetti, /removeEventListener\("change", syncReducedMotion\)/);
  assert.match(confetti, /addListener\?\.\(syncReducedMotion\)/);
  assert.match(confetti, /removeListener\?\.\(syncReducedMotion\)/);
  assert.match(confetti, /if \(!show \|\| prefersReducedMotion \|\| reducedMotion\) return null/);
});

test("pre-reader game controls never offer a silent hear-word lifeline", async () => {
  const [arcade, adventure, wordBridge, grammarGrind, safari, soundBeat, soundBeatEngine, reward, learnGamesAudio] = await Promise.all([
    source("src/components/learn/games/games/PhonicsPlayShared.jsx"),
    source("src/components/learn/games/games/AdventureGame.jsx"),
    source("src/components/learn/games/games/WordBridgeGame.jsx"),
    source("src/components/learn/games/games/GrammarGrindGame.jsx"),
    source("src/components/learn/games/games/SoundSafariArcadeGame.jsx"),
    source("src/components/learn/games/games/SoundBeatGame.jsx"),
    source("src/components/learn/games/games/Ps1ArcadeGame.jsx"),
    source("src/components/quest/RewardScreen.jsx"),
    source("src/utils/learnGamesAudio.js")
  ]);
  assert.match(arcade, /hasRecordedSpeech/);
  assert.match(adventure, /hasRecordedSpeech/);
  assert.match(wordBridge, /hasRecordedSpeech\(targetSpeechText\(\)\)/);
  assert.match(wordBridge, /elHear\.disabled = !available/);
  assert.match(grammarGrind, /levelSpeechParts\(\)\.some\(part => hasRecordedSpeech\(part\)\)/);
  assert.match(grammarGrind, /el\.hear\.disabled = !canHearLevel/);
  assert.match(safari, /presentedUnits/);
  assert.match(safari, /fieldGuideReplayBox/);
  const safariCue = await source("src/components/learn/games/games/soundSafariCue.js");
  assert.match(safari, /createSoundSafariCue\(\{ speakWord, speakPhoneme, getSound: soundAllowed \}\)/);
  assert.match(safariCue, /if \(disposed \|\| !getSound\(\)\) return false/);
  assert.match(safariCue, /await speakPhoneme\(value, \{ signal: active\.signal/);
  assert.match(soundBeat, /kind="sound-beat"/);
  assert.match(soundBeatEngine, /replayButton\.onclick = \(\) => speakActiveNote\(\{ manual: true \}\)/);
  assert.match(soundBeatEngine, /replayPrompt: \(\) => speakActiveNote\(\{ manual: true \}\)/);
  assert.match(soundBeatEngine, /replayButton\.hidden = !soundAllowed\(\)/);
  assert.match(learnGamesAudio, /phonemeAudioCandidates\(normalized\)/);
  assert.doesNotMatch(learnGamesAudio, /clean-human\/graphemes/);
  assert.match(learnGamesAudio, /if \(played\) return;\s*speakWithBrowser\(normalized, options\);\s*return;/);
  assert.match(learnGamesAudio, /existingAudioPaths\(wordAudioCandidates\(slug\)\)\.length > 0/);
  assert.match(reward, /getLedaInstructionAudioPath\("Great job"\)/);
  assert.match(reward, /timers\.forEach\(timer => clearTimeout\(timer\)\);\s*stopCueAudio\(\)/);
  assert.match(reward, /aria-hidden="true">(?:→|➜|▶)/);
});

test("the early adventure and skate routes stay book-led, physical, and recoverable", async () => {
  const [creator, avatarPolicy, trail, questCss, skate, chapters] = await Promise.all([
    source("src/components/quest/CreatureCreator.jsx"),
    source("src/components/quest/bookCharacterAvatar.js"),
    source("src/components/quest/world/QuestTrail2D.jsx"),
    source("src/styles/quest.css"),
    source("src/components/learn/games/games/GrammarGrindGame.jsx"),
    source("src/data/questChapters.js")
  ]);

  assert.match(creator, /BookCharacterAvatar/);
  assert.match(creator, /Pick a book friend and a finished look\./);
  assert.match(avatarPolicy, /sound-seekers\/characters\/muddy/);
  assert.match(avatarPolicy, /authored illustration, never a Phaser\/CSS tint/);
  assert.doesNotMatch(creator, /Your adventure look/);
  assert.match(trail, /<BookCharacterAvatar/);
  assert.match(trail, /creature=\{state\.creature\}/);
  assert.match(trail, /parentElement\.scrollTop = 0/);
  assert.match(trail, /className="q2d-resident is-guide"/);
  assert.match(questCss, /data-mechanic="sound-hunt"/);
  assert.match(questCss, /seed-lantern\.png/);

  assert.match(skate, /MAX_SPEED = \{ easy: 9,/);
  assert.match(skate, /TOKEN_COUNT = \{ easy: 0,/);
  assert.match(skate, /grammarGrindSegmentChoices/);
  assert.match(skate, /rebuildLineChoices\(\)/);
  assert.match(skate, /Move forward/);
  assert.match(skate, /Move back/);
  assert.match(skate, /player\.pos\.set\(0, 0, 24\)/);
  assert.doesNotMatch(skate, /easyLaneChosen/);
  assert.doesNotMatch(skate, /The skater moves for you/);
  assert.match(chapters, /guide: \{ name: "Bouncy", role: "lantern keeper"/);
  assert.doesNotMatch(chapters, /guide: \{ name: "Pip", role: "lantern keeper"/);
});
