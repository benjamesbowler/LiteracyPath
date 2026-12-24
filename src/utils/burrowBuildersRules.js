import { getChildWordAsset } from '../data/childAssets.js';
import { getLedaWordAudioPath } from '../data/ledaProductionAudio.js';
import { replayShuffle } from './gameReplay.js';
import { BURROW_BUILDERS_CONTENT_VERSION } from '../data/arcadeContentVersions.js';

export const BURROW_BUILDERS_VERSION = BURROW_BUILDERS_CONTENT_VERSION;
export const BUILD_GRID_SIZE = 11;
export const MAX_BUILD_BLOCKS = 180;
export const BUILD_PARTS = Object.freeze(['wood', 'stone', 'bridge', 'roof', 'window', 'garden', 'gate', 'bed', 'channel', 'dam']);
// Gathering receipts keep their original keys when the visible piles move to
// the island edge, so an existing save never receives those supplies twice.
export const BUILD_SUPPLY_PILES = Object.freeze([
  { x: 1, z: 8, type: 'wood', key: '1:6' },
  { x: 9, z: 6, type: 'stone', key: '8:6' },
  { x: 3, z: 1, type: 'wood', key: '3:2' },
]);
const BLOCK_HEIGHT = { wood: 1, stone: 1, bridge: .18, roof: .6, window: .9, garden: .65, gate: 1, bed: .6, channel: 0, dam: 1 };
const waterCache = new WeakMap();
const FIXED_SCENERY = new Set(['1:2', '8:3', '8:5', '0:3', '10:8']);
export const BUILD_ISLANDS = Object.freeze([
  { id: 'meadow', name: 'Meadow Homes', sky: '#c4e9ee', grass: '#82b84d', soil: '#a37a47', water: '#50bcd0' },
  { id: 'river', name: 'River Workshop', sky: '#bddfed', grass: '#70b583', soil: '#a08364', water: '#409fcd' },
  { id: 'moonwood', name: 'Moonwood Village', sky: '#c2c6e6', grass: '#8c9bba', soil: '#78697f', water: '#746fcd' },
]);

const WORD_BLUEPRINTS = {
  easy: [
    ['hut', ['h', 'u', 't'], 'roof'], ['log', ['l', 'o', 'g'], 'bridge'],
    ['box', ['b', 'o', 'x'], 'wood'], ['pot', ['p', 'o', 't'], 'garden'],
    ['mat', ['m', 'a', 't'], 'window'], ['bed', ['b', 'e', 'd'], 'bed'],
  ],
  medium: [
    ['shed', ['sh', 'e', 'd'], 'roof'], ['shop', ['sh', 'o', 'p'], 'window'],
    ['rock', ['r', 'o', 'ck'], 'stone'], ['duck', ['d', 'u', 'ck'], 'bridge'],
    ['ring', ['r', 'i', 'ng'], 'gate'], ['fish', ['f', 'i', 'sh'], 'garden'],
  ],
};

const SPATIAL_BLUEPRINTS = [
  { id: 'garden-left', instruction: 'Put a garden beside the pond, on its left.', part: 'garden', cells: [{ x: 3, z: 7 }, { x: 7, z: 7 }, { x: 7, z: 2 }], correct: { x: 3, z: 7 }, anchor: 'pond' },
  { id: 'gate-right', instruction: 'Put a gate beside the pond, on its right.', part: 'gate', cells: [{ x: 3, z: 7 }, { x: 7, z: 7 }, { x: 7, z: 2 }], correct: { x: 7, z: 7 }, anchor: 'pond' },
  { id: 'roof-beside', instruction: 'Put a roof beside the small cottage.', part: 'roof', cells: [{ x: 2, z: 2 }, { x: 8, z: 8 }, { x: 3, z: 8 }], correct: { x: 2, z: 2 }, anchor: 'house' },
  { id: 'bed-behind', instruction: 'Put a bed behind the small cottage.', part: 'bed', cells: [{ x: 1, z: 1 }, { x: 2, z: 4 }, { x: 8, z: 8 }], correct: { x: 1, z: 1 }, anchor: 'house' },
  { id: 'stone-between', instruction: 'Put a stone between the two tall trees on the right bank.', part: 'stone', cells: [{ x: 8, z: 4 }, { x: 2, z: 6 }, { x: 8, z: 9 }], correct: { x: 8, z: 4 }, anchor: 'trees' },
  { id: 'bridge-stream', instruction: 'Put a bridge across the stream.', part: 'bridge', cells: [{ x: 5, z: 5 }, { x: 3, z: 5 }, { x: 8, z: 8 }], correct: { x: 5, z: 5 }, anchor: 'stream' },
];

