// Objects are deliberately short lived. Even an identical retry has a new
// carrier, so a previous press cannot travel through pause or into a new pass.
export function armRacerIntent(signs, gate, cue) {
  if (!gate || gate.resolved || !signs.includes(gate) || !gate.word) return null;
  return {
    gate, word: gate.word, lane: gate.lane, distance: gate.z,
    gateDelivery: gate.audioDelivery || 'pending', soundEnabled: cue.soundEnabled, targetDelivery: cue.targetDelivery,
    targetReceipt: cue.targetReceipt, supportReasons: [...cue.supportReasons,...(signs.some(sign=>sign.wordModelStarted)?['spoken-word-model']:[])],
  };
}

export function ownsRacerGate(intent, gate) {
  return Boolean(intent && intent.gate === gate && !gate.resolved && gate.word === intent.word
    && gate.lane === intent.lane && gate.z === intent.distance);
}

// The held wheel still moves the kart. Only a *new* press can pick a sign.
// Legacy single-lane courses can also be approached from either side.
export function racerSignForWheel(signs, direction, lateral) {
  if (!direction) return null;
  if (signs.length === 1) {
    const offset = (signs[0].lane - 1) * 3.15 - lateral;
    return Math.abs(offset) <= 1.18 || Math.sign(offset) === direction ? signs[0] : null;
  }
  return signs.find(gate => gate.lane === (direction < 0 ? 0 : 2)) || null;
}
