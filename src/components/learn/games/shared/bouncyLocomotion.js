import { withRepairedImageVersion } from '../../../../utils/repairedImageVersion.js';

// Only the reviewed locomotion packing has missing sleeves. Other Bouncy
// atlases already include both arms, even when the pose foreshortens one.
const sheet = '/game-assets/physical-arcade/pals/bouncy-locomotion-v1.webp';
const needsRepair = withRepairedImageVersion(sheet) === sheet + '?v=bae0c0fefe3e';
const isLocomotion = atlas => needsRepair && atlas.runtime === sheet;

// Measured image-space grip centres. In the side poses the outward grip
// changes sides with the mirrored frame, keeping the hammer in the hoof.
const grips = [
  [[86, 251], [226, 251]], [[547, 247], [395, 247]],
  [[766, 259], [860, 246]], [[1081, 259], [1171, 246]],
  [[92, 660], [222, 670]], [[547, 671], [410, 662]],
  [[885, 629], [864, 669]], [[1196, 629], [1172, 668]],
  [[83, 1082], [214, 1076]], [[536, 1096], [391, 1095]],
  [[758, 1108], [873, 1081]], [[1211, 1030], [1188, 1067]]
];

export function bouncyLocomotionGrips(atlas, index, mirror) {
  if (!isLocomotion(atlas)) return null;
  const { cell, anchor } = atlas.frames[index];
  const hands = grips[index].map(([x, y]) => [
    (x - cell[0] - anchor[0]) * (mirror ? -1 : 1) / atlas.pixelsPerUnit,
    (cell[1] + anchor[1] - y) / atlas.pixelsPerUnit, .08
  ]);
  return mirror ? hands.reverse() : hands;
}

// Paint the missing turns once per decode, behind or in front of the
// original fleece as appropriate. Foot registration and UVs are unchanged.
export function composeBouncyLocomotion(atlas, picture) {
  if (!isLocomotion(atlas) || typeof document === 'undefined') return picture;
  if (picture.naturalWidth !== 1254 || picture.naturalHeight !== 1254) return null;
  const canvas = document.createElement('canvas');
  canvas.width = atlas.width;
  canvas.height = atlas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = '#170c08';
  ctx.lineWidth = 3.4;

  function hoof([x, y], far = false) {
    ctx.save();
    ctx.translate(x, y);
    const fill = ctx.createLinearGradient(0, -15, 0, 17);
    fill.addColorStop(0, far ? '#764127' : '#955334');
    fill.addColorStop(1, far ? '#462311' : '#562e19');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-18, 5);
    ctx.bezierCurveTo(-18, -22, 15, -23, 18, 4);
    ctx.bezierCurveTo(19, 21, -18, 21, -18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.quadraticCurveTo(3, 10, 1, 4);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }

  function sleeve(x, y, grip, far = false) {
    const [hx, hy] = grip;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(x - hx, hy - y));
    const length = Math.hypot(hx - x, hy - y);
    const fill = ctx.createLinearGradient(-16, 0, 13, length);
    fill.addColorStop(0, far ? '#ffd62c' : '#ffe33a');
    fill.addColorStop(.62, far ? '#ffc516' : '#ffdd2c');
    fill.addColorStop(1, '#ffb00d');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(-23, 1, -20, 15);
    ctx.quadraticCurveTo(-26, length * .58, -19, length - 17);
    ctx.quadraticCurveTo(-23, length + 3, 0, length + 4);
    ctx.quadraticCurveTo(22, length + 2, 18, length - 16);
    ctx.quadraticCurveTo(24, length * .57, 18, 15);
    ctx.quadraticCurveTo(22, 3, 13, -5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-13, -4);
    ctx.quadraticCurveTo(0, -12, 13, -5);
    ctx.fill();
    ctx.restore();
    hoof(grip, far);
  }

  // Both rear-view shoulders sit under the kerchief and back fleece.
  sleeve(519, 202, grips[1][0], true);
  sleeve(423, 202, grips[1][1], true);
  sleeve(822, 211, grips[2][1], true);
  sleeve(1134, 211, grips[3][1], true);
  // The receding hoof peeks out from its existing sleeve in these views.
  hoof(grips[4][1], true);
  hoof(grips[5][0], true);
  sleeve(430, 1056, grips[9][1], true);
  sleeve(824, 641, grips[6][0], true);
  sleeve(1133, 638, grips[7][0], true);
  sleeve(1143, 1047, grips[11][0], true);
  ctx.drawImage(picture, 0, 0);

  sleeve(111, 211, grips[0][0]);
  sleeve(201, 211, grips[0][1]);
  sleeve(795, 210, grips[2][0]);
  sleeve(1109, 209, grips[3][0]);
  sleeve(799, 1056, grips[10][0]);
  return canvas;
}