export function buildBurrowMissions(difficulty = 'easy', seed = 0, journeyIndex = 0) {
  const prefix = `${BURROW_BUILDERS_VERSION}:${difficulty}:${seed}:${journeyIndex}`;
  if (difficulty === 'hard') return replayShuffle(SPATIAL_BLUEPRINTS, `${prefix}:deck`).map((item, index) => ({
    ...item, kind: 'reading', roundId: `${prefix}:${index}:${item.id}`, choices: replayShuffle(item.cells, `${prefix}:cells:${index}`),
  }));
  const band = WORD_BLUEPRINTS[difficulty] || WORD_BLUEPRINTS.easy;
  return replayShuffle(band, `${prefix}:deck`).map(([word, chunks, part], index) => {
    const distractors = difficulty === 'medium' ? ['ch', 'th', 's', 'a', 'm', 't', 'n'] : ['m', 'r', 'e', 's', 'n', 'a', 'p'];
    const choices = replayShuffle([...new Set([...chunks, ...distractors])], `${prefix}:tiles:${index}`).slice(0, 9);
    // Every expected unit is retained even when all candidate units exceed nine.
    for (const chunk of chunks) if (!choices.includes(chunk)) choices[choices.findIndex(value => !chunks.includes(value))] = chunk;
    const asset = getChildWordAsset(word) || {};
    return { kind: 'spelling', id: word, roundId: `${prefix}:${index}:${word}`, word, chunks, part,
      choices, image: asset.image || asset.fallbackImage || '', audio: getLedaWordAudioPath(word) };
  });
}

export function terrainAt(x, z, islandId = 'meadow') {
  if (!Number.isInteger(x) || !Number.isInteger(z) || x < 0 || z < 0 || x >= 11 || z >= 11) return null;
  if ((x === 0 || x === 10) && (z < 2 || z > 8)) return null;
  if (x === 5 || ([4, 6].includes(x) && z >= 6 && z <= 8)) return { height: -0.3, water: true };
  return { height: x >= 8 && z <= 3 ? 1 : 0, water: false, islandId, scenery: FIXED_SCENERY.has(`${x}:${z}`) };
}

export function createBurrowWorld(islandId = 'meadow', { starter = false } = {}) {
  // A new island is the child's blank building space. The only starter pieces
  // are an upstream crossing, making both banks reachable without a lesson.
  // Existing saved worlds are loaded directly and never receive this template.
  const blocks = starter ? [4, 5, 6].map(x => ({ type: 'bridge', x, z: 3, y: 0, rotation: 0 })) : [];
  return { islandId, blocks, player: { x: 2, z: 5 }, selection: { x: 3, z: 5 }, selectedPart: 'wood', rotation: 0,
    materials: { wood: 24, stone: 18 }, gathered: [], undo: [], camera: 0 };
}

// A sluice closes one edge, never an entire river cell. Water can still
// reach the closed bank through a second player-dug channel.
export function millGate(world) {
  return world.blocks.find(b => b.type === 'gate' && b.sluice === true && b.x === 5 && b.y === 0);
}

