import { warmArcadeScene } from '../shared/arcadeSceneWarmup.js';
import { interpolateArcadeMotion } from '../shared/arcadeMotion.js';
import { createArcadeRenderGate } from '../shared/arcadeFramePolicy.js';
import { createLearningDwell, createPausableTasks, LEARNING_PACE } from "../../../../utils/learningPace.js";
import { sentenceGroveChoicePositions, SENTENCE_GROVE_MAP_BOUNDS } from "./sentenceGroveLayout.js";
import { shuffleAnswerPositions } from "../../../../utils/answerPositionShuffle.js";
import "./SentenceGroveWorld.css";
import { createSentenceGroveCanvasSurface } from './starGalleryCanvasSurface.js';
import { createGardenWorld } from '../shared/arcadeGardenWorlds.js';
import { arcadeSurfaceTexture, createGrovePaths } from '../shared/arcadeWorldSurfaces.js';
import { createBlenderLandmarks } from '../shared/arcadeBlenderLandmarks.js';
import { groveVehicleYaw, nearestCuttableTree, moveGroveRover } from "./sentenceGroveContact.js";
import "../shared/arcadeMissionHud.css";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GroveReader } from "./GroveReader.jsx";
import * as THREE from "three";
import {
  playCelebrationFanfare,
  playCorrectChime,
  playSoftBuzz,
  playStarChime,
  playTapSound
} from "../../../../utils/audio/gameSfx.js";
import {
  acceptedRepairAnswers,
  completedSentenceForRepair,
  isAcceptedRepairAnswer,
  starGalleryLadder,
  starGalleryStars,
  starGalleryPicture
} from "../../../../utils/starGalleryRounds.js";
import { cancelSpeech, speak } from "../../../../utils/learnGamesAudio.js";
import { isInteractiveKeyTarget } from "../../../../utils/interactiveEventTarget.js";
import { createRenderer, createScene, createPerspectiveCamera, attachResize, createFrameLoop, attachContextLossGuard, detectQualityTier, applyQualityTier, shadowMapForTier, particleCountForTier, QUALITY_TIERS, disposeRenderer, disposeObject } from "../shared/threeShell.js";
import {
  createPausableFrameTimer,
  neutralizeArcadeInput
} from "../shared/frameTiming.js";
import { isPrimaryActionKey, laneDirectionForKey, verticalDirectionForKey } from "../shared/premiumGameStandard.js";
import { createArcadePremiumRenderPipeline } from "../shared/arcadePremiumRender.js";
import { buildSentenceGroveRounds, commitSentenceGroveRepair, newSentenceGroveEvidence, SENTENCE_GROVE_CONSTRUCT } from "./starGalleryLearning.js";
import { createSentenceGroveCue } from "./starGalleryCue.js";
import { createSentenceGroveStepper } from "./starGalleryStepper.js";
import { SENTENCE_GROVE_CONTENT_VERSION } from "../../../../data/arcadeContentVersions.js";
import { groveStoryChapter, createSentenceGrovePracticeSession, loadSentenceGrovePracticeSession, restoreSentenceGrovePracticeSession,
  saveSentenceGrovePracticeSession, sentenceGroveWorldFitsChapter } from "./starGalleryPracticeSession.js";
import { createSentenceGroveAuthoredWorld } from "./starGalleryAuthoredWorld.js";
import { createGroveRecoveryRollFrame } from "./starGalleryRoverRegistration.js";
import { createGroveSceneryDetails } from "./starGalleryScenery.js";
import { composeGroveCamera } from "./starGalleryCameraComposition.js";
import { grovePlaqueProjectionVisible, layoutGrovePlaques } from "./starGalleryPlaqueLayout.js";

// Scalable console-style architecture note for future learners: pooled meshes
// and allocation-free frame updates preserve responsive input, while the
// quality-tiered renderer supplies modern surface response and image quality.
// Silhouette economy is intentional; visibly flat lighting is not.

const CONFIG = {
  "star-gallery": {
    title: "Sentence Grove",
    ladder: starGalleryLadder,
    stars: starGalleryStars
  }
};

const WORLD_CONFIG = {
  meadow: {
    name: "Meadow Pals",
    sky: "#78c7ff",
    fog: "#90cdf4",
    ground: "#3f9a58",
    ground2: "#75c963",
    road: "#d7bf8e",
    trim: "#6b4931",
    frame: "#f4bc45",
    accent: "#42ffe4",
    accent2: "#ffe45c",
    danger: "#ff5f91",
    vehicle: "#a26835",
    vehicle2: "#1cc7c9",
    costume: "#55b95d"
  },
  dino: {
    name: "Dino Pals",
    sky: "#6e56a8",
    fog: "#7b536b",
    ground: "#3d744f",
    ground2: "#81643d",
    road: "#a76431",
    trim: "#3f2e27",
    frame: "#f0a23a",
    accent: "#55ffe1",
    accent2: "#ff9f45",
    danger: "#ff664d",
    vehicle: "#46a95f",
    vehicle2: "#d27a34",
    costume: "#d98b38"
  },
  moonwood: {
    name: "Moonwood Pals",
    sky: "#17103f",
    fog: "#271c58",
    ground: "#273357",
    ground2: "#49316f",
    road: "#7f69c9",
    trim: "#31204c",
    frame: "#c79cff",
    accent: "#9e7cff",
    accent2: "#7cf5ff",
    danger: "#ff72d6",
    vehicle: "#5b2f7e",
    vehicle2: "#45d7ff",
    costume: "#7c43c8"
  }
};

const DIFFICULTY = {
  easy: { accel: 17, maxSpeed: 15.5, turn: 2.75, friction: 4.7, hazards: 2, hitPenalty: 28, wrongPenalty: 45 },
  medium: { accel: 19, maxSpeed: 17.5, turn: 3.05, friction: 4.4, hazards: 3, hitPenalty: 38, wrongPenalty: 58 },
  hard: { accel: 21, maxSpeed: 19.5, turn: 3.35, friction: 4.15, hazards: 4, hitPenalty: 50, wrongPenalty: 72 }
};

const MAP_BOUNDS = SENTENCE_GROVE_MAP_BOUNDS;
const WORLD_PLACEMENT = {
  meadow: {
    start: [0, 66],
    yaw: Math.PI,
    frame: [0, 78],
    hazards: [
      { cx: -42, cz: -14, rx: 18, rz: 12, speed: 0.42, phase: 0.1 },
      { cx: 46, cz: 16, rx: 20, rz: 14, speed: 0.5, phase: 2.5 },
      { cx: -70, cz: 48, rx: 12, rz: 10, speed: 0.58, phase: 4.1 },
      { cx: 70, cz: -50, rx: 14, rz: 12, speed: 0.64, phase: 1.3 }
    ]
  },
  dino: {
    start: [0, 66],
    yaw: Math.PI,
    frame: [0, 78],
    hazards: [
      { cx: -38, cz: -8, rx: 24, rz: 14, speed: 0.48, phase: 0.8 },
      { cx: 46, cz: -24, rx: 22, rz: 18, speed: 0.58, phase: 2.2 },
      { cx: -72, cz: 34, rx: 16, rz: 13, speed: 0.68, phase: 4.4 },
      { cx: 74, cz: 50, rx: 18, rz: 11, speed: 0.72, phase: 1.4 }
    ]
  },
  moonwood: {
    start: [0, 66],
    yaw: Math.PI,
    frame: [0, 78],
    hazards: [
      { cx: -42, cz: -6, rx: 24, rz: 15, speed: 0.42, phase: 0.3 },
      { cx: 42, cz: -8, rx: 20, rz: 20, speed: 0.52, phase: 2.8 },
      { cx: -76, cz: 40, rx: 14, rz: 12, speed: 0.68, phase: 4.6 },
      { cx: 76, cz: 44, rx: 16, rz: 12, speed: 0.72, phase: 1.1 }
    ]
  }
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function easeOut(value) {
  return 1 - Math.pow(1 - clamp(value, 0, 1), 3);
}

function soundAllowed(options) {
  return options.getSound ? options.getSound() : options.isSoundEnabled;
}

function playSfx(options, fn) {
  if (!soundAllowed(options)) return;
  try {
    fn();
  } catch {
    // Sound is polish, never a gameplay dependency.
  }
}

function material(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0.04,
    envMapIntensity: 0.82,
    dithering: true,
    ...extra
  });
}

function emissiveMaterial(color, intensity = 0.7) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.62,
    metalness: 0.08,
    envMapIntensity: 0.88,
    dithering: true
  });
}

function repairForState(state) {
  return state.level?.items[state.itemIndex]?.repairs[0] || null;
}

function themeFor(state) {
  return WORLD_CONFIG[state.level?.world || "meadow"] || WORLD_CONFIG.meadow;
}

function placementFor(state) {
  return WORLD_PLACEMENT[state.level?.world || "meadow"] || WORLD_PLACEMENT.meadow;
}

function settingsFor(state) {
  return DIFFICULTY[state.level?.difficulty || state.difficulty] || DIFFICULTY.easy;
}

function distance2(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

function mapWidth(bounds = MAP_BOUNDS) {
  return bounds.maxX - bounds.minX;
}

function mapDepth(bounds = MAP_BOUNDS) {
  return bounds.maxZ - bounds.minZ;
}

function clampPointToBounds(point, bounds = MAP_BOUNDS, pad = 2.8) {
  return {
    x: clamp(point.x, bounds.minX + pad, bounds.maxX - pad),
    z: clamp(point.z, bounds.minZ + pad, bounds.maxZ - pad)
  };
}

function seededOffset(seed, scale = 1) {
  return Math.sin(seed * 12.9898 + 78.233) * scale;
}

function makeCollectibleTexture(label, theme) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024; canvas.height = 384;
  const ctx = canvas.getContext("2d"), text = String(label);
  let size = 230;
  const font = () => { ctx.font = `800 ${size}px Nunito, Trebuchet MS, sans-serif`; };
  font(); let metrics = ctx.measureText(text);
  // Size a sentence mark against the same question-mark baseline. Scaling
  // a full stop to cap height turns the punctuation into a large disc.
  const punctuation = /^[.!?]$/.test(text);
  if (punctuation) {
    const cap=ctx.measureText('?').actualBoundingBoxAscent;
    if(cap>0) size*=202/cap;
    font(); metrics=ctx.measureText(text);
  }
  const left = metrics.actualBoundingBoxLeft, right = metrics.actualBoundingBoxRight;
  canvas.width = punctuation ? 384 : Math.ceil(Math.max(256, left + right + 140));
  font(); metrics = ctx.measureText(text);
  const paper = ctx.createLinearGradient(0, 20, 0, 360);
  paper.addColorStop(0, "#fffcee"); paper.addColorStop(1, "#e8d7a5");
  ctx.fillStyle = "#49613b"; ctx.beginPath(); ctx.roundRect(8, 24, canvas.width - 16, 350, 38); ctx.fill();
  ctx.fillStyle = paper; ctx.beginPath(); ctx.roundRect(14, 10, canvas.width - 28, 340, 34); ctx.fill();
  ctx.strokeStyle = theme.trim; ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = "#a7945f";
  for (const x of [36, canvas.width - 36]) for (const y of [50, 310]) {
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#18263e";
  ctx.fillText(text, (canvas.width - left - right) / 2 + left,
    punctuation ? 278 : 192 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.needsUpdate = true;
  texture.userData.plaque = { aspect: canvas.width / canvas.height,
    glyphFraction: (punctuation ? 202 : metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent) / canvas.height };
  return texture;
}

function makeGround(theme, world) {
  const geometry = new THREE.PlaneGeometry(mapWidth() + 20, mapDepth() + 20, 58, 46);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.getAttribute("position");
  const seed = world === "dino" ? 4.3 : world === "moonwood" ? 8.6 : 1.2;
  const base = new THREE.Color(theme.ground);
  const ridge = new THREE.Color(theme.ground2);
  const shadow = new THREE.Color(world === "dino" ? "#29422f" : world === "moonwood" ? "#171b38" : "#23633c");
  const colors = [];
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const ripple = Math.sin(x * 0.13 + seed) * Math.cos(z * 0.11 - seed) * 0.86 + Math.sin((x + z) * 0.045) * 0.34;
    position.setY(i, -0.02);
    const light = clamp(0.44 + ripple * 0.16 + Math.sin(x * 0.04 - z * 0.035 + seed) * 0.18, 0, 1);
    const color = base.clone().lerp(light > 0.52 ? ridge : shadow, Math.abs(light - 0.52) * 1.45);
    color.lerp(new THREE.Color("#ffffff"), .7);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, material("#ffffff", { vertexColors: true, map: arcadeSurfaceTexture("grass", world) }));
  ground.receiveShadow = true;
  return ground;
}

function makeCloud(theme, scale = 1) {
  const group = new THREE.Group();
  const cloudMat = material("#f7fbff", { transparent: true, opacity: 0.72, roughness: 0.95 });
  const shadeMat = material(theme.fog, { transparent: true, opacity: 0.32, roughness: 0.95 });
  const puffs = [
    [-1.5, 0, 0, 1.15], [-0.45, 0.18, 0.18, 1.38], [0.82, 0.06, -0.08, 1.18], [1.75, -0.08, 0.08, 0.82]
  ];
  for (const [x, y, z, puffScale] of puffs) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(scale * puffScale, 0), cloudMat);
    puff.position.set(x * scale, y * scale, z * scale);
    puff.scale.y = 0.46;
    group.add(puff);
  }
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.3 * scale, 0.18 * scale, 1.0 * scale), shadeMat);
  base.position.y = -0.4 * scale;
  group.add(base);
  group.userData.motion = "cloud";
  group.userData.origin = new THREE.Vector3();
  group.userData.speed = 0.04 + scale * 0.01;
  return group;
}

function makeAtmosphere(theme, world, actors = []) {
  const group = new THREE.Group();
  const sunColor = world === "moonwood" ? theme.accent2 : "#fff2a6";
  const sun = new THREE.Mesh(new THREE.IcosahedronGeometry(world === "moonwood" ? 4.2 : 3.3, 1), emissiveMaterial(sunColor, 1.0));
  sun.position.set(world === "moonwood" ? -38 : 42, world === "moonwood" ? 27 : 32, -70);
  sun.userData.motion = "sun";
  group.add(sun);
  actors.push(sun);

  const cloudPositions = [
    [-52, 28, -56, 2.6], [-14, 34, -67, 1.8], [38, 27, -58, 2.2], [66, 24, -28, 1.5], [-65, 22, 18, 1.7]
  ];
  for (const [x, y, z, scale] of cloudPositions) {
    const cloud = makeCloud(theme, scale);
    cloud.position.set(x, y, z);
    cloud.userData.origin.copy(cloud.position);
    group.add(cloud);
    actors.push(cloud);
  }
  return group;
}

function makeRidge(theme, world) {
  const group = new THREE.Group();
  const ridgeMat = material(world === "moonwood" ? "#181633" : world === "dino" ? "#493f37" : "#557071");
  const snowMat = material(world === "dino" ? theme.danger : world === "moonwood" ? theme.accent2 : "#c8f0ff");
  const points = [
    // Leave two openings in the ridge for the orchard greenhouses.
    [-126, -88, 9.0, 19.5], [-104, -94, 12.0, 27.0], [-74, -96, 9.2, 21.0],
    [0, -96, 10.0, 22.8], [82, -92, 9.6, 21.0], [124, -84, 10.4, 23.6],
    [-130, -22, 8.6, 18.2], [130, -18, 10.8, 23.4], [-126, 48, 8.8, 18.6], [126, 54, 11.2, 24.2],
    [-112, 96, 9.4, 20.2], [-66, 103, 11.4, 25.0], [-18, 100, 9.0, 20.0], [34, 103, 11.0, 24.0],
    [82, 98, 10.2, 22.5], [124, 90, 9.0, 20.8]
  ];
  for (const [x, z, radius, height] of points) {
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 5), ridgeMat);
    mountain.position.set(x, height / 2 - 0.7, z);
    mountain.rotation.y = (x + z) * 0.07;
    mountain.castShadow = true;
    mountain.receiveShadow = true;
    group.add(mountain);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.42, height * 0.22, 5), snowMat);
    cap.position.set(x, height - 0.7, z);
    cap.rotation.y = mountain.rotation.y + Math.PI / 5;
    cap.castShadow = true;
    group.add(cap);
  }
  return group;
}

