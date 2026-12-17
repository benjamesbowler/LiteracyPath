// Explicit speech-sound membership. Do not derive sounds from first letters:
// elephant is short e, eagle is not; x is /ks/ at the end of fox; who is /h/.
// These are curriculum examples, not an alternate image or audio catalogue.
// Keep the programme's rejected basic picture labels out of both play areas.
// Sound membership alone cannot make a relationship such as "uncle" visible.
export const CYCLE_PICTURE_WORD_HOLDOUTS = Object.freeze([
  'olive', 'otter', 'quiz', 'uncle', 'vet', 'yak', 'yarn',
  // These names add vocabulary knowledge to a beginning-sound decision.
  // A recording and a picture do not make a niche word familiar to an ESL
  // beginner. Keep the sound mappings below for retained evidence, but never
  // select these as targets OR distractors in basic Cycle/Adventure practice.
  'anchor', 'beaver', 'fig', 'flamingo', 'hedgehog', 'inchworm', 'instrument',
  'jaguar', 'kiwi', 'kayak', 'lobster', 'lantern', 'narwhal', 'quail',
  'quicksand', 'quiver', 'raccoon', 'reindeer', 'umpire', 'urchin', 'vulture',
  'yolk', 'yacht', 'zucchini', 'thimble', 'thorn', 'whisk',
]);
export const isCyclePictureWordEligible = word => !CYCLE_PICTURE_WORD_HOLDOUTS.includes(word);

export const CYCLE_SOUND_WORDS = Object.freeze({
  a: ['apple', 'ant', 'alligator', 'astronaut', 'ambulance', 'ax', 'anchor'],
  b: ['ball', 'bat', 'bag', 'book', 'bear', 'bell', 'banana', 'basket', 'butterfly', 'bicycle', 'beaver'],
  c: ['cat', 'cap', 'cup', 'can', 'cow', 'cake', 'car', 'carrot', 'caterpillar', 'camera'],
  d: ['dog', 'duck', 'desk', 'doll', 'door', 'dinosaur', 'dolphin', 'donkey', 'drum'],
  e: ['egg', 'elephant', 'elbow', 'envelope', 'engine', 'eggplant', 'exit'],
  f: ['fan', 'fish', 'fox', 'fig', 'frog', 'flower', 'feather', 'foot', 'flag', 'flamingo'],
  g: ['goat', 'gum', 'gift', 'gate', 'gorilla', 'goose', 'girl', 'guitar', 'grapes', 'glove'],
  h: ['hat', 'hen', 'house', 'horse', 'hand', 'hippo', 'helicopter', 'hedgehog', 'hamburger'],
  i: ['igloo', 'insect', 'ink', 'itch', 'inchworm', 'instrument'],
  j: ['jam', 'jet', 'jug', 'jacket', 'jellyfish', 'jaguar', 'juice', 'jellybean'],
  k: ['kite', 'kangaroo', 'key', 'king', 'kitten', 'koala', 'kettle', 'kiwi', 'kayak'],
  l: ['log', 'leaf', 'lamp', 'lion', 'lemon', 'ladybug', 'ladder', 'lobster', 'lollipop', 'lantern'],
  m: ['moon', 'mouse', 'map', 'mat', 'milk', 'monkey', 'mushroom', 'magnet', 'mountain', 'muffin', 'motorcycle'],
  n: ['net', 'nest', 'nose', 'nail', 'necklace', 'notebook', 'newspaper', 'noodle', 'nurse', 'narwhal'],
  o: ['ox', 'octopus', 'otter', 'ostrich', 'octagon'],
  p: ['pig', 'pan', 'pot', 'pen', 'pencil', 'penguin', 'pear', 'peach', 'parrot', 'pumpkin', 'panda'],
  qu: ['queen', 'quilt', 'quail', 'quicksand', 'quiver'],
  r: ['rabbit', 'rug', 'rain', 'ring', 'rat', 'raccoon', 'robot', 'rocket', 'rainbow', 'reindeer'],
  s: ['sun', 'sock', 'seal', 'sand', 'soup', 'snake', 'spoon', 'spider', 'strawberry', 'sandwich'],
  t: ['top', 'tent', 'turtle', 'tiger', 'table', 'tooth', 'tree', 'truck', 'tub', 'tomato'],
  u: ['umbrella', 'uncle', 'umpire', 'underwear', 'urchin'],
  v: ['van', 'vest', 'vase', 'vine', 'violin', 'volcano', 'vulture', 'vacuum', 'vegetable'],
  w: ['web', 'wig', 'watch', 'window', 'wagon', 'watermelon', 'wolf', 'worm', 'walrus', 'waffle'],
  x: ['box', 'fox', 'six', 'wax', 'ax'],
  y: ['yak', 'yarn', 'yo-yo', 'yawn', 'yogurt', 'yolk', 'yacht'],
  z: ['zebra', 'zipper', 'zucchini', 'zoo', 'zero', 'zip'],
  sh: ['ship', 'sheep', 'shark', 'shell', 'shoe', 'shovel', 'shirt', 'shrimp'],
  ch: ['chip', 'chair', 'cheese', 'chin', 'chicken', 'cherry', 'chick', 'chest'],
  th: ['thumb', 'thimble', 'thorn', 'three'],
  wh: ['whale', 'wheel', 'whisk', 'whistle'],
  all: ['ball', 'wall', 'fall', 'hall'], nk: ['sink', 'bank', 'tank', 'trunk', 'skunk'],
  ng: ['ring', 'king', 'wing', 'gong', 'spring', 'string'],
  ang: ['bang', 'rang'], ing: ['ring', 'king', 'wing', 'spring', 'string'],
  ong: ['gong', 'song', 'long'], ung: ['rung'],
  ff: ['cliff', 'puff'], ss: ['grass', 'dress', 'glass', 'moss'], zz: ['fizz'], ll: ['bell', 'hill', 'shell', 'doll'],
});
const ENDINGS = new Set(['x', 'all', 'nk', 'ng', 'ang', 'ing', 'ong', 'ung', 'ff', 'ss', 'zz', 'll']);
const EQUIVALENT = [['c', 'k'], ['w', 'wh'], ['f', 'ff'], ['s', 'ss'], ['z', 'zz'], ['l', 'll']];