export function millState(world) {
  const gate = millGate(world);
  if (!gate) return null;
  const wet = burrowWaterCells(world);
  const branch = x => world.blocks.some(b => b.type === 'channel' && b.x === x && b.z === gate.z);
  const mill = branch(4) && wet.has('4:' + gate.z);
  const garden = branch(6) && wet.has('6:' + gate.z) && burrowSeedBeds(world).some(b => b.millBed && b.wet);
  const order = !branch(4) || !branch(6) ? 'Mend the missing channel.' :
    !wet.has('5:' + gate.z) ? 'Check the stream for a dam.' :
    mill && garden ? 'The wheel turns and the seeds grow!' :
    !mill && !garden ? 'Clear the two banks.' :
    gate.rotation < 2 ? (mill ? 'Water the seeds.' : 'Spin the wheel.') : 'Feed both banks. Dig a side channel.';
  return {z:gate.z, mill, garden, order, turns:gate.rotation};
}

export function turnMillGate(world) {
  const gate = millGate(world);
  if (gate) {
    const blocks = world.blocks.map(b => b === gate ? {...gate, rotation:(gate.rotation + 1) % 4} : b);
    return recoverBuilder(withUndo(world, blocks)) || world;
  }
  if (world.blocks.length + 3 > MAX_BUILD_BLOCKS) return world;
  // Respect existing builds, including starter crossings, and leave a
  // diggable bypass beside each bank. Nothing on a saved island is replaced.
  const z = [4,2,9,1].find(row => {
    const clear = (x,z) => !world.blocks.some(b => b.x === x && b.z === z);
    return [4,5,6,7].every(x => clear(x,row)) &&
      !terrainAt(7,row).scenery && burrowWaterCells(world).has('5:'+row) &&
      [4,6].every(x => [row-1,row+1].every(n => !terrainAt(x,n).water &&
        !world.blocks.some(b => b.x===x && b.z===n && b.type==='channel')) &&
        [row-1,row+1].some(n => clear(x,n)));
  });
  if (z === undefined) return world;
  const channels = [4,6].map(x=>({type:'channel',x,z,y:0,rotation:0}));
  const blocks = [...world.blocks,...channels,{type:'gate',x:5,z,y:0,rotation:0,sluice:true}];
  return recoverBuilder({...withUndo(world,blocks),selection:{x:5,z},camera:0}) || world;
}

export function millBypass(world) {
  const gate = millGate(world);
  if (!gate) return null;
  const x = gate.rotation % 2 ? 4 : 6;
  const z = [gate.z+1,gate.z-1].find(z => !world.blocks.some(b=>b.x===x && b.z===z)
    && burrowWaterCells(world).has('5:'+z) && !terrainAt(x,z)?.water);
  return z === undefined ? null : {x,z};
}

export function burrowWaterCells(world) {
  if (waterCache.has(world.blocks)) return waterCache.get(world.blocks);
  const channels = new Set(world.blocks.filter(block => block.type === 'channel').map(block => `${block.x}:${block.z}`));
  const dams = new Set(world.blocks.filter(block => block.type === 'dam' && block.y === 0).map(block => `${block.x}:${block.z}`));
  const gate = millGate(world);
  const blocked = gate?.rotation % 2 ? 4 : 6;
  const wet = new Set(), queue = [{ x: 5, z: 0 }];
  while (queue.length) {
    const cell = queue.shift(), key = `${cell.x}:${cell.z}`, base = terrainAt(cell.x, cell.z, world.islandId);
    if (!base || dams.has(key) || wet.has(key) || !(base.water || channels.has(key))) continue;
    wet.add(key);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (cell.z === gate?.z && ((cell.x === 5 && cell.x + dx === blocked) || (cell.x === blocked && cell.x + dx === 5))) continue;
      queue.push({ x: cell.x + dx, z: cell.z + dz });
    }
  }
  waterCache.set(world.blocks, wet); return wet;
}