function makeTree(theme, scale = 1) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 2.1 * scale, 5),
    material("#684027")
  );
  trunk.position.y = 1.05 * scale;
  trunk.castShadow = true;
  group.add(trunk);
  for (let i = 0; i < 3; i += 1) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry((1.35 - i * 0.2) * scale, 1.6 * scale, 5),
      material(i % 2 ? theme.ground2 : theme.ground)
    );
    cone.position.y = (2.0 + i * 0.82) * scale;
    cone.castShadow = true;
    group.add(cone);
  }
  group.userData.motion = "sway";
  group.userData.sway = 0.01 + scale * 0.008;
  return group;
}

function makeRock(world, scale = 1) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(scale, 0),
    material(world === "dino" ? "#68594d" : "#687487")
  );
  rock.scale.y = 0.62;
  rock.castShadow = true;
  rock.receiveShadow = true;
  return rock;
}

function makeCrystal(theme, scale = 1) {
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(scale, 0), emissiveMaterial(theme.accent, 0.55));
  crystal.scale.y = 1.65;
  crystal.position.y = scale * 1.3;
  crystal.castShadow = true;
  crystal.userData.motion = "crystal";
  return crystal;
}

function makeMushroom(theme, scale = 1) {
  const group = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 0.9 * scale, 6), material("#e6d5bb"));
  stem.position.y = 0.45 * scale;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.72 * scale, 0.52 * scale, 8), emissiveMaterial(theme.danger, 0.25));
  cap.position.y = 1.03 * scale;
  cap.rotation.y = Math.PI / 8;
  group.add(stem, cap);
  group.userData.motion = "pulse";
  group.userData.baseScale = scale;
  return group;
}

function makeGroundDetail(theme, world, scale = 1) {
  const group = new THREE.Group();
  const leafMat = material(world === "dino" ? "#426f3c" : world === "moonwood" ? "#31456d" : "#4f9a4d");
  const tipMat = emissiveMaterial(world === "moonwood" ? theme.accent2 : theme.accent, world === "moonwood" ? 0.28 : 0.16);
  for (let i = 0; i < 4; i += 1) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, (0.85 + i * 0.12) * scale, 4), leafMat);
    blade.position.set((i - 1.5) * 0.22 * scale, (0.38 + i * 0.03) * scale, Math.sin(i) * 0.16 * scale);
    blade.rotation.z = (i - 1.5) * 0.28;
    blade.rotation.x = -0.18 + i * 0.08;
    blade.castShadow = true;
    group.add(blade);
  }
  if (world !== "dino") {
    for (let i = 0; i < 2; i += 1) {
      const bloom = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 * scale, 0), tipMat);
      bloom.position.set((i ? 0.34 : -0.28) * scale, 0.78 * scale, (i ? -0.2 : 0.18) * scale);
      group.add(bloom);
    }
  }
  group.userData.motion = "sway";
  group.userData.sway = 0.018 + scale * 0.01;
  return group;
}

function makeVolcano(theme) {
  const group = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(5.2, 7.2, 7, 1, true), material("#3f312f"));
  cone.position.y = 3.6;
  cone.castShadow = true;
  const lava = new THREE.Mesh(new THREE.ConeGeometry(2.1, 7.4, 7, 1, true), emissiveMaterial(theme.danger, 0.72));
  lava.position.y = 3.62;
  lava.scale.x = 0.55;
  lava.scale.z = 0.55;
  const plume = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.5, 0),
    material("#6a5865", { transparent: true, opacity: 0.58 })
  );
  plume.position.y = 8.0;
  group.add(cone, lava, plume);
  group.userData.motion = "volcano";
  group.userData.lava = lava;
  group.userData.plume = plume;
  return group;
}

function makeWindmill(theme) {
  const group = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.05, 7.2, 5), material("#d8c18f"));
  tower.position.y = 3.6;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.0, 5), material(theme.trim));
  cap.position.y = 7.7;
  const hub = new THREE.Group();
  const hubCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 8), emissiveMaterial(theme.accent2, 0.45));
  hubCore.rotation.x = Math.PI / 2;
  hub.add(hubCore);
  for (let i = 0; i < 4; i += 1) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.3, 0.12), material("#f0e0aa"));
    blade.position.y = 1.2;
    blade.rotation.z = (i * Math.PI) / 2;
    hub.add(blade);
  }
  hub.position.set(0, 7.3, -0.72);
  hub.userData.motion = "windmill";
  group.add(tower, cap, hub);
  group.userData.actor = hub;
  group.traverse(child => {
    child.castShadow = true;
  });
  return group;
}

function makeRibArch() {
  const group = new THREE.Group();
  const boneMat = material("#d8d0bd");
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 5.0 - i * 0.45, 6), boneMat);
      rib.position.set(side * (1.4 + i * 0.82), 2.3 - i * 0.16, 0);
      rib.rotation.z = side * (0.58 + i * 0.12);
      rib.castShadow = true;
      group.add(rib);
    }
  }
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 6.0, 6), boneMat);
  spine.position.y = 4.8;
  spine.rotation.z = Math.PI / 2;
  spine.castShadow = true;
  group.add(spine);
  return group;
}

function makeMoonTower(theme) {
  const group = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.45, 8.2, 6), material(theme.trim));
  tower.position.y = 4.1;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2.5, 6), material("#3c1d62"));
  roof.position.y = 9.45;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), emissiveMaterial(theme.accent2, 0.95));
  gem.position.y = 11.05;
  gem.userData.motion = "crystal";
  group.add(tower, roof, gem);
  group.userData.actor = gem;
  group.traverse(child => {
    child.castShadow = true;
  });
  return group;
}

function addScenery(root, theme, world, actors = []) {
  root.add(makeRidge(theme, world));
  root.add(makeAtmosphere(theme, world, actors));

  const treePositions = [
    [-108, -72, 1.35], [-92, 34, 1.2], [-76, 70, 1.0], [-38, 82, 0.9],
    [42, 80, 1.1], [92, 58, 1.3], [108, -54, 1.4], [-112, -6, 1.0],
    [-72, -78, 0.95], [68, -80, 1.1], [110, 4, 0.95], [-14, -82, 0.82],
    [6, 78, 0.72], [68, 72, 0.86], [-84, -12, 0.86]
  ];
  for (const [x, z, scale] of treePositions) {
    const prop = world === "moonwood" && Math.abs(x) % 2 ? makeMushroom(theme, scale * 1.7) : makeTree(theme, scale);
    prop.position.set(x, 0, z);
    root.add(prop);
    actors.push(prop);
  }

  for (let i = 0; i < 74; i += 1) {
    const row = Math.floor(i / 10);
    const col = i % 10;
    const x = MAP_BOUNDS.minX + 18 + col * 23.2 + seededOffset(i + row * 3, 5.8);
    const z = MAP_BOUNDS.minZ + 14 + row * 23.8 + seededOffset(i + col * 5, 6.2);
    if (Math.abs(x) < 18 && z > 48) continue;
    const scale = 0.62 + ((i * 17) % 7) * 0.085;
    const prop = world === "moonwood" && i % 4 === 0 ? makeMushroom(theme, scale * 1.7) : makeTree(theme, scale);
    prop.position.set(x, 0, z);
    prop.rotation.y = (i * 0.71) % Math.PI;
    root.add(prop);
    actors.push(prop);
  }

  const rockPositions = [[-96, -48], [-56, -62], [-17, -48], [32, -58], [88, -40], [-5, 28], [64, 28], [-88, 18], [18, -12], [42, -5], [-104, 58], [102, 58]];
  for (const [x, z] of rockPositions) {
    const prop = world === "moonwood" ? makeCrystal(theme, 0.55) : makeRock(world, 0.78);
    prop.position.set(x, 0, z);
    prop.rotation.y = (x + z) * 0.11;
    root.add(prop);
    actors.push(prop);
  }

  for (let i = 0; i < 52; i += 1) {
    const x = MAP_BOUNDS.minX + 12 + ((i * 31) % 220) + seededOffset(i * 3 + 19, 4.8);
    const z = MAP_BOUNDS.minZ + 10 + ((i * 47) % 164) + seededOffset(i * 5 + 11, 4.6);
    if (Math.abs(x) < 22 && z > 46) continue;
    const detail = makeGroundDetail(theme, world, 0.72 + ((i * 13) % 5) * 0.13);
    detail.position.set(x, 0.02, z);
    detail.rotation.y = (i * 0.83) % Math.PI;
    root.add(detail);
    actors.push(detail);
  }

  if (world === "meadow") {
    const windmill = makeWindmill(theme);
    windmill.position.set(76, 0, 74);
    windmill.rotation.y = -0.4;
    root.add(windmill);
    actors.push(windmill.userData.actor);
  }

  if (world === "dino") {
    const volcano = makeVolcano(theme);
    volcano.position.set(96, 0, -78);
    volcano.scale.setScalar(1.35);
    root.add(volcano);
    actors.push(volcano);
    const ribs = makeRibArch(theme);
    ribs.position.set(-82, 0, -58);
    ribs.rotation.y = 0.72;
    root.add(ribs);
  }

  if (world === "moonwood") {
    const arch = new THREE.Group();
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.5, 0.8), material(theme.trim));
    const right = left.clone();
    left.position.set(-2.4, 2.75, 0);
    right.position.set(2.4, 2.75, 0);
    const top = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.27, 5, 12, Math.PI), emissiveMaterial(theme.accent, 0.28));
    top.rotation.z = Math.PI;
    top.position.y = 5.35;
    arch.add(left, right, top);
    arch.position.set(0, 0, -82);
    arch.scale.setScalar(1.6);
    root.add(arch);
    const tower = makeMoonTower(theme);
    tower.position.set(86, 0, 70);
    tower.rotation.y = -0.55;
    root.add(tower);
    actors.push(tower.userData.actor);
  }
}

function makeCourse(root, theme) {
  const bounds = { ...MAP_BOUNDS };
  const railMat = emissiveMaterial(theme.accent, 0.2);
  const postMat = material(theme.trim);
  const addFencePost = (x, z, angle) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.15, 0.34), postMat);
    post.position.set(x, 0.58, z);
    post.castShadow = true;
    root.add(post);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 5.2), railMat);
    rail.position.set(x, 0.96, z);
    rail.rotation.y = angle;
    rail.castShadow = true;
    root.add(rail);
  };
  for (let x = bounds.minX; x <= bounds.maxX; x += 8) {
    addFencePost(x, bounds.minZ, Math.PI / 2);
    addFencePost(x, bounds.maxZ, Math.PI / 2);
  }
  for (let z = bounds.minZ; z <= bounds.maxZ; z += 8) {
    addFencePost(bounds.minX, z, 0);
    addFencePost(bounds.maxX, z, 0);
  }
  return { bounds };
}

function makeStartCamp(theme, world) {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 0.08, 18),
    material(theme.road, { roughness: 0.9, metalness: 0.02, transparent: true, opacity: 0.64 })
  );
  pad.scale.set(7.8, 1, 4.2);
  pad.receiveShadow = true;
  group.add(pad);

  const postMat = material(theme.trim);
  const lampMat = emissiveMaterial(world === "moonwood" ? theme.accent2 : theme.frame, 0.88);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 5), postMat);
    post.position.set(side * 4.9, 1.2, -1.8);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.18), postMat);
    cross.position.set(side * 4.55, 2.34, -1.8);
    cross.rotation.z = side * 0.12;
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), lampMat);
    lantern.position.set(side * 4.05, 2.06, -1.8);
    lantern.userData.motion = "crystal";
    group.add(post, cross, lantern);
    group.userData.actor = lantern;
  }

  const crateMat = material(world === "dino" ? "#6b4630" : "#8b5a35");
  for (const [x, z, sx, sz] of [[-3.25, 1.65, 1.25, 0.9], [3.3, 1.45, 1.05, 1.1], [-4.15, 0.15, 0.78, 0.72]]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.72, sz), crateMat);
    crate.position.set(x, 0.4, z);
    crate.rotation.y = seededOffset(x + z, 0.3);
    crate.castShadow = true;
    group.add(crate);
  }

  const toolHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.9, 5), material("#6f4226"));
  toolHandle.position.set(2.1, 0.95, 2.5);
  toolHandle.rotation.z = -0.58;
  const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.2, 0.18), emissiveMaterial(theme.accent2, 0.22));
  axeHead.position.set(2.58, 1.54, 2.5);
  axeHead.rotation.z = -0.58;
  group.add(toolHandle, axeHead);

  group.traverse(child => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  return group;
}

function makeFrame(theme, pose) {
  const group = new THREE.Group();
  const wood = material(theme.trim);
  const glow = emissiveMaterial(theme.frame, 0.45);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.9, 0.92), wood);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.9, 0.92), wood);
  const top = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.82, 0.9), wood);
  const leftBrace = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.0, 0.54), wood);
  const rightBrace = leftBrace.clone();
  left.position.set(-5.0, 2.45, 0);
  right.position.set(5.0, 2.45, 0);
  top.position.set(0, 5.0, 0);
  leftBrace.position.set(-3.55, 3.65, 0);
  rightBrace.position.set(3.55, 3.65, 0);
  leftBrace.rotation.z = -0.58;
  rightBrace.rotation.z = 0.58;
  const floorGlow = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 2.05), glow);
  floorGlow.position.set(0, 0.08, 0);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 2.45),
    new THREE.MeshStandardMaterial({
      color: theme.frame,
      emissive: theme.frame,
      emissiveIntensity: 0.38,
      roughness: 0.7,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      flatShading: true
    })
  );
  panel.position.set(0, 3.2, -0.12);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), emissiveMaterial(theme.accent2, 0.9));
  beacon.position.set(0, 5.95, 0);
  group.add(left, right, top, leftBrace, rightBrace, floorGlow, panel, beacon);
  group.position.set(pose.x, 0, pose.z);
  group.rotation.y = pose.yaw;
  group.traverse(child => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  group.userData.beacon = beacon;
  group.userData.panel = panel;
  group.userData.floorGlow = floorGlow;
  return group;
}

