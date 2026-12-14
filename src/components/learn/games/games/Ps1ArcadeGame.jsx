import { withRepairedImageVersion } from '../../../../utils/repairedImageVersion.js';
import { createArcadeRenderGate } from '../shared/arcadeFramePolicy.js';
import { getChildWordAsset } from "../../../../data/childAssets.js";
import { phonicsTargetHint } from "../../../../utils/phonicsTargetPresentation.js";
import { LEARNING_PACE } from "../../../../utils/learningPace.js";
import { createSoundBeatWorld } from './soundBeatWorld.js';
import { createRhythmClock, nextPhraseBeat } from "../../../../utils/audio/rhythmClock.js";
import { createSoundBeatCueQueue } from '../../../../utils/audio/soundBeatCueQueue.js';
import { soundBeatLayout, soundBeatCollectedRail } from "../shared/soundBeatLayout.js";
import { isInteractiveKeyTarget } from "../../../../utils/interactiveEventTarget.js";
import { useEffect, useRef } from "react";
import {
  playCorrectChime,
  playSoftBuzz,
  playStarChime,
  playTapSound,
  playWhoosh,
  startSoundBeatMusic,
  getGameAudioTime
} from "../../../../utils/audio/gameSfx.js";
import { hasRecordedSpeech, speak, speakPhoneme, speakWord, wordAudioDuration, preloadWordAudio } from "../../../../utils/learnGamesAudio.js";
import { newSoundBeatAssembly, chooseSoundBeatPart } from '../../../../utils/soundBeatAssembly.js';
import { soundBeatLadder, soundBeatMercyPolicy, soundBeatStars } from "../../../../utils/soundBeatTracks.js";
import { SOUND_BEAT_CONTENT_VERSION, loadSoundBeatSession, saveSoundBeatSession, newSoundBeatEvidence, soundBeatResponse, soundBeatPhraseId } from '../../../../utils/soundBeatSession.js';
import {
  TWO_PI,
  clamp,
  easeOut,
  text,
  roundedRect,
  cutRect,
  panel,
  drawCover,
  drawFallback,
  createGameCanvas,
  sizeCanvasToMount,
  canvasPoint,
  createSoundGate,
  createScoreReporter,
  createFrameLoop
} from "../shared/canvasUtils.js";

import { speakSoundBeatSentence } from "../../../../utils/audio/soundBeatSpeech.js";

const CONFIG = {
  "sound-beat": {
    title: "Sound Beat",
    action: "Tap each sound on the beat",
    bg: "/images/learn-games/sound-beat/woodland-stage.webp",
    bgByWorld: {
      meadow: '/game-assets/physical-arcade/sound-beat/meadow-concert-venue-v1.webp',
      dino: '/game-assets/physical-arcade/sound-beat/dino-concert-venue-v1.webp',
      moonwood: '/game-assets/physical-arcade/sound-beat/moonwood-concert-venue-v1.webp'
    },
    accent: "#CCD5F4",
    accent2: "#ff3d8b",
    ladder: soundBeatLadder,
    stars: soundBeatStars
  }
};

const BEAT_LANES = [
  { color: "#52fff0", dark: "#073738" },
  { color: "#ffd23d", dark: "#433206" },
  { color: "#ff4f5f", dark: "#4a0810" },
  { color: "#d85cff", dark: "#3d0a4c" }
];