export function effectiveBurrowTerrain(world, x, z) {
  const base = terrainAt(x, z, world.islandId); if (!base) return null;
  const cut = base.water || world.blocks.some(block => block.type === 'channel' && block.x === x && block.z === z);
  return { ...base, water: cut && burrowWaterCells(world).has(`${x}:${z}`), height: cut ? -.3 : base.height, dryBed: cut && !burrowWaterCells(world).has(`${x}:${z}`) };
}

export function burrowShelteredBeds(world) {
  return world.blocks.filter(block => block.type === 'bed' && world.blocks.some(roof => roof.type === 'roof' && roof.x === block.x && roof.z === block.z && roof.y > block.y));
}

export function growBurrowGardens(world, seconds) {
  if (!(seconds > 0) || !world.blocks.some(block => block.type === 'garden' && (block.growth || 0) < 1)) return world;
  return { ...world, blocks: world.blocks.map(block => block.type === 'garden' ? { ...block, growth: Math.min(1, (block.growth || 0) + seconds / 12) } : block) };
}

export function walkingHeight(world, x, z) {
  const tile = effectiveBurrowTerrain(world, x, z);
  if (!tile || tile.scenery) return null;
  const blocks = world.blocks.filter(block => block.x === x && block.z === z);
  if (blocks.some(block => block.type === 'gate' && block.rotation % 2 === 0)) return null;
  if (tile.water && !blocks.some(block => ['bridge', 'wood', 'stone', 'dam'].includes(block.type) && block.y === 0)) return null;
  const solids = blocks.filter(block => ['wood', 'stone', 'bridge', 'dam'].includes(block.type));
  return Math.max(tile.water ? 0 : tile.height, ...solids.map(block => block.y + (block.type === 'bridge' ? .18 : 1)));
}

export function moveBurrowPlayer(world, dx, dz) {
  const from = walkingHeight(world, Math.round(world.player.x), Math.round(world.player.z));
  const next = { x: Math.max(0, Math.min(10, world.player.x + dx)), z: Math.max(0, Math.min(10, world.player.z + dz)) };
  const to = walkingHeight(world, Math.round(next.x), Math.round(next.z));
  if (to === null || from === null || Math.abs(to - from) > 1.1) return world;
  return { ...world, player: next };
}

function recoverBuilder(world) {
  if (walkingHeight(world, Math.round(world.player.x), Math.round(world.player.z)) !== null) return world;
  const candidates = [{ x: 2, z: 5 }, { x: 2, z: 4 }, { x: 3, z: 4 }, ...Array.from({ length: 121 }, (_, index) => ({ x: index % 11, z: Math.floor(index / 11) }))];
  const safe = candidates.find(cell => walkingHeight(world, cell.x, cell.z) !== null);
  return safe ? { ...world, player: safe } : null;
}

function withUndo(world, blocks, materials = world.materials) {
  return { ...world, blocks, materials, undo: [...world.undo, { blocks: world.blocks, materials: world.materials }].slice(-16) };
}

