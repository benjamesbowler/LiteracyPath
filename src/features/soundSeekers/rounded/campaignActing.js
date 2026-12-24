import { Euler, Group, Quaternion, Vector3 } from 'three';

// Positions, effects and articulation are strictly presentational. Neither
// animation nor proximity selects a response or changes campaign progress.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const follow = (a, b, dt, rate) => a + (b - a) * (1 - Math.exp(-dt * rate));
const satin = new WeakSet();

// Source colours include short-range baked occlusion. Add a broad angled
// fleece rim, a woven scarf edge and a narrower satin highlight for the boots,
// snouts and eyes. This uses the existing forward pass and no new textures.
function finish(material) {
  if (!material.isMeshStandardMaterial || satin.has(material)) return;
  satin.add(material);
  const fur = /wool|tuft|body|wing|crest/i.test(material.name);
  const cloth = /scarf/i.test(material.name);
  const mapped = material.name === 'Pal coat';
  if (/glint/i.test(material.name)) material.emissive.setScalar(.6);
  if (!fur && !cloth && !mapped) return;
  material.customProgramCacheKey = () => mapped ? 'pal-coat-v1' : cloth ? 'pal-cotton-v1' : 'pal-fleece-v1';
  material.onBeforeCompile = shader => {
    if (mapped) {
      shader.vertexShader = 'attribute vec2 _surface; varying vec2 palForm;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npalForm = _surface;');
      shader.fragmentShader = 'varying vec2 palForm;\n' +
        shader.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = palForm.x;');
    }
    const softness = mapped ? 'palForm.y' : cloth ? '.46' : '.8';
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
      'float grazing = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);' +
      'outgoingLight += ' + softness + ' * grazing * grazing * (.45 + .55 * normal.y) * ' +
      '(vec3(.18, .14, .1) + .32 * diffuseColor.rgb);\n#include <opaque_fragment>');
  };
}

// Measure actual boot/hoof vertices at bind, once at character load. A tail,
// hat, held discovery or outstretched arm cannot inflate the walking radius.
export function actorFootprint(model) {
  model.updateMatrixWorld(true);
  const center = new Vector3().setFromMatrixPosition(model.matrixWorld);
  const point = new Vector3();
  let radius2 = 0;
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const { skinIndex, position } = mesh.geometry.attributes;
    const feet = mesh.skeleton.bones.map(bone => /^Foot/.test(bone.name));
    for (let i = 0; i < position.count; i++) {
      if (!feet[skinIndex.getX(i)]) continue;
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).sub(center);
      if (point.y < .32 * model.scale.y) radius2 = Math.max(radius2, point.x ** 2 + point.z ** 2);
    }
  });
  return Math.sqrt(radius2);
}

// Authored stride length divided by clip duration, before world scaling.
// The short hoof contact on Bouncy's bound covers 20% of a full stride.
const pace = { bouncy: 2.36 * 24 / 20, woolly: .79, clucky: .87, splashy: .91 };
export function campaignWalkRate(id, speed, modelScale = 1) {
  const rate = Math.max(0, speed) / (Math.max(.001, modelScale) * (pace[id] ?? 1.35));
  return id === 'bouncy' ? rate : Math.min(rate, id === 'woolly' ? 3.15 : id === 'clucky' || id === 'splashy' ? 2.78 : 2.23);
}