export function cycleSoundsEquivalent(a, b) { return a === b || EQUIVALENT.some(group => group.includes(a) && group.includes(b)); }
export function cycleSoundPosition(grapheme) { return ENDINGS.has(grapheme) ? 'ending' : 'first'; }
const INITIAL_SOUND_SETS = new Map(Object.entries(CYCLE_SOUND_WORDS).filter(([key]) => !ENDINGS.has(key)).map(([key, words]) => [key, new Set(words)]));
const FINAL_SOUND_OVERRIDES = Object.freeze({
  // Authored spoken endings for the live picture inventory. Final written
  // e and silent b are not final phonemes. Cambridge Dictionary headword
  // pronunciations (thumb /θʌm/, glove /ɡlʌv/, etc.) supply these exceptions.
  apple: 'l', bicycle: 'l', turtle: 'l', table: 'l', noodle: 'l', whale: 'l', eagle: 'l',
  kettle: 'l', motorcycle: 'l', vegetable: 'l', waffle: 'l', thimble: 'l', whistle: 'l',
  mouse: 's', house: 's', juice: 's', necklace: 's', grapes: 's', goose: 's', horse: 's', ambulance: 's', nurse: 's',
  cheese: 'z', nose: 'z', vase: 'z', giraffe: 'f',
  cake: 'k', snake: 'k', envelope: 'p', engine: 'n', vine: 'n', gate: 't', kite: 't', thumb: 'm', glove: 'v',
  six: 'x', fox: 'x', box: 'x', wax: 'x', ax: 'x',
});
// These pictures are taught as endings only. Their first sounds still count
// when judging an answer, without adding targets to existing sorting decks.
const ADDITIONAL_FIRST_SOUNDS = Object.freeze({
  box: 'b', bank: 'b', bang: 'b', cliff: 'k', dress: 'd', fall: 'f', fizz: 'f',
  gong: 'g', grass: 'g', glass: 'g', hall: 'h', hill: 'h', long: 'l', moss: 'm',
  puff: 'p', rang: 'r', rung: 'r', six: 's', sink: 's', spring: 's', string: 's',
  song: 's', wax: 'w', wall: 'w', wing: 'w',
});

export function cycleSoundMatches(word, grapheme, position = cycleSoundPosition(grapheme)) {
  return cycleSoundExampleMatches(word, grapheme, position)
    || (position === 'first' && Object.hasOwn(ADDITIONAL_FIRST_SOUNDS, word)
      && cycleSoundsEquivalent(ADDITIONAL_FIRST_SOUNDS[word], grapheme));
}

// A saved question can still offer two valid pictures. Only a first-sound
// prompt accepts this alternative, never a request for a particular word.
export function isValidFirstSoundChoice(round, value) {
  return round.construct === 'initial_sound_picture_identification'
    && round.choices?.some(choice => choice.value === value)
    && cycleSoundMatches(value, round.targetGrapheme, 'first');
}

// Keep the original item ID and target. The receipt and spoken feedback
// should reflect the picture actually chosen on a retained question.
export function firstSoundResponseRound(round, outcome) {
  if (!outcome.correct || outcome.selected === round.answer || !isValidFirstSoundChoice(round, outcome.selected)) return round;
  const chosen = round.choices.find(choice => choice.value === outcome.selected);
  return { ...round, answer: chosen.value, audio: chosen.audio };
}

export function cycleSoundExampleMatches(word, grapheme, position = cycleSoundPosition(grapheme)) {
  if (position === 'first') {
    // /kw/ begins with /k/. A queen or quilt cannot be marked wrong when
    // the child is finding the first /k/ sound (spelled c or k).
    if (['c', 'k'].includes(grapheme) && INITIAL_SOUND_SETS.get('qu')?.has(word)) return true;
    if (INITIAL_SOUND_SETS.get(grapheme)?.has(word)) return true;
    return EQUIVALENT.some(group => group.includes(grapheme) && group.some(key => INITIAL_SOUND_SETS.get(key)?.has(word)));
  }
  if (['all', 'nk', 'ng', 'ang', 'ing', 'ong', 'ung'].includes(grapheme)) return word.endsWith(grapheme);
  // https://dictionary.cambridge.org/us/pronunciation/english/vase
  // Cambridge records UK /vɑːz/ and US /veɪs/. Either ordinary pronunciation
  // must be excluded as a wrong final-sound option for /s/ or /z/.
  if (word === 'vase') return ['s', 'z'].some(sound => cycleSoundsEquivalent(sound, grapheme));
  const phoneme = FINAL_SOUND_OVERRIDES[word] || (word.endsWith('ng') ? 'ng' : word.endsWith('sh') ? 'sh' : word.endsWith('ch') ? 'ch' : word.endsWith('th') ? 'th' : word.at(-1));
  // The taught x ending is /ks/, whose final phoneme is /s/. It cannot be
  // used as a false-negative picture when the literal task asks for /s/.
  if (phoneme === 'x' && cycleSoundsEquivalent(grapheme, 's')) return true;
  return cycleSoundsEquivalent(phoneme, grapheme);
}