export function placeBurrowPart(world, { type = world.selectedPart, x = world.selection.x, z = world.selection.z, y, free = false, kit = false } = {}) {
  const terrain = effectiveBurrowTerrain(world, x, z);
  if (!terrain || terrain.scenery || !BUILD_PARTS.includes(type)) return { world, changed: false, reason: 'Choose a clear island cell beside the house and trees.' };
  const cell = world.blocks.filter(block => block.x === x && block.z === z);
  const gate = cell.find(block => block.type === 'gate');
  if (gate && type === 'gate') {
    const next = recoverBuilder(withUndo(world, world.blocks.map(block => block === gate ? { ...block, rotation: (block.rotation + 1) % 4 } : block)));
    return next ? { world: next, changed: true, gateOpened: gate.rotation % 2 === 0 } : { world, changed: false, reason: 'Leave one safe place to stand.' };
  }
  if (world.blocks.length >= MAX_BUILD_BLOCKS) return { world, changed: false, reason: 'Pick up a piece to make room for a new one.' };
  const base = Math.max(0, terrain.height);
  const level = y ?? (type === 'channel' ? base : cell.length ? Math.max(base, ...cell.map(block => Math.ceil(block.y + BLOCK_HEIGHT[block.type]))) : base);
  if (!Number.isInteger(level) || level < base || level > 4 || cell.some(block => block.y === level)) return { world, changed: false, reason: 'Pick up a piece or choose a lower cell.' };
  const foundation = cell.some(block => ['wood', 'stone', 'bridge', 'dam'].includes(block.type) && block.y === 0);
  if (terrain.water && !foundation && !['wood', 'stone', 'bridge', 'dam', 'channel'].includes(type)) return { world, changed: false, reason: 'Build a crossing first.' };
  if (type === 'channel' && terrain.height > 0) return { world, changed: false, reason: 'Dig a channel on the low ground.' };
  if (type === 'dam' && (level !== 0 || terrain.height > 0)) return { world, changed: false, reason: 'Put a dam on the low stream bed. Pick up a crossing first.' };
  const material = type === 'stone' ? 'stone' : 'wood';
  if (!free && !kit && world.materials[material] <= 0) return { world, changed: false, reason: 'Walk to a supply pile and pick up more.' };
  const block = { x, z, y: level, type, rotation: world.rotation, ...(type === 'garden' ? { growth: 0 } : {}) };
  let next = withUndo(world, [...world.blocks, block], { ...world.materials, [material]: world.materials[material] - ((!free && !kit) ? 1 : 0) });
  next = recoverBuilder(next);
  if (!next) return { world, changed: false, reason: 'Leave one safe place to stand.' };
  return { world: next, changed: true, block };
}

// A clear deck over a flowing stream, including both approaches. The upstream
// starter bridge at row 3 cannot complete the child's crossing. Undo and a
// blocking wall or dam take effect without maintaining a second copy of the island.
export function picnicCrossing(world) {
  if (!world) return false;
  return [5, 4, 9, 6, 7, 8, 2, 1].some(z => {
    if (!effectiveBurrowTerrain(world,5,z)?.water) return false;
    if (!world.blocks.some(p => p.x === 5 && p.z === z && p.type === "bridge" && p.y === 0)) return false;
    const widths = z >= 6 && z <= 8 ? [3,4,5,6,7] : [4,5,6];
    return widths.every(x => {
      const height = walkingHeight(world,x,z);
      return height !== null && height <= .5 && !world.blocks.some(p => p.x === x && p.z === z && !["bridge","channel"].includes(p.type));
    });
  });
}

// A seed bed grows on a low bank beside each player-dug channel. Derive it
// from the same connectivity as the waterfall so a dam, undo and a reload
// always agree. Decoration never occupies a block or consumes materials.
export function burrowSeedBeds(world) {
  const water = burrowWaterCells(world);
  const occupied = new Set(world.blocks.map(b => b.x + ':' + b.z));
  for (const pile of BUILD_SUPPLY_PILES) occupied.add(pile.x + ':' + pile.z);
  const beds = [];
  const gate = millGate(world);
  if (gate && !occupied.has('7:'+gate.z) && occupied.has('6:'+gate.z) &&
      world.blocks.some(b=>b.type==='channel' && b.x===6 && b.z===gate.z)) {
    beds.push({x:7,z:gate.z,wet:water.has('6:'+gate.z),millBed:true});
    occupied.add('7:'+gate.z);
  }
  // A free seed patch by the shallow bank is only scenery. It is displaced
  // by anything the child builds here, even in a pre-existing island.
  if (!occupied.has('3:5') && !occupied.has('4:5')) {
    beds.push({x:3,z:5,wet:false});
    occupied.add('3:5');
  }
  for (const cut of world.blocks) {
    if (gate && cut.z === gate.z && [4,6].includes(cut.x)) continue;
    if (cut.type !== 'channel' || terrainAt(cut.x,cut.z)?.water) continue;
    const side = cut.x < 5 ? -1 : 1;
    for (const [dx,dz] of [[side,0],[0,1],[0,-1],[-side,0]]) {
      const x = cut.x+dx, z = cut.z+dz, key = x + ':' + z;
      const tile = terrainAt(x,z,world.islandId);
      if (tile?.height !== 0 || tile.scenery || occupied.has(key)) continue;
      occupied.add(key);
      beds.push({x,z,wet:water.has(cut.x + ':' + cut.z)});
      break;
    }
  }
  return beds;
}