function makeVehicle(theme, world) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.82, 3.05), material(theme.vehicle));
  body.position.y = 0.72;
  body.castShadow = true;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.24, 1.75, 4), material(theme.vehicle2));
  nose.position.set(0, 0.85, -1.55);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.y = Math.PI / 4;
  nose.castShadow = true;
  group.add(body, nose);

  const wheelMat = emissiveMaterial(theme.vehicle2, 0.22);
  const wheels = [];
  for (const x of [-1.42, 1.42]) {
    for (const z of [-1.05, 1.05]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 8), wheelMat);
      wheel.position.set(x, 0.42, z);
      wheel.rotation.z = Math.PI / 2;
      wheel.castShadow = true;
      wheels.push(wheel);
      group.add(wheel);
    }
  }

  if (world === "meadow") {
    const bonnet = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 1.35), material("#c47d2d"));
    bonnet.position.set(0, 1.0, -0.92);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.25, 6), material("#30251f"));
    chimney.position.set(-0.62, 1.75, -1.25);
    const rollBar = createGroveRecoveryRollFrame(THREE, material(theme.trim));
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 1.12), material("#8d5d33"));
    crate.position.set(0, 0.93, 1.38);
    for (const wheel of wheels) {
      if (wheel.position.z > 0) wheel.scale.setScalar(1.34);
    }
    group.add(bonnet, chimney, rollBar, crate);
  }

  if (world === "dino") {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.3, 6), material(theme.vehicle2));
    tail.position.set(0, 0.82, 1.95);
    tail.rotation.x = -Math.PI / 2;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 1.25, 6), material(theme.vehicle));
    neck.position.set(0, 1.45, -1.6);
    neck.rotation.x = 0.42;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), material(theme.vehicle2));
    head.position.set(0, 1.92, -2.22);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.44), material(theme.accent2));
    jaw.position.set(0, 1.72, -2.55);
    for (const x of [-0.74, 0.74]) {
      for (const z of [-0.55, 0.76]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.72, 5), material("#345334"));
        leg.position.set(x, 0.5, z);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.7), material(theme.accent2));
        foot.position.set(x, 0.13, z - 0.12);
        group.add(leg, foot);
      }
    }
    group.add(tail, neck, head, jaw);
  }

  if (world === "moonwood") {
    const prow = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.35, 5), emissiveMaterial(theme.accent2, 0.28));
    prow.position.set(0, 0.92, -2.1);
    prow.rotation.x = Math.PI / 2;
    const lanternMat = emissiveMaterial(theme.frame, 0.8);
    for (const x of [-1.34, 1.34]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 5), material("#8b5a35"));
      arm.position.set(x, 1.18, -0.15);
      arm.rotation.z = Math.PI / 2;
      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lanternMat);
      lantern.position.set(x * 1.28, 1.18, -0.15);
      group.add(arm, lantern);
    }
    group.add(prow);
  }

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 0.9, 6), material(theme.costume));
  torso.position.set(0, 1.55, 0.35);
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), material("#8c5632"));
  head.position.set(0, 2.26, 0.34);
  const hat = new THREE.Mesh(
    world === "moonwood" ? new THREE.ConeGeometry(0.64, 0.92, 6) : new THREE.ConeGeometry(0.54, 0.58, 5),
    material(world === "moonwood" ? "#4d217c" : theme.costume)
  );
  hat.position.set(0, world === "moonwood" ? 2.95 : 2.7, 0.34);
  for (const mesh of [torso, head, hat]) mesh.userData.groveFallbackDriver = true;
  // The recovery vehicle has a real visible cushion, so a failed original
  // model still supplies geometry for the registered seating attachment.
  const seatMaterial = material("#18263E"); seatMaterial.name = 'Seat';
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, .18, .8), seatMaterial);
  seat.name = 'drawn-recovery-rover-cushion'; seat.userData.groveFallbackSeat = true;
  seat.position.set(0, 1.17, .35); group.add(seat);
  group.add(torso, head, hat);

  if (world === "dino") {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.74, 5), material(theme.accent2));
    crest.position.set(0, 1.55, -1.95);
    crest.rotation.x = -Math.PI / 2;
    group.add(crest);
  }
  if (world === "moonwood") {
    const broom = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 3.6, 6), material("#8b5a35"));
    broom.position.set(0, 0.45, 1.6);
    broom.rotation.x = Math.PI / 2;
    const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 6), material(theme.frame));
    bristles.position.set(0, 0.45, 3.48);
    bristles.rotation.x = Math.PI / 2;
    group.add(broom, bristles);
  }

  group.userData = { wheels };
  group.traverse(child => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  return group;
}

function groveGroundContact() {
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#151021b8');grad.addColorStop(.48,'#15102188');grad.addColorStop(1,'#15102100');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(5,6.1),mat);
  mesh.rotation.x=-Math.PI/2;
  mesh.renderOrder=1;
  return mesh;
}

function makeToken(label, isCorrect, answer, theme, position) {
  const group = new THREE.Group();
  const labelString = String(label);
  const faceWidth = labelString.length <= 1 ? 3.0 : labelString.length <= 3 ? 3.55 : labelString.length <= 7 ? 4.35 : 5.1;
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 7), material("#6f4226"));
  stump.position.y = 0.17;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 3.05, 7), material("#784b2b"));
  trunk.position.y = 1.68;
  // Every tree renders identically — correctness is only revealed after the player cuts.
  const cutMark = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.18, 0.08), emissiveMaterial(theme.accent, 0.42));
  cutMark.position.set(0, 1.06, -0.42);
  cutMark.rotation.z = -0.3;
  const foliageMat = material(theme.ground, { emissive: new THREE.Color(theme.ground), emissiveIntensity: 0.02 });
  const lower = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.85, 6), foliageMat);
  lower.position.y = 3.0;
  const mid = new THREE.Mesh(new THREE.ConeGeometry(1.28, 1.7, 6), foliageMat);
  mid.position.y = 3.92;
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.94, 1.38, 6), foliageMat);
  top.position.y = 4.72;
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.35, 16),
    new THREE.MeshBasicMaterial({ color: "#02050a", transparent: true, opacity: 0.32, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.035;
  for (let i = 0; i < 5; i += 1) {
    const root = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 1.18), material("#5f381f"));
    root.position.set(Math.sin(i * 1.26) * 0.36, 0.18, Math.cos(i * 1.26) * 0.48);
    root.rotation.y = i * 1.26;
    root.castShadow = true;
    group.add(root);
  }
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(faceWidth, 1.24, 0.16),
    material("#f5f8ff", { roughness: 0.62, metalness: 0.02, transparent: true, opacity: 0.94 })
  );
  face.position.set(0, 2.24, -0.78);
  const signRail = new THREE.Mesh(new THREE.BoxGeometry(faceWidth + 0.28, 0.16, 0.22), emissiveMaterial(theme.accent, 0.28));
  signRail.position.set(0, 2.94, -0.75);
  const signBottom = signRail.clone();
  signBottom.position.y = 1.52;
  const leftPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.72, 5), material(theme.trim));
  leftPeg.position.set(-faceWidth * 0.43, 2.22, -0.9);
  leftPeg.rotation.x = Math.PI / 2;
  const rightPeg = leftPeg.clone();
  rightPeg.position.x = faceWidth * 0.43;
  const texture = makeCollectibleTexture(label, theme);
  const labelMesh = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      toneMapped: false
    })
  );
  const labelWidth = labelString.length <= 1 ? 2.78 : labelString.length <= 2 ? 3.18 : labelString.length <= 4 ? 4.05 : labelString.length <= 7 ? 4.85 : 5.65;
  const labelHeight = labelWidth * 1.7 * 0.375;
  labelMesh.scale.set(labelHeight * texture.userData.plaque.aspect, labelHeight, 1);
  labelMesh.position.set(0, 3.0, -1.1);
  labelMesh.renderOrder = 10;
  // Readable papers can be shifted from their actual tree anchor. Sprite's
  // anchor-only culling sphere cannot represent that offset screen rectangle.
  labelMesh.frustumCulled = false;
  const plaqueLeader = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineBasicMaterial({ color: '#684830', depthTest: false, depthWrite: false }));
  plaqueLeader.renderOrder = 9; plaqueLeader.visible = false;
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), emissiveMaterial(theme.accent, 0.72));
  beacon.position.y = 5.68;
  const glow = new THREE.PointLight(theme.accent, 0.78, 12, 2.2);
  glow.position.y = 3.5;
  group.add(shadow, stump, trunk, cutMark, lower, mid, top, face, signRail, signBottom, leftPeg, rightPeg, labelMesh, plaqueLeader, beacon, glow);
  group.position.set(position[0], 0, position[1]);
  group.rotation.y = seededOffset(position[0] + position[1], Math.PI);
  group.traverse(child => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  return {
    label,
    plaqueLeader,
    isCorrect,
    answer,
    group,
    labelMesh,
    baseScale: labelMesh.scale.clone(),
    beacon,
    treeFallback: [stump, trunk, lower, mid, top],
    glow,
    cutMark,
    signRail,
    home: group.position.clone(),
    trunk,
    face,
    cooldown: 0,
    collected: false,
    smashed: false,
    smashLife: 0,
    smashMax: 0.7,
    bump: 0
  };
}

function makeHazard(theme, index) {
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.88, 0), emissiveMaterial(index % 2 ? theme.danger : theme.accent, 0.62));
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.08, 5, 12),
    material("#f5f8ff", { emissive: new THREE.Color(theme.danger), emissiveIntensity: 0.18 })
  );
  ring.rotation.x = Math.PI / 2;
  const wingMat = material(theme.trim);
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.42), wingMat);
  const rightWing = leftWing.clone();
  leftWing.position.set(-0.9, 0, 0);
  rightWing.position.set(0.9, 0, 0);
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.82, 5), emissiveMaterial(theme.danger, 0.5));
  spike.position.set(0, 0, -0.88);
  spike.rotation.x = Math.PI / 2;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.12), emissiveMaterial("#ffffff", 0.42));
  visor.position.set(0, 0.18, -0.66);
  group.add(core, ring, leftWing, rightWing, spike, visor);
  group.userData = { core, ring };
  group.traverse(child => {
    child.castShadow = true;
  });
  return group;
}

function makeTrailParticle(theme) {
  const mesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: 0.55, depthWrite: false })
  );
  mesh.visible = false;
  mesh.userData = { life: 0, maxLife: 1 };
  return mesh;
}

const CLEARINGS = ['Apple Hill','Birch Bend','Bee Meadow','Fern Glen','Rock Pool','Palm Walk','Moss Hill','Star Pond','Moon Field','Owl Wood'];

function createHud() {
  const overlay = document.createElement("div");
  overlay.style.cssText = [
    "position:absolute",
    "inset:0",
    "pointer-events:none",
    "font-family:Trebuchet MS,Arial Rounded MT Bold,system-ui,sans-serif",
    "color:white",
    "text-shadow:0 2px 0 rgba(0,0,0,.9),0 0 12px rgba(0,0,0,.8)"
  ].join(";");
  overlay.classList.add("sg-game-hud");
  overlay.innerHTML = `
    <div data-role="panel-left" style="position:absolute;left:16px;top:12px;width:218px;padding:12px 16px;background:rgba(3,7,18,.76);border:2px solid rgba(146,157,175,.6);clip-path:polygon(9% 0,100% 0,100% 76%,90% 100%,0 100%,0 18%);">
      <div data-role="title" style="font-size:22px;font-weight:900;color:#CCD5F4;">Sentence Grove</div>
      <div data-role="room" style="margin-top:4px;font-size:13px;font-weight:800;"></div>
    </div>
    <div data-role="prompt-panel" style="position:absolute;left:50%;top:82px;transform:translateX(-50%);width:min(560px,62vw);padding:10px 16px 12px;background:rgba(3,7,18,.84);border:2px solid rgba(255,226,92,.72);clip-path:polygon(5% 0,96% 0,100% 26%,94% 100%,5% 100%,0 70%,0 18%);text-align:center;pointer-events:auto;box-shadow:0 14px 34px rgba(0,0,0,.3);">
      <div data-role="prompt" data-child-instruction style="font-size:clamp(18px,2.2vw,24px);font-weight:900;color:#ffe45c;line-height:1.12;text-wrap:balance;"></div>
      <div data-role="picture" style="display:flex;justify-content:center;align-items:center;height:52px;margin:3px auto 0;"><img data-role="picture-image" alt="" style="display:block;max-width:104px;max-height:52px;object-fit:contain;filter:drop-shadow(0 5px 8px rgba(0,0,0,.38));" /></div>
      <div data-role="display" data-repair-sentence style="margin-top:6px;font-size:clamp(24px,3.2vw,36px);font-weight:900;line-height:1.12;overflow-wrap:anywhere;text-wrap:balance;"></div>
      <button data-role="replay" type="button" aria-label="Hear the sentence again" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:220px;min-height:56px;margin-top:12px;padding:10px 18px;border:2px solid rgba(146,157,175,.78);border-radius:12px;background:linear-gradient(180deg,rgba(52,84,200,.96),rgba(40,68,169,.96));color:#FFFFFF;font-family:inherit;font-size:16px;font-weight:900;line-height:1.1;letter-spacing:.02em;text-shadow:0 2px 0 rgba(0,0,0,.8);box-shadow:0 5px 0 rgba(0,0,0,.45);cursor:pointer;touch-action:none;">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4 6 8H3v8h3l5 4V4Z"/><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></svg>
        <span data-role="replay-label">Hear sentence again</span>
      </button>
    </div>
    <div data-role="panel-right" style="position:absolute;right:16px;top:12px;width:205px;padding:12px 16px;background:rgba(3,7,18,.78);border:2px solid rgba(255,226,92,.6);clip-path:polygon(0 0,90% 0,100% 22%,100% 100%,8% 100%,0 78%);text-align:right;">
      <div data-role="score" style="font-size:22px;font-weight:900;">0 pts</div>
      <div data-role="streak" style="margin-top:4px;font-size:13px;font-weight:900;color:#fff1a8;"></div>
    </div>
    <div data-role="status-bars" style="position:absolute;left:22px;right:22px;bottom:14px;height:22px;">
      <div style="position:absolute;left:0;bottom:0;width:40%;height:10px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);border-radius:99px;overflow:hidden;">
        <div data-role="progress" style="height:100%;width:0%;background:#CCD5F4;"></div>
      </div>
      <div class="sg-clearing">
        <svg viewBox="0 0 100 46" aria-hidden="true">
          <path d="M15 18H85L99 44H1Z" fill="#fff3d5" stroke="#a53646" stroke-width="2"/>
          <path d="M12 23H87M9 31H91M5 39H95M31 18L25 44M50 18V44M70 18L75 44" stroke="#e65e60" stroke-width="4" opacity=".68"/>
          <g data-role="basket"><path d="M9 22Q24-12 39 22" fill="none" stroke="#ffdb84" stroke-width="4"/><path d="M5 19H42L37 35H10Z" fill="#d6963c" stroke="#80411c" stroke-width="2"/><path d="M10 23H38M12 29H36" stroke="#ffd291" stroke-width="3"/></g>
          <g data-role="apple"><path d="M51 20Q48 12 58 11" stroke="#76bd45" stroke-width="5"/><circle cx="51" cy="26" r="8" fill="#bd243d"/><circle cx="48" cy="23" r="2" fill="white"/></g>
          <g data-role="jug"><path d="M79 17Q97 13 83 27H79" fill="none" stroke="#f0fcff" stroke-width="4"/><path d="M63 9H82L79 14Q92 38 65 31Q59 27 67 14Z" fill="#3387bc" stroke="#e8fbff" stroke-width="2"/></g>
          <g data-role="flowers"><path d="M70 11L64 4M73 11L81 3" stroke="#72ba46" stroke-width="4"/><circle cx="63" cy="5" r="5" fill="#ffe55e"/><circle cx="81" cy="5" r="5" fill="#ff8195"/></g>
        </svg>
        <span data-role="status"></span>
      </div>
      <div style="position:absolute;right:0;bottom:0;width:24%;height:10px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.32);border-radius:99px;overflow:hidden;">
        <div data-role="focus" style="height:100%;width:0%;background:#ffffff;"></div>
      </div>
    </div>
    <div data-role="move-controls" style="position:absolute;left:22px;bottom:48px;display:flex;gap:10px;pointer-events:auto;">
      <button data-role="turn-left" type="button" aria-label="Turn left" style="width:64px;height:64px;border:2px solid rgba(146,157,175,.58);background:rgba(3,7,18,.82);color:#fff;font-family:inherit;font-size:28px;font-weight:900;border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.45);touch-action:none;">←</button>
      <button data-role="turn-right" type="button" aria-label="Turn right" style="width:64px;height:64px;border:2px solid rgba(146,157,175,.58);background:rgba(3,7,18,.82);color:#fff;font-family:inherit;font-size:28px;font-weight:900;border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.45);touch-action:none;">→</button>
    </div>
    <div data-role="steer-controls" style="position:absolute;right:22px;bottom:48px;display:flex;align-items:flex-end;gap:10px;pointer-events:auto;">
      <button data-role="move-forward" type="button" aria-label="Move forward" style="width:76px;height:64px;border:2px solid rgba(146,157,175,.68);background:linear-gradient(160deg,#CCD5F4,#38bdf8);color:#18263E;font-family:inherit;font-size:13px;font-weight:900;border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.45);touch-action:none;">↑<br>FORWARD</button>
      <button data-role="move-back" type="button" aria-label="Move back" style="width:76px;height:64px;border:2px solid rgba(255,255,255,.42);background:rgba(3,7,18,.82);color:#fff;font-family:inherit;font-size:13px;font-weight:900;border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.45);touch-action:none;">↓<br>BACK</button>
      <button data-role="cut" type="button" aria-label="Cut the nearby answer tree" style="min-width:116px;height:64px;padding:0 20px;font-family:inherit;font-size:23px;font-weight:900;color:#18263E;background:#CCD5F4;border:3px solid rgba(255,255,255,.88);border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.45);cursor:pointer;touch-action:none;">CUT</button>
    </div>
    <div data-role="feedback" style="position:absolute;left:50%;top:166px;transform:translateX(-50%);min-width:min(360px,78vw);max-width:680px;padding:14px 22px;background:rgba(3,7,18,.84);border:2px solid rgba(255,226,92,.68);clip-path:polygon(4% 0,97% 0,100% 24%,96% 100%,4% 100%,0 76%,0 18%);text-align:center;opacity:0;transition:opacity .12s linear;">
      <div data-role="story-strip" class="sg-story-strip" hidden></div>
      <div data-role="feedback-main" style="font-size:27px;font-weight:900;color:#ffe45c;"></div>
      <div data-role="feedback-sub" style="font-size:15px;font-weight:800;margin-top:4px;"></div>
    </div>
    <div data-role="countdown" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,4,16,.50),rgba(2,4,16,.24));display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;">
      <div data-role="countdown-prompt" style="max-width:min(860px,86vw);font-size:clamp(26px,5vw,46px);font-weight:900;line-height:1.05;text-wrap:balance;"></div>
      <div data-role="countdown-picture" style="display:flex;justify-content:center;align-items:center;height:100px;margin-top:12px;"><img data-role="countdown-picture-image" alt="" style="display:block;max-width:180px;max-height:100px;object-fit:contain;filter:drop-shadow(0 8px 12px rgba(0,0,0,.4));" /></div>
      <div data-role="countdown-display" data-repair-sentence style="max-width:min(880px,88vw);margin-top:8px;font-size:clamp(24px,3.8vw,36px);font-weight:900;color:#ffe45c;line-height:1.12;overflow-wrap:anywhere;"></div>
      <div data-role="countdown-main" style="font-size:clamp(76px,16vw,144px);font-weight:900;color:#CCD5F4;line-height:1.05;"></div>
    </div>
    <style>
      [data-role="replay"]:focus-visible { outline:4px solid #fff7b2;outline-offset:3px; }
      [data-role="replay"]:active { transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.45) !important; }
    </style>
  `;
  const nodes = {};
  overlay.querySelectorAll("[data-role]").forEach(node => {
    const key = node.dataset.role.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    nodes[key] = node;
  });
  nodes.title.textContent = "Sentence Grove";
  return { overlay, nodes };
}