// Preserve the clip mixer’s position/quaternion/scale, including when it
// optimises away writes on identical frames. Append the actor's performance
// to the local bone matrix, never to the previous frame's acted pose.
export function createCampaignActor(model, id) {
  const bones = {};
  const channels = [];
  const bouncy = id === 'bouncy';
  model.getObjectByName('CampaignHandHold')?.removeFromParent();
  model.traverse(node => {
    if (node.isSkinnedMesh) finish(node.material);
    if (!node.isBone) return;
    bones[node.name] = node;
    node.matrixAutoUpdate = false;
    channels.push(node);
  });
  const blender = Boolean(bones.Root);
  const grip = new Group();
  grip.name = 'CampaignHandHold';
  if (bouncy && bones.Body) {
    grip.position.set(0, -.36, .47);
    grip.rotation.x = Math.PI / 2;
    bones.Body.add(grip);
  }
  const offset = new Quaternion(), angles = new Euler(), orientation = new Quaternion();
  const shifted = new Vector3(), size = new Vector3();
  // Campaign models use Y-up joints. Blender armatures retain Z-up below
  // their rotated root. All performance arguments use campaign coordinates.
  function pose(bone, pitch = 0, yaw = 0, roll = 0, x = 0, y = 0, z = 0, blink = 1, replace = 0) {
    if (!bone) return;
    if (blender) {
      angles.set(pitch, -roll, yaw, 'ZXY');
      shifted.set(x, -z, y);
    } else {
      angles.set(pitch, yaw, roll, 'YXZ');
      shifted.set(x, y, z);
    }
    shifted.add(bone.position);
    orientation.copy(bone.quaternion);
    if (replace) orientation.slerp(identity, replace);
    orientation.premultiply(offset.setFromEuler(angles));
    size.copy(bone.scale);
    if (blender) size.z *= blink;
    else size.y *= blink;
    bone.matrix.compose(shifted, orientation, size);
    bone.matrixWorldNeedsUpdate = true;
  }
  const identity = new Quaternion();
  const seed = [...id].reduce((v,c) => (31*v + c.charCodeAt(0)) % 997, 1) / 997;
  const shy = ['shy','dino-shy','sleepy','dozy','woolly'].includes(id);
  const keen = ['muddy','zippy','brave','speedy','spark','giggly'].includes(id);
  const weight = ['stone','dino-grumpy','sunny','hungry'].includes(id) ? .6 : shy ? .72 : keen ? 1.2 : 1;
  let look = 0, eyes = 0, lean = 0, ears = 0, scarf = 0, tuck = 0, landing = 0;
  let liftBefore = 0, greeting = 0, greeted = false, time = 0, blinkAt = 1.2 + seed * 2.81;
  const arms = [bones.ArmL || bones.WingL || bones.ArmLeft, bones.ArmR || bones.WingR || bones.ArmRight];
  const earPair = [bones.EarL || bones.EarLeft, bones.EarR || bones.EarRight];
  const eyesPair = [bones.EyeL, bones.EyeR];
  const feet = [bones.FootL, bones.FootR];
  let phase = 0;
  const duration = id==='woolly' ? 32/24 : blender ? 1 : ['sleepy','dozy','shy','dino-shy','dino-grumpy','stone'].includes(id) ? .91 : keen || id==='cheeky' ? .69 : .8;
  const walkingFeet = channels.filter(b=>/^Foot/.test(b.name)).map(bone=>({
    bone, rest:bone.position.clone(), opposite:/R(ight)?$/.test(bone.name)!==bone.name.includes('Back')
  }));
  // Ground contacts sit on each sole rather than at the ankle pivot. These
  // hidden sockets have no geometry and track the actual animated foot.
  const soles = walkingFeet.map(({bone,rest})=>{
    const marker = bone.getObjectByName('Sole') || new Group();
    marker.name='Sole';
    if (blender) marker.position.set(0,bouncy?-.052:-.025,-rest.z);
    else marker.position.set(0,-rest.y,.048);
    if (!marker.parent) bone.add(marker);
    return marker;
  });
  // Contact time shortens as a walk becomes a run. Pin during stance and
  // release on a smooth arc, so small Pals can follow without cycling their
  // legs at the full travel speed. The gait is symmetric at the loop seam.
  function support(dt, speed) {
    const rate=campaignWalkRate(id,speed,model.scale.x)/duration;
    if (!rate) return;
    phase=(phase+rate*dt)%1;
    const travel=speed/(rate*model.scale.x);
    const stance=Math.min(.5,(blender?.35:.46)/travel);
    for (const {bone,rest,opposite} of walkingFeet) {
      const f=(phase+(opposite?.5:0))%1;
      const fly=Math.max(0,(f-stance)/(1-stance));
      const reach=travel*(f<=stance ? stance/2-f : -stance/2*Math.cos(Math.PI*fly));
      const height=(blender?.124:.15)*Math.sin(Math.PI*fly);
      const z=blender ? -rest.y : rest.z;
      const y=blender ? rest.z : rest.y;
      pose(bone,0,0,0,0, y+height-(blender?bone.position.z:bone.position.y+bones.Body.position.y),
        z+reach-(blender?-bone.position.y:bone.position.z));
    }
  }
  const ends = [bones.ScarfL, bones.ScarfR];
  function update(seconds, {
    speed = 0, lift = 0, verticalSpeed = 0, turn = 0, gaze = 0, welcome = false,
    celebrate = false, carry = false, splash = 0, reduced = false, paused = false
  } = {}) {
    if (paused) return;
    const dt = clamp(seconds, 0, .25);
    for (const bone of channels) bone.updateMatrix();
    if (!reduced) time += dt;
    const leap = reduced ? 0 : clamp(lift * 2.4, 0, 1);
    const v = clamp(verticalSpeed / 6.9, -1, 1) * leap;
    if (liftBefore > 0 && lift <= 0 && !reduced) landing = .32;
    liftBefore = lift;
    if (!greeted && welcome && !reduced) greeting = 1;
    greeted = Boolean(welcome);
    const gesture = Math.sin(Math.PI * greeting) ** 2 * weight;
    const impact = Math.sin(landing * Math.PI / .32) * Math.max(0, landing * 3.125);
    greeting = reduced ? 0 : Math.max(0, greeting - dt * (shy ? 1.2 : 1.65));
    landing = reduced ? 0 : Math.max(0, landing - dt);
    const focus = clamp(gaze, -.68, .68);
    eyes = reduced ? 0 : follow(eyes, focus, dt, 26);
    look = reduced ? 0 : follow(look, eyes, dt, shy ? 5 : 9);
    lean = reduced ? 0 : follow(lean, clamp(turn * .045, -.24, .24), dt, 9);
    const stride = reduced ? 0 : Math.min(1, speed / 4.6);
    ears = reduced ? 0 : follow(ears, -.2 * v - .18 * impact + gesture * .11, dt, 15);
    scarf = reduced ? 0 : follow(scarf, stride * .14 + leap * .29 - v * .16 + .26 * impact, dt, 8);
    tuck = reduced ? Number(Boolean(carry)) : follow(tuck, Number(Boolean(carry)), dt, 23);
    if (time > blinkAt + .16) blinkAt = time + 2.5 + seed * .88 + .88 * Math.cos(time);
    // A playful splash reaches Bouncy after Muddy’s hoof sweeps through
    // the water. Let the eyelids and ears react without resetting the clip.
    const wet = bouncy && !reduced ? clamp(splash,0,1) : 0;
    const blink = reduced ? 1 : 1 - .94 * Math.max(wet,Math.sin(Math.PI * clamp((time-blinkAt)/.16,0,1)) ** 2);
    const tilt = gesture * (shy ? .11 : -.08) + lean * .28;
    if (!reduced) {
      pose(bones.Head, .11 * gesture - .13 * v + .1 * impact + .09 * tuck - .17 * wet, .62 * look, tilt);
      pose(bones.Blink, 0, 0, 0, 0, 0, 0, blink);
      pose(bones.Gaze, 0, 0, 0, .028 * eyes, -.012 * tuck + .008 * gesture);
      pose(bones.Brow, 0, 0, -.04 * look, 0, .041 * gesture + .027 * Number(Boolean(celebrate)));
      pose(bones.Smile, 0, 0, 0, 0, -.015 * gesture - .024 * Number(Boolean(celebrate)));
    }
    if (!bouncy && !reduced && speed > .045 && !celebrate) support(dt,speed);
    if (bouncy) {
      pose(bones.Body, .059 * stride + .11 * v, lean * .31, -lean * .44,
        0, .07 * v - .172 * impact, 0);
    }
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      if (!reduced) {
        pose(eyesPair[i], 0, .06 * eyes, 0, .011 * eyes, -.006 * tuck, 0, blink);
        pose(earPair[i], .11 * scarf, .11 * lean, side * (ears + gesture * .06 + .35 * wet) + lean * .19);
      }
      if (bouncy) {
        pose(ends[i], -scarf * (i ? .87 : 1), 0, -.51 * lean);
        pose(feet[i], .17 * v, 0, 0, 0, leap * (.08 - .05 * v), -.09 * v);
        pose(arms[i], -1.11 * tuck + .22 * v * (1-tuck), -side * .46 * tuck,
          -side * (.21 * tuck + .58 * leap * (1-tuck)), 0, 0, 0, 1, tuck);
      } else if (!reduced && !celebrate) {
        const wave = gesture * (i ? .09 : .48 + .22 * Math.sin(greeting * 14));
        pose(arms[i], -.32 * wave, 0, side * wave);
      }
    }
  }
  function dispose() {
    grip.removeFromParent();
    for (const marker of soles) marker.removeFromParent();
    for (const bone of channels) {
      bone.matrixAutoUpdate = true;
      bone.updateMatrix();
    }
  }
  return { update, dispose, grip, feet:soles };
}