export function pickupBurrowPart(world) {
  const { x, z } = world.selection;
  const cell = world.blocks.filter(block => block.x === x && block.z === z).sort((a, b) => b.y - a.y);
  if (!cell.length) {
    const pile = BUILD_SUPPLY_PILES.find(p => p.x === x && p.z === z);
    if (pile && Math.hypot(world.player.x - x, world.player.z - z) <= 2 && !world.gathered.includes(pile.key)) return { world: { ...world, gathered: [...world.gathered, pile.key], materials: { ...world.materials, [pile.type]: Math.min(200, world.materials[pile.type] + 12) } }, changed: true, gathered: true };
    return { world, changed: false, reason: pile ? 'Walk closer to the supply pile.' : 'Choose a placed piece or supply pile.' };
  }
  const block = cell[0], blocks = world.blocks.filter(item => item !== block), material = block.type === 'stone' ? 'stone' : 'wood';
  let next = withUndo(world, blocks, { ...world.materials, [material]: Math.min(200, world.materials[material] + 1) });
  next = recoverBuilder(next);
  if (!next) return { world, changed: false, reason: 'Keep one safe place to stand.' };
  return { world: next, changed: true, block };
}

export function undoBurrowEdit(world) {
  if (!world.undo.length) return world;
  const previous = world.undo.at(-1), next = { ...world, ...previous, undo: world.undo.slice(0, -1) };
  return recoverBuilder(next) || world;
}

export function newBurrowEvidence() { return { firstResponses: [], assistedRetries: [], completions: [] }; }

export function commitBurrowResponse(evidence, mission, selected, slot, context = {}) {
  const rows = [...evidence.firstResponses, ...evidence.assistedRetries];
  const prefixBuilt = mission.kind === 'reading' || mission.chunks.slice(0, slot).every((chunk, previousSlot) => rows.some(row => row.roundId === mission.roundId && row.slot === previousSlot && row.correct && row.selected === chunk));
  const valid = prefixBuilt && (mission.kind === 'reading' ? mission.choices.some(cell => cell.x === selected?.x && cell.z === selected?.z) : mission.choices.includes(selected) && Number.isInteger(slot) && slot >= 0 && slot < mission.chunks.length);
  if (!valid) return { evidence, valid: false, correct: false, awarded: 0 };
  const correct = mission.kind === 'reading' ? selected.x === mission.correct.x && selected.z === mission.correct.z : selected === mission.chunks[slot];
  const responseId = `${mission.roundId}:${mission.kind === 'reading' ? 0 : slot}`;
  const first = !evidence.firstResponses.some(row => row.responseId === responseId);
  const supportReasons = [...new Set([...(context.supportReasons || []),
    ...(mission.kind === 'spelling' && context.delivery !== 'delivered' ? ['undelivered-word'] : []),
    ...(mission.kind === 'spelling' && context.pictureDelivery !== 'delivered' ? ['undelivered-picture'] : [])])];
  const response = { responseId, roundId: mission.roundId, slot, selected, correct, expected: mission.kind === 'reading' ? mission.correct : mission.chunks[slot],
    wordVisible: false, construct: mission.kind === 'reading' ? 'literal-spatial-reading-comprehension' : 'ordered-grapheme-encoding',
    deliveryAtResponse: context.delivery || 'pending', stimulusDelivered: context.delivery === 'delivered', pictureDelivery: context.pictureDelivery || 'pending',
    supportReasons, modelUsed: Boolean(context.modelUsed), independentPractice: first && correct && !supportReasons.length && !context.modelUsed, practiceOnly: true };
  const completed = correct && (mission.kind === 'reading' || slot === mission.chunks.length - 1) && !evidence.completions.includes(mission.roundId);
  const retries = first ? [...evidence.assistedRetries] : [...evidence.assistedRetries, { ...response, independentPractice: false }];
  // Retain accepted repaired units while trimming prolonged wrong practice.
  // Otherwise a long retry on the next unit could erase the only proof of an
  // earlier repaired sound and make the word impossible to finish.
  while (retries.length > 216) { const discard = retries.findIndex(row => !row.correct); retries.splice(discard < 0 ? 0 : discard, 1); }
  return { valid: true, correct, first, response, awarded: completed ? 30 : 0,
    evidence: { firstResponses: first ? [...evidence.firstResponses, response] : evidence.firstResponses,
      assistedRetries: retries,
      completions: completed ? [...evidence.completions, mission.roundId] : evidence.completions } };
}