function drawBeatLabel(ctx, value, x, y, size, color = "#18263E", weight = 800) {
  ctx.save();
  ctx.font = `${weight} ${size}px "Nunito", "Arial Rounded MT Bold", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y);
  ctx.restore();
}

function drawBeatBackdrop(ctx, state, config, w, h) {
  const pulse = state.beatPulse || 0;
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 20, w * 0.5, h * 0.44, h * (0.56 + pulse * 0.06));
  glow.addColorStop(0, `${config.accent}44`);
  glow.addColorStop(0.38, `${config.accent2}1f`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const beamCount = 7;
  for (let i = 0; i < beamCount; i += 1) {
    const t = state.time * 0.7 + i * 0.8;
    const x = w * (0.18 + i * 0.11) + Math.sin(t) * w * 0.025;
    const beam = ctx.createLinearGradient(x, h * 0.2, x + Math.sin(t * 0.7) * 140, h);
    beam.addColorStop(0, `${i % 2 ? config.accent : config.accent2}00`);
    beam.addColorStop(0.35, `${i % 2 ? config.accent : config.accent2}${pulse > 0.2 ? "3d" : "24"}`);
    beam.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = beam;
    ctx.lineWidth = 18 + pulse * 20;
    ctx.beginPath();
    ctx.moveTo(x, h * 0.22);
    ctx.lineTo(w * 0.5 + (i - 3) * w * 0.1, h);
    ctx.stroke();
  }
  ctx.restore();

  const baseY = h * 0.9;
  for (let i = 0; i < 24; i += 1) {
    const barW = w * 0.012;
    const x = w * 0.18 + i * w * 0.028;
    const height = (18 + Math.sin(state.time * 7 + i * 0.9) * 14 + pulse * 35) * (0.8 + (i % 5) * 0.12);
    ctx.fillStyle = i % 3 === 0 ? `${config.accent}90` : `${config.accent2}78`;
    roundedRect(ctx, x, baseY - height, barW, height, 5);
    ctx.fill();
  }

  for (const side of [-1, 1]) {
    const speakerX = side < 0 ? w * 0.075 : w * 0.925;
    const speakerY = h * 0.61;
    const speakerW = clamp(w * 0.095, 54, 104);
    const speakerH = clamp(h * 0.25, 126, 210);
    const speakerGrad = ctx.createLinearGradient(speakerX - speakerW / 2, speakerY - speakerH / 2, speakerX + speakerW / 2, speakerY + speakerH / 2);
    speakerGrad.addColorStop(0, "rgba(33,43,70,.92)");
    speakerGrad.addColorStop(0.58, "rgba(4,9,21,.96)");
    speakerGrad.addColorStop(1, "rgba(0,0,0,.98)");
    panel(ctx, speakerX - speakerW / 2, speakerY - speakerH / 2, speakerW, speakerH, speakerGrad, "rgba(255,255,255,.18)");
    for (let ring = 0; ring < 2; ring += 1) {
      const cy = speakerY - speakerH * 0.22 + ring * speakerH * 0.42;
      const radius = speakerW * (0.24 + pulse * 0.04);
      const cone = ctx.createRadialGradient(speakerX - radius * 0.2, cy - radius * 0.28, 2, speakerX, cy, radius);
      cone.addColorStop(0, "rgba(255,255,255,.5)");
      cone.addColorStop(0.22, ring ? `${config.accent2}90` : `${config.accent}90`);
      cone.addColorStop(1, "rgba(2,5,13,.98)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.arc(speakerX, cy, radius, 0, TWO_PI);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,.24)";
      ctx.stroke();
    }
  }
}

function beatLanePoint(lane, progress, w, h) {
  const { hitY: targetY, stageY } = soundBeatLayout(w, h);
  const bottomLeft = w < 600 ? 44 : w * 0.25;
  const bottomRight = w - bottomLeft;
  const topLeft = w * 0.39;
  const topRight = w * 0.61;
  const bottomStep = (bottomRight - bottomLeft) / (BEAT_LANES.length - 1);
  const topStep = (topRight - topLeft) / (BEAT_LANES.length - 1);
  const p = clamp(progress, 0, 1);
  const y = stageY + (targetY - stageY) * p;
  const xTop = topLeft + lane * topStep;
  const xBottom = bottomLeft + lane * bottomStep;
  return {
    x: xTop + (xBottom - xTop) * p,
    y,
    scale: 0.48 + p * 0.72
  };
}

function drawSoundBeatRunway(ctx, state, config, w, h, reduceMotion) {
  const pulse = state.beatPulse || 0;
  const { stageY: topY, padY: bottomY } = soundBeatLayout(w, h);
  const leftTop = w * 0.33;
  const rightTop = w * 0.67;
  const leftBottom = w * 0.1;
  const rightBottom = w * 0.9;

  ctx.save();
  const runway = ctx.createLinearGradient(0, topY, 0, bottomY);
  runway.addColorStop(0, "rgba(7,14,28,.62)");
  runway.addColorStop(0.55, "rgba(5,10,22,.82)");
  runway.addColorStop(1, "rgba(1,4,12,.96)");
  ctx.fillStyle = runway;
  ctx.beginPath();
  ctx.moveTo(leftTop, topY);
  ctx.lineTo(rightTop, topY);
  ctx.lineTo(rightBottom, bottomY);
  ctx.lineTo(leftBottom, bottomY);
  ctx.closePath();
  ctx.fill();

  const sideWall = ctx.createLinearGradient(0, topY, 0, bottomY);
  sideWall.addColorStop(0, "rgba(38,58,92,.46)");
  sideWall.addColorStop(0.6, "rgba(8,15,32,.74)");
  sideWall.addColorStop(1, "rgba(0,0,0,.9)");
  ctx.fillStyle = sideWall;
  ctx.beginPath();
  ctx.moveTo(leftTop, topY);
  ctx.lineTo(leftBottom, bottomY);
  ctx.lineTo(Math.max(0, leftBottom - w * 0.055), bottomY);
  ctx.lineTo(leftTop - w * 0.035, topY + h * 0.035);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(rightTop, topY);
  ctx.lineTo(rightBottom, bottomY);
  ctx.lineTo(Math.min(w, rightBottom + w * 0.055), bottomY);
  ctx.lineTo(rightTop + w * 0.035, topY + h * 0.035);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(111,241,255,.82)";
  ctx.lineWidth = 5 + pulse * 3;
  ctx.beginPath();
  ctx.moveTo(leftTop, topY);
  ctx.lineTo(leftBottom, bottomY);
  ctx.moveTo(rightTop, topY);
  ctx.lineTo(rightBottom, bottomY);
  ctx.stroke();

  for (let i = 0; i < 9; i += 1) {
    const p = i / 8;
    const y = topY + (bottomY - topY) * p;
    const inset = p * (leftTop - leftBottom);
    ctx.strokeStyle = `rgba(255,255,255,${0.08 + p * 0.16})`;
    ctx.lineWidth = 1 + p * 3;
    ctx.beginPath();
    ctx.moveTo(leftTop - inset, y);
    ctx.lineTo(rightTop + inset, y);
    ctx.stroke();
  }

  for (let i = 0; i < 7; i += 1) {
    const p = reduceMotion ? i / 7 : (state.time * 0.42 + i / 7) % 1;
    const y = topY + (bottomY - topY) * p;
    const left = leftTop + (leftBottom - leftTop) * p;
    const right = rightTop + (rightBottom - rightTop) * p;
    const inset = (right - left) * 0.33;
    ctx.fillStyle = i % 2 ? `${config.accent}18` : `${config.accent2}18`;
    ctx.beginPath();
    ctx.moveTo(left + inset, y);
    ctx.lineTo(right - inset, y);
    ctx.lineTo(right - inset * 0.7, y + 10 + p * 18);
    ctx.lineTo(left + inset * 0.7, y + 10 + p * 18);
    ctx.closePath();
    ctx.fill();
  }

  for (let lane = 0; lane < BEAT_LANES.length; lane += 1) {
    const laneStyle = BEAT_LANES[lane];
    const top = beatLanePoint(lane, 0, w, h);
    const bottom = beatLanePoint(lane, 1, w, h);
    const glow = ctx.createLinearGradient(top.x, top.y, bottom.x, bottom.y);
    glow.addColorStop(0, `${laneStyle.color}16`);
    glow.addColorStop(0.58, `${laneStyle.color}54`);
    glow.addColorStop(1, `${laneStyle.color}d4`);
    ctx.strokeStyle = glow;
    ctx.lineWidth = 15 + pulse * 4;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "screen";
  const footGlow = ctx.createRadialGradient(w * 0.5, h * 0.88, 18, w * 0.5, h * 0.88, w * 0.45);
  footGlow.addColorStop(0, `${config.accent2}32`);
  footGlow.addColorStop(0.5, `${config.accent}18`);
  footGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = footGlow;
  ctx.fillRect(0, h * 0.48, w, h * 0.52);
  ctx.restore();
}

// A note meets this rail at exactly the instant used by tapBeat. The real
// touch pads remain below it, so a finger never covers the approaching sound.
function drawBeatTarget(ctx, lane, state, w, h, active, remaining, reduceMotion) {
  const { x, y } = beatLanePoint(lane, 1, w, h);
  const { padY } = soundBeatLayout(w, h);
  const { color, dark } = BEAT_LANES[lane];
  const pressure = state.padPress[lane];
  const radius = Math.min(31, Math.max(24, (w - 88) / 7.8));
  const near = active ? 1 - clamp(remaining / .55, 0, 1) : 0;
  ctx.save();

  // A lit path connects the expected pad to its landing line.
  ctx.fillStyle = active ? color + '6a' : color + '22';
  ctx.beginPath(); ctx.moveTo(x-radius, y); ctx.lineTo(x+radius, y);
  ctx.lineTo(x+radius*.56, padY); ctx.lineTo(x-radius*.56, padY); ctx.fill();
  ctx.fillStyle = active ? '#fff' : color;
  ctx.beginPath(); ctx.roundRect(x-radius-3, y-3, radius*2+6, 6, 3); ctx.fill();

  ctx.translate(x, padY);
  const depth = reduceMotion ? 0 : pressure * 4;
  const rim = ctx.createLinearGradient(0, -radius, 0, radius);
  rim.addColorStop(0, '#fffaec'); rim.addColorStop(.4, color); rim.addColorStop(1, dark);
  ctx.fillStyle = '#111832'; ctx.beginPath(); ctx.arc(0, 4, radius+2, 0, TWO_PI); ctx.fill();
  ctx.translate(0, depth);
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(0, 0, radius, 0, TWO_PI); ctx.fill();
  ctx.fillStyle = active || pressure ? color : dark;
  ctx.beginPath(); ctx.arc(0, 0, radius-5, 0, TWO_PI); ctx.fill();
  if (active) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, radius+3, -Math.PI/2, -Math.PI/2 + TWO_PI * near); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-8, -radius-12); ctx.lineTo(8,-radius-12);
    ctx.lineTo(0,-radius-4); ctx.fill();
  }
  drawBeatLabel(ctx, 'DFJK'[lane], 0, 1, radius*.72, active || pressure ? '#15182c' : '#fff', 900);
  ctx.restore();
}

function drawBeatPad(ctx, label, lane, progress, active, config, state, w, h) {
  const point = beatLanePoint(lane, progress, w, h);
  const laneStyle = BEAT_LANES[lane];
  if (!label) {
    // Upcoming beats carry timing and lane information only. Give them a
    // smaller silhouette so they never cover the active sound on short tracks.
    ctx.save(); ctx.translate(point.x, point.y);
    const r = Math.max(8, 15 * point.scale);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.fillStyle = laneStyle.dark; ctx.fill();
    ctx.strokeStyle = laneStyle.color; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.ellipse(-.18*r, .25*r, .4*r, .27*r, -.4, 0, TWO_PI); ctx.fill();
    ctx.beginPath(); ctx.moveTo(.12*r, .23*r); ctx.lineTo(.12*r,-.5*r);
    ctx.lineTo(.54*r,-.27*r); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    return;
  }
  const labelSize = Math.max(13, Math.min(clamp(28 * point.scale, 16, 36), 24));
  const width = Math.max(clamp(label.length * 18 + 24, 82, 118) * point.scale, label.length * labelSize * 0.62 + 16);
  const height = 54 * point.scale;
  const pulse = active ? state.beatPulse || 0 : 0;

  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(1, 0.9);
  ctx.fillStyle = "rgba(0,0,0,.34)";
  cutRect(ctx, -width * 0.52 + 6, -height * 0.5 + 8, width * 1.04, height, 10 * point.scale);
  ctx.fill();

  const fill = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
  fill.addColorStop(0, "#f5f8ff");
  fill.addColorStop(0.7, active ? "#d8e5ff" : "#E9EDF9");
  fill.addColorStop(1, laneStyle.color);
  ctx.fillStyle = fill;
  cutRect(ctx, -width / 2, -height / 2, width, height, 10 * point.scale);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.34)";
  cutRect(ctx, -width * 0.38, -height * 0.38, width * 0.76, height * 0.18, 5 * point.scale);
  ctx.fill();
  ctx.fillStyle = `${laneStyle.dark}38`;
  cutRect(ctx, -width * 0.4, height * 0.23, width * 0.8, height * 0.16, 5 * point.scale);
  ctx.fill();
  ctx.lineWidth = active ? 4 + pulse * 2 : 3;
  ctx.strokeStyle = laneStyle.color;
  cutRect(ctx, -width / 2, -height / 2, width, height, 10 * point.scale);
  ctx.stroke();
  ctx.globalCompositeOperation = "screen";
  ctx.strokeStyle = `${laneStyle.color}66`;
  ctx.lineWidth = active ? 5 + pulse * 3 : 1;
  cutRect(ctx, -width / 2, -height / 2, width, height, 10 * point.scale);
  ctx.stroke();
  ctx.restore();

  drawBeatLabel(ctx, label, point.x, point.y + 1, labelSize, "#18263E", 900);
}

function drawSoundBeatHud(ctx, state, _config, w, h) {
  if (w <= 740) return;
  const item = state.currentTask?.item;
  const total = item ? item.beats.length : 4;
  ctx.save();
  const y = h < 380 ? 84 : 94;
  panel(ctx, 12, y, Math.min(174, w * 0.31), 34, 'rgba(245,248,255,.94)', '#9dacc8');
  text(ctx, `${state.score} pts · ×${Math.max(1, state.combo)}`, 22, y + 18, w < 500 ? 13 : 16, '#253951', 'left', 900);
  panel(ctx, w - 182, y, 170, 34, 'rgba(245,248,255,.94)', '#9dacc8');
  text(ctx, `${Math.min(total, state.beatIndex || 0)} / ${total} beats`, w - 97, y + 18, 16, '#253951', 'center', 800);
  ctx.restore();
}

function drawBeatBurst(ctx, burst) {
  const p = clamp(burst.t / burst.life, 0, 1);
  const r = 18 + p * 72;
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.88;
  ctx.strokeStyle = burst.color;
  ctx.lineWidth = 1.4 * (1 - p) + 0.6;
  ctx.beginPath();
  ctx.arc(burst.x, burst.y, r, 0, TWO_PI);
  ctx.stroke();
  for (let i = 0; i < 10; i += 1) {
    const a = i * TWO_PI / 10 + burst.seed;
    const inner = r * 0.4;
    const outer = r * (0.9 + (i % 3) * 0.08);
    ctx.beginPath();
    ctx.moveTo(burst.x + Math.cos(a) * inner, burst.y + Math.sin(a) * inner);
    ctx.lineTo(burst.x + Math.cos(a) * outer, burst.y + Math.sin(a) * outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCountdown(ctx, state, config, w, h) {
  if (state.countdown <= 0) return;
  ctx.save();
  ctx.fillStyle = "rgba(2,5,16,.74)";
  ctx.fillRect(0, 0, w, h);
  const scale = easeOut(1 - (state.countdown % 1));
  const main = state.countdown <= 0.65 ? "GO!" : String(Math.ceil(state.countdown));
  const target = state.countdownTarget || config.action;
  text(ctx, target, w / 2, h * 0.32, clamp(w * 0.042, 25, 54), "#fff", "center");
  ctx.translate(w / 2, h * 0.52);
  ctx.scale(0.86 + scale * 0.18, 0.86 + scale * 0.18);
  text(ctx, main, 0, 0, clamp(w * 0.13, 82, 170), main === "GO!" ? config.accent : config.accent2, "center", 900);
  ctx.restore();
}

function makeTasks(kind, level) {
  return level.items.map(item => { const src = getChildWordAsset(item.word)?.image; const picture = src ? new Image() : null; if (picture) picture.src = src; return { type: kind, item, attempts: 0, picture }; });
}

function taskUnits() {
  return 1;
}

function totalUnits(kind, ladder) {
  return ladder.reduce((sum, level) => sum + makeTasks(kind, level).reduce((inner, task) => inner + taskUnits(kind, task), 0), 0);
}

function drawBeat(ctx, state, config, w, h, now, musicalWorld, reduceMotion) {
  const task = state.currentTask;
  if (!task) return;
  const item = task.item;
  const notes = item.beats;
  const spacing = 60 / (state.roundBpm || state.level.bpm);
  const approachSeconds = Math.max(1.65, spacing * 3.8);

  ctx.save();
  if (!config.bgByWorld?.[state.level.world]) drawBeatBackdrop(ctx, state, config, w, h);

  const layout = soundBeatLayout(w, h);
  const showRhythmCaption = w >= 420 || h >= 380;
  ctx.save();
  if (showRhythmCaption) panel(ctx, w / 2 - 68, layout.wordY - 48, 136, 22, '#f5f8ff', '#9dacc8');
  panel(ctx, layout.cueX, layout.wordY - 25, layout.cueWidth, 48, '#f5f8ff', '#9dacc8');
  const prompt = state.soundEnabled ? (w < 420 ? 'Listen' : 'Listen and tap') : (w < 420 ? 'Tap' : 'Tap the notes');
  const hideModel = state.assembly && task.picture?.complete && task.picture.naturalWidth;
  const title = hideModel ? "Your turn" : state.wordCompleteAt !== null ? (item.unit === 'words' && w < 740 ? 'Well played' : item.say)
    : (item.unit === 'words' ? null : phonicsTargetHint(item.word, task.attempts)) || prompt;
  if (task.picture?.complete && task.picture.naturalWidth) ctx.drawImage(task.picture, layout.cueX + 7, layout.wordY - 22, 44, 44);
  drawBeatLabel(ctx, title, w / 2 + 20, layout.wordY, Math.max(13, Math.min(clamp(w * 0.05, 30, 44), (layout.cueWidth - 62) / Math.max(1, title.length * 0.62))));
  ctx.restore();

  drawSoundBeatRunway(ctx, state, config, w, h, reduceMotion);
  musicalWorld?.draw(ctx, state, w, h, now, reduceMotion);

  const left = beatLanePoint(0, 1, w, h), right = beatLanePoint(3, 1, w, h);
  const remaining = state.noteStart + state.beatIndex * spacing - now;
  ctx.fillStyle = '#0d203e'; ctx.fillRect(left.x - 34, left.y - 5, right.x - left.x + 68, 10);
  ctx.fillStyle = '#f0f5ff'; ctx.fillRect(left.x - 34, left.y - 1, right.x - left.x + 68, 2);
  for (let lane = 0; lane < BEAT_LANES.length; lane += 1) {
    drawBeatTarget(ctx, lane, state, w, h, lane === item.lanes[state.beatIndex], remaining, reduceMotion);
  }

  for (let i = notes.length - 1; !state.assembly && i >= state.beatIndex; i -= 1) {
    const noteTime = state.noteStart + i * spacing;
    const progress = 1 - (noteTime - now) / approachSeconds;
    if (progress < -0.04 || progress > 1.18) continue;
    const timeToHit = Math.abs(noteTime - now);
    const active = i === state.beatIndex;
    const nearHit = 1 - clamp(timeToHit / 0.5, 0, 1);
    drawBeatPad(ctx, active ? notes[i] : '', item.lanes[i], progress, active && nearHit > 0.2, config, state, w, h);
  }

  for (const slot of state.assembly ? [] : soundBeatCollectedRail(notes, state.beatIndex, w)) {
    const i = slot.index;
    const filled = i < state.beatIndex;
    panel(ctx, slot.x, layout.slotsY, slot.width, 28, filled ? '#d8e5ff' : 'rgba(245,248,255,.9)', '#9dacc8');
    drawBeatLabel(ctx, filled ? notes[i] : '', slot.x + slot.width / 2, layout.slotsY + 14, slot.fontSize, '#18263E');
  }

  if (!reduceMotion) for (const burst of state.hitBursts) drawBeatBurst(ctx, burst);
  if (!state.assembly && state.judgementT > 0) {
    const p = clamp(state.judgementT / 0.72, 0, 1);
    const accepted = ['PERFECT', 'GREAT', 'GOOD'].includes(state.judgement);
    const index = accepted ? Math.max(0, state.beatIndex - 1) : state.beatIndex;
    const lanePoint = beatLanePoint(item.lanes[index] ?? 1, 1, w, h);
    const size = Math.min(28, w / Math.max(1, state.judgement.length * 0.72));
    const halfWidth = state.judgement.length * size * 0.35;
    const x = clamp(lanePoint.x, halfWidth + 8, w - halfWidth - 8);
    const y = lanePoint.y - 65 - (reduceMotion ? 0 : (1 - p) * 12);
    if (h < 380) {
      panel(ctx, w / 2 - 74, layout.wordY - 48, 148, 22, "#f5f8ff", "#9dacc8");
      drawBeatLabel(ctx, state.judgement, w / 2, layout.wordY - 36, 13, "#253951");
    } else {
      ctx.fillStyle = '#152842ed'; ctx.beginPath(); ctx.roundRect(x-halfWidth-6, y-size*.7, halfWidth*2+12, size*1.4, 12); ctx.fill();
      drawBeatLabel(ctx, state.judgement, x, y, size, accepted ? '#ffdf79' : '#fff');
    }
  }

  if (showRhythmCaption && !(h < 380 && !state.assembly && state.judgementT > 0)) text(ctx, item.unit === "syllables" ? "SYLLABLE RHYTHM" : item.unit === "words" ? "WORD RHYTHM" : "SOUND RHYTHM", w / 2, layout.wordY - 34, 13, '#253951', 'center', 900);
  ctx.restore();
}

function startPs1ArcadeGame(mount, options) {
  let musicalWorld = null;
  const renderGate=createArcadeRenderGate();
  const config = CONFIG[options.kind] || CONFIG["sound-beat"];
  const ladder = config.ladder(options.difficulty, options.sessionSeed);
  const total = totalUnits(options.kind, ladder);
  const image = new Image();
  image.src = withRepairedImageVersion(config.bg);
  const performerBank = Object.fromEntries(Object.entries({ meadow: ["bouncy", "woolly"], dino: ["chompy", "sunny"], moonwood: ["pip", "wren"] }).map(([world, names]) => [world, names.map(name => {
    const image = new Image(); image.src = withRepairedImageVersion(`/game-assets/sound-seekers/v3/cast/${world}/${name}.webp`); return image;
  })]));

  const { canvas, ctx } = createGameCanvas(mount);
  const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const { soundAllowed, sfx } = createSoundGate(options);
  const musicAllowed = () => options.getMusic ? options.getMusic() : options.isMusicEnabled === true;

  const rhythmClock = createRhythmClock({ wallTime: () => performance.now() / 1000, audioTime: getGameAudioTime });
  let voiceUntil = 0;
  let voicePending = false, voiceEndedAt = -Infinity;
  let music = null;
  let musicBpm = 0;
  let musicUnsupported = false;

  // The synth track is the game's metronome: it always runs at the round's BPM
  // so what the child hears IS the timing they tap against. It follows the
  // engine lifecycle (countdown end, pause/resume, destroy) and the independent
  // music flag. Spoken cues and game effects continue to use soundAllowed().
  function ensureMusic() {
    if (state.paused || state.ended || state.countdown > 0 || !musicAllowed() || musicUnsupported) {
      stopMusic();
      return;
    }
    const bpm = Math.round(state.roundBpm || state.level?.bpm || 0);
    if (!bpm) return;
    if (music && musicBpm === bpm) { music.setArrangement(state.stage, state.level.world); music.setDucked(voicePending); return; }
    stopMusic();
    music = startSoundBeatMusic({ bpm, leader: state.leader, arrangement: state.stage, world: state.level.world,
      beatAt: performance.now() / 1000 + state.roundStartAt - rhythmClock.now() });
    music?.setDucked(voicePending);
    musicBpm = bpm;
    if (!music) musicUnsupported = true;
  }

  function stopMusic() {
    if (music) {
      music.stop();
      music = null;
    }
    musicBpm = 0;
  }

  const state = {
    leader: "together",
    stage: clamp(Number(options.startLevel) || 0, 0, 9),
    level: null,
    tasks: [],
    taskIndex: 0,
    currentTask: null,
    countdown: 0,
    countdownTarget: "",
    score: 0,
    combo: 0,
    correct: 0,
    mistakes: 0,
    progress: 0,
    paused: false,
    ended: false,
    resultAt: null,
    time: 0,
    beatIndex: 0,
    wordCompleteAt: null,
    noteStart: 0,
    // A "round" groups several levels so a stop/countdown only happens every
    // >= ROUND_MIN_SECONDS. Tempo + music are held steady across a round.
    roundStartAt: 0,
    roundBpm: 0,
    roundWindow: 0,
    currentWordClean: true,
    wordsEnded: 0,
    totalUnits: total,
    inputLockedUntil: 0,
    judgement: "",
    judgementT: 0,
    beatPulse: 0,
    padPress: [0, 0, 0, 0],
    soundEnabled: soundAllowed(),
    musicEnabled: musicAllowed(),
    hitBursts: [],
    lastPadEvent: null,
    lastMissAt: -Infinity,
    phraseActionAt: null,
    supportReasons: [],
    evidence: newSoundBeatEvidence(),
    saveError: false,
    pointer: { x: 0, y: 0 }
  };

  const cueQueue = createSoundBeatCueQueue({ now: rhythmClock.now, settleSeconds: LEARNING_PACE.settle / 1000,
    play: playRequestedCue, onPending: value => { voicePending = value; },
    onSettled: at => { voiceUntil = 0; voiceEndedAt = at; } });

  let w = 1;
  let h = 1;
  let dpr = 1;
  const padGroup = document.createElement("div");
  padGroup.setAttribute("role", "group");
  padGroup.setAttribute("aria-label", "Rhythm pads");
  padGroup.style.cssText = "position:absolute;inset:0;pointer-events:none";
  const padButtons = BEAT_LANES.map((_, lane) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `Play ${["cyan", "gold", "red", "purple"][lane]} pad (${"DFJK"[lane]})`);
    button.style.cssText = "position:absolute;transform:translate(-50%,-50%);pointer-events:auto;background:transparent;border:0;border-radius:50%;color:transparent;touch-action:none;min-width:56px;min-height:56px";
    button.textContent = "DFJK"[lane];
    const play = () => { if (!state.paused && !state.ended) tapBeat(lane); };
    button.addEventListener("pointerdown", event => { event.preventDefault(); event.stopPropagation(); play(); });
    button.addEventListener("click", event => { if (event.detail === 0) play(); });
    padGroup.appendChild(button);
    return button;
  });
  mount.appendChild(padGroup);
  const replayButton = document.createElement('button');
  replayButton.type = 'button';
  replayButton.className = 'lg-sound-beat-replay';
  replayButton.setAttribute('aria-label', 'Hear the current sound again');
  replayButton.innerHTML = 'Hear<br>sound';
  replayButton.onclick = () => speakActiveNote({ manual: true });
  replayButton.onpointerdown = event => event.stopPropagation();
  replayButton.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') event.stopPropagation(); };
  mount.appendChild(replayButton);
  const recovery = document.createElement('div'); recovery.className = 'lg-sound-beat-recovery'; recovery.hidden = true;
  recovery.setAttribute('aria-label', 'Concert recovery');
  const artRetry = document.createElement('button'); artRetry.type = 'button'; artRetry.textContent = 'Reload the band';
  const saveRetry = document.createElement('button'); saveRetry.type = 'button'; saveRetry.textContent = 'Save progress again';
  recovery.append(artRetry, saveRetry); mount.appendChild(recovery);
  artRetry.onclick = async () => {
    const wasPaused = state.paused; api.pause(); markSupported('stage-art-recovery'); artRetry.disabled = true;
    try { await musicalWorld?.reload(); } finally { artRetry.disabled = false; if (!wasPaused && !state.ended) api.resume(); }
  };
  saveRetry.onclick = () => persist();

  function resize() {
    renderGate.invalidate();
    const size = sizeCanvasToMount(mount, canvas, ctx);
    w = size.width;
    h = size.height;
    dpr = size.dpr;
    const actual = mount.getBoundingClientRect();
    padButtons.forEach((button, lane) => {
      const point = beatLanePoint(lane, 1, w, h);
      const neighbour = beatLanePoint(lane === 3 ? 2 : lane + 1, 1, w, h);
      const padWidth = Math.max(56, Math.min(88, Math.abs(neighbour.x - point.x) - 8));
      Object.assign(button.style, { left: `${point.x / w * 100}%`, top: `${soundBeatLayout(w, h).padY / h * 100}%`, width: `${padWidth * actual.width / w}px`, height: `${Math.max(56, 72 * actual.height / h)}px` });
    });
    const layout = soundBeatLayout(w, h);
    Object.assign(replayButton.style, { left: `${Math.min(w - 68, layout.cueX + layout.cueWidth + 8)}px`, top: `${Math.max(78, layout.wordY - 28)}px` });
    recovery.style.top = `${layout.slotsY + 36}px`;
  }

  const setScore = createScoreReporter(state, options);
  const buildPanel = document.createElement('section');
  buildPanel.className='lg-sound-beat-build';
  buildPanel.setAttribute('aria-label', 'Build without a beat');
  buildPanel.hidden=true;
  mount.appendChild(buildPanel);

  function echoAssembly(item, built) {
    if (!soundAllowed()) return;
    // The accepted parts, in the child's order, produce the performed phrase.
    // Reserve the next downbeat before the asynchronous voice queue starts.
    const word = built.prefix.join(item.unit === 'words' ? ' ' : '');
    const duration = word.split(/\s+/).reduce((sum, part) => sum + wordAudioDuration(part), 0);
    voiceUntil = rhythmClock.now() + duration + LEARNING_PACE.settle / 1000;
    cueQueue.request({
      stage: state.stage, task: state.taskIndex, beat: state.beatIndex, kind: 'blend', note: 'blend',
      item: { ...item, word, beats: [...built.prefix] }
    }, { manual: true });
  }

  function showAssembly(retry = "") {
    const build = state.assembly, { item, picture } = state.currentTask;
    const word = item.unit === 'words' ? 'sentence' : 'word';
    buildPanel.hidden=false;
    padGroup.inert=true;
    replayButton.hidden=true;
    buildPanel.replaceChildren();
    const title = document.createElement('strong');
    const lastMiss = retry || build.first[build.prefix.length]?.selected;
    title.textContent = lastMiss
      ? `“${lastMiss}” does not fit part ${build.prefix.length + 1}. Try another.`
      : `Build the ${word}. Take your time.`;
    const chosen = document.createElement('div');
    chosen.setAttribute('role','status');
    chosen.className = 'lg-sound-beat-assembly';
    chosen.setAttribute('aria-label', `Part ${build.prefix.length + 1} of ${item.beats.length}`);
    item.beats.forEach((_, index) => {
      const slot = document.createElement('span');
      if (index === build.prefix.length) slot.setAttribute('aria-current', 'step');
      slot.textContent = build.prefix[index] || (index === build.prefix.length ? '?' : '·');
      if (index + 1 === build.prefix.length && !retry) slot.className = "is-played";
      chosen.append(slot);
    });
    const parts=document.createElement('div');
    parts.className='lg-sound-beat-parts';
    const choices = build.order.slice();
    for(const part of build.prefix) choices.splice(choices.indexOf(part),1);
    for(const part of choices) {
      const button=document.createElement('button');
      button.type='button'; button.textContent=part;
      button.setAttribute('aria-label',`Add ${part}`);
      button.onclick=()=>{
        if(state.paused || state.ended || state.assembly !== build) return;
        const next=chooseSoundBeatPart(item,build,part);
        const wrong=next.prefix.length === build.prefix.length;
        state.assembly=next;
        if(next.prefix.length === item.beats.length) {
          (state.evidence.assemblies ||= []).push(next);
          state.assembly=null; state.wordCompleteAt=null;
          buildPanel.hidden=true; buildPanel.replaceChildren(); padGroup.inert=false;
          echoAssembly(item, next);
          endCurrentWord(state.currentWordClean ? 180 : 0);
          padButtons[0]?.focus({preventScroll:true});
          return;
        }
        persist(); showAssembly(wrong ? part : "");
        if (!wrong && soundAllowed() && item.unit !== "syllables") {
          cueQueue.request({ stage: state.stage, task: state.taskIndex, beat: next.prefix.length - 1,
            kind: "stand", item, note: part }, { manual: true });
        }
        if(wrong && soundAllowed()) speakActiveNote({ manual:true, blendAction:true });
      };
      parts.appendChild(button);
    }
    const help=document.createElement('button');
    help.type='button'; help.textContent='Hear again'; help.disabled=!soundAllowed();
    help.onclick=()=>{ if(!state.paused) speakActiveNote({manual:true, blendAction:true}); };
    const heading=document.createElement('div');
    heading.setAttribute('aria-live', 'polite');
    if(picture?.naturalWidth) { picture.alt='Picture clue'; heading.appendChild(picture); }
    heading.append(title,help);
    const players = document.createElement("div");
    players.className = "lg-sound-beat-players";
    players.setAttribute("role", "group");
    players.setAttribute("aria-label", "Choose who leads the next phrase");
    const roles = ["drums", "bass"];
    const lead = state.leader === "bass" ? 1 : 0;
    const lastPlayer = (build.prefix.length - 1 + lead) % 2;
    for (const [i, role] of roles.entries()) {
      const player = document.createElement("button");
      player.type = "button";
      player.dataset.role = role;
      player.setAttribute("aria-pressed", String(state.leader === role));
      player.setAttribute("aria-label", role === "drums" ? "Drummer leads" : "Bass leads");
      const pal = state.performers[i].cloneNode();
      pal.alt = "";
      player.append(pal, role === "drums" ? "Drums" : "Bass");
      if (build.prefix.length && lastPlayer === i && !retry) player.className = "is-playing";
      player.onclick = () => {
        if (state.paused || state.ended || state.assembly !== build) return;
        state.leader = role;
        for (const button of players.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button === player));
        persist();
      };
      players.append(player);
    }
    buildPanel.append(heading,players,chosen,parts);
    parts.firstElementChild?.focus({preventScroll:true});
  }

  function persist() {
    if (!state.currentTask || state.ended) return;
    const now = rhythmClock.now();
    state.saveError = !saveSoundBeatSession(options.progressScopeKey, options.difficulty, {
      seed: options.sessionSeed, journeyIndex: options.journey?.index || 0, stage: state.stage, taskIndex: state.taskIndex,
      assembly: state.assembly || null, leader: state.leader,
      word: state.currentTask.item.word, beatIndex: state.beatIndex, phase: state.wordCompleteAt === null ? 'playing' : 'blend',
      attempts: state.currentTask.attempts, score: state.score, correct: state.correct, mistakes: state.mistakes, wordsEnded: state.wordsEnded,
      combo: state.combo, currentWordClean: state.currentWordClean, roundElapsed: now - state.roundStartAt,
      roundBpm: state.roundBpm, roundWindow: state.roundWindow,
      remainingDelay: Math.max(0, state.noteStart + state.beatIndex * 60 / state.roundBpm - now),
      supportReasons: [...state.supportReasons], evidence: structuredClone(state.evidence)
    }).localSaved;
    try { options.onCheckpoint?.(state.stage, ladder.length); }
    catch { state.saveError = true; }
  }

  function markSupported(reason = 'mission-help') {
    state.supportReasons = [...new Set([...state.supportReasons, reason])];
    persist();
  }

  function deliveryAtResponse() {
    const delivered = currentDeliveryReceipt();
    return delivered ? 'delivered' : soundAllowed() ? 'pending' : 'unavailable';
  }

  function currentDeliveryReceipt() {
    const beat = state.beatIndex, stage = state.stage, task = state.taskIndex;
    return state.evidence.audioReceipts.findLast(row => row.stage === stage && row.task === task
      && (row.beat === beat || (row.kind === 'phrase' && state.currentTask.item.unit === 'syllables'))) || null;
  }

  function updateProgress() {
    const clearedInLevel = state.tasks.slice(0, state.taskIndex).reduce((sum, task) => sum + taskUnits(options.kind, task), 0);
    const levelUnits = state.tasks.reduce((sum, task) => sum + taskUnits(options.kind, task), 0) || 1;
    state.progress = clamp((state.stage + clearedInLevel / levelUnits) / ladder.length, 0, 1);
    options.onProgressUpdate?.(state.stage, ladder.length);
  }

  function startLevel(restored = null) {
    state.level = ladder[state.stage];
    if (!musicalWorld || musicalWorld.inspect().world !== state.level.world) {
      musicalWorld?.dispose();
      musicalWorld = createSoundBeatWorld(state.level.world);
    }
    state.performers = performerBank[state.level.world];
    state.tasks = makeTasks(options.kind, state.level);
    state.taskIndex = restored?.taskIndex || 0;
    state.combo = restored?.combo || 0;

    // Group short levels into rounds of >= this many seconds. Only the first
    // level of a round pays the 3-2-1 stop/start; the rest flow straight on,
    // keeping one steady timing window per round.
    const roundFloor = state.level.minPlaySeconds || 60;
    const nowSec = rhythmClock.now();
    const startNewRound = !restored && (!state.roundStartAt
      || (nowSec - state.roundStartAt) >= roundFloor);

    if (startNewRound) {
      stopMusic();
      state.roundStartAt = nowSec;
      state.roundBpm = state.level.bpm;
      state.roundWindow = state.level.hitWindowMs;
      state.countdown = 0;
      state.countdownTarget = countdownTarget();
    } else {
      // Continue the current round: no countdown, keep tempo + music running.
      state.countdown = 0;
    }
    setupTask(restored);
    updateProgress();
  }

  function countdownTarget() {
    return `Tap sounds in ${state.level.world}`;
  }

  function setupTask(restored = null) {
    state.currentTask = state.tasks[state.taskIndex] || null;
    state.beatIndex = restored?.beatIndex || 0;
    state.wordCompleteAt = null;
    state.phraseActionAt = null;
    state.currentWordClean = restored ? restored.currentWordClean : true;
    state.supportReasons = [...new Set([...(restored?.supportReasons || []), ...(restored ? ['saved-phrase-replay'] : []), ...(!soundAllowed() ? ['sound-disabled'] : [])])];
    if (!state.currentTask) return;
    const now = rhythmClock.now();
    if (restored) {
      state.currentTask.attempts = restored.attempts;
      state.noteStart = nextPhraseBeat(now, state.roundStartAt, 60 / state.roundBpm, Math.max(1.05, restored.remainingDelay)) - state.beatIndex * 60 / state.roundBpm;
      if (restored.phase === 'blend') state.wordCompleteAt = now + LEARNING_PACE.word / 1000;
    } else state.noteStart = nextPhraseBeat(now, state.roundStartAt, 60 / state.roundBpm, Math.max(1.05, voiceUntil - now + 0.8));
    preloadWordAudio(state.currentTask.item.word, { enabled: soundAllowed() });
    // Mid-round the next word starts right away, so sound out its first note;
    // after a countdown the tick's countdown-end branch does it instead.
    if (restored?.assembly) {
      state.assembly=restored.assembly;
      showAssembly();
      speakActiveNote({ blendAction:true });
    } else if (state.countdown <= 0) speakActiveNote({ manual: Boolean(restored) });
    persist();
  }

  function missCurrent() {
    if (!state.currentTask || state.ended) return;
    state.currentTask.attempts += 1;
    const mercy = soundBeatMercyPolicy(state.currentTask.attempts);
    state.mistakes += 1;
    state.evidence.motorEvents.timingMisses += 1;
    state.supportReasons = [...new Set([...state.supportReasons, 'timing-mercy', ...(state.currentTask.attempts >= 2 ? ['partial-spelling-hint'] : [])])];
    state.lastMissAt = rhythmClock.now();
    state.combo = 0;
    state.judgement = "TRY AGAIN";
    state.judgementT = 0.85;
    state.beatPulse = 0.7;
    sfx(playSoftBuzz);
    state.currentWordClean = false;
    if (mercy.advanceWithoutCredit) {
      state.evidence.motorEvents.mercyAdvances += 1;
      state.judgement = "KEEP GOING";
      state.inputLockedUntil = rhythmClock.now() + 0.2;
      endCurrentWord(0);
      return;
    }

    // First miss rehearses the blend from sound one. Repeated misses retain
    // the current beat and widen its timing window instead of bouncing a
    // motor-delayed child back to the beginning forever.
    if (mercy.replayFromStart) state.beatIndex = 0;
    const spacing = 60 / (state.roundBpm || state.level.bpm);
    state.noteStart = nextPhraseBeat(rhythmClock.now(), state.roundStartAt, spacing, 0.9) - state.beatIndex * spacing;
    speakActiveNote();
    persist();
  }

  function finishUnit(points = 100) {
    state.correct += 1;
    state.combo += 1;
    setScore(state.score + points + Math.min(6, state.combo) * 20);
    sfx(state.combo > 2 ? playStarChime : playCorrectChime);
  }

  function finishTask(points = 100) {
    finishUnit(points);
    nextTask();
  }

  // A word only counts as "correct" if every beat in it was hit cleanly;
  // otherwise it still advances (no requeue, no repeat) but earns no credit.
  function endCurrentWord(points = 120) {
    if(state.taskIndex === state.tasks.length-1 && !state.evidence.assemblies?.some(row=>row.stage===state.stage)) {
      state.assembly=newSoundBeatAssembly(state.currentTask.item,state.stage,options.sessionSeed);
      // A mercy advance has an unfinished rhythm row. Keep its exact beat,
      // rather than inventing a successful final strike.
      state.wordCompleteAt=state.beatIndex===state.currentTask.item.beats.length ? rhythmClock.now() : null;
      stopMusic();
      showAssembly();
      persist();
      speakActiveNote({ blendAction:true });
      return;
    }
    const awarded = state.currentWordClean ? points + Math.min(6, state.combo + 1) * 20 : 0;
    state.evidence.completions.push({ id: soundBeatPhraseId(state.stage, state.taskIndex), stage: state.stage, task: state.taskIndex,
      word: state.currentTask.item.word, clean: state.currentWordClean, attempts: state.currentTask.attempts, points: awarded });
    state.wordsEnded += 1;
    if (state.currentWordClean) finishTask(points);
    else nextTask();
  }

  function nextTask() {
    state.taskIndex += 1;
    updateProgress();
    if (state.taskIndex >= state.tasks.length) {
      finishLevel();
      return;
    }
    setupTask();
  }

  function finishLevel() {
    sfx(playWhoosh);
    const nextStage = state.stage + 1;
    options.onCheckpoint?.(nextStage, ladder.length);
    if (nextStage >= ladder.length) {
      state.ended = true;
      stopMusic();
      state.progress = 1;
      options.onProgressUpdate?.(ladder.length, ladder.length);
      // Let the child's final blend finish before shared completion pauses the
      // engine. This uses the same pausable clock, not a background timer.
      state.resultAt = Math.max(rhythmClock.now() + 0.2, voiceUntil);
      return;
    }
    state.stage = nextStage;
    startLevel();
  }

  // Sound out each active note, then blend automatically after the last hit.
  // Additive only — gated on the live sound flag, silent with sound off.
  function speakActiveNote({ blendAction = false, manual = false } = {}) {
    if (!soundAllowed()) return;
    const item = state.currentTask?.item;
    if (!item) return;
    const note = blendAction || state.wordCompleteAt !== null ? "blend" : item.beats[state.beatIndex];
    if (!note) return;
    if (manual) markSupported('manual-recording-replay');
    cueQueue.request({ stage: state.stage, task: state.taskIndex, beat: state.beatIndex, item, note,
      kind: note === 'blend' ? 'blend' : 'unit', manual }, { manual });
  }

  function playRequestedCue(request, { signal }) {
    if (signal.aborted || !soundAllowed()) return;
    const { item, note, beat, manual } = request;
    const receipt = { stage: request.stage, task: request.task, beat, kind: note === 'blend' || item.unit === 'syllables' ? 'phrase' : 'unit' };
    const playbackOptions = { signal, onEnd: src => {
      if (signal.aborted) return;
      if (request.kind === "stand") return;
      state.evidence.audioReceipts.push({ ...receipt, src, at: rhythmClock.now() });
      persist();
    } };
    let playback;
    if (note === "blend" || (item.unit === "syllables" && (beat === 0 || manual))) {
      voiceUntil = rhythmClock.now() + (/\s/.test(item.word) ? item.word.split(/\s+/).reduce((sum, word) => sum + wordAudioDuration(word), 0) : wordAudioDuration(item.word)) + 0.15;
      playback = item.unit === "words" ? speakSoundBeatSentence(item, playbackOptions, { hasRecordedSpeech, speak, speakWord }) : speakWord(item.word, playbackOptions);
    } else if (item.unit === "sounds") playback = speakPhoneme(note, playbackOptions);
    else if (item.unit === "words") playback = speakWord(note, playbackOptions);
    return playback;
  }

  function tapBeat(lane = state.currentTask?.item.lanes[state.beatIndex], { assisted = false } = {}) {
    const task = state.currentTask;
    if (!task || state.assembly || state.countdown > 0 || state.wordCompleteAt !== null) return;
    if (lane != null) state.padPress[lane] = 1;
    if (lane != null) state.lastPadEvent = { lane, at: rhythmClock.now() };
    if (lane !== task.item.lanes[state.beatIndex]) {
      state.evidence.motorEvents.wrongPads += 1;
      markSupported('pad-guidance');
      state.judgement = "FOLLOW THE NOTE";
      state.judgementT = 0.5;
      return;
    }
    const now = rhythmClock.now();
    // Post-hit lockout: a jittery second tap right after a hit must not be
    // judged against the NEXT note and scored as a miss.
    if (now < state.inputLockedUntil) return;
    ensureMusic();
    const notes = task.item.beats;
    const spacing = 60 / (state.roundBpm || state.level.bpm);
    const targetTime = state.noteStart + state.beatIndex * spacing;
    const mercy = soundBeatMercyPolicy(task.attempts);
    const windowSeconds = ((state.roundWindow || state.level.hitWindowMs) / 1000) * mercy.windowScale;
    const signedDelta = now - targetTime;
    const delta = Math.abs(signedDelta);
    // Only authored sounds are played. Finishing them completes the word.
    if (signedDelta < -windowSeconds) {
      state.evidence.motorEvents.eagerTaps += 1;
      // An eager tap before the approach window is guidance, not a mistake.
      state.judgement = "WAIT";
      state.judgementT = 0.5;
      state.inputLockedUntil = now + 0.12;
      persist();
      return;
    }
    if (delta <= windowSeconds) {
      const quality = delta <= windowSeconds * 0.34 ? "PERFECT" : delta <= windowSeconds * 0.67 ? "GREAT" : "GOOD";
      if (assisted) markSupported('context-pad-shortcut');
      state.evidence = soundBeatResponse(state.evidence, task.item, { stage: state.stage, task: state.taskIndex, beat: state.beatIndex, lane,
        deltaMs: signedDelta * 1000, quality, at: now, supportReasons: state.supportReasons, delivery: deliveryAtResponse(), deliveryReceipt: currentDeliveryReceipt() }).evidence;
      state.judgement = quality;
      state.judgementT = 0.72;
      state.beatPulse = quality === "PERFECT" ? 1 : quality === "GREAT" ? 0.82 : 0.65;
      const burstPoint = beatLanePoint(task.item.lanes[state.beatIndex], 1, w, h);
      state.hitBursts.push({
        x: burstPoint.x,
        y: burstPoint.y,
        t: 0,
        life: 0.5,
        seed: state.time + state.beatIndex,
        color: quality === "PERFECT" ? "#f6d88f" : "#CCD5F4"
      });
      sfx(playTapSound);
      state.inputLockedUntil = now + 0.15;
      state.beatIndex += 1;
      if (state.beatIndex >= notes.length) {
        state.wordCompleteAt = now + (task.item.unit === "words" ? LEARNING_PACE.sentence : LEARNING_PACE.word) / 1000;
        state.phraseActionAt = now;
        speakActiveNote({ blendAction: true });
      } else speakActiveNote();
      persist();
    } else {
      state.evidence = soundBeatResponse(state.evidence, task.item, { stage: state.stage, task: state.taskIndex, beat: state.beatIndex, lane,
        deltaMs: signedDelta * 1000, quality: 'MISS', at: now, supportReasons: state.supportReasons, delivery: deliveryAtResponse(), deliveryReceipt: currentDeliveryReceipt() }).evidence;
      missCurrent();
    }
  }

  function pointerPosition(event) {
    return canvasPoint(canvas, event, w, h);
  }

  function onPointerMove(event) {
    state.pointer = pointerPosition(event);
  }

  function onPointerDown(event) {
    state.pointer = pointerPosition(event);
    if (state.paused || state.ended || state.countdown > 0) return;
    const lane = BEAT_LANES.findIndex((_, index) => {
      const point = beatLanePoint(index, 1, w, h);
      return Math.abs(state.pointer.x - point.x) <= 44 && Math.abs(state.pointer.y - soundBeatLayout(w, h).padY) <= 36;
    });
    if (lane >= 0) tapBeat(lane);
  }

  function onKeyDown(event) {
    // DFJK are this game's movement shortcuts: keep them live on arcade buttons
    // while the shared guard still protects fields, dialogs and native activation.
    const focusKey = /^[dfjk]$/i.test(event.key) ? "ArrowUp" : event.key;
    if (isInteractiveKeyTarget(event.target, focusKey) && !padGroup.contains(event.target)) return;
    if (padGroup.contains(event.target) && [" ", "Enter"].includes(event.key)) return;
    const lane = ["d", "f", "j", "k"].indexOf(event.key.toLowerCase());
    if (lane < 0 && event.key !== " " && event.key !== "Enter" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!event.repeat && !state.paused && !state.ended && state.countdown <= 0) tapBeat(lane < 0 ? undefined : lane, { assisted: lane < 0 });
  }

  function tickFrame(_wallNow, dt) {
    if(!renderGate.shouldRender(state.paused||document.hidden,musicalWorld?.deliveryRevision()))return;
    const now = rhythmClock.now();
    if (!state.paused && state.resultAt !== null && now >= state.resultAt && !voicePending && !cueQueue.queued() && now >= voiceEndedAt + LEARNING_PACE.settle / 1000) {
      state.resultAt = null;
      const evidence = { ...structuredClone(state.evidence), contentVersion: SOUND_BEAT_CONTENT_VERSION,
        sessionSeed: options.sessionSeed, journeyIndex: options.journey?.index || 0, practiceOnly: true,
        construct: 'recorded-unit-rhythmic-segmentation', formalAssessment: false, masteryClaim: false, motorCreatesEvidence: false };
      options.onComplete?.(config.stars({ correct: state.correct, total, mistakes: state.mistakes }), state.score, total, evidence);
    }
    canvas.dataset.soundBeatReady = String(state.countdown <= 0);
    canvas.dataset.soundBeatIndex = String(state.beatIndex);
    const artFailed = musicalWorld?.needsRecovery();
    recovery.hidden = !artFailed && !state.saveError; artRetry.hidden = !artFailed; saveRetry.hidden = !state.saveError;
    replayButton.hidden = !soundAllowed() || Boolean(state.assembly);
    if(state.assembly) {
      const hear = buildPanel.querySelector('button');
      if(hear) hear.disabled = !soundAllowed();
      if(!soundAllowed()) { cueQueue.cancel(); voiceUntil=0; }
      else if(!state.paused) cueQueue.pump();
      return;
    }
    if (!state.paused && !state.ended) {
      state.soundEnabled = soundAllowed();
      if (!state.soundEnabled) {
        cueQueue.cancel(); voiceUntil = 0;
        if (!state.supportReasons.includes('sound-disabled')) markSupported('sound-disabled');
      }
      else cueQueue.pump();
      state.musicEnabled = musicAllowed();
      if (!motion?.matches) state.time += dt;
      state.beatPulse = Math.max(0, state.beatPulse - dt * 2.8);
      state.padPress = state.padPress.map(value => Math.max(0, value - dt * 6));
      state.judgementT = Math.max(0, state.judgementT - dt);
      state.hitBursts = state.hitBursts
        .map(burst => ({ ...burst, t: burst.t + dt }))
        .filter(burst => burst.t < burst.life);
      const countdownBefore = state.countdown;
      state.countdown = Math.max(0, state.countdown - dt);
      if (countdownBefore > 0 && state.countdown === 0) {
        state.beatIndex = 0;
        state.noteStart = now + 0.82;
        ensureMusic();
        speakActiveNote();
      }
      if (state.wordCompleteAt !== null && now >= state.wordCompleteAt && !voicePending && !cueQueue.queued() && now >= voiceEndedAt + LEARNING_PACE.settle / 1000) {
        state.wordCompleteAt = null;
        endCurrentWord(180);
      }
      if (state.currentTask && state.countdown <= 0 && state.wordCompleteAt === null && !state.ended) {
        ensureMusic();
        const notes = state.currentTask.item.beats;
        const spacing = 60 / (state.roundBpm || state.level.bpm);
        const targetTime = state.noteStart + state.beatIndex * spacing;
        const autoMissWindow = ((state.roundWindow || state.level.hitWindowMs) / 1000)
          * soundBeatMercyPolicy(state.currentTask.attempts).windowScale;
        // Every authored beat retains its timing window, including the last.
        if (state.beatIndex < notes.length && now - targetTime > autoMissWindow + 0.12) {
          missCurrent();
        }
      }
    }
    draw(now);
  }

  const loop = createFrameLoop(tickFrame);

  function draw(now) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!musicalWorld?.drawBackground(ctx, w, h) && !drawCover(ctx, image, w, h)) drawFallback(ctx, w, h, config, state.time);
    drawBeat(ctx, state, config, w, h, now, musicalWorld, motion?.matches);
    drawSoundBeatHud(ctx, state, config, w, h);
    drawCountdown(ctx, state, config, w, h);
    ctx.restore();
  }

  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);
  resize();
  const restored = loadSoundBeatSession(options.progressScopeKey, options.difficulty, {
    seed: options.sessionSeed, stage: state.stage, journeyIndex: options.journey?.index || 0, ladder
  });
  if (restored) {
    for (const key of ['score', 'correct', 'mistakes', 'wordsEnded', 'evidence']) state[key] = restored[key];
    state.roundStartAt = rhythmClock.now() - restored.roundElapsed;
    state.roundBpm = restored.roundBpm;
    state.roundWindow = restored.roundWindow;
  } else if (state.stage || options.resumedCheckpoint) state.supportReasons = ['resume-without-support-record'];
  options.onSessionStart?.();
  if (["bass", "drums"].includes(restored?.leader)) state.leader = restored.leader;
  startLevel(restored);
  if (!restored && (state.stage || options.resumedCheckpoint)) markSupported('resume-without-support-record');
  options.onScoreUpdate?.(state.score);
  loop.start();

  const api = {
    markSupported,
    replayPrompt: () => speakActiveNote({ manual: true }),
    pause() {
      if (state.paused) return;
      state.paused = true;
      buildPanel.classList.add("is-paused");
      persist();
      rhythmClock.pause();
      cueQueue.cancel(); voiceUntil = 0;
      stopMusic();
    },
    resume() {
      if (!state.paused) return;
      rhythmClock.resume();
      state.paused = false;
      buildPanel.classList.remove("is-paused");
      loop.reset(performance.now() / 1000);
      speakActiveNote({blendAction:Boolean(state.assembly)});
      if(!state.assembly) ensureMusic();
    },
    destroy() {
      musicalWorld?.dispose();
      state.ended = true;
      cueQueue.dispose();
      stopMusic();
      loop.cancel();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      buildPanel.remove();
      padGroup.remove();
      replayButton.onclick = replayButton.onpointerdown = replayButton.onkeydown = null;
      replayButton.remove();
      artRetry.onclick = saveRetry.onclick = null; recovery.remove();
      if (canvas.parentNode === mount) mount.removeChild(canvas);
    },
    debugSnapshot() {
      return {
        kind: options.kind,
        assembly: state.assembly ? structuredClone(state.assembly) : null,
        leader: state.leader,
        beatIndex: state.beatIndex,
        wordCompleteAt: state.wordCompleteAt,
        correct: state.correct,
        mistakes: state.mistakes,
        wordsEnded: state.wordsEnded,
        targetTime: state.noteStart + state.beatIndex * 60 / state.roundBpm,
        clockTime: rhythmClock.now(),
        lane: state.currentTask?.item.lanes[state.beatIndex],
        paused: state.paused,
        ended: state.ended,
        stage: state.stage,
        score: state.score,
        combo: state.combo,
        taskIndex: state.taskIndex,
        countdown: state.countdown,
        soundEnabled: state.soundEnabled,
        musicEnabled: state.musicEnabled,
        musicActive: Boolean(music),
        backgroundSrc: musicalWorld?.inspect().backgroundSrc,
        judgement: state.judgement,
        currentTask: state.currentTask ? { type: state.currentTask.type, item: structuredClone(state.currentTask.item), attempts: state.currentTask.attempts,
          pictureDelivery: state.currentTask.picture?.complete && state.currentTask.picture?.naturalWidth ? 'delivered' : 'unavailable' } : null,
        performance: musicalWorld?.inspect(),
        voicePending,
        voiceEndedAt,
        speechQueue: cueQueue.inspect(),
        lastPadEvent: state.lastPadEvent && { ...state.lastPadEvent },
        supportReasons: [...state.supportReasons],
        evidence: structuredClone(state.evidence),
        deliveryAtResponse: deliveryAtResponse(),
        saveError: state.saveError
      };
    }
  };
  options.onEngineReady?.(api);
  return api;
}

export default function Ps1ArcadeGame({
  kind,
  difficulty = "easy",
  sessionSeed = 0, journey = null,
  startLevel = 0,
  resumedCheckpoint = false,
  progressScopeKey = 'default',
  onScoreUpdate,
  onProgressUpdate,
  onComplete,
  onCheckpoint,
  onEngineReady,
  onSessionStart,
  isSoundEnabled = true,
  isMusicEnabled = false
}) {
  const mountRef = useRef(null);
  const soundRef = useRef(isSoundEnabled);
  const musicRef = useRef(isMusicEnabled);
  const handlersRef = useRef({
    onScoreUpdate,
    onProgressUpdate,
    onComplete,
    onCheckpoint,
    onEngineReady, onSessionStart
  });

  useEffect(() => {
    soundRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  useEffect(() => {
    musicRef.current = isMusicEnabled;
  }, [isMusicEnabled]);

  useEffect(() => {
    handlersRef.current = {
      onScoreUpdate,
      onProgressUpdate,
      onComplete,
      onCheckpoint,
      onEngineReady, onSessionStart
    };
  }, [onScoreUpdate, onProgressUpdate, onComplete, onCheckpoint, onEngineReady, onSessionStart]);

  // Mount the engine ONCE per game/difficulty/start. The callback props used to
  // sit in this dependency array, so every score or progress update re-rendered
  // the parent, handed down fresh callback identities, and tore the engine down
  // and rebuilt it — the countdown/"reset over and over" loop. Handlers now go
  // through a ref, so scoring never rebuilds the engine mid-play.
  useEffect(() => {
    if (!mountRef.current) return undefined;
    const engine = startPs1ArcadeGame(mountRef.current, {
      kind,
      difficulty,
      sessionSeed, journey,
      startLevel, resumedCheckpoint, progressScopeKey,
      onScoreUpdate: score => handlersRef.current.onScoreUpdate?.(score),
      onProgressUpdate: (current, total) => handlersRef.current.onProgressUpdate?.(current, total),
      onComplete: (stars, finalScore, total, evidence) => handlersRef.current.onComplete?.(stars, finalScore, total, evidence),
      onCheckpoint: (level, total) => handlersRef.current.onCheckpoint?.(level, total),
      onEngineReady: api => handlersRef.current.onEngineReady?.(api),
      onSessionStart: () => handlersRef.current.onSessionStart?.(),
      getSound: () => soundRef.current,
      getMusic: () => musicRef.current
    });
    return () => engine.destroy();
  }, [kind, difficulty, sessionSeed, startLevel, journey, resumedCheckpoint, progressScopeKey]);

  return (
    <div
      ref={mountRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
        background: "#06101d"
      }}
      aria-label={CONFIG[kind]?.title || "Arcade game"}
    />
  );
}