function createStarGalleryEngine(mount, options) {
  const renderGate = createArcadeRenderGate();
  const config = CONFIG[options.kind] || CONFIG["star-gallery"];
  const journeyIndex=Number.isInteger(options.journey?.index)?options.journey.index:0;
  const storyChapter=groveStoryChapter(options.progressScopeKey,options.difficulty,options.sessionSeed,journeyIndex,options.startLevel);
  const ladder = config.ladder(options.difficulty,options.sessionSeed,storyChapter);
  const learningRounds=buildSentenceGroveRounds(ladder,options.difficulty,options.sessionSeed,journeyIndex);
  let heldSession=loadSentenceGrovePracticeSession(options.progressScopeKey,options.difficulty,options.sessionSeed,journeyIndex,learningRounds,options.journey?.route||0);
  if(heldSession){
    const level=ladder[heldSession.stage],placement=WORLD_PLACEMENT[level.world],settings=DIFFICULTY[options.difficulty]||DIFFICULTY.easy;
    const hazardCount=Math.min(placement.hazards.length,settings.hazards+Math.floor(heldSession.world.chapterStage/4));
    if(!sentenceGroveWorldFitsChapter(heldSession,MAP_BOUNDS,hazardCount))heldSession=null;
  }
  const originStage=heldSession?.originStage??clamp(Number(options.startLevel)||0,0,ladder.length-1),originRepairSlot=originStage*4;
  const legacyResume=heldSession?.legacyResume??originStage>0;
  let evidence=heldSession?.evidence||newSentenceGroveEvidence();
  const supportReasons=heldSession?.supportReasons||{};
  const cue=createSentenceGroveCue({speak,getSound:()=>soundAllowed(options)});
  const currentLearningRound=()=>learningRounds.find(round=>round.stage===state.stage&&round.itemSlot===state.itemIndex);
  const total = ladder.reduce((sum, level) => sum + level.items.length, 0);
  const previousPosition = mount.style.position;
  if (!previousPosition) mount.style.position = "relative";
  // Hardware quality tier: scales the DPR cap, shadow mode and trail particle
  // pool so weak devices get a lighter scene instead of a stuttery one.
  const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)") || null;
  let qualityTier = detectQualityTier();

  let renderer, canvasSurface = null;
  try {
    renderer = createRenderer(THREE, {
      antialias: qualityTier !== "low",
      powerPreference: "high-performance",
      retryWithoutAntialias: false,
      pixelRatioCap: QUALITY_TIERS[qualityTier].pixelRatioCap,
      srgbOutput: true,
      toneMappingExposure: 1.08,
      shadowMap: shadowMapForTier(qualityTier, "pcf")
    });
  } catch {
    qualityTier = 'low';
    canvasSurface = createSentenceGroveCanvasSurface(THREE, {
      atlases: options.groveAtlases, camera: () => camera,
      getState: () => state, getTheme: () => themeFor(state), getTime: () => elapsedTime, getPromptBottom: () => compositionPromptBottom
    });
    renderer = canvasSurface.renderer;
  }
  applyQualityTier(renderer, qualityTier, { floor: 1 });
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;background:#050716;touch-action:none";
  mount.appendChild(renderer.domElement);

  const { overlay, nodes } = createHud();
  mount.appendChild(overlay);

  const scene = createScene(THREE);
  const camera = createPerspectiveCamera(THREE, { fov: 56, aspect: 16 / 9, near: 0.1, far: 220 });
  let premiumRender = canvasSurface?.pipeline || createArcadePremiumRenderPipeline({
    THREE,
    renderer,
    scene,
    camera,
    tier: qualityTier,
    mood: {
      bloomIntensity: 0.072,
      bloomThreshold: 0.87,
      environmentIntensity: 0.9,
      vignetteDarkness: 0.1,
      aoIntensity: 0.82,
      aoRadius: 0.095
    }
  });
  qualityTier = premiumRender.effectiveTier;
  applyQualityTier(renderer, qualityTier, { floor: 1 });
  premiumRender.setTier(qualityTier);
  const frameTimer = createPausableFrameTimer();
  let elapsedTime = heldSession?.sceneTime||0;
  function readFrameDelta(now) {
    if (graphicsLoading) { frameTimer.reset(); return 0; }
    const delta = frameTimer.read(now);
    elapsedTime += delta;
    return delta;
  }
  const keys = { left: false, right: false, up: false, down: false, boost: false };
  const tasks = createPausableTasks();
  let resultDwell = null;
  let replayResult = null;
  const state = {
    difficulty: options.difficulty,
    stage: heldSession?.stage??clamp(Number(options.startLevel) || 0, 0, ladder.length - 1),
    level: null,
    itemIndex: 0,
    worldRoot: null,
    tokenRoot: null,
    levelRoot: null,
    mapBounds: { ...MAP_BOUNDS },
    worldStage: heldSession?.world.chapterStage??originStage,
    frameGroup: null,
    vehicle: null,
    sceneryActors: [],
    player: { x: 0, z: 0, yaw: 0, speed: 0 },
    choiceAnchor: { x: 0, z: 0, yaw: 0 },
    steerVisual: 0,
    cutterRemaining: 0,
    restoredPlants: [],
    tokens: [],
    hazards: [],
    trailRoot: null,
    trailParticles: [],
    trailCursor: 0,
    trailClock: 0,
    score: 0,
    correct: 0,
    mistakes: 0,
    hazardHits: 0,
    itemMisses: 0,
    combo: 0,
    focus: 28,
    rush: 0,
    progress: 0,
    countdown: 0,
    feedback: { text: "", sub: "", tone: "good", life: 0, maxLife: 1 },
    invulnerable: 0,
    framePulse: 0,
    transitioning: false,
    gateLocked: false,
    selectedAnswer: "",
    gateSerial: 0,
    nearTreeLabel: "",
    ended: false,
    paused: false,
    saveHeld: false,
    pointer: { active: false, steer: 0, throttle: 0 },
    total
  };
  let graphicsLoading = true, warmupGeneration = 0, warmupReceipt = null;
  const loadingNotice = document.createElement('div');
  loadingNotice.setAttribute('role', 'status');
  loadingNotice.textContent = 'Getting your grove ready…';
  loadingNotice.style.cssText = 'position:absolute;inset:40% 15% auto;padding:20px;border-radius:20px;background:#fff5da;color:#18263e;text-align:center;font:700 22px var(--kid-font-display,Fredoka,sans-serif);pointer-events:none;z-index:10';
  overlay.appendChild(loadingNotice);
  const previousPlayer = { ...state.player }, visualPlayer = { ...state.player };
  let previousSteer = state.steerVisual, visualSteer = state.steerVisual;
  function resetMotion() { Object.assign(previousPlayer, state.player); Object.assign(visualPlayer, state.player); previousSteer = visualSteer = state.steerVisual; }
  let initialized=false,disposed=false,pendingPracticeSnapshot=null,pendingCompletion=false,completionReported=false,externalPause=false,sincePracticeSave=0;
  const saveNotice=document.createElement("div");
  saveNotice.className="sg-save-notice";saveNotice.hidden=true;
  saveNotice.style.cssText="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:calc(100% - 32px);padding:16px;border:2px solid #CCD5F4;border-radius:16px;background:#18263E;color:#FFFFFF;pointer-events:auto;text-align:center;z-index:20";
  const saveMessage=document.createElement("p");saveMessage.textContent="Keep this grove open. Try saving again.";
  const retrySave=document.createElement("button");retrySave.type="button";retrySave.textContent="Try saving again";
  retrySave.style.cssText="min-width:160px;min-height:56px;padding:8px 16px;border:2px solid #CCD5F4;border-radius:12px;background:#3454C8;color:#FFFFFF;font:inherit;font-weight:800;touch-action:manipulation";
  saveNotice.append(saveMessage,retrySave);overlay.append(saveNotice);

  function practiceSnapshot(){
    return createSentenceGrovePracticeSession(state,{difficulty:options.difficulty,seed:options.sessionSeed,journeyIndex,
      storyChapter,originStage,legacyResume,evidence,supportReasons,sceneTime:elapsedTime,route:options.journey?.route||0});
  }
  function persistPractice(snapshot=pendingPracticeSnapshot||practiceSnapshot()){
    if(!initialized||disposed)return true;
    const receipt=saveSentenceGrovePracticeSession(options.progressScopeKey,options.difficulty,snapshot);
    sincePracticeSave=0;
    if(receipt.localSaved){pendingPracticeSnapshot=null;state.saveHeld=false;saveNotice.hidden=true;return true;}
    pendingPracticeSnapshot=receipt.snapshot;state.saveHeld=true;state.paused=true;
    neutralizeArcadeInput(keys,state.pointer);simulation.reset();resetMotion();frameTimer.pause();tasks.pause();resultDwell?.pause();cue.stop();cancelSpeech();
    saveNotice.hidden=false;return false;
  }
  function continueAfterSave(){
    if(!pendingPracticeSnapshot||!persistPractice())return;
    if(pendingCompletion){pendingCompletion=false;finishGame();return;}
    if(!externalPause&&!document.hidden)resumePlay();
  }
  retrySave.addEventListener("click",continueAfterSave);
  function schedule(fn, ms) { return tasks.schedule(fn, ms); }

  const mountWidth = () => {
    const rect = mount.getBoundingClientRect();
    return Math.max(320, rect.width || mount.clientWidth || 640);
  };
  const mountHeight = () => {
    const rect = mount.getBoundingClientRect();
    return Math.max(280, rect.height || mount.clientHeight || 420);
  };
  const handleResize = () => {
    reassessQualityTier();
    premiumRender.resize(mountWidth(), mountHeight());
    // Collapse the fixed side panels on narrow screens so they stop overlapping the center prompt.
    const narrowHud = mountWidth() < 650;
    nodes.panelLeft.style.display = narrowHud ? "none" : "";
    nodes.panelRight.style.display = narrowHud ? "none" : "";
  };

  function reassessQualityTier() {
    premiumRender.setTier(detectQualityTier());
    qualityTier = premiumRender.effectiveTier;
    gardenWorld?.setQuality(qualityTier);
    applyQualityTier(renderer, qualityTier, { floor: 1 });
    if (renderer.shadowMap) {
      renderer.shadowMap.type = THREE.PCFShadowMap;
    }
    state.levelRoot?.traverse?.(node => {
      if (node.isDirectionalLight && node.userData.arcadePremiumShadow) {
        premiumRender.configureShadowLight(node);
      }
    });
  }
  const syncMotionPreference = () => reassessQualityTier();
  motionQuery?.addEventListener?.("change", syncMotionPreference);

  function setScore(nextScore) {
    state.score = Math.max(0, Math.round(nextScore));
    options.onScoreUpdate?.(state.score);
  }

  function updateProgress() {
    state.progress = total ? (originRepairSlot+state.correct) / total : 0;
    options.onProgressUpdate?.(originRepairSlot+state.correct, total);
  }

  function setFeedback(text, sub = "", tone = "good", life = 1.05) {
    state.feedback = { text, sub, tone, life, maxLife: life };
  }

  function currentPrompt() {
    if (state.gateLocked) return state.level.story && state.itemIndex===3 ? 'Your last repair' : 'Read the line';
    const repair = repairForState(state);
    if (repair?.category === 'punctuation' && !state.gateLocked) {
      // Keep the authored intent. "Stop" can take several marks without
      // knowing whether the writer means a calm command or an exclamation.
      return `${repair.prompt}. Pick a mark before you drive.`;
    }
    return repair ? `${repair.prompt}` : "Hit the word that completes it";
  }

  function resetPlayer() {
    const placement = placementFor(state);
    state.player.x = placement.start[0];
    state.player.z = placement.start[1];
    state.player.yaw = placement.yaw;
    state.player.speed = 0;
    resetMotion();
    if (state.vehicle) {
      state.vehicle.position.set(state.player.x, 0, state.player.z);
      state.vehicle.rotation.y = groveVehicleYaw(state.player.yaw);
    }
    camera.position.set(state.player.x - 10, 8, state.player.z + 14);
    camera.lookAt(state.player.x, 1.4, state.player.z);
  }

  let blenderLandmarks;
  let gardenWorld;
  let authoredWorld;
  let sceneryDetails;
  mount.dataset.blenderWorld = "star-gallery";
  function clearLevel() {
    // Detach this owner's shared atlas geometries before the legacy world's
    // recursive disposal. Late image delivery must not attach to the next map.
    authoredWorld?.dispose(); authoredWorld = null;
    sceneryDetails?.dispose(); sceneryDetails = null;
    gardenWorld?.dispose();
    blenderLandmarks?.dispose();
    if (state.levelRoot) {
      state.levelRoot.traverse(node => {
        if (node.isDirectionalLight && node.userData.arcadePremiumShadow) {
          premiumRender.unregisterShadowLight(node);
        }
      });
      scene.remove(state.levelRoot);
      disposeObject(state.levelRoot);
    }
    state.levelRoot = null;
    state.worldRoot = null;
    state.tokenRoot = null;
    state.frameGroup = null;
    state.vehicle = null;
    state.sceneryActors = [];
    state.tokens = [];
    state.hazards = [];
    state.roverShade = null;
    state.trailRoot = null;
    state.trailParticles = [];
    state.trailCursor = 0;
    state.trailClock = 0;
  }

  function buildLevelWorld(worldStage=state.stage) {
    clearLevel();
    state.restoredPlants = [];
    state.worldStage=worldStage;
    const theme = themeFor(state);
    const world = state.level.world;
    const placement = placementFor(state);
    scene.background = new THREE.Color(theme.sky);
    scene.fog = new THREE.Fog(theme.fog, 102, 245);
    const root = new THREE.Group();
    state.levelRoot = root;
    scene.add(root);
    if (options.groveAtlases) authoredWorld = createSentenceGroveAuthoredWorld(THREE, {
      world, atlases: options.groveAtlases,
      onDelivery: () => { renderGate.invalidate(); if (state.levelRoot === root) premiumRender.prepareObject(root); }
    });

    const ambient = new THREE.AmbientLight(
      new THREE.Color(theme.sky).lerp(new THREE.Color("#fff4dc"), 0.18),
      world === "moonwood" ? 0.24 : 0.34
    );
    const hemi = new THREE.HemisphereLight("#dbe9ee", "#49553e", .95);
    root.add(ambient, hemi);
    const sun = new THREE.DirectionalLight("#fff3cc", world === "moonwood" ? 1.35 : 1.8);
    sun.position.set(-18, 24, 18);
    sun.castShadow = qualityTier !== "low";
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 170;
    sun.shadow.camera.left = -110;
    sun.shadow.camera.right = 110;
    sun.shadow.camera.top = 110;
    sun.shadow.camera.bottom = -110;
    root.add(sun);
    premiumRender.registerShadowLight(sun);

    const rim = new THREE.DirectionalLight(theme.accent2, world === "moonwood" ? 0.52 : 0.34);
    rim.position.set(32, 15, -36);
    root.add(rim);

    const worldRoot = new THREE.Group();
    state.worldRoot = worldRoot;
    root.add(worldRoot);
    const ground = makeGround(theme, world), paths = createGrovePaths(world, options.journey?.route || 0);
    worldRoot.add(ground, paths);
    if (options.groveAtlases) {
      sceneryDetails = createGroveSceneryDetails(THREE, { world, root: worldRoot, ground, paths, atlases: options.groveAtlases });
      worldRoot.userData.groveScenery = sceneryDetails;
      void sceneryDetails.ready.then(() => { if (state.worldRoot === worldRoot) premiumRender.prepareObject(worldRoot); });
    }
    const map = makeCourse(worldRoot, theme, world);
    state.mapBounds = map.bounds;
    const greenhousePlacements = [-1, 1].flatMap(side => [-.5, .5].map(depth => ({
      x: side < 0 ? map.bounds.minX - 16 : map.bounds.maxX + 16,
      z: (map.bounds.minZ + map.bounds.maxZ) / 2 + depth * (map.bounds.maxZ - map.bounds.minZ) * .65,
      height: 20, yaw: side * Math.PI / 2
    }))).concat([-38, 40].map(x => ({ x, z: map.bounds.minZ - 20, height: 24, yaw: Math.PI })));
    blenderLandmarks = createBlenderLandmarks("star-gallery", greenhousePlacements, { onReady: group => premiumRender.prepareObject(group) });
    worldRoot.add(blenderLandmarks.root);
    const sceneryFallback = new THREE.Group();
    addScenery(sceneryFallback, theme, world, state.sceneryActors);
    worldRoot.add(sceneryFallback);
    gardenWorld = createGardenWorld('star-gallery', { world, route:options.journey?.route || 0, onReady: group => {
      if (state.levelRoot !== root) return;
      sceneryFallback.visible = false;
      if (state.vehicle?.userData.authoredAsset !== 'garden-rover' && gardenWorld.attachRover(state.vehicle)) authoredWorld?.attachRover(state.vehicle);
      state.tokens.forEach(token => { gardenWorld.attachTree(token); authoredWorld?.attachTree(token); });
      gardenWorld.setQuality(qualityTier);
      startCamp.visible = false;
      premiumRender.prepareObject(group);
      premiumRender.prepareObject(state.vehicle);
    } });
    worldRoot.add(gardenWorld.root);

    state.frameGroup = makeFrame(theme, { x: placement.frame[0], z: placement.frame[1], yaw: 0 });
    worldRoot.add(state.frameGroup);

    const startCamp = makeStartCamp(theme, world);
    startCamp.position.set(placement.start[0], 0.02, placement.start[1] + 2.6);
    startCamp.rotation.y = placement.yaw;
    worldRoot.add(startCamp);
    if (startCamp.userData.actor) state.sceneryActors.push(startCamp.userData.actor);

    state.vehicle = makeVehicle(theme, world);
    state.roverShade=groveGroundContact();
    worldRoot.add(state.vehicle,state.roverShade);
    // The drawn recovery rover has its own real cushion. Attach there first;
    // a decoded retained rover later replaces this registration through the
    // existing onReady callback without changing the physical controller.
    authoredWorld?.attachRover(state.vehicle);
    state.trailRoot = new THREE.Group();
    state.trailParticles = Array.from({ length: particleCountForTier(qualityTier, 34) }, () => {
      const particle = makeTrailParticle(theme);
      state.trailRoot.add(particle);
      return particle;
    });
    worldRoot.add(state.trailRoot);

    state.hazards = placement.hazards.slice(0, Math.min(placement.hazards.length, settingsFor(state).hazards + Math.floor(worldStage / 4))).map((hazardConfig, index) => {
      const mesh = makeHazard(theme, index);
      worldRoot.add(mesh);
      return { ...hazardConfig, mesh, radius: 2.0 + index * 0.18, stun: 0 };
    });
    state.tokenRoot = new THREE.Group();
    worldRoot.add(state.tokenRoot);
    premiumRender.prepareObject(scene);
  }

  function clearTokens() {
    if (!state.tokenRoot) return;
    state.tokens.forEach(token => authoredWorld?.detachTree(token));
    state.tokens.forEach(token => gardenWorld?.detachTree(token));
    for (const child of [...state.tokenRoot.children]) {
      state.tokenRoot.remove(child);
      disposeObject(child);
    }
    state.tokens = [];
  }

  function buildItemTokens({ feedback = false, respawn = false } = {}) {
    clearTokens();
    const repair = repairForState(state);
    if (!repair) return;
    const theme = themeFor(state);
    const choices = currentLearningRound()?.choices||shuffleAnswerPositions(repair.options, `sentence-grove:${options.sessionSeed}:${state.stage}:${state.itemIndex}`);
    const rotatedChoices = choices.map(choice => ({ choice, isCorrect: isAcceptedRepairAnswer(repair, choice) }));
    state.choiceAnchor={x:state.player.x,z:state.player.z,yaw:state.player.yaw};
    const positions = sentenceGroveChoicePositions(rotatedChoices.length, state.player, state.gateSerial + state.stage * 7 + state.itemIndex * 3 + (options.journey?.route || 0), state.mapBounds);
    state.gateLocked = false;
    state.selectedAnswer = "";
    state.nearTreeLabel = "";
    state.itemMisses = 0;
    state.gateSerial += 1;
    state.tokens = rotatedChoices.map((entry, index) => {
      const position = positions[index];
      const token = makeToken(String(entry.choice), entry.isCorrect, String(entry.choice), theme, position);
      token.choice = entry.choice;
      token.reachRing=new THREE.Mesh(new THREE.RingGeometry(1.84,1.97,44),new THREE.MeshBasicMaterial({color:'#ffe787',transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
      token.reachRing.rotation.x=-Math.PI/2;
      token.reachRing.position.y=.12;
      token.reachRing.visible=false;token.reachRing.renderOrder=2;
      token.group.add(token.reachRing);
      state.tokenRoot.add(token.group);
      gardenWorld?.attachTree(token);
      authoredWorld?.attachTree(token);
      return token;
    });
    premiumRender.prepareObject(scene);
    if (feedback) {
      if (respawn) setFeedback("Try again", "Find the missing part", "bad", 1.05);
      speakItem();
    }
  }

  function startLevel(stage,restore=null) {
    state.stage = clamp(stage, 0, ladder.length - 1);
    state.level = ladder[state.stage];
    state.itemIndex = restore?.itemIndex??0;
    state.transitioning = false;
    state.gateLocked = false;
    state.gateSerial = 0;
    buildLevelWorld(restore?.world.chapterStage??state.stage);
    resetPlayer();
    buildItemTokens({ feedback: !restore });
    if(restore){
      if(!restoreSentenceGrovePracticeSession(state,restore))throw new Error("Saved grove no longer matches its bounded chapter");
      state.restoredPlants.forEach(plant => authoredWorld?.restorePlant(plant.id, state.worldRoot, plant, Math.max(0, elapsedTime - plant.plantedAt)));
      state.tokens.filter(token=>token.smashed||token.bump>0).forEach(revealTokenColors);
      resetMotion();updateVehicle(0);updateTokens(0);updateHazards(0);updateCamera(0);
      if(!state.gateLocked)void speakItem();
    }
    state.countdown = 0;
    if(!restore)state.invulnerable = 0;
    beginSceneWarmup();
    options.onCheckpoint?.(state.stage, ladder.length);
    updateProgress();
    persistPractice();
  }

  async function beginSceneWarmup() {
    const generation = ++warmupGeneration, ownerRenderer = renderer;
    graphicsLoading = true; loadingNotice.hidden = false;
    simulation.reset(); resetMotion(); frameTimer.reset();
    updateHud();
    await Promise.allSettled([gardenWorld?.ready, blenderLandmarks?.ready, authoredWorld?.ready, sceneryDetails?.ready]);
    if (disposed || generation !== warmupGeneration) return;
    if (!canvasSurface) {
      const retainedRover = gardenWorld?.delivery()['garden-rover'];
      if (retainedRover === 'delivered' && state.vehicle?.userData.authoredAsset !== 'garden-rover' && gardenWorld.attachRover(state.vehicle)) authoredWorld?.attachRover(state.vehicle);
      authoredWorld?.setRetainedRoverDelivery(retainedRover || 'pending');
      updateVehicle(0); updateCamera(0);
      authoredWorld?.update(camera, state, 0, Boolean(motionQuery?.matches));
      sceneryDetails?.update(camera);
      premiumRender.prepareObject(scene);
      warmupReceipt = { status: 'pending' };
      warmupReceipt = await warmArcadeScene({ renderer: ownerRenderer, scene, camera,
        isCurrent: () => !disposed && generation === warmupGeneration && renderer === ownerRenderer,
        renderFrame: () => premiumRender.render(0) });
      if (disposed || generation !== warmupGeneration || renderer !== ownerRenderer) return;
      if (['failed', 'timeout', 'partial'].includes(warmupReceipt.status)) {
        switchToCanvas();
        return;
      }
    }
    // Release controls only after prepared WebGL or the authored Canvas recovery.
    graphicsLoading = false; loadingNotice.hidden = true;
    simulation.reset(); resetMotion(); frameTimer.reset();
  }

  function finishGame() {
    if (completionReported) return;
    state.ended = true;
    if(!persistPractice()){pendingCompletion=true;return;}
    completionReported=true;
    options.onProgressUpdate?.(total, total);
    playSfx(options, playCelebrationFanfare);
    options.onBooks?.(ladder.slice(originStage).filter(level=>level.story));
    options.onComplete?.(config.stars({ correct: state.correct, total:total-originRepairSlot, mistakes: state.mistakes }), state.score, state.correct, structuredClone({
      ...evidence,contentVersion:SENTENCE_GROVE_CONTENT_VERSION,construct:SENTENCE_GROVE_CONSTRUCT,practiceOnly:true,sessionSeed:options.sessionSeed,journeyIndex,
      originStage,originRepairSlot,legacyResume,nativeV2RepairCount:evidence.firstResponses.length+evidence.assistedRetries.length}));
  }

  function nextItemOrLevel() {
    if(state.itemIndex===state.level.items.length-1&&state.stage===ladder.length-1){
      state.transitioning=false;
      setFeedback("FOREST COMPLETE", `Final streak x${Math.max(1, state.combo)}`, "good", 1.45);
      playSfx(options, playCelebrationFanfare);
      if(persistPractice())schedule(finishGame,900);
      else pendingCompletion=true;
      return;
    }
    state.itemIndex += 1;
    state.transitioning = false;
    state.gateLocked = false;
    if (state.itemIndex < state.level.items.length) {
      buildItemTokens({ feedback: true });
      persistPractice();
      return;
    }
    const checkpointBonus = Math.max(0, 260 + state.combo * 18 - state.mistakes * 6);
    setScore(state.score + checkpointBonus);
    state.stage += 1;
    state.level = ladder[state.stage];
    state.itemIndex = 0;
    setFeedback(CLEARINGS[state.stage], `${state.level.focusSkill} trees hidden`, "good", 1.05);
    beginSceneWarmup();
    options.onCheckpoint?.(state.stage, ladder.length);
    buildItemTokens({ feedback: true });
    persistPractice();
  }

  // Category rule reminders for wrong cuts — the literal answer is only revealed
  // after a second miss on the same item so trial-and-error never pays.
  function hintForRepair(repair) {
    const categoryHints = {
      capital: "Start the sentence with a capital letter",
      punctuation: "Say the sentence aloud — how should it end?",
      "short vowel": "Listen for the vowel sound",
      "sight word": "Remember how the tricky word is spelled",
      blend: "Say the sounds together — which blend fits?",
      "vowel team": "Sound out the vowel team",
      digraph: "Two letters, one sound — say it slowly",
      contraction: "Two words squeezed into one — which letters hide?",
      suffix: "Look at the word ending",
      usage: "Which word makes the sentence sound right?"
    };
    return categoryHints[repair?.category] || repair?.prompt || "Check the sentence and try another tree";
  }

  // Trees all look identical until cut — only then does the choice get colour-coded.
  function revealTokenColors(token) {
    const theme = themeFor(state);
    const reveal = new THREE.Color(token.isCorrect ? theme.accent2 : theme.danger);
    for (const mesh of [token.cutMark, token.signRail, token.beacon]) {
      if (mesh?.material) {
        mesh.material.color.copy(reveal);
        mesh.material.emissive.copy(reveal);
      }
    }
    if (token.glow) token.glow.color.copy(reveal);
  }

  // Speech is additive polish: always gated on the game's live sound flag.
  function speakItem() {
    if (!soundAllowed(options)) return;
    const repair = repairForState(state);
    if (!repair) return;
    return cue.play(currentLearningRound());
  }

  function cutChoiceTree(token) {
    if (state.gateLocked || token.cooldown > 0 || token.smashed) return;
    const round=currentLearningRound(),committed=commitSentenceGroveRepair(evidence,round,token.choice,{...cue.snapshot(),responseAt:Date.now(),legacyResume,
      modelUsed:state.itemMisses>=2,supportReasons:supportReasons[round?.roundId]||[]});
    if(!committed)return;evidence=committed.evidence;
    if(!committed.correct)supportReasons[round.roundId]=[...new Set([...(supportReasons[round.roundId]||[]),"contrast-teaching-after-error"])];
    revealTokenColors(token);
    if (token.isCorrect) {
      state.gateLocked = true;
      state.selectedAnswer = token.answer;
      state.correct += 1;
      state.combo += 1;
      state.focus = clamp(state.focus + 18 + Math.min(10, state.combo), 0, 100);
      token.smashed = true;
      const planting = { id: round.roundId, x: token.home.x, z: token.home.z, plantedAt: elapsedTime };
      state.restoredPlants.push(planting);
      authoredWorld?.restorePlant(planting.id, state.worldRoot, planting);
      token.smashLife = token.smashMax;
      token.cooldown = 99;
      for (const other of state.tokens) {
        if (other !== token) other.cooldown = 99;
      }
      if (state.focus >= 100 && state.rush <= 0) {
        state.rush = 6.0;
        state.focus = 0;
        setFeedback("PERFECT CUT", "Double points while it lasts", "good", 1.05);
        playSfx(options, playStarChime);
      } else {
        setFeedback("REPAIR COMPLETE", state.combo >= 3 ? `Streak x${state.combo}` : `Added ${token.answer}`, "good", 1.05);
        playSfx(options, state.combo >= 3 ? playStarChime : playCorrectChime);
      }
      state.framePulse = 1;
      setScore(state.score + (210 + Math.min(12, state.combo) * 34) * (state.rush > 0 ? 2 : 1));
      updateProgress();
      beginResultDwell();
    } else {
      state.mistakes += 1;
      state.itemMisses += 1;
      state.combo = 0;
      state.focus = clamp(state.focus - 18, 0, 100);
      token.cooldown = 1.2 + (state.itemMisses - 1) * 0.8;
      token.bump = 0.56;
      state.player.speed *= 0.28;
      setScore(state.score - settingsFor(state).wrongPenalty);
      const revealAnswer = state.itemMisses >= 2;
      setFeedback(
        "WRONG TREE",
        revealAnswer ? `Look for ${repairForState(state).answer}` : hintForRepair(repairForState(state)),
        "bad",
        revealAnswer ? 1.15 : 0.95
      );
      playSfx(options, playSoftBuzz);
    }
    persistPractice();
  }

  function beginResultDwell(){
    resultDwell?.cancel();
    const retell=state.level.story && state.itemIndex===3;
    resultDwell=createLearningDwell({minimumMs:retell?7600:LEARNING_PACE.sentence,onAdvance:nextItemOrLevel});
    const completedSentence=completedSentenceForRepair(repairForState(state),state.selectedAnswer);
    replayResult=()=>soundAllowed(options)&&completedSentence?cue.playReadback(completedSentence):undefined;
    resultDwell.waitFor(replayResult());
    if(state.paused)resultDwell.pause();
  }

  function tryCutNearestTree() {
    if (graphicsLoading||state.paused||state.ended||state.countdown > 0 || state.gateLocked) return;
    state.cutterRemaining = .32;
    const closest = nearestCuttableTree(state.player, state.tokens);
    if (closest) {
      authoredWorld?.beginCut(closest);
      cutChoiceTree(closest);
    } else {
      evidence.motorEvents.emptyCuts++;
      setFeedback("NO TREE NEARBY", "Move closer before cutting", "bad", 0.62);
      playSfx(options, playSoftBuzz);
      persistPractice();
    }
  }

  function hazardHit(hazard) {
    if (state.invulnerable > 0 || state.countdown > 0 || hazard.stun > 0) return;
    state.invulnerable = 1.1;
    // Hazard bumps are driving slips, not literacy mistakes — tracked separately
    // so they never feed the star rubric.
    state.hazardHits += 1;evidence.motorEvents.hazardHits++;
    state.combo = 0;
    state.focus = clamp(state.focus - 14, 0, 100);
    state.player.speed = state.player.speed >= 0 ? Math.max(3.6, state.player.speed * 0.54) : Math.min(-1.6, state.player.speed * 0.54);
    hazard.stun = 0.6;
    setScore(state.score - settingsFor(state).hitPenalty);
    setFeedback("FOREST SPRITE", "It knocked your tools loose", "bad", 0.85);
    playSfx(options, playSoftBuzz);
    persistPractice();
  }

  function updateControls(dt) {
    const settings = settingsFor(state);
    const steerInput = (keys.left ? 1 : 0) - (keys.right ? 1 : 0) + state.pointer.steer;
    const throttleInput = (keys.up ? 1 : 0) - (keys.down ? 0.72 : 0) + state.pointer.throttle;
    state.steerVisual += (clamp(steerInput, -1, 1) - state.steerVisual) * Math.min(1, dt * 8);
    const maxSpeed = settings.maxSpeed * 0.62 * (state.rush > 0 || keys.boost ? 1.18 : 1);
    state.player.speed += throttleInput * settings.accel * 0.68 * dt;
    if (Math.abs(throttleInput) < 0.05) {
      const drag = settings.friction * 1.25 * dt;
      state.player.speed = Math.abs(state.player.speed) <= drag ? 0 : state.player.speed - Math.sign(state.player.speed) * drag;
    }
    state.player.speed = clamp(state.player.speed, -maxSpeed * 0.42, maxSpeed);
    const turnPower = settings.turn * (0.28 + Math.min(1, Math.abs(state.player.speed) / Math.max(1, settings.maxSpeed)) * 0.92);
    state.player.yaw += steerInput * turnPower * dt * (state.player.speed >= 0 ? 1 : -1);
    moveGroveRover(state.player,state.tokens,dt);
    gardenWorld?.resolvePosition(state.player);
    const clamped = clampPointToBounds(state.player, state.mapBounds, 3.4);
    const clampedX = clamped.x;
    const clampedZ = clamped.z;
    if (clampedX !== state.player.x || clampedZ !== state.player.z) {
      state.player.x = clampedX;
      state.player.z = clampedZ;
      state.player.speed *= -0.24;
      if (state.feedback.life <= 0) setFeedback("MAP EDGE", "Turn back into the woods", "bad", 0.55);
    }
  }

  function updateVehicle(dt) {
    if (!state.vehicle) return;
    const speedNorm = clamp(Math.abs(visualPlayer.speed) / Math.max(1, settingsFor(state).maxSpeed), 0, 1);
    const bounce = Math.sin(elapsedTime * (7 + speedNorm * 10)) * 0.04 * speedNorm;
    const roll = -visualSteer * 0.22 * speedNorm;
    const pitch = -Math.sign(visualPlayer.speed) * speedNorm * 0.035;
    state.vehicle.position.set(visualPlayer.x, 0.04 + bounce, visualPlayer.z);
    if(state.roverShade){
      state.roverShade.position.set(visualPlayer.x,.075,visualPlayer.z);
      state.roverShade.rotation.z=visualPlayer.yaw;
    }
    state.vehicle.rotation.set(pitch, groveVehicleYaw(visualPlayer.yaw), roll, "YXZ");
    for (const wheel of state.vehicle.userData.wheels || []) {
      wheel.rotation.x += visualPlayer.speed * dt * 2.2;
    }
  }

  function updateScenery(dt) {
    const t = elapsedTime;
    for (const actor of state.sceneryActors) {
      if (!actor?.userData?.motion) continue;
      const motion = actor.userData.motion;
      if (motion === "cloud") {
        const origin = actor.userData.origin;
        actor.position.x = origin.x + Math.sin(t * actor.userData.speed + origin.z * 0.07) * 4.2;
        actor.position.y = origin.y + Math.sin(t * 0.23 + origin.x * 0.03) * 0.45;
        actor.rotation.y += dt * 0.025;
      } else if (motion === "sun") {
        actor.rotation.y += dt * 0.14;
        actor.rotation.z += dt * 0.08;
      } else if (motion === "sway") {
        actor.rotation.z = Math.sin(t * 1.2 + actor.position.x * 0.03) * actor.userData.sway;
      } else if (motion === "pulse") {
        actor.scale.setScalar(1 + Math.sin(t * 2.4 + actor.position.x * 0.04) * 0.045);
      } else if (motion === "crystal") {
        actor.rotation.y += dt * 0.9;
        actor.position.y += Math.sin(t * 2.2 + actor.position.x) * dt * 0.05;
      } else if (motion === "volcano") {
        const lava = actor.userData.lava;
        const plume = actor.userData.plume;
        if (lava) {
          lava.scale.set(0.55 + Math.sin(t * 3.3) * 0.06, 1, 0.55 + Math.cos(t * 2.7) * 0.05);
          lava.material.emissiveIntensity = 0.72 + Math.sin(t * 5.1) * 0.16;
        }
        if (plume) {
          plume.rotation.y += dt * 0.5;
          plume.position.y = 8 + Math.sin(t * 1.7) * 0.35;
          plume.scale.setScalar(1 + Math.sin(t * 2.1) * 0.08);
        }
      } else if (motion === "windmill") {
        actor.rotation.z += dt * 2.6;
      }
    }
  }

  function updateTrails(dt) {
    state.trailClock -= dt;
    const speed = Math.abs(state.player.speed);
    const activeTrailCount = Math.min(state.trailParticles.length, particleCountForTier(qualityTier, 34));
    if (activeTrailCount && speed > 4.2 && state.trailClock <= 0) {
      const particle = state.trailParticles[state.trailCursor % activeTrailCount];
      state.trailCursor += 1;
      const side = Math.sin(elapsedTime * 19 + state.trailCursor) * 0.34;
      const forward = new THREE.Vector3(Math.sin(state.player.yaw), 0, Math.cos(state.player.yaw));
      const right = new THREE.Vector3(Math.cos(state.player.yaw), 0, -Math.sin(state.player.yaw));
      particle.position.set(
        state.player.x - forward.x * 1.72 + right.x * side,
        0.52,
        state.player.z - forward.z * 1.72 + right.z * side
      );
      particle.rotation.set(elapsedTime * 2.1, state.player.yaw, elapsedTime * 1.7);
      particle.scale.setScalar(state.rush > 0 ? 1.55 : 1);
      particle.userData.life = state.rush > 0 ? 0.72 : 0.5;
      particle.userData.maxLife = particle.userData.life;
      particle.visible = true;
      particle.material.opacity = state.rush > 0 ? 0.78 : 0.48;
      state.trailClock = state.rush > 0 ? 0.018 : 0.036;
    }

    for (const particle of state.trailParticles) {
      if (!particle.visible) continue;
      particle.userData.life -= dt;
      if (particle.userData.life <= 0) {
        particle.visible = false;
        continue;
      }
      const fade = particle.userData.life / Math.max(0.01, particle.userData.maxLife);
      particle.material.opacity = 0.55 * fade;
      particle.scale.multiplyScalar(1 + dt * 1.35);
      particle.position.y += dt * 0.24;
      particle.rotation.y += dt * 4.2;
    }
  }

  function updateTokens(dt) {
    for (const token of state.tokens) {
      token.cooldown = Math.max(0, token.cooldown - dt);
      if (token.smashed) {
        token.smashLife -= dt;
        const amount = 1 - clamp(token.smashLife / Math.max(0.01, token.smashMax), 0, 1);
        token.group.scale.set(1, Math.max(0.08, 1 - amount * 0.25), 1);
        token.group.position.y = token.home.y + Math.sin(amount * Math.PI) * 0.36;
        token.group.rotation.z = -amount * 1.32;
        token.group.rotation.x = amount * 0.36;
        if (token.face?.material) token.face.material.opacity = Math.max(0.18, 1 - amount);
        token.labelMesh.scale.copy(token.baseScale).multiplyScalar(Math.max(0.15, 1 - amount * 0.7));
        if (token.smashLife <= 0) token.group.visible = false;
        continue;
      }
      token.bump = Math.max(0, token.bump - dt);
      const bumpWave = token.bump > 0 ? Math.sin(token.bump * 28) * token.bump : 0;
      const dist = distance2({ x: state.player.x, z: state.player.z }, token.group.position);
      token.group.position.set(
        token.home.x,
        token.home.y + Math.sin(elapsedTime * 2.1 + token.home.x) * 0.025 + Math.abs(bumpWave) * 0.38,
        token.home.z
      );
      token.group.rotation.z = bumpWave * 0.22;
      token.labelMesh.scale.copy(token.baseScale).multiplyScalar(1 + (dist < 6 ? 0.13 : Math.sin(elapsedTime * 3.2) * 0.025) + token.bump * 0.2);
      token.beacon.rotation.y += dt * 1.6;
      token.beacon.position.y = 5.68 + Math.sin(elapsedTime * 4 + token.home.x) * 0.18;
      token.glow.intensity = (dist < 6 ? 1.75 : 0.82) + Math.sin(elapsedTime * 4) * 0.12 + token.bump * 1.8;
    }
    // Cutting is always deliberate: Space/Enter/E, or the on-screen CUT button
    // (see tryCutNearestTree) — never a proximity accident.
    const inReach=state.gateLocked?null:nearestCuttableTree(state.player,state.tokens);
    for(const token of state.tokens)token.reachRing.visible=token===inReach;
    state.nearTreeLabel = inReach?.label || "";
  }

  function updateHazards(dt) {
    for (const hazard of state.hazards) {
      hazard.stun = Math.max(0, hazard.stun - dt);
      const t = elapsedTime * hazard.speed + hazard.phase;
      hazard.mesh.position.set(
        hazard.cx + Math.cos(t) * hazard.rx,
        1.45 + Math.sin(t * 2.1) * 0.24,
        hazard.cz + Math.sin(t * 1.13) * hazard.rz
      );
      hazard.mesh.rotation.x += dt * 1.9;
      hazard.mesh.rotation.y += dt * 2.4;
      hazard.mesh.scale.setScalar(hazard.stun > 0 ? 0.72 : 1);
      if (distance2({ x: state.player.x, z: state.player.z }, hazard.mesh.position) < hazard.radius + 1.3) hazardHit(hazard);
    }
  }

  function updateFrame(dt) {
    if (!state.frameGroup) return;
    const beacon = state.frameGroup.userData.beacon;
    const panel = state.frameGroup.userData.panel;
    const floorGlow = state.frameGroup.userData.floorGlow;
    if (beacon) {
      beacon.rotation.y += dt * 1.5;
      beacon.position.y = 5.25 + Math.sin(elapsedTime * 4) * 0.18;
      beacon.scale.setScalar(1 + state.framePulse * 0.45 + Math.sin(elapsedTime * 5) * 0.06);
    }
    if (panel?.material) {
      panel.material.opacity = 0.42 + state.framePulse * 0.22 + Math.sin(elapsedTime * 3) * 0.05;
      panel.material.emissiveIntensity = 0.32 + state.framePulse * 0.45;
    }
    if (floorGlow) {
      floorGlow.scale.set(1 + Math.sin(elapsedTime * 6) * 0.08 + state.framePulse * 0.22, 1, 1 + state.framePulse * 0.24);
    }
    state.framePulse = Math.max(0, state.framePulse - dt * 1.8);
  }

  let compositionKey = '', compositionPromptBottom = 0, compositionReserved = [];
  function updateCamera(dt) {
    const forward = new THREE.Vector3(Math.sin(visualPlayer.yaw), 0, Math.cos(visualPlayer.yaw));
    const speedNorm = clamp(Math.abs(visualPlayer.speed) / Math.max(1, settingsFor(state).maxSpeed), 0, 1);
    const narrowView = mountWidth() < 650;
    const chaseDistance = (narrowView ? 19 : 14.6) + speedNorm * 2.2;
    const cameraHeight = (narrowView ? 13 : 9.2) + speedNorm * 0.9 + (state.rush > 0 ? 0.8 : 0);
    const desired = new THREE.Vector3(
      visualPlayer.x - forward.x * chaseDistance,
      cameraHeight,
      visualPlayer.z - forward.z * chaseDistance
    );
    camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
    camera.fov += ((state.rush > 0 ? 68 : (narrowView ? 66 : 58) + speedNorm * 2) - camera.fov) * (1 - Math.exp(-dt * 4));
    camera.updateProjectionMatrix();
    const lookAt = new THREE.Vector3(visualPlayer.x + forward.x * (4.6 + speedNorm * 2), 1.9, visualPlayer.z + forward.z * (4.6 + speedNorm * 2));
    camera.lookAt(lookAt);
    const feedbackVisible = Boolean(resultDwell?.active || state.feedback.life > 0);
    const width = mountWidth(), height = mountHeight(), key = `${width}:${height}:${nodes.prompt.textContent}:${nodes.display.textContent}:${nodes.picture.hidden}:${nodes.replay.hidden}:${feedbackVisible}`;
    if (key !== compositionKey) {
      const origin = mount.getBoundingClientRect();
      compositionKey = key; compositionPromptBottom = nodes.promptPanel.getBoundingClientRect().bottom - origin.top;
      compositionReserved = [...overlay.querySelectorAll('button[data-role]'), ...(feedbackVisible ? [nodes.feedback] : [])]
        .map(element => element.getBoundingClientRect()).filter(rect => rect.width > 0 && rect.height > 0)
        .map(rect => ({ x: rect.left - origin.left, y: rect.top - origin.top,
          right: rect.right - origin.left, bottom: rect.bottom - origin.top }));
    }
    composeGroveCamera(THREE, camera, { width, height, promptBottom: compositionPromptBottom,
      labels: state.tokens.filter(token => token.group.visible && !token.smashed).map(token => token.labelMesh.getWorldPosition(new THREE.Vector3()).toArray()),
      player: [visualPlayer.x, 0, visualPlayer.z] });
    const plaques = state.tokens.filter(token => token.group.visible && !token.smashed).map((token, id) => {
      const point = token.labelMesh.getWorldPosition(new THREE.Vector3());
      const depth = -point.clone().applyMatrix4(camera.matrixWorldInverse).z, projected = point.clone().project(camera);
      token.labelMesh.visible = grovePlaqueProjectionVisible(depth, camera.near, projected.z);
      if (!token.labelMesh.visible) { token.plaqueLeader.visible = false; token.plaquePresentation = null; }
      return { id, token, x: (projected.x + 1) * width / 2, y: (1 - projected.y) * height / 2,
        pixelsPerUnit: token.labelMesh.visible ? height * camera.projectionMatrix.elements[5] / (2 * depth) : 0,
        worldHeight: token.labelMesh.scale.y, ...token.labelMesh.material.map.userData.plaque };
    });
    const driverPoints = (authoredWorld?.inspect()?.driver?.bodyCorners || []).map(point => new THREE.Vector3(...point).project(camera))
      .filter(point => point.z >= -1 && point.z < 1);
    const driverBounds = driverPoints.length ? { x: Math.min(...driverPoints.map(p => (p.x + 1) * width / 2)),
      y: Math.min(...driverPoints.map(p => (1 - p.y) * height / 2)), right: Math.max(...driverPoints.map(p => (p.x + 1) * width / 2)),
      bottom: Math.max(...driverPoints.map(p => (1 - p.y) * height / 2)) } : null;
    for (const plaque of layoutGrovePlaques(plaques, { width, height, promptBottom: compositionPromptBottom,
      reserved: [...compositionReserved, ...(driverBounds ? [driverBounds] : [])] })) {
      const token = plaques.find(item => item.id === plaque.id).token;
      token.labelMesh.scale.set(plaque.worldWidth, plaque.worldHeight, 1);
      token.labelMesh.center.set(plaque.center.x, plaque.center.y);
      token.plaquePresentation = plaque;
      const centerX = plaque.bounds.x + plaque.bounds.width / 2, centerY = plaque.bounds.y + plaque.bounds.height / 2;
      token.plaqueLeader.visible = Math.hypot(centerX - plaque.anchor.x, centerY - plaque.anchor.y) > 1;
      if (token.plaqueLeader.visible) {
        const anchor = token.labelMesh.getWorldPosition(new THREE.Vector3()), depth = anchor.clone().project(camera).z;
        const end = new THREE.Vector3(centerX * 2 / width - 1, 1 - centerY * 2 / height, depth).unproject(camera);
        const positions = token.plaqueLeader.geometry.attributes.position;
        const localEnd = token.group.worldToLocal(end);
        positions.setXYZ(0, token.labelMesh.position.x, token.labelMesh.position.y, token.labelMesh.position.z);
        positions.setXYZ(1, localEnd.x, localEnd.y, localEnd.z); positions.needsUpdate = true;
        token.plaqueLeader.geometry.computeBoundingSphere();
      }
    }
  }

  function updateHud() {
    const theme = themeFor(state);
    renderer.domElement.dataset.playerX = state.player.x.toFixed(2);
    renderer.domElement.dataset.playerZ = state.player.z.toFixed(2);
    renderer.domElement.dataset.speed = state.player.speed.toFixed(2);
    renderer.domElement.dataset.targetTree = repairForState(state)?.answer || "";
    renderer.domElement.dataset.targetCue = repairForState(state)?.cue || "";
    renderer.domElement.dataset.choiceLocked = state.gateLocked ? "1" : "0";
    renderer.domElement.dataset.nearTree = state.nearTreeLabel;
    renderer.domElement.dataset.treeCount = String(state.tokens.filter(token => !token.smashed).length);
    renderer.domElement.dataset.correctTreeCount = String(state.tokens.filter(token => token.isCorrect && !token.smashed).length);
    renderer.domElement.dataset.itemIndex = String(state.itemIndex);
    renderer.domElement.dataset.correct = String(state.correct);
    const repair = repairForState(state);
    renderer.domElement.dataset.completedRepair = completedSentenceForRepair(repair, state.selectedAnswer || repair?.answer);
    if (state.frameGroup) {
      renderer.domElement.dataset.frameX = state.frameGroup.position.x.toFixed(2);
      renderer.domElement.dataset.frameZ = state.frameGroup.position.z.toFixed(2);
    }
    nodes.room.textContent = `${theme.name} · ${CLEARINGS[state.stage]}`;
    nodes.prompt.textContent = currentPrompt();
    const picture = starGalleryPicture(repair);
    nodes.picture.hidden = !picture;
    if (picture) {
      if (nodes.pictureImage.getAttribute("src") !== picture.src) nodes.pictureImage.src = picture.src;
      nodes.pictureImage.alt = picture.alt;
    } else {
      nodes.pictureImage.removeAttribute("src");
      nodes.pictureImage.alt = "";
    }
    nodes.display.textContent = state.gateLocked
      ? completedSentenceForRepair(repair, state.selectedAnswer || repair?.answer)
      : repair?.display || "";
    const hasStimulusAudio=Boolean(currentLearningRound()?.optionalStimulusAudio);
    const hasCurrentAudio=state.gateLocked?cue.hasReadback(nodes.display.textContent):hasStimulusAudio;
    const canReplay = soundAllowed(options)&&hasCurrentAudio;
    nodes.replay.hidden=!hasCurrentAudio;
    nodes.replay.disabled = !canReplay;
    nodes.replay.style.opacity = canReplay ? "1" : "0.72";
    nodes.replay.style.cursor = canReplay ? "pointer" : "not-allowed";
    nodes.replayLabel.textContent = canReplay ? state.gateLocked?"Hear your repaired sentence":"Hear sentence again" : "Sentence shown - sound off";
    nodes.replay.setAttribute("aria-label", canReplay ? state.gateLocked?"Hear your repaired sentence":"Hear the sentence again" : "Sentence shown; sound is off");
    nodes.score.textContent = `${state.score} pts`;
    nodes.streak.textContent = `Streak x${Math.max(1, state.combo)}`;
    const localCount = Math.min(state.level.items.length, state.itemIndex + Number(state.gateLocked));
    if (nodes.status.dataset.progress !== String(localCount)) {
      nodes.status.dataset.progress = String(localCount);
      [nodes.basket,nodes.apple,nodes.jug,nodes.flowers].forEach((node,i)=>{node.style.visibility = i < localCount ? "visible" : "hidden";});
    }
    nodes.progress.style.width = `${Math.round(localCount / state.level.items.length * 100)}%`;
    nodes.progress.style.background = "#3454C8";
    nodes.focus.style.width = `${Math.round((state.rush > 0 ? 1 : state.focus / 100) * 100)}%`;
    nodes.focus.style.background = state.rush > 0 ? theme.accent2 : "#ffffff";
    nodes.status.textContent = state.nearTreeLabel ? `Cut ${state.nearTreeLabel}?` : `${CLEARINGS[state.stage]} · ${localCount}/${state.level.items.length}`;
    nodes.cut.style.opacity = state.nearTreeLabel ? "1" : "0.55";

    nodes.feedback.style.opacity = resultDwell?.active ? "1" : state.feedback.life > 0 ? String(easeOut(state.feedback.life / state.feedback.maxLife)) : "0";
    nodes.feedbackMain.textContent = state.feedback.text;
    nodes.feedbackSub.textContent = state.feedback.sub;
    const showingStory=state.level.story && state.gateLocked && resultDwell?.active;
    const panel=nodes.storyStrip;
    panel.hidden=!showingStory;
    if(showingStory) {
      const lines=state.level.items.map(item=>item.repairs[0]);
      const step=state.itemIndex===3 ? Math.min(3,Math.max(0,Math.floor((7600-resultDwell.remainingMs)/1900))) : state.itemIndex;
      if(panel.dataset.key!==lines[state.itemIndex].id){
        panel.dataset.key=lines[state.itemIndex].id;
        panel.replaceChildren(...lines.slice(0,state.itemIndex+1).map(line=>{
          const img=document.createElement('img');
          img.src=starGalleryPicture(line).src;img.alt=line.cue;
          return img;
        }));
      }
      Array.from(panel.children).forEach((img,i)=>{img.classList.toggle('sg-current',i===step);});
      nodes.feedbackMain.textContent=lines[step].completedSentence;
      nodes.feedbackSub.textContent=CLEARINGS[state.stage]+' · '+(step+1)+' of 4';
    }
    nodes.feedbackMain.style.color = state.feedback.tone === "bad" ? "#ffabb6" : theme.accent2;

    if (state.countdown > 0) {
      const repair = repairForState(state);
      nodes.countdown.style.display = "flex";
      nodes.countdownPrompt.textContent = `Find the tree that fixes:`;
      nodes.countdownPicture.hidden = !picture;
      if (picture) {
        nodes.countdownPictureImage.src = picture.src;
        nodes.countdownPictureImage.alt = picture.alt;
      }
      nodes.countdownDisplay.textContent = repair?.display || "";
      nodes.countdownMain.textContent = state.countdown <= 0.72 ? "BEGIN" : String(Math.ceil(state.countdown));
      nodes.countdownMain.style.color = state.countdown <= 0.72 ? "#CCD5F4" : theme.accent2;
    } else {
      nodes.countdown.style.display = "none";
    }
  }

  function update(dt) {
    if (state.paused || state.ended) return;
    dt = Math.min(0.05, dt);
    blenderLandmarks?.update(dt);
    gardenWorld?.update(dt);
    if (state.countdown > 0) {
      state.countdown = Math.max(0, state.countdown - dt);
      updateScenery(dt);
      updateHazards(dt * 0.35);
      updateTrails(dt);
      updateFrame(dt);
      state.feedback.life = Math.max(0, state.feedback.life - dt);
      updateHud();
      return;
    }
    updateScenery(dt);
    updateControls(dt);
    updateTrails(dt);
    updateTokens(dt);
    updateHazards(dt);
    updateFrame(dt);
    state.rush = Math.max(0, state.rush - dt);
    state.invulnerable = Math.max(0, state.invulnerable - dt);
    state.cutterRemaining = Math.max(0, state.cutterRemaining - dt);
    state.feedback.life = Math.max(0, state.feedback.life - dt);
    sincePracticeSave+=dt;
    if(sincePracticeSave>=2)persistPractice();
    updateHud();
  }

  const simulation=createSentenceGroveStepper(dt => {
    Object.assign(previousPlayer, state.player); previousSteer = state.steerVisual;
    update(dt);
  });
  function animate(now) {
    const dt = readFrameDelta(now);
    if (graphicsLoading) { simulation.reset(); resetMotion(); return; }
    const frozen=state.paused||document.hidden;
    const revision=`${mountWidth()}:${mountHeight()}:${gardenWorld?.root.userData.assetState}:${gardenWorld?.delivery()['garden-rover']}:${blenderLandmarks?.root.userData.assetState}:${Boolean(canvasSurface)}:${canvasSurface?.deliveryRevision()}`;
    if(!renderGate.shouldRender(frozen,revision)){simulation.reset();resetMotion();return;}
    simulation.advance(dt,()=>!state.paused&&!state.ended&&!document.hidden);
    const alpha = simulation.inspect().remainder / simulation.inspect().fixedStep;
    if (frozen || state.ended) resetMotion();
    else {
      interpolateArcadeMotion(previousPlayer, state.player, alpha, visualPlayer, ['x', 'z', 'yaw', 'speed'], ['yaw']);
      visualSteer = previousSteer + (state.steerVisual - previousSteer) * alpha;
    }
    const presentationDt = frozen || state.ended ? 0 : dt;
    updateVehicle(presentationDt);
    updateCamera(presentationDt);
    const retainedRoverDelivery = gardenWorld?.delivery()['garden-rover'] || 'pending';
    // A missing shrub may prevent aggregate scenery readiness while the real
    // retained rover has already decoded. Its individual receipt admits that
    // exact model; it must not be replaced with asset-free driver recovery.
    if (retainedRoverDelivery === 'delivered' && state.vehicle?.userData.authoredAsset !== 'garden-rover'
      && gardenWorld.attachRover(state.vehicle)) {
      authoredWorld?.attachRover(state.vehicle);
      premiumRender.prepareObject(state.vehicle);
    }
    authoredWorld?.setRetainedRoverDelivery(retainedRoverDelivery);
    authoredWorld?.update(camera, state, dt, Boolean(motionQuery?.matches));
    sceneryDetails?.update(camera);
    mount.dataset.gardenWorldState = gardenWorld?.root.userData.assetState || 'loading';
    mount.dataset.retainedRoverDelivery = retainedRoverDelivery;
    mount.dataset.gardenVehicle = state.vehicle?.userData.authoredAsset || 'fallback';
    mount.dataset.blenderWorldState = blenderLandmarks?.root.userData.assetState || "loading";
    mount.dataset.blenderWorldTime = String(blenderLandmarks?.root.userData.animationTime || 0);
    const renderedTier = premiumRender.render(Math.min(.05,dt));
    if (renderedTier !== qualityTier) {
      qualityTier = renderedTier;
      gardenWorld?.setQuality(qualityTier);
      applyQualityTier(renderer, qualityTier, { floor: 1 });
    }
  }
  const loop = createFrameLoop(animate);

  function onKeyDown(event) {
    if (isInteractiveKeyTarget(event.target, event.key)) return;
    if (state.ended || state.paused) return;
    const horizontal = laneDirectionForKey(event.key);
    const vertical = verticalDirectionForKey(event.key);
    if (horizontal < 0) {
      event.preventDefault();
      keys.left = true;
      if (!event.repeat) state.player.yaw += 0.08;
    } else if (horizontal > 0) {
      event.preventDefault();
      keys.right = true;
      if (!event.repeat) state.player.yaw -= 0.08;
    } else if (vertical < 0) {
      event.preventDefault();
      keys.up = true;
      if (!event.repeat) state.player.speed = Math.max(state.player.speed, 1.8);
    } else if (vertical > 0) {
      event.preventDefault();
      keys.down = true;
      if (!event.repeat) state.player.speed = Math.min(state.player.speed, -1.2);
    } else if (event.key === "Shift") {
      event.preventDefault();
      keys.boost = true;
    } else if (isPrimaryActionKey(event.key)) {
      event.preventDefault();
      tryCutNearestTree();
    }
  }

  function onKeyUp(event) {
    const horizontal = laneDirectionForKey(event.key);
    const vertical = verticalDirectionForKey(event.key);
    if (horizontal < 0) keys.left = false;
    else if (horizontal > 0) keys.right = false;
    else if (vertical < 0) keys.up = false;
    else if (vertical > 0) keys.down = false;
    else if (event.key === "Shift") keys.boost = false;
  }

  function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(1, rect.width);
    const y = (event.clientY - rect.top) / Math.max(1, rect.height);
    state.pointer.steer = clamp((x - 0.5) * 2.35, -1, 1);
    state.pointer.throttle = y < 0.72 ? 1 : y > 0.88 ? -0.6 : 0.45;
  }

  function onPointerDown(event) {
    event.preventDefault();
    if(state.paused||state.ended||state.saveHeld)return;
    state.pointer.active = true;
    renderer.domElement.setPointerCapture?.(event.pointerId);
    updatePointer(event);
    playSfx(options, playTapSound);
  }

  function onPointerMove(event) {
    if (!state.pointer.active) return;
    updatePointer(event);
  }

  function onPointerUp(event) {
    event.preventDefault();
    state.pointer.active = false;
    state.pointer.steer = 0;
    state.pointer.throttle = 0;
  }

  function bindTouchButton(node, key) {
    if (!node) return;
    const down = event => {
      event.preventDefault();
      event.stopPropagation();
      if (state.ended || state.paused || event.repeat) return;
      if (event.pointerId !== undefined) node.setPointerCapture?.(event.pointerId);
      node.style.transform = "translateY(2px) scale(.98)";
      keys[key] = true;
      if (key === "left") state.player.yaw += 0.08;
      if (key === "right") state.player.yaw -= 0.08;
      if (key === "up") state.player.speed = Math.max(state.player.speed, 1.8);
      if (key === "down") state.player.speed = Math.min(state.player.speed, -1.2);
    };
    const up = event => {
      event?.preventDefault?.();
      event?.stopPropagation?.();
      node.style.transform = "";
      keys[key] = false;
    };
    node.addEventListener("keydown", event => { if (isPrimaryActionKey(event.key)) down(event); });
    node.addEventListener("keyup", event => { if (isPrimaryActionKey(event.key)) up(event); });
    node.addEventListener("blur", up);
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    node.addEventListener("lostpointercapture", up);
  }

  let detachResize = attachResize({
    mount,
    renderer,
    camera,
    width: mountWidth,
    height: mountHeight,
    listenToWindow: false,
    updateStyle: false,
    onResize: handleResize
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);
  renderer.domElement.addEventListener("pointercancel", onPointerUp);
  bindTouchButton(nodes.moveForward, "up");
  bindTouchButton(nodes.moveBack, "down");
  bindTouchButton(nodes.turnLeft, "left");
  bindTouchButton(nodes.turnRight, "right");
  function cutAtControl(event) {
    event.preventDefault();
    event.stopPropagation();
    playSfx(options, playTapSound);
    tryCutNearestTree();
  }
  nodes.cut.addEventListener("pointerdown", cutAtControl);
  nodes.cut.addEventListener("click", event => {
    // Pointer input acts on press. The browser activates the focused button
    // with a separate click for keyboard and assistive input.
    if (event.detail === 0) cutAtControl(event);
  });
  nodes.replay.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    if(resultDwell?.active)resultDwell.waitFor(replayResult?.());
    else speakItem();
  });
  options.onSessionStart?.(options.sessionSeed);
  startLevel(state.stage,heldSession);
  initialized=true;
  persistPractice();
  if(heldSession?.ended)pendingCompletion=true;
  else if(heldSession?.gateLocked)beginResultDwell();

  let introActive = false;

  function pausePlay(){
    neutralizeArcadeInput(keys,state.pointer);state.paused=true;simulation.reset();resetMotion();
    frameTimer.pause();tasks.pause();resultDwell?.pause();cue.stop();cancelSpeech();
  }
  function resumePlay(){
    if(introActive||state.saveHeld||externalPause||document.hidden)return;
    neutralizeArcadeInput(keys,state.pointer);state.paused=false;simulation.reset();resetMotion();
    frameTimer.resume();tasks.resume();
    if(pendingCompletion){pendingCompletion=false;finishGame();return;}
    if(resultDwell?.active){resultDwell.waitFor(replayResult?.());resultDwell.resume();}
    else if(!state.ended&&soundAllowed(options))void speakItem();
    const host=mount.closest(".lg-game-player-main");
    if(!host?.contains(document.activeElement))mount.focus({preventScroll:true});
  }
  const onVisibility=()=>{
    if(document.hidden){persistPractice();pausePlay();}
    else if(!externalPause)resumePlay();
  };
  const onBlur=()=>{persistPractice();neutralizeArcadeInput(keys,state.pointer);};
  document.addEventListener("visibilitychange",onVisibility);window.addEventListener("blur",onBlur);

  const api = {
    pause() {
      externalPause=true;persistPractice();pausePlay();
    },
    resume() {
      externalPause=false;
      if(state.saveHeld){continueAfterSave();return;}
      resumePlay();
    },
    destroy() {
      if(disposed)return;
      persistPractice();disposed=true;
      state.ended = true;
      cue.dispose();cancelSpeech();
      loop.stop();
      detachContextGuard();
      tasks.cancel(); resultDwell?.cancel();
      detachResize();
      motionQuery?.removeEventListener?.("change", syncMotionPreference);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("visibilitychange",onVisibility);window.removeEventListener("blur",onBlur);
      retrySave.removeEventListener("click",continueAfterSave);

      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      clearLevel();
      premiumRender.destroy();
      disposeRenderer(renderer,{forceContextLoss:true});
      if (overlay.parentNode === mount) mount.removeChild(overlay);
      if (options.debugGlobalName && window[options.debugGlobalName] === api) delete window[options.debugGlobalName];
      if (import.meta.env.DEV && window.__sentenceGroveSnapshot === readSnapshot) delete window.__sentenceGroveSnapshot;
      mount.style.position = previousPosition;
    },
    debugSnapshot({ history = true } = {}) {
      return structuredClone({
        kind: options.kind,
        stage: state.stage,
        world: state.level?.world,
        levelTitle: state.level?.title,
        itemIndex: state.itemIndex,
        score: state.score,
        correct: state.correct,
        total,
        mistakes: state.mistakes,
        hazardHits: state.hazardHits,
        combo: state.combo,
        countdown: state.countdown,
        currentRepair: repairForState(state),
        currentCompletedSentence: completedSentenceForRepair(repairForState(state), state.selectedAnswer || repairForState(state)?.answer),
        currentAcceptedAnswers: acceptedRepairAnswers(repairForState(state)),
        player: { ...state.player },
        vehicleYaw: state.vehicle?.rotation.y,
        motion: { previous: {...previousPlayer}, visual: {...visualPlayer}, vehicleQuaternion: state.vehicle?.quaternion.toArray(), cameraPosition:camera.position.toArray(), stepper: simulation.inspect() },
        gateLocked: state.gateLocked,
        nearTreeLabel: state.nearTreeLabel,
        elapsedTime, graphicsLoading, warmup: warmupReceipt ? {...warmupReceipt} : null,
        paused: state.paused,
        saveHeld:state.saveHeld,completionReported,worldStage:state.worldStage,
        authoredWorld: authoredWorld?.inspect() || null,
        authoredScenery: sceneryDetails?.inspect() || null,
        canvasRecovery: canvasSurface?.inspect() || null,
        simulation:simulation.inspect(),learning:{contentVersion:SENTENCE_GROVE_CONTENT_VERSION,construct:SENTENCE_GROVE_CONSTRUCT,sessionSeed:options.sessionSeed,journeyIndex,originStage,originRepairSlot,legacyResume,
          ...(history ? evidence : { firstResponseCount:evidence.firstResponses.length,assistedRetryCount:evidence.assistedRetries.length,
            acceptedResponseCount:evidence.acceptedResponses.length,completionCount:evidence.completions.length,motorEvents:evidence.motorEvents })},cue:cue.snapshot(),
        repairedSentenceVoice:cue.readbackSnapshot(),voiceMix:cue.mixSnapshot(),
        input: {
          keys: { ...keys },
          pointer: { ...state.pointer }
        },
        mapBounds: state.mapBounds,
        frame: state.frameGroup
          ? {
              x: state.frameGroup.position.x,
              z: state.frameGroup.position.z,
              yaw: state.frameGroup.rotation.y
            }
          : null,
        targetTree: repairForState(state)?.answer || null,
        tokens: state.tokens.map(token => ({
          label: token.label,
          isCorrect: token.isCorrect,
          smashed: token.smashed,
          cooldown: token.cooldown,
          position: token.group ? { x: token.group.position.x, z: token.group.position.z } : null,
          screenLabel: token.labelMesh ? (() => {
            const worldPoint = token.labelMesh.getWorldPosition(new THREE.Vector3()), point = worldPoint.clone().project(camera);
            const rect = renderer.domElement.getBoundingClientRect(), canvasPlaque = canvasSurface?.inspect()?.labels.find(row => row.label === token.label);
            const depth = -worldPoint.clone().applyMatrix4(camera.matrixWorldInverse).z;
            const projectedScale = depth > .1 ? rect.height * camera.projectionMatrix.elements[5] / (2 * depth) : 0;
            const scale = token.labelMesh.getWorldScale(new THREE.Vector3()), w = scale.x * projectedScale, h = scale.y * projectedScale;
            const anchor = { x: (point.x + 1) * rect.width / 2, y: (1 - point.y) * rect.height / 2 };
            const left = anchor.x - token.labelMesh.center.x * w, top = anchor.y - (1 - token.labelMesh.center.y) * h;
            const bounds = canvasPlaque?.bounds || { x: left, y: top, width: w, height: h, right: left + w, bottom: top + h };
            return { x: bounds ? rect.left + bounds.x + bounds.width / 2 : rect.left + (point.x + 1) * rect.width / 2,
              y: bounds ? rect.top + bounds.y + bounds.height / 2 : rect.top + (1 - point.y) * rect.height / 2,
              anchor: { x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2 },
              glyphPixels: canvasPlaque?.glyphPixels ?? h * token.labelMesh.material.map.userData.plaque.glyphFraction,
              bounds: bounds ? { ...bounds, x: rect.left + bounds.x, y: rect.top + bounds.y,
                right: rect.left + bounds.right, bottom: rect.top + bounds.bottom } : null,
              visible: point.z >= -1 && point.z < 1 };
          })() : null,
          playerDistance: token.group ? Math.hypot(token.group.position.x - state.player.x, token.group.position.z - state.player.z) : null
        })),
        hazards: state.hazards.map(hazard => ({
          x: hazard.mesh.position.x,
          z: hazard.mesh.position.z,
          stun: hazard.stun
        }))
      });
    },
    markSupported(reason="mission-help") {
      const round=currentLearningRound();if(!round||typeof reason!=="string"||!reason||reason.length>80)return;
      supportReasons[round.roundId]=[...new Set([...(supportReasons[round.roundId]||[]),reason])].slice(-24);
      persistPractice();
    },
    soundChanged() {
      cue.stop();cancelSpeech();
      if(state.paused||state.ended||!soundAllowed(options))return;
      if(resultDwell?.active)resultDwell.waitFor(replayResult?.());
      else void speakItem();
    },
    debugStartLevel(stage) {
      startLevel(stage);
      updateHud();
      return api.debugSnapshot();
    }
  };
  function switchToCanvas() {
      if (canvasSurface || disposed) return;
      warmupGeneration++; graphicsLoading=false; loadingNotice.hidden=true;
      const wasPaused = state.paused;
      persistPractice(); pausePlay();
      const oldRenderer = renderer, oldPipeline = premiumRender;
      oldRenderer.domElement.removeEventListener("pointerdown", onPointerDown);
      oldRenderer.domElement.removeEventListener("pointermove", onPointerMove);
      oldRenderer.domElement.removeEventListener("pointerup", onPointerUp);
      oldRenderer.domElement.removeEventListener("pointercancel", onPointerUp);
      detachResize();
      canvasSurface = createSentenceGroveCanvasSurface(THREE, {
        atlases: options.groveAtlases, camera: () => camera,
        getState: () => state, getTheme: () => themeFor(state), getTime: () => elapsedTime, getPromptBottom: () => compositionPromptBottom
      });
      renderer = canvasSurface.renderer; premiumRender = canvasSurface.pipeline; qualityTier = 'low';
      renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none";
      mount.insertBefore(renderer.domElement, overlay);
      renderer.domElement.addEventListener("pointerdown", onPointerDown);
      renderer.domElement.addEventListener("pointermove", onPointerMove);
      renderer.domElement.addEventListener("pointerup", onPointerUp);
      renderer.domElement.addEventListener("pointercancel", onPointerUp);
      detachResize = attachResize({ mount, renderer, camera, width: mountWidth, height: mountHeight,
        listenToWindow: false, updateStyle: false, onResize: handleResize });
      renderer.setSize(mountWidth(), mountHeight());
      oldPipeline.destroy(); disposeRenderer(oldRenderer);
      if (!wasPaused && !state.saveHeld && !externalPause && !document.hidden) resumePlay();
  }
  const detachContextGuard = attachContextLossGuard(renderer, {
    onLost: switchToCanvas,
    onRestored: () => {
      if (canvasSurface) return;
      premiumRender.restoreContext();
      api.resume();
    }
  });
  const readSnapshot = options => api.debugSnapshot(options);
  if (import.meta.env.DEV) window.__sentenceGroveSnapshot = readSnapshot;
  if (options.debugGlobalName) window[options.debugGlobalName] = api;
  options.onEngineReady?.(api);
  if(pendingCompletion&&!state.saveHeld)schedule(()=>{pendingCompletion=false;finishGame();},0);
  loop.start(true); // immediate first tick preserves the old synchronous animate() call
  return api;
}