// A completed word adds one whole construction, or leaves the island intact.
// Returning the outcome lets the controller celebrate the word truthfully even
// when an existing sculpture leaves no room for its kit.
export function installBurrowKitResult(world, mission) {
  const clearCells = Array.from({ length: 121 }, (_, index) => ({ x: index % 11, z: Math.floor(index / 11) }))
    .filter(cell => terrainAt(cell.x, cell.z, world.islandId)?.water === false && !terrainAt(cell.x, cell.z, world.islandId)?.scenery && !world.blocks.some(block => block.x === cell.x && block.z === cell.z))
    .sort((a, b) => Math.hypot(a.x - world.selection.x, a.z - world.selection.z) - Math.hypot(b.x - world.selection.x, b.z - world.selection.z));
  let plans;
  if (mission.part === 'bridge') {
    plans = Array.from({ length: 11 }, (_, z) => z)
      .sort((a, b) => Math.abs(a - world.selection.z) - Math.abs(b - world.selection.z))
      .map(z => [4, 5, 6].map(x => ({ type: 'bridge', x, z, y: 0 })));
  } else if (mission.part === 'roof') {
    plans = clearCells.filter(cell => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dz]) => terrainAt(cell.x + dx, cell.z + dz)?.water === false && !terrainAt(cell.x + dx, cell.z + dz)?.scenery && terrainAt(cell.x + dx, cell.z + dz).height === terrainAt(cell.x, cell.z).height
      && !world.blocks.some(block => block.x === cell.x + dx && block.z === cell.z + dz))).map(origin => {
      const y = terrainAt(origin.x, origin.z).height;
      return [
        ...[0, 1].map(dx => ({ type: 'wood', x: origin.x + dx, z: origin.z + 1, y })),
        { type: 'bed', x: origin.x, z: origin.z, y },
        ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dz]) => ({ type: 'roof', x: origin.x + dx, z: origin.z + dz, y: y + 1 })),
      ];
    });
  } else plans = clearCells.map(cell => [{ type: mission.part, ...cell }]);

  for (const plan of plans) {
    let next = world, changed = false, blocked = false;
    for (const piece of plan) {
      const existing = next.blocks.filter(block => block.x === piece.x && block.z === piece.z);
      // Reuse an existing single bridge deck, but never build a kit through a
      // child's tower or fence. Try another complete crossing instead.
      if (mission.part === 'bridge' && existing.length) {
        if (existing.length === 1 && existing[0].type === 'bridge' && existing[0].y === 0) continue;
        blocked = true; break;
      }
      const placed = placeBurrowPart(next, { ...piece, kit: true });
      if (!placed.changed) { blocked = true; break; }
      next = placed.world; changed = true;
    }
    if (!blocked && changed) return { world: { ...next, undo: withUndo(world, next.blocks, next.materials).undo }, changed: true, reason: '' };
  }
  return { world, changed: false, reason: 'Word complete! Make room on the island for more building.' };
}

export function installBurrowKit(world, mission) {
  return installBurrowKitResult(world, mission).world;
}