export default function StarGalleryArcadeGame({
  practiceReviewHost,
  kind,
  difficulty = "easy",
  sessionSeed = 0, journey = null,
  startLevel = 0,
  progressScopeKey,
  onSessionStart,
  onScoreUpdate,
  onProgressUpdate,
  onComplete,
  onCheckpoint,
  onEngineReady,
  debugGlobalName,
  groveAtlases = null,
  isSoundEnabled = true
}) {
  const [books,setBooks]=useState([]);
  const mountRef = useRef(null);
  const soundRef = useRef(isSoundEnabled);
  const engineRef=useRef(null);
  const handlersRef = useRef({
    onScoreUpdate,
    onProgressUpdate,
    onComplete,
    onCheckpoint,
    onEngineReady,
    onSessionStart
  });

  useEffect(() => {
    soundRef.current = isSoundEnabled;engineRef.current?.soundChanged?.();
  }, [isSoundEnabled]);

  useEffect(() => {
    handlersRef.current = {
      onScoreUpdate,
      onProgressUpdate,
      onComplete,
      onCheckpoint,
      onEngineReady,
      onSessionStart
    };
  }, [onScoreUpdate, onProgressUpdate, onComplete, onCheckpoint, onEngineReady,onSessionStart]);

  useEffect(() => {
    if (!mountRef.current) return undefined;
    const engine = createStarGalleryEngine(mountRef.current, {
      kind,
      difficulty,
      sessionSeed, journey,
      startLevel,
      progressScopeKey,
      debugGlobalName,
      groveAtlases,
      onBooks:setBooks,
      getSound: () => soundRef.current,
      onScoreUpdate: score => handlersRef.current.onScoreUpdate?.(score),
      onProgressUpdate: (current, totalValue) => handlersRef.current.onProgressUpdate?.(current, totalValue),
      onComplete: (stars, finalScore, totalValue, evidence) => handlersRef.current.onComplete?.(stars, finalScore, totalValue,evidence),
      onCheckpoint: (level, totalLevels) => handlersRef.current.onCheckpoint?.(level, totalLevels),
      onEngineReady: api => handlersRef.current.onEngineReady?.(api),
      onSessionStart: seed => handlersRef.current.onSessionStart?.(seed)
    });
    engineRef.current=engine;return () => {if(engineRef.current===engine)engineRef.current=null;engine.destroy();};
  }, [kind, difficulty, sessionSeed, startLevel, debugGlobalName, journey,progressScopeKey,groveAtlases]);

  return <>
    {practiceReviewHost && books.length>0 && createPortal(<GroveReader levels={books} names={CLEARINGS}/>,practiceReviewHost)}
    <div
      ref={mountRef}
      tabIndex={-1}
      style={{
        width: "100%",
        height: "100%",
        minHeight: "360px",
        background: "#050716",
        overflow: "hidden"
      }}
    />
  </>;
}
