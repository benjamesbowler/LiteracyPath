import { CYCLE_CHECK_SAMPLE_VERSION, selectCycleCheckExamples } from './cycleCheckSampling.js';
import { getChildWordAsset } from '../../data/childAssets.js';
import { curatedChildWordImageOverrides } from '../../data/childWordImageOverrides.js';
import { findAssessmentMediaCandidates } from '../../data/assessmentMediaRegistry.js';
import { assessmentImageStyleBlockedPaths } from '../../data/assessmentImageStyleBlocklist.js';
import { imageQaReviewBlockedPaths } from '../../data/generated/imageQaReviewBlocklist.generated.js';
import { getCyclePracticeWordAudio, publishedCycleCheckRound } from './cyclePracticeAudio.js';
import { getPreferredPhonemeAudioPath } from '../../data/phonemeAudioBank.js';
import { getApprovedPhonemeAudioPath } from '../../data/approvedPhonemeAudio.js';
import { longVowelCycle, longVowelSpellingAppearsInWord, previousLongVowelCycle } from '../../data/longVowelCycles.js';
import { cycleSpellingExtension, previousCycleSpellingExtension } from '../../data/cycleSpellingExtensions.js';
import { supplementalSpellingFoils, supplementalSpellingLabel } from './cycleSpellingActivity.js';
import { CYCLE_FIRST_SOUND_CHECK_REVISION, CYCLE_SPELLING_SCOPE_CHECK_REVISION, CYCLE_16_ALL_CHECK_REVISION, CYCLE_PRACTICE_MINIMUM_SECONDS, defaultCycleCheckRevision } from '../../policy/cyclePracticePolicy.js';
import { CYCLE_SOUND_WORDS, cycleSoundsEquivalent, cycleSoundPosition, cycleSoundMatches, cycleSoundExampleMatches, isCyclePictureWordEligible } from '../../data/cycleSoundWords.js';
export { CYCLE_SOUND_WORDS, cycleSoundsEquivalent, cycleSoundPosition, cycleSoundMatches } from '../../data/cycleSoundWords.js';
import { cycleCardGraphemes, taughtCycleGraphemes, taughtCycleHighFrequencyWords, selectPracticePass, wordContrast, CYCLE_FINAL_SOUND_WORDS } from '../../utils/cyclePracticeVariation.js';
import { isKnownBadAudioPath } from '../../data/knownBadWordAudio.js';
import { CYCLE_WORD_BUILD_INVENTORY, CYCLE_WORD_BUILD_IMAGE_HOLDOUTS } from '../../data/cycleWordBuildInventory.js';

// The pictured noun supplies the meaning of each short spoken context. The
// printed high-frequency word remains visible: copying is supported exposure,
// never independent spelling, decoding or a memory test.
export const CYCLE_HFW_CONTEXTS = Object.freeze(Object.fromEntries([
  ['am', 'apple', 'I am holding an apple.'], ['i', 'apple', 'I see an apple.'],
  ['a', 'cat', 'A cat.'], ['the', 'cat', 'The cat.'],
  ['an', 'egg', 'An egg.'], ['and', 'apple', 'An apple and another apple.'],
  ['is', 'dog', 'This is a dog.'], ['of', 'milk', 'A glass of milk.'],
  ['go', 'bus', 'Go on the bus.'], ['no', 'cup', 'No milk in the cup.'], ['so', 'elephant', 'The elephant is so big.'],
  ['do', 'cat', 'Do you see the cat?'], ['my', 'bag', 'This is my bag.'], ['to', 'school', 'Go to school.'],
  ['into', 'box', 'Put it into the box.'], ['said', 'cat', 'I said cat.'],
  ['not', 'dog', 'A dog is not a cat.'], ['that', 'moon', 'Look at that moon.'],
  ['he', 'king', 'He is a king.'], ['me', 'ball', 'Give me the ball.'], ['she', 'queen', 'She is a queen.'],
  ['are', 'apple', 'Are you holding an apple?'], ['as', 'sun', 'As bright as the sun.'], ['you', 'book', 'You can read a book.'],
  ['see', 'rabbit', 'See the rabbit.'], ['was', 'egg', 'There was an egg.'],
  ['for', 'gift', 'A gift for you.'], ['or', 'apple', 'An apple or a banana?'],
  ['her', 'queen', 'Give her a crown.'], ['his', 'king', 'The king has his crown.'],
  ['this', 'map', 'This is a map.'], ['with', 'dog', 'Play with the dog.'], ['your', 'hat', 'Put on your hat.'],
  ['good', 'book', 'A good book.'], ['look', 'fish', 'Look at the fish.'],
  ['all', 'ball', 'Put all the balls away.'], ['says', 'cat', 'The cat says meow.'], ['they', 'bird', 'They can fly like a bird.'],
  ['each', 'apple', 'Take one apple each.'], ['like', 'cake', 'I like cake.'], ['little', 'mouse', 'A little mouse.'],
  ['from', 'cow', 'Milk comes from a cow.'], ['have', 'book', 'I have a book.'], ['more', 'apple', 'One more apple.'],
  ['about', 'dog', 'A story about a dog.'], ['out', 'box', 'Take it out of the box.'], ['put', 'hat', 'Put on a hat.'],
  ['be', 'bee', 'Be quiet near the bee.'], ['get', 'ball', 'Get the ball.'], ['very', 'elephant', 'A very big elephant.'],
  ['what', 'cat', 'What is it? A cat.'], ['when', 'moon', 'When it is dark, look for the moon.'], ['who', 'king', 'Who is he? A king.'],
  ['does', 'cat', 'Does a cat say meow?'], ['goes', 'bus', 'The bus goes to school.'],
  ['only', 'moon', 'Only one moon.'], ['other', 'shoe', 'Where is the other shoe?'],
  ['off', 'hat', 'Take your hat off.'], ['which', 'apple', 'Which fruit is it? An apple.'],
  ['again', 'ball', 'Play with the ball again.'], ['day', 'sun', 'The sun shines in the day.'], ['say', 'apple', 'Say apple.'],
  ['by', 'tree', 'Stand by the tree.'], ['why', 'umbrella', 'Why use an umbrella? It is raining.'], ['try', 'kite', 'Try to fly a kite.'],
  ['first', 'sock', 'Put your sock on first.'], ['friend', 'dog', 'A dog can be your friend.'], ['half', 'apple', 'Cut the apple in half.'],
].map(([word, imageWord, contextText]) => [word, Object.freeze({ word, imageWord, contextText })])));

export const CYCLE_PRACTICE_EXTRA_WORDS = Object.freeze(['fizz', 'anchor', 'eggplant', 'itch', 'inchworm', 'octagon', 'underwear', 'yogurt']);

// Historical script inventory keeps recorded cues available for saved work.
// Compound deletion is not generated in active practice or Cycle Check.
export const CYCLE_WORD_PARTS = Object.freeze([
  { word: 'rainbow', parts: ['rain', 'bow'] },
  { word: 'cupcake', parts: ['cup', 'cake'] },
  { word: 'snowman', parts: ['snow', 'man'] },
  { word: 'football', parts: ['foot', 'ball'] },
  { word: 'sunflower', parts: ['sun', 'flower'] },
  { word: 'toothbrush', parts: ['tooth', 'brush'] },
  { word: 'mailbox', parts: ['mail', 'box'] },
]);

const ENDING_PARTS = new Set(['x', 'all', 'nk', 'ang', 'ing', 'ong', 'ung']);
const REVIEW_PATTERNS = ['sh', 'ch', 'th', 'wh', 'all', 'nk', 'ng', 'ff', 'ss', 'zz', 'll'];
const RHYME_FAMILIES = [
  ['cat', 'hat', 'bat', 'rat', 'mat'], ['map', 'cap', 'tap'], ['dog', 'log', 'frog'],
  ['sun', 'bun', 'run'], ['pig', 'wig', 'fig'], ['fox', 'box'], ['moon', 'spoon'],
  ['boat', 'goat', 'coat'], ['bell', 'shell'], ['ring', 'king', 'wing'], ['duck', 'truck'],
  ['fish', 'dish'], ['chair', 'bear', 'pear'], ['bed', 'red'], ['cake', 'snake', 'lake'],
];
// Spoken syllable counts are authored, not inferred from vowel letters.
// Accent-variable camera, jaguar, strawberry, umpire and vacuum stay out.
export const CYCLE_SYLLABLE_COUNTS = Object.freeze(Object.fromEntries([
  [1, 'ant ax ball bat bag book bear bell cat cap cup can cow cake car dog duck desk doll door drum egg fan fish fox fig frog foot flag goat gum gift gate goose girl grapes glove hat hen house horse hand ink itch jam jet jug juice kite key king log leaf lamp moon mouse map mat milk net nest nose nail nurse ox pig pan pot pen pear peach queen quilt quail rug rain ring rat sun sock seal sand soup snake spoon top tent tooth tree truck tub van vest vase vine web wig watch wolf worm box six wax yak yarn zoo zip ship sheep shark shell shoe shirt shrimp chip chair cheese chin chick chest thumb thorn three whale wheel whisk wall fall hall sink bank tank trunk skunk wing gong spring string bang rang song long rung cliff puff grass dress glass moss fizz hill'],
  [2, 'lion yo-yo apple anchor basket beaver carrot dolphin donkey elbow eggplant exit feather guitar hippo hedgehog igloo insect inchworm jacket kitten kettle kiwi kayak lemon ladder lobster lantern monkey mushroom magnet mountain muffin necklace notebook noodle narwhal pencil penguin parrot pumpkin panda rabbit raccoon robot rocket rainbow reindeer spider sandwich turtle tiger table uncle yogurt zebra zipper zero shovel chicken cherry thimble whistle walrus waffle window wagon vulture'],
  [3, 'astronaut banana butterfly bicycle dinosaur elephant envelope flamingo gorilla hamburger kangaroo koala ladybug lollipop newspaper octopus octagon tomato umbrella underwear violin volcano zucchini jellyfish'],
  [4, 'alligator caterpillar helicopter motorcycle watermelon'],
].flatMap(([beats, words]) => words.split(' ').map(word => [word, beats]))));
// Spoken beat work is oral vocabulary, not decoding. These familiar pictured
// nouns can be heard in an early cycle without introducing their spellings.
export const CYCLE_ORAL_BEAT_WORDS = Object.freeze('cat dog pig hat sun fish cup book ball moon duck fox egg goat horse house ship sheep shoe chair tree box car foot hand map mat net pen rat ring whale wolf king apple rabbit turtle monkey kitten pencil window tiger lion lemon carrot spider rocket zebra elephant banana butterfly kangaroo octopus tomato umbrella alligator helicopter watermelon motorcycle'.split(' '));
const BUILD_WORDS = ['mat', 'sat', 'ant', 'tin', 'sit', 'fan', 'fin', 'man', 'mad', 'fat', 'sad', 'dad', 'dot', 'log', 'lot', 'rod', 'rat', 'hat', 'hot', 'ham', 'ram', 'bat', 'bag', 'wig', 'web', 'bud', 'bun', 'sun', 'mud', 'mug', 'cat', 'cap', 'cup', 'can', 'cot', 'dog', 'dig', 'gap', 'gum', 'pig', 'pan', 'pot', 'pin', 'pen', 'pet', 'pup', 'box', 'fox', 'six', 'egg', 'bed', 'net', 'vet', 'van', 'vest', 'jam', 'jet', 'jug', 'zip', 'ship', 'shop', 'chip', 'chin', 'chop', 'thin', 'shut', 'shed', 'shell', 'fish', 'dish', 'bath', 'ball', 'wall', 'hill', 'bell', 'doll', 'whip', 'whisk', 'sink', 'bank', 'tank', 'ring', 'king', 'wing', 'gong', 'bang', 'rung', 'cliff', 'puff', 'grass', 'dress', 'glass', 'moss', 'fizz'];
const REVIEWED_BUILD_IMAGES = Object.fromEntries(CYCLE_WORD_BUILD_INVENTORY.map(item => [item.word, item.image]));


// Only exact owned semantic images absent from the shared word registry live
// here. Shared choices continue to use the current asset selection authorities.
const EXTRA_IMAGES = Object.freeze({
  sunflower: '/images/assessment/generated/initial-sounds-l2/sunflower.webp',
  rung: '/images/cycle-practice/rung.webp',
  fizz: '/images/cycle-practice/fizz.webp',
});
// These two review registers ship with the app. Index rejected stems once
// instead of scanning every rejected file for every picture in every pool.
const imageStem = path => path.replace(/\.(png|webp|jpe?g)$/i, '');
const blockedStems = new Set([...assessmentImageStyleBlockedPaths, ...imageQaReviewBlockedPaths].map(imageStem));
function allowedImage(path) {
  return Boolean(path) && !blockedStems.has(imageStem(path));
}
const imageCache = new Map();
export function cycleWordImage(word) {
  if (imageCache.has(word)) return imageCache.get(word);
  const candidates = [REVIEWED_BUILD_IMAGES[word], getChildWordAsset(word)?.image, EXTRA_IMAGES[word], ...findAssessmentMediaCandidates({ word, mediaType: 'image', role: 'target_object' }).map(item => item.path)];
  const path = candidates.find(allowedImage) || '';
  imageCache.set(word, path);
  return path;
}
export function cycleWordAudio(word) {
  const path = getCyclePracticeWordAudio(word);
  return path && !isKnownBadAudioPath(path) ? path : '';
}
// Resolve a word once per loaded catalogue. Each round gets its own choice
// object so a renderer cannot modify the next child's deck.
const pictureCache = new Map();
function picture(word) {
  if (!pictureCache.has(word)) pictureCache.set(word, resolvePicture(word));
  const choice = pictureCache.get(word);
  return choice && { ...choice };
}
function resolvePicture(word) {
  if (!isCyclePictureWordEligible(word)) return null;
  // New shared media must not expand this Cycle revision's picture pool and
  // reshuffle saved seeded decks. Admit skunk's recording and the repaired
  // table picture with an explicit Cycle content revision; both remain
  // available through their shared media catalogues elsewhere.
  if (word === 'skunk' || word === 'table') return null;
  // Comparable picture choices use the owned white-background illustration
  // cohort, rather than mixing old full-scene cards with isolated objects.
  // Keep the registry's semantic overrides and quarantine decisions intact.
  const curated = curatedChildWordImageOverrides[word];
  const image = (allowedImage(curated) ? curated : '') || findAssessmentMediaCandidates({ word, mediaType: 'image', role: 'target_object' })
    .map(item => item.path).find(path => path.startsWith('/media/initial-sounds/images/') && allowedImage(path))
    || cycleWordImage(word);
  const audio = cycleWordAudio(word);
  return image && audio ? { id: word, label: word, value: word, image, audio } : null;
}
function randomFor(seed) {
  let hash = 2166136261;
  for (const c of String(seed)) hash = Math.imul(hash ^ c.codePointAt(0), 16777619);
  return () => { hash += 0x6d2b79f5; let x = Math.imul(hash ^ hash >>> 15, 1 | hash); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
function shuffled(items, seed) {
  const result = [...items], random = randomFor(seed);
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
}
const unique = values => [...new Set(values)];
function cardSpellings(card) { return cycleCardGraphemes(card).filter(g => Object.hasOwn(CYCLE_SOUND_WORDS, g)); }
export function cycleTaughtGraphemes(cycle) {
  return taughtCycleGraphemes(cycle?.cycleNumber || 1).filter(g => Object.hasOwn(CYCLE_SOUND_WORDS, g));
}
export function cyclePracticeGraphemes(cycle) {
  const focus = cycleFocusGraphemes(cycle);
  const review = cycleTaughtGraphemes(cycle).filter(g => !focus.includes(g));
  return [...focus, ...review];
}
export function cycleFocusGraphemes(cycle) {
  const own = unique((cycle?.focusLetters?.length ? cycle.focusLetters : cycle?.reviewLetters || []).flatMap(cardSpellings));
  return own.length ? own : REVIEW_PATTERNS.filter(g => cycleTaughtGraphemes(cycle).includes(g));
}
function tokensFor(word, taught) {
  const tokens = [], ordered = [...taught].sort((a, b) => b.length - a.length);
  let rest = word;
  while (rest) { const token = ordered.find(g => rest.startsWith(g)); if (!token) return []; tokens.push(token); rest = rest.slice(token.length); }
  // Letter availability alone does not author an untaught sound spelling.
  if (['sh', 'ch', 'th', 'wh', 'ng', 'nk', 'ff', 'ss', 'zz', 'll'].some(g => word.includes(g) && !taught.includes(g) && !tokens.some(token => token.includes(g)))) return [];
  return tokens;
}
export function cyclePictureCoverage() {
  return Object.fromEntries(Object.entries(CYCLE_SOUND_WORDS).map(([g, words]) => [g, words.filter(word => picture(word))]));
}
const STATIONS = {
  pictureSound: ['picture-sounds', 'Sound Safari', 'sound_picture_identification'],
  letterMatch: ['letter-match', 'Letter Friends', 'grapheme_phoneme_matching'],
  rhymeMatch: ['rhyme-match', 'Rhyme Picnic', 'rhyme_recognition'],
  wordBuild: ['word-build', 'Word Workshop', 'grapheme_word_building'],
  soundSort: ['sound-sort', 'Sound Delivery', 'sound_classification'],
  letterTrace: ['letter-trace', 'Rainbow Writing', 'supported_formation_practice'],
};
function roundBase(cycle, mechanicId, targetWord, extra = {}) {
  const [stationId, stationTitle, construct] = STATIONS[mechanicId];
  const media = picture(targetWord);
  return { id: `${cycle.id}:${mechanicId}:${targetWord}:${extra.targetGrapheme || extra.variant || ''}`, mechanicId, construct, stationId, stationTitle, instructionKey: mechanicId, targetWord, image: mechanicId === 'wordBuild' || extra.decodableWord ? cycleWordImage(targetWord) : media?.image || cycleWordImage(targetWord), audio: media?.audio || cycleWordAudio(targetWord), checkEligible: mechanicId !== 'letterTrace', audioRequired: true, ...extra };
}
function soundChoices(grapheme, taught, seed, count = 3) {
  const others = shuffled(taught.filter(g => !cycleSoundsEquivalent(g, grapheme) && getPreferredPhonemeAudioPath(g)), seed);
  const selected = [grapheme];
  for (const g of others) { if (selected.every(s => !cycleSoundsEquivalent(g, s))) selected.push(g); if (selected.length >= count) break; }
  return selected.map(value => ({ id: value, label: value, value, audio: getPreferredPhonemeAudioPath(value), soundAudio: getPreferredPhonemeAudioPath(value) }));
}

const LONG_U_NAME_WORDS = new Set(['cube', 'cute', 'music', 'unicorn', 'rescue', 'few']);

function longVowelSpellingRounds(cycle, lesson, seed) {
  if (!lesson) return [];
  const { spellings } = lesson;
  return spellings.flatMap(pattern => pattern.words.flatMap(word => {
    const audio = cycleWordAudio(word);
    if (!audio) return [];
    const soundKey = pattern.audioKey || (LONG_U_NAME_WORDS.has(word) ? 'ew_yoo' : 'oo');
    const soundAudio = getApprovedPhonemeAudioPath(soundKey);
    const otherSpellings = spellings.map(other => other.spelling)
      .filter(spelling => spelling !== pattern.spelling && !longVowelSpellingAppearsInWord(spelling, word));
    const choices = [pattern.spelling, ...shuffled(otherSpellings, `${seed}:vowel:${word}`).slice(0, 2)]
      .map(value => ({ id: value, label: value, value }));
    return roundBase(cycle, 'letterMatch', word, {
      variant: 'longVowelSpelling', instructionKey: 'longVowelSpelling', construct: 'long_vowel_spelling_identification',
      targetKind: 'long_vowel_spelling', targetGrapheme: pattern.spelling, model: word,
      answer: pattern.spelling, choices, audio, soundAudio, image: '',
      isLongVowel: true,
    });
  }));
}

function supplementalSpellingRounds(cycle, extension, seed) {
  if (!extension) return [];
  return extension.spellings.flatMap(pattern => pattern.words.flatMap(word => {
    const audio = cycleWordAudio(word);
    const soundAudio = getApprovedPhonemeAudioPath(pattern.audioKey) || getPreferredPhonemeAudioPath(pattern.audioKey);
    if (!audio || !soundAudio) return [];
    const foils = supplementalSpellingFoils(extension.spellings, pattern.spelling, word, extension);
    const choices = [pattern.spelling, ...shuffled(foils, `${seed}:extra-spelling:${word}`).slice(0, 2)]
      .map(value => ({ id: value, label: supplementalSpellingLabel(value, pattern.spelling), value }));
    return roundBase(cycle, 'letterMatch', word, {
      variant: 'supplementalSpelling', instructionKey: 'spellingInWord', construct: 'spelling_pattern_identification',
      targetKind: 'supplemental_spelling', targetGrapheme: pattern.spelling, model: word,
      soundLabel: pattern.soundLabel, ...(pattern.baseWords?.[word] ? { actionBase: pattern.baseWords[word] } : {}),
      answer: pattern.spelling, choices, audio, soundAudio, image: '',
    });
  }));
}

// These examples apply the week's spellings to new words. The response
// supplies just the missing pattern in a partly written word.
const SPELLING_TRANSFER_EXAMPLES = {
  16: [['mail', 'ai', 'ay'], ['clay', 'ay', 'ai']],
  17: [['sight', 'igh', 'ie'], ['tried', 'ie', 'igh']],
  18: [['road', 'oa', 'ow'], ['show', 'ow', 'oa']],
  19: [['cool', 'oo', 'ui', 'ue'], ['true', 'ue', 'oo', 'ui']],
  20: [['seed', 'ee', 'ea', 'ey'], ['peach', 'ea', 'ee', 'ey']],
  21: [['shout', 'ou', 'ow', 'or'], ['town', 'ow', 'ou', 'or']],
  22: [['skirt', 'ir', 'er', 'ur'], ['burn', 'ur', 'er', 'ir']],
  23: [['playing', 'ing', 's'], ['walking', 'ing', 's']],
  24: [['point', 'oi', 'oy', 'aw'], ['enjoy', 'oy', 'oi', 'air']],
  26: [['option', 'tion', 't', 'ing'], ['potion', 'tion', 't', 'ing']],
};

function spellingTransferRounds(cycle) {
  return (SPELLING_TRANSFER_EXAMPLES[cycle.cycleNumber] || []).flatMap(([word, spelling, ...foils]) => {
    const audio = cycleWordAudio(word);
    if (!audio) return [];
    const start = word.lastIndexOf(spelling);
    const choices = [spelling, ...foils].map(value => ({ id: value, label: value, value }));
    return roundBase(cycle, 'letterMatch', word, {
      variant: 'spellingTransfer', instructionKey: 'wordBuild', construct: 'supported_spelling_pattern_completion',
      targetKind: 'spelling_completion', targetGrapheme: spelling, audio, image: '', checkEligible: false,
      answer: spelling, choices, wordBeforeGap: word.slice(0, start), wordAfterGap: word.slice(start + spelling.length)
    });
  });
}

function longVowelLessonForPlan(cycleNumber, check, checkRevision) {
  return check && checkRevision < CYCLE_SPELLING_SCOPE_CHECK_REVISION
    ? previousLongVowelCycle(cycleNumber)
    : longVowelCycle(cycleNumber);
}

function spellingExtensionForPlan(cycle, check, checkRevision) {
  if (cycle.cycleNumber === 16 && check && checkRevision < CYCLE_16_ALL_CHECK_REVISION) return undefined;
  return check && checkRevision < CYCLE_SPELLING_SCOPE_CHECK_REVISION
    ? previousCycleSpellingExtension(cycle.cycleNumber)
    : cycleSpellingExtension(cycle.cycleNumber);
}

export function buildCyclePracticePools(cycle, seed, check = false, checkRevision = defaultCycleCheckRevision(cycle.cycleNumber)) {
  const lesson = longVowelLessonForPlan(cycle.cycleNumber, check, checkRevision);
  const extension = spellingExtensionForPlan(cycle, check, checkRevision);
  const taught = cycleTaughtGraphemes(cycle), focus = lesson ? [] : cycleFocusGraphemes(cycle), coverage = cyclePictureCoverage();
  // Assessment keeps its assigned-target sampling contract. Practice reviews
  // every taught mapping, rather than dropping all but the six most recent.
  const practiceGraphemes = check ? [...focus, ...taught.filter(g => !focus.includes(g)).slice(-6)] : cyclePracticeGraphemes(cycle);
  const pools = Object.fromEntries(Object.keys(STATIONS).map(key => [key, []]));
  pools.letterMatch.push(...longVowelSpellingRounds(cycle, lesson, seed));
  pools.letterMatch.push(...supplementalSpellingRounds(cycle, extension, seed));
  if (!check) pools.letterMatch.push(...spellingTransferRounds(cycle));
  const picturePool = unique(Object.values(coverage).flat());
  const sortingKeys = new Set();
  for (const grapheme of practiceGraphemes) {
    const soundAudio = getPreferredPhonemeAudioPath(grapheme), position = cycleSoundPosition(grapheme);
    if (!soundAudio) continue;
    // Build one stable authored inventory before the plan chooses/reorders
    // examples. Sorting's duplicate resolution must not depend on this seed,
    // or a valid replay can disappear from the readiness inventory.
    for (const word of coverage[grapheme] || []) {
      const common = { targetGrapheme: grapheme, soundAudio, soundPosition: position };
      const endingPart = ENDING_PARTS.has(grapheme);
      // Keep the seeded order stable. Skip a second correct picture only
      // after shuffling, and retain the exact options of a started Check.
      const candidates = shuffled(picturePool.filter(w => !cycleSoundExampleMatches(w, grapheme)), `${seed}:pictures:${word}`);
      const screenFirstSound = position === 'first' && (!check || checkRevision >= CYCLE_FIRST_SOUND_CHECK_REVISION);
      const distractors = [];
      for (const candidate of candidates) {
        if (screenFirstSound && cycleSoundMatches(candidate, grapheme, position)) continue;
        distractors.push(candidate);
        if (distractors.length === 2) break;
      }
      if (distractors.length === 2) pools.pictureSound.push(roundBase(cycle, 'pictureSound', word, { ...common, instructionKey: endingPart ? 'endingPart' : position === 'ending' ? 'endingSound' : 'firstSound', choices: [word, ...distractors].map(picture), answer: word, construct: endingPart ? 'ending_pattern_picture_identification' : position === 'ending' ? 'ending_sound_picture_identification' : 'initial_sound_picture_identification' }));
      const choices = soundChoices(grapheme, taught, `${seed}:letters:${word}`);
      if (choices.length > 1) {
        pools.letterMatch.push(roundBase(cycle, 'letterMatch', word, { ...common, instructionKey: endingPart ? 'letterEndingPart' : position === 'ending' ? 'endingLetterSound' : 'letterSound', choices, answer: grapheme, construct: endingPart ? 'grapheme_pattern_matching' : 'grapheme_phoneme_matching' }));
        const binCandidates = taught.filter(g => g === grapheme || (
          !cycleSoundExampleMatches(word, g, position)
          && (position !== 'first' || cycleSoundPosition(g) === 'first')
          && picturePool.some(w => cycleSoundExampleMatches(w, g, position) && !cycleSoundExampleMatches(w, grapheme, position))
        ));
        const binOptions = soundChoices(grapheme, binCandidates, `${cycle.id}:bins:${word}`, check ? 2 : binCandidates.length);
        for (const alternate of binOptions.slice(1)) {
          const other = alternate.value, bins = [binOptions[0], alternate];
          const sameWords = shuffled(picturePool.filter(w => w !== word && cycleSoundExampleMatches(w, grapheme, position) && !cycleSoundExampleMatches(w, other, position)), `${cycle.id}:same:${word}`);
          const contrastWords = shuffled(picturePool.filter(w => cycleSoundExampleMatches(w, other, position) && !cycleSoundExampleMatches(w, grapheme, position)), `${cycle.id}:contrast:${word}`);
          const sortedWords = sameWords.length ? [word, sameWords[0], contrastWords[0]] : [word, ...contrastWords.slice(0, 2)];
          if (sortedWords.length !== 3 || sortedWords.some(w => !w)) continue;
          const objects = sortedWords.map(w => ({ word: w, image: picture(w).image, audio: cycleWordAudio(w), answer: cycleSoundExampleMatches(w, grapheme, position) ? grapheme : other }));
          const candidate = roundBase(cycle, 'soundSort', word, { ...common, instructionKey: endingPart ? 'sortEndingPart' : position === 'ending' ? 'sortEndingSound' : 'sortFirstSound', choices: bins, objects, answer: grapheme, construct: endingPart ? 'ending_pattern_classification' : position === 'ending' ? 'ending_sound_classification' : 'initial_sound_classification' });
          const key = cyclePracticeSemanticKey(candidate);
          // A scarce ending such as ung still needs its own learning turn.
          // If another target already supplied the same complete sort, use
          // a different genuine contrast instead of relabelling a duplicate.
          if (!check && sortingKeys.has(key)) continue;
          sortingKeys.add(key); pools.soundSort.push(candidate); break;
        }
      }
      pools.letterTrace.push(roundBase(cycle, 'letterTrace', word, { ...common, instructionKey: 'letterTrace', grapheme, model: grapheme, answer: grapheme, checkEligible: false }));
    }
  }
  // A small amount of final-sound listening begins with already taught
  // consonants. The named pictures supply oral vocabulary, not untaught print.
  // Keep it separate from the later taught ending-pattern check contract.
  if (!check) for (const grapheme of practiceGraphemes) {
    const soundAudio = getPreferredPhonemeAudioPath(grapheme);
    if (!soundAudio) continue;
    for (const word of CYCLE_FINAL_SOUND_WORDS[grapheme] || []) {
      if (!picture(word) || !cycleSoundMatches(word, grapheme, 'ending')) continue;
      const distractors = shuffled(picturePool.filter(w => !cycleSoundMatches(w, grapheme, 'ending')), `${seed}:final-pictures:${word}`).slice(0, 2);
      if (distractors.length === 2) pools.pictureSound.push(roundBase(cycle, 'pictureSound', word, {
        variant: 'finalSound', targetGrapheme: grapheme, soundAudio, soundPosition: 'ending', instructionKey: 'endingSound',
        choices: [word, ...distractors].map(picture), answer: word, construct: 'ending_sound_picture_identification', checkEligible: false,
      }));
    }
  }
  const families = RHYME_FAMILIES.map(words => words.filter(w => picture(w))).filter(words => words.length > 1);
  for (const family of families) for (const targetWord of family) for (const rhyme of family.filter(word => word !== targetWord)) {
    const distractors = shuffled(families.filter(other => other !== family).flat().filter(w => w !== targetWord), `${seed}:rhyme-choices:${targetWord}:${rhyme}`).slice(0, 2);
    pools.rhymeMatch.push(roundBase(cycle, 'rhymeMatch', targetWord, { instructionKey: 'rhymeMatch', choices: [rhyme, ...distractors].map(picture), answer: rhyme, rhymeFamily: family }));
  }
  for (const word of unique([...practiceGraphemes.flatMap(g => coverage[g] || []), ...CYCLE_ORAL_BEAT_WORDS]).filter(word => picture(word))) {
    const beats = CYCLE_SYLLABLE_COUNTS[word];
    if (!beats) continue;
    pools.soundSort.push(roundBase(cycle, 'soundSort', word, { variant: 'syllableSort', instructionKey: 'syllableSort', construct: 'spoken_syllable_counting', beats, answer: String(beats), choices: [1, 2, 3, 4].map(count => ({ id: String(count), value: String(count), label: String(count), beats: count, audio: cycleWordAudio(['', 'one', 'two', 'three', 'four'][count]) })) }));
  }
  for (const grapheme of practiceGraphemes.filter(g => g.length === 1)) {
    const words = coverage[grapheme] || [];
    const examples = check ? words : shuffled(words, `${seed}:case-example:${grapheme}`);
    if (!examples.length) continue;
    for (const [index, upperModel] of [true, false].entries()) {
      const word = check ? words[0] : examples[index % examples.length];
      const model = upperModel ? grapheme.toUpperCase() : grapheme;
      const answer = upperModel ? grapheme : grapheme.toUpperCase();
      const alternatives = (check ? taught : shuffled(taught, `${seed}:case-decoys:${grapheme}`)).filter(g => g.length === 1 && g !== grapheme).slice(0, 2);
      // The long-U check samples 13 spellings. Earlier letter case stays in practice.
      pools.letterMatch.push(roundBase(cycle, 'letterMatch', word, { variant: 'letterCase', instructionKey: 'letterCase', targetGrapheme: grapheme, model, answer,
        checkEligible: cycle.cycleNumber !== 19 || checkRevision === 1, construct: 'visual_letter_identity', choices: [grapheme, ...alternatives].map(g => { const value = upperModel ? g : g.toUpperCase(); return { id: value, label: value, value }; }) }));
    }
    const word = check ? words[0] : examples[2 % examples.length];
    pools.letterTrace.push(roundBase(cycle, 'letterTrace', word, { targetGrapheme: grapheme.toUpperCase(), focusGrapheme: grapheme, instructionKey: 'letterTrace', grapheme: grapheme.toUpperCase(), model: grapheme.toUpperCase(), answer: grapheme.toUpperCase(), checkEligible: false }));
  }
  for (const word of BUILD_WORDS) {
    const letters = tokensFor(word, taught);
    if (letters.length < 2 || !picture(word) || CYCLE_WORD_BUILD_IMAGE_HOLDOUTS.includes(word)) continue;
    if (check && cycle.cycleNumber >= 15 && !focus.some(g => letters.includes(g))) continue;
    const spare = shuffled(taught.filter(g => !letters.includes(g) && getPreferredPhonemeAudioPath(g)), `${seed}:build:${word}`).slice(0, 2);
    const choices = unique([...letters, ...spare]).map(value => ({ id: value, label: value, value, audio: getPreferredPhonemeAudioPath(value) }));
    pools.wordBuild.push(roundBase(cycle, 'wordBuild', word, { instructionKey: 'wordBuild', letters, graphemes: letters, choices, answer: letters }));
  }
  const heardWords = taughtCycleHighFrequencyWords(cycle.cycleNumber).map(word => word.toLowerCase());
  for (const originalWord of check ? cycle.highFrequencyWords || [] : taughtCycleHighFrequencyWords(cycle.cycleNumber)) {
    const word = originalWord.toLowerCase(), context = CYCLE_HFW_CONTEXTS[word];
    if (!context || !cycleWordImage(context.imageWord) || !cycleWordAudio(word)) continue;
    const letters = [...(word === 'i' ? 'I' : word)];
    pools.wordBuild.push(roundBase(cycle, 'wordBuild', word, { variant: 'highFrequency', instructionKey: 'copyWord', construct: 'supported_high_frequency_word_building', modelWord: originalWord, contextText: context.contextText, image: cycleWordImage(context.imageWord), imageWord: context.imageWord, letters, graphemes: letters, choices: unique(letters).map(value => ({ id: value, label: value, value, audio: cycleWordAudio(value) })), answer: letters, checkEligible: false }));
    const distractors = shuffled(heardWords.filter(value => value !== word && cycleWordAudio(value)), `${seed}:heard-word:${word}`)
      .sort((a, b) => check ? 0 : wordContrast(a, word).rank - wordContrast(b, word).rank).slice(0, 2);
    if (distractors.length) pools.letterMatch.push(roundBase(cycle, 'letterMatch', word, { variant: 'wordListen', instructionKey: 'listenWord', construct: 'auditory_word_recognition', contextText: context.contextText, image: cycleWordImage(context.imageWord), imageWord: context.imageWord, answer: word, choices: [word, ...distractors].map(value => ({ id: value, value, label: value === 'i' ? 'I' : value })), checkEligible: true }));
  }
  if (!check) {
    // Explicit oral vocabulary asks the child to connect a heard word with
    // its meaning. Same-sound picture foils prevent first-sound guessing.
    for (const word of unique(practiceGraphemes.flatMap(g => coverage[g] || []))) {
      const targetGrapheme = practiceGraphemes.find(g => (coverage[g] || []).includes(word));
      const sameSound = (coverage[targetGrapheme] || []).filter(other => other !== word);
      const alternatives = unique([...shuffled(sameSound, `${seed}:meaning-near:${word}`), ...shuffled(picturePool.filter(other => other !== word), `${seed}:meaning:${word}`)]).slice(0, 2);
      if (alternatives.length < 2) continue;
      pools.pictureSound.push(roundBase(cycle, 'pictureSound', word, {
        variant: 'wordMeaning', instructionKey: 'listenPicture', construct: 'spoken_word_picture_matching',
        targetKind: 'oral_vocabulary', responseFormat: 'heard_word_to_picture',
        vocabularyGrapheme: targetGrapheme, choices: [word, ...alternatives].map(picture), answer: word,
        checkEligible: false, evidenceScope: 'spoken_word_picture_matching_practice',
      }));
    }
    const decodableWords = CYCLE_WORD_BUILD_INVENTORY.filter(item => item.authorizedFromCycle <= cycle.cycleNumber
      && item.graphemes.every(grapheme => taught.includes(grapheme)) && picture(item.word));
    for (const item of decodableWords) {
      // All printed choices are taught CVC words. Hearing the word is an
      // auditory recognition task, separate from the visible-model HFW copy.
      const distractors = shuffled(decodableWords.filter(other => other.word !== item.word), `${seed}:heard-cvc:${item.word}`)
        .sort((a, b) => wordContrast(a.word, item.word).rank - wordContrast(b.word, item.word).rank).slice(0, 2);
      if (distractors.length) pools.letterMatch.push(roundBase(cycle, 'letterMatch', item.word, {
        variant: 'wordListen', decodableWord: true, instructionKey: 'listenWord', construct: 'auditory_word_recognition',
        targetKind: 'taught_cvc_word', responseFormat: 'heard_word_to_print',
        answer: item.word, choices: [item, ...distractors].map(({ word }) => ({ id: word, value: word, label: word, ...(word !== item.word ? { contrast: wordContrast(word, item.word).kind } : {}) })), checkEligible: false,
      }));
      // One missing position at a time provides an accessible bridge from
      // sound discrimination to full encoding. Given letters are support,
      // and these rounds never enter the independent finishing check.
      for (const missingIndex of [0, 1, 2]) {
        const target = item.graphemes[missingIndex];
        const vowel = /[aeiou]/u.test(target);
        const foils = shuffled(taught.filter(g => g.length === 1 && !cycleSoundsEquivalent(g, target) && /[aeiou]/u.test(g) === vowel), `${seed}:slot:${item.word}:${missingIndex}`).slice(0, 2);
        // A one-choice vowel task teaches no discrimination. Introduce it
        // only after another vowel has been taught.
        if (!foils.length) continue;
        const position = ['initial', 'medial', 'final'][missingIndex];
        pools.wordBuild.push(roundBase(cycle, 'wordBuild', item.word, {
          variant: 'wordComplete', instructionKey: 'missingLetter', construct: `${position}_grapheme_completion`,
          targetKind: 'taught_cvc_word', responseFormat: `complete_${position}_grapheme`,
          targetGrapheme: target, missingIndex, initialLetters: item.graphemes.map((g, index) => index === missingIndex ? '' : g),
          letters: [...item.graphemes], graphemes: [...item.graphemes], answer: [...item.graphemes],
          choices: [target, ...foils].map(value => ({ id: value, label: value, value })), checkEligible: false,
        }));
      }
    }
  }
  const seen = new Set();
  for (const [mechanic, rows] of Object.entries(pools)) pools[mechanic] = rows.map(round => {
    const semanticKey = cyclePracticeSemanticKey(round);
    const focusGrapheme = round.focusGrapheme || round.targetGrapheme;
    const coverageTags = [`activity:${mechanic}`, `construct:${round.construct}`,
      ...(round.variant === 'supplementalSpelling' ? [`focus:extension:${round.targetGrapheme}`]
        : round.isLongVowel ? [`focus:long-vowel:${round.targetGrapheme}`]
        : focus.includes(focusGrapheme) ? [`focus:${focusGrapheme}`] : !check && focusGrapheme ? [`review:${focusGrapheme.toLowerCase()}`] : []),
      ...(!check && round.variant === 'letterCase' ? [`case:${round.answer}`] : []),
      ...(['highFrequency', 'wordListen'].includes(round.variant) && !round.decodableWord ? [`hfw:${round.targetWord}`] : []),
      ...(round.variant === 'highFrequency' ? [`hfwCopy:${round.targetWord}`] : []),
      ...(round.variant === 'wordListen' && !round.decodableWord ? [`hfwListen:${round.targetWord}`] : []),
      ...(round.decodableWord ? ['practice:decodable-word-recognition'] : []),
    ];
    return { ...round, id: `${cycle.id}:${semanticKey}`, semanticKey, coverageTags,
      isCurrentFocus: Boolean(round.isLongVowel || round.variant === 'supplementalSpelling' || focus.includes(focusGrapheme)) };
  }).filter(round => { if (seen.has(round.semanticKey)) return false; seen.add(round.semanticKey); return true; });
  // Keep rhyme as one balanced part of the lesson, not a long filler tail.
  // Select across families and both cue/response directions before returning
  // to another pair in the same family. The selection is content-stable.
  const rhymeBudget = Math.min(pools.rhymeMatch.length, Math.floor(Object.entries(pools).filter(([mechanic]) => mechanic !== 'rhymeMatch').reduce((count, [, rows]) => count + rows.filter(round => round.variant !== 'spellingTransfer').length, 0) / 2));
  const rhymeFamilies = new Map();
  for (const round of pools.rhymeMatch) {
    const familyKey = [...round.rhymeFamily].sort().join('|');
    if (!rhymeFamilies.has(familyKey)) rhymeFamilies.set(familyKey, new Map());
    const pairKey = [round.targetWord, round.answer].sort().join('|');
    const pairs = rhymeFamilies.get(familyKey);
    if (!pairs.has(pairKey)) pairs.set(pairKey, []);
    pairs.get(pairKey).push(round);
  }
  const familyQueues = shuffled([...rhymeFamilies.entries()], `${cycle.id}:family-balance`).map(([family, pairs]) => shuffled([...pairs.values()], `${cycle.id}:rhyme-pairs:${family}`).flat());
  const balancedRhymes = [];
  for (let index = 0; balancedRhymes.length < rhymeBudget; index++) {
    for (const queue of familyQueues) {
      if (queue[index]) balancedRhymes.push(queue[index]);
      if (balancedRhymes.length >= rhymeBudget) break;
    }
  }
  pools.rhymeMatch = balancedRhymes;
  return pools;
}

export function cyclePracticeSemanticKey(round) {
  if (round.objects) return `soundSort:${round.soundPosition}:${round.objects.map(object => `${object.word}=${object.answer}`).sort().join('|')}`;
  if (round.mechanicId === 'letterTrace') return `letterTrace:${round.targetGrapheme}`;
  if (round.variant === 'letterCase') return `letterCase:${round.model}:${round.answer}`;
  if (round.variant === 'wordListen') return `wordListen:${round.targetWord}`;
  if (round.variant === 'highFrequency') return `highFrequency:${round.targetWord}`;
  if (round.variant === 'wordComplete') return `wordComplete:${round.targetWord}:${round.missingIndex}`;
  if (round.variant === 'wordParts') return `wordParts:${round.targetWord}:without:${round.removedWord}`;
  if (round.variant === 'wordChange') return `wordChange:${round.beforeWord}:${round.targetWord}:${round.changeIndex}`;
  return [round.mechanicId, round.variant || '', round.targetWord, round.targetGrapheme || '', Array.isArray(round.answer) ? round.answer.join('|') : round.answer].join(':');
}

// Additional spoken picture cues are reserved for checks. Putting them in
// practice would reshuffle decks that children have already started.
const CASE_CUES = {
  a: [['ankle', '/media/initial-sounds/images/a/ankle.webp']],
  i: [['inside', '/media/initial-sounds/images/i/inside.webp']],
  m: [['mug', '/media/initial-sounds/images/m/mug.webp']],
  u: [['up', '/images/child-mode/initial-sounds/up.webp'], ['under', '/images/child-mode/initial-sounds/under.webp']],
  y: [['yellow', '/media/initial-sounds/images/y/yellow.webp']],
};

function checkPicture(word, image) {
  const audio = cycleWordAudio(word);
  if (!audio || !allowedImage(image) || !isCyclePictureWordEligible(word)) return null;
  return { id: word, label: word, value: word, audio, image };
}

// Two early pools have only one pictured example. Preserve the same
// grapheme choices and coverage, but give a new word its own evidence key.
function varySingleExample(cycle, round, used) {
  const build = cycle.cycleNumber === 2 && round.construct === 'grapheme_word_building'
    && round.targetWord === 'mat' && round.choices.some(choice => choice.value === 's');
  const ending = round.construct === 'ending_sound_picture_identification'
    && round.targetGrapheme === 'zz' && round.targetWord === 'fizz'
    && !round.choices.some(choice => choice.value === 'bee');
  if (!build && !ending) return round;
  const targetWord = build ? 'sat' : 'buzz';
  if (used.has(targetWord)) return round;
  const media = checkPicture(targetWord, '/images/cycle-practice/' + targetWord + '-v3.webp');
  if (!media) return round;
  const letters = ['s', 'a', 't'];
  const next = { ...round, targetWord, image: media.image, audio: media.audio, ...(build
    ? { letters, graphemes: letters, answer: letters }
    : { answer: targetWord, nameEveryPicture: true,
      choices: round.choices.map(choice => choice.value === round.answer ? media : choice) }) };
  const semanticKey = cyclePracticeSemanticKey(next);
  used.add(targetWord);
  return { ...next, semanticKey, id: cycle.id + ':' + semanticKey };
}

// A letter has only two case directions. A new picture and a different
// taught contrast reduce reliance on a familiar prompt, but the same pair
// still tests the same task. Keep its ID and semantic key for reporting.
function varyCaseExamples(cycle, rounds, sample) {
  const used = new Set([...sample.words, ...rounds.map(round => round.targetWord)]);
  const coverage = cyclePictureCoverage();
  const letters = cycleTaughtGraphemes(cycle).filter(g => g.length === 1);
  return rounds.map(round => {
    if (!sample.keys.includes(round.semanticKey)) return round;
    if (round.variant !== 'letterCase') return sample.version === 2 ? round : varySingleExample(cycle, round, used);
    const seed = `${sample.seed}:${round.id}`;
    const alternatives = (coverage[round.targetGrapheme] || []).filter(word => !used.has(word));
    const word = shuffled(alternatives, seed + ':case-picture')[0];
    let media = word && picture(word);
    if (!media && sample.version >= 3) {
      media = CASE_CUES[round.targetGrapheme]?.map(([cue, image]) => checkPicture(cue, image))
        .find(cue => cue && !used.has(cue.value));
    }
    if (media) used.add(media.value);
    const contrast = shuffled(letters.filter(g => g !== round.targetGrapheme), seed + ':case-contrast');
    const choices = [round.targetGrapheme, ...contrast.slice(0, round.choices.length - 1)].map(letter => {
      const value = round.answer === round.targetGrapheme ? letter : letter.toUpperCase();
      return { id: value, value, label: value };
    });
    return { ...round, choices, ...(media && { targetWord: media.value, image: media.image, audio: media.audio }) };
  });
}

export function buildCyclePracticePlan(cycle, seed, pass = 0, check = false, { includeSpellingTransfer = true, checkSample, checkRevision = defaultCycleCheckRevision(cycle?.cycleNumber) } = {}) {
  if (!cycle?.cycleNumber) return { rounds: [], unavailable: ['Cycle content'] };
  const lesson = longVowelLessonForPlan(cycle.cycleNumber, check, checkRevision);
  const extension = spellingExtensionForPlan(cycle, check, checkRevision);
  const stableSeed = `${seed}:${cycle.id}`;
  const pools = buildCyclePracticePools(cycle, check ? `${stableSeed}:pass:${pass}` : `${stableSeed}:inventory`, check, checkRevision);
  const spellingTransfers = includeSpellingTransfer ? pools.letterMatch.filter(round => round.variant === 'spellingTransfer') : [];
  pools.letterMatch = pools.letterMatch.filter(round => round.variant !== 'spellingTransfer');
  if (!check) {
    // A new picture is useful context, but it does not buy unlimited repeats
    // of the same sound and action. Select fresh examples from the full bank.
    for (const [mechanic, rows] of Object.entries(pools)) {
      pools[mechanic] = selectPracticePass(shuffled(rows, `${stableSeed}:examples:${mechanic}`), pass, round => round.variant === 'finalSound' ? 2 : 3);
    }
    // Four spoken beat examples retain oral variety without filling most of a
    // phonics session. A fresh pass selects different genuine examples.
    const beatExamples = new Map([1, 2, 3, 4].map(beats => {
      const candidates = pools.soundSort.filter(round => round.variant === 'syllableSort' && round.beats === beats);
      return [beats, candidates[pass % candidates.length]?.semanticKey];
    }));
    pools.soundSort = pools.soundSort.filter(round => {
      if (round.variant !== 'syllableSort') return true;
      return beatExamples.get(round.beats) === round.semanticKey;
    });
    const finalSounds = new Map();
    pools.pictureSound = pools.pictureSound.filter(round => {
      if (round.variant !== 'finalSound') return true;
      const used = finalSounds.get(round.targetGrapheme) || 0;
      finalSounds.set(round.targetGrapheme, used + 1);
      return used < 2;
    });
    const otherCount = Object.entries(pools).filter(([id]) => id !== 'rhymeMatch').reduce((sum, [, rows]) => sum + rows.length, 0);
    const rhymeCount = Math.min(pools.rhymeMatch.length, Math.max(1, Math.min(6, Math.floor(otherCount / 12))));
    const rhymeStart = pass * rhymeCount;
    pools.rhymeMatch = Array.from({ length: rhymeCount }, (_, index) => pools.rhymeMatch[(rhymeStart + index) % pools.rhymeMatch.length]);
  }
  const authored = Object.values(pools).flat();
  const required = check ? [] : requiredCoverage(cycle, authored);
  // Bring earlier learning into the opening activities, not just the distant
  // end of a long bank. Current upper/lower forms also receive an early turn.
  const openingTags = check ? [] : [
    ...cyclePracticeGraphemes(cycle).filter(g => !cycleFocusGraphemes(cycle).includes(g)).slice(0, 2).map(g => `review:${g}`),
    ...(!lesson && cycle.focusLetters?.length ? cycleFocusGraphemes(cycle) : []).filter(g => g.length === 1).flatMap(g => [`case:${g}`, `case:${g.toUpperCase()}`]),
    'construct:grapheme_phoneme_matching', 'construct:grapheme_word_building', 'practice:decodable-word-recognition',
    'construct:ending_sound_picture_identification', 'construct:spoken_word_picture_matching',
    'construct:initial_grapheme_completion', 'construct:medial_grapheme_completion', 'construct:final_grapheme_completion',
    ...(cycle.cycleNumber <= 4 ? heardWordOpeningTags(cycle) : []),
  ];
  const core = new Set(), coveredCoreTags = new Set(), coreWords = new Set();
  const readinessTags = new Set(lesson || extension ? required : []);
  const readinessRounds = new Set();
  const wantedCoreTags = new Set([...required, ...openingTags]);
  for (const tag of [...required, ...openingTags]) {
    if (coveredCoreTags.has(tag)) continue;
    const matches = authored.filter(round => round.coverageTags.includes(tag) && !core.has(round.semanticKey));
    const gain = round => round.coverageTags.filter(value => wantedCoreTags.has(value) && !coveredCoreTags.has(value)).length;
    const candidate = matches.reduce((best, round) => !best || gain(round) > gain(best)
      || (gain(round) === gain(best) && coreWords.has(best.imageWord || best.targetWord) && !coreWords.has(round.imageWord || round.targetWord)) ? round : best, null);
    if (candidate) {
      core.add(candidate.semanticKey);
      if (readinessTags.has(tag)) readinessRounds.add(candidate.semanticKey);
      coreWords.add(candidate.imageWord || candidate.targetWord);
      candidate.coverageTags.forEach(value => coveredCoreTags.add(value));
    }
  }
  // The long-vowel weeks share Letter Friends between pattern identification
  // and sight-word listening. Give both required turns priority over optional
  // opening review so the original breadth fits within the first 36 turns.
  const openingPriority = round => readinessRounds.has(round.semanticKey) ? 2 : Number(core.has(round.semanticKey));
  const ordered = Object.entries(pools).map(([mechanicId, rows]) => {
    const pool = shuffled(rows.filter(round => !check || round.checkEligible), `${stableSeed}:order:${mechanicId}:${pass}`);
    return pool.sort((a, b) => openingPriority(b) - openingPriority(a) || (check ? Number(b.isCurrentFocus || b.variant === 'highFrequency') - Number(a.isCurrentFocus || a.variant === 'highFrequency') : 0));
  });
  // Core breadth comes first; every genuine authored task is retained. Empty
  // activity queues are skipped rather than replaying a short station loop.
  let rounds = [], previousMechanic = '';
  const modeledWords = new Set(), recentPictures = [], soundUse = new Map(), activityUse = new Map();
  while (ordered.some(pool => pool.length)) {
    // Nonreaders meet each visible word model before choosing its printed
    // form independently. Assessment follows completed practice, so it can
    // use recognition without retaining the supported copy activities.
    if (!check) for (const pool of ordered) {
      if (!pool.length) continue;
      const priority = openingPriority(pool[0]);
      const eligible = pool.filter(round => openingPriority(round) === priority && (round.variant !== 'wordListen' || round.decodableWord || modeledWords.has(round.targetWord)));
      // Balance genuine sound targets across current and earlier learning.
      // Different activity labels must not produce net/net/net/net in a row.
      const useCount = round => soundUse.get(round.focusGrapheme || round.targetGrapheme?.toLowerCase() || round.construct) || 0;
      const best = eligible.reduce((best, round) => {
        if (!best) return round;
        const repeated = Number(recentPictures.includes(round.imageWord || round.targetWord));
        const previousRepeated = Number(recentPictures.includes(best.imageWord || best.targetWord));
        return repeated < previousRepeated || (repeated === previousRepeated && useCount(round) < useCount(best)) ? round : best;
      }, null);
      if (best) { const index = pool.indexOf(best); pool.unshift(...pool.splice(index, 1)); }
    }
    const available = ordered.filter(pool => pool.length && (check || pool[0].variant !== 'wordListen' || pool[0].decodableWord || modeledWords.has(pool[0].targetWord)));
    const different = available.filter(pool => pool[0].mechanicId !== previousMechanic);
    const candidates = different.length ? different : available;
    const highestPriority = Math.max(...candidates.map(pool => openingPriority(pool[0])));
    const selection = candidates.filter(pool => openingPriority(pool[0]) === highestPriority);
    const openingVowel = !check && lesson && !rounds.length && selection.find(pool => pool.some(round => round.isLongVowel));
    if (openingVowel) {
      const firstSpelling = lesson.spellings[0].spelling;
      const firstVowel = openingVowel.findIndex(round => round.isLongVowel && core.has(round.semanticKey) && round.targetGrapheme === firstSpelling);
      if (firstVowel >= 0) openingVowel.unshift(...openingVowel.splice(firstVowel, 1));
    }
    // Letter Friends carries most required long-vowel turns. Use its early
    // turns whenever the preceding activity leaves room to alternate.
    const focusedMatch = (lesson || extension) && highestPriority === 2 && selection.find(pool => pool[0].mechanicId === 'letterMatch');
    const selected = openingVowel || focusedMatch || (check ? selection.reduce((best, pool) => pool.length > best.length ? pool : best)
      : selection.reduce((best, pool) => {
        const use = candidate => (activityUse.get(candidate[0].mechanicId) || 0) / PRACTICE_ACTIVITY_WEIGHTS[candidate[0].mechanicId];
        return use(pool) < use(best) ? pool : best;
      }));
    const next = selected.shift();
    if (next.variant === 'highFrequency') modeledWords.add(next.targetWord);
    rounds.push(next); previousMechanic = next.mechanicId;
    recentPictures.push(next.imageWord || next.targetWord);
    if (recentPictures.length > 4) recentPictures.shift();
    const mapping = next.focusGrapheme || next.targetGrapheme?.toLowerCase() || next.construct;
    soundUse.set(mapping, (soundUse.get(mapping) || 0) + 1);
    activityUse.set(next.mechanicId, (activityUse.get(next.mechanicId) || 0) + 1);
  }
  const lastRequiredIndex = rounds.findLastIndex(round => readinessRounds.has(round.semanticKey));
  let earlyTransferSlots = Math.max(0, MINIMUM_COMPLETED_TASKS - lastRequiredIndex - 1);
  let lastTransferIndex = -1;
  for (const transfer of spellingTransfers) {
    const modelIndex = rounds.findIndex(round => ['longVowelSpelling', 'supplementalSpelling'].includes(round.variant)
      && round.targetGrapheme === transfer.targetGrapheme);
    if (modelIndex >= 0) {
      // Leave other activities between finding the letters and recalling them.
      // Keep the original opening coverage before an optional extra turn when
      // all available slots are needed for the assigned patterns or words.
      const earliestIndex = earlyTransferSlots > 0 ? 0 : MINIMUM_COMPLETED_TASKS;
      const startIndex = Math.max(earliestIndex, modelIndex + 4, lastTransferIndex + 4);
      const nextGap = rounds.findIndex((round, index) => index >= startIndex
        && round.mechanicId !== transfer.mechanicId && rounds[index - 1]?.mechanicId !== transfer.mechanicId);
      lastTransferIndex = nextGap >= 0 ? nextGap : rounds.length;
      rounds.splice(lastTransferIndex, 0, transfer);
      if (lastTransferIndex < MINIMUM_COMPLETED_TASKS) earlyTransferSlots--;
    }
  }
  if (check) {
    const representatives = new Map();
    for (const round of rounds) if (!representatives.has(round.construct)) representatives.set(round.construct, round);
    const first = [...representatives.values()];
    // Review cycles can name more than ten mappings. Retain every current
    // focus rather than claiming a short mixed score covered an omitted sound.
    const focus = lesson ? lesson.spellings.map(pattern => pattern.spelling) : cycleFocusGraphemes(cycle);
    const matches = (round, grapheme) => round.targetGrapheme === grapheme
      && (lesson ? round.isLongVowel : round.variant !== 'supplementalSpelling');
    for (const grapheme of focus) {
      if (!first.some(round => matches(round, grapheme))) {
        const candidate = rounds.find(round => matches(round, grapheme));
        if (candidate) first.push(candidate);
      }
    }
    for (const { spelling } of extension?.spellings || []) {
      const matchesSpelling = round => round.variant === 'supplementalSpelling' && round.targetGrapheme === spelling;
      if (!first.some(matchesSpelling)) {
        const candidate = rounds.find(matchesSpelling);
        if (candidate) first.push(candidate);
      }
    }
    for (const word of cycle.highFrequencyWords || []) {
      if (!first.some(round => round.variant === 'wordListen' && round.targetWord === word.toLowerCase())) {
        const candidate = rounds.find(round => round.variant === 'wordListen' && round.targetWord === word.toLowerCase());
        if (candidate) first.push(candidate);
      }
    }
    // A review cycle can select the same focus for several constructs, then add
    // extra questions for its other sounds. Drop a duplicate only when both its
    // construct and assigned target still have their own independent evidence.
    while (checkRevision >= 2 && first.length > 24) {
      const redundant = first.findIndex(round => {
        if (round.variant === 'wordListen' || round.isLongVowel || round.variant === 'supplementalSpelling') return false;
        const others = first.filter(other => other !== round);
        return others.some(other => other.construct === round.construct)
          && (!focus.includes(round.targetGrapheme) || others.some(other => matches(other, round.targetGrapheme)));
      });
      if (redundant < 0) break;
      first.splice(redundant, 1);
    }
    const selectedIds = new Set(first.map(r => r.id));
    const selected = [...first, ...rounds.filter(r => !selectedIds.has(r.id))].slice(0, Math.max(10, first.length));
    rounds = selectCycleCheckExamples(selected, rounds, checkSample);
    if (checkSample?.version === 2 || checkSample?.version === CYCLE_CHECK_SAMPLE_VERSION) {
      rounds = varyCaseExamples(cycle, rounds, checkSample);
    }
  }
  let previousAnswerPosition = -1;
  rounds = rounds.map((round, index) => {
    let choices = round.choices ? shuffled(round.choices, `${stableSeed}:${pass}:${check}:${index}:choices`) : undefined;
    if (choices?.length > 1 && typeof round.answer === 'string') {
      let correctIndex = choices.findIndex(choice => choice.value === round.answer);
      if (correctIndex === previousAnswerPosition) { choices = [...choices.slice(1), choices[0]]; correctIndex = choices.findIndex(choice => choice.value === round.answer); }
      previousAnswerPosition = correctIndex;
    }
    const ordered = choices ? { ...round, choices } : round;
    return check ? publishedCycleCheckRound({ ...ordered, stationId: 'check', stationTitle: 'Cycle Check' }) : ordered;
  });
  return { rounds, unavailable: rounds.length ? [] : ['Cycle content'], ...(!check ? { blueprint: cyclePracticeSessionBlueprint(cycle, rounds) } : {}) };
}

const PLANNING_SECONDS = Object.freeze({
  pictureSound: [12, 22], letterMatch: [10, 20], rhymeMatch: [15, 25],
  wordBuild: [20, 40], soundSort: [25, 45], letterTrace: [30, 60],
});
const PRACTICE_ACTIVITY_WEIGHTS = Object.freeze({ pictureSound: 4, letterMatch: 5, wordBuild: 2, soundSort: 2, letterTrace: 1, rhymeMatch: 0.5 });
function heardWordOpeningTags(cycle) {
  return taughtCycleHighFrequencyWords(cycle.cycleNumber).flatMap(word => [`hfwCopy:${word.toLowerCase()}`, `hfwListen:${word.toLowerCase()}`]);
}
function requiredCoverage(cycle, rounds) {
  const lesson = longVowelCycle(cycle.cycleNumber);
  const extension = cycleSpellingExtension(cycle.cycleNumber);
  const tags = [
    ...Object.keys(STATIONS).map(id => `activity:${id}`),
    ...(lesson ? lesson.spellings.map(pattern => `focus:long-vowel:${pattern.spelling}`)
      : cycleFocusGraphemes(cycle).map(grapheme => `focus:${grapheme}`)),
    ...(extension?.spellings || []).map(pattern => `focus:extension:${pattern.spelling}`),
    ...(cycle.highFrequencyWords || []).flatMap(word => [`hfwCopy:${word.toLowerCase()}`, `hfwListen:${word.toLowerCase()}`]),
    'construct:rhyme_recognition', 'construct:spoken_syllable_counting',
    'construct:auditory_word_recognition', 'construct:supported_high_frequency_word_building',
  ];
  if (rounds.some(round => round.variant === 'letterCase')) tags.push('construct:visual_letter_identity');
  return tags;
}

const SESSION_BLUEPRINT_CACHE = new Map();
const SESSION_TASK_COVERAGE = new Map();
const SESSION_REQUIRED_COVERAGE = new Map();
const MINIMUM_COMPLETED_TASKS = 36;
export function cyclePracticeSessionBlueprint(cycle, suppliedRounds) {
  if (!suppliedRounds && SESSION_BLUEPRINT_CACHE.has(cycle.id)) return SESSION_BLUEPRINT_CACHE.get(cycle.id);
  const rounds = suppliedRounds || buildCyclePracticePlan(cycle, 'session-blueprint').rounds;
  const lesson = longVowelCycle(cycle.cycleNumber);
  const extension = cycleSpellingExtension(cycle.cycleNumber);
  const extensionSpellings = (extension?.spellings || []).map(pattern => pattern.spelling);
  const seconds = rounds.reduce(([minimum, maximum], round) => {
    const allowance = round.variant === 'syllableSort' ? [15, 25] : PLANNING_SECONDS[round.mechanicId];
    return [minimum + allowance[0], maximum + allowance[1]];
  }, [0, 0]);
  const blueprint = {
    version: 1,
    cycleId: cycle.id,
    distinctTasks: new Set(rounds.map(round => round.semanticKey)).size,
    byActivity: Object.fromEntries(Object.keys(STATIONS).map(id => [id, rounds.filter(round => round.mechanicId === id).length])),
    byConstruct: Object.fromEntries(unique(rounds.map(round => round.construct)).map(construct => [construct, rounds.filter(round => round.construct === construct).length])),
    responseActions: rounds.reduce((count, round) => count + (round.objects?.length || (Array.isArray(round.answer) ? round.variant === 'wordComplete' ? 1 : round.variant === 'wordChange' ? 2 : round.answer.length : 1)), 0),
    practisedConstructs: unique(rounds.map(round => round.construct)),
    assessedConstructs: unique(Object.values(buildCyclePracticePools(cycle, 'assessment-blueprint', true)).flat().filter(round => round.checkEligible).map(round => round.construct)),
    curriculumPhonemicAwareness: [...(cycle.phonemicAwareness || [])],
    curriculumCoverageBoundary: 'The source phonemic-awareness notes provide curriculum context. This original programme practises and checks the declared constructs; it does not assess every source lesson subroutine or oral production. Supported copying and letter formation are practice, not independent handwriting or spelling proficiency.',
    focusGraphemes: unique([...(lesson ? lesson.spellings.map(pattern => pattern.spelling) : cycleFocusGraphemes(cycle)), ...extensionSpellings]),
    reviewGraphemes: cyclePracticeGraphemes(cycle).filter(g => !extensionSpellings.includes(g) && (lesson || !cycleFocusGraphemes(cycle).includes(g))),
    highFrequencyWords: (cycle.highFrequencyWords || []).map(word => word.toLowerCase()),
    requiredCoverageTags: requiredCoverage(cycle, rounds),
    minimumCompletedTasks: MINIMUM_COMPLETED_TASKS,
    minimumActiveSeconds: CYCLE_PRACTICE_MINIMUM_SECONDS,
    plannedMinutes: [Math.floor(seconds[0] / 60), Math.ceil(seconds[1] / 60)],
    planningBasis: 'Pacing allowances include the recorded instruction, naming pictures, thinking, the learning action and feedback. These are planning estimates, not measured child timings or enforced waits. A full distinct deck is available; earlier taught content is spaced review. Replays begin only after the complete deck.',
  };
  if (!suppliedRounds) SESSION_BLUEPRINT_CACHE.set(cycle.id, blueprint);
  // A different replay selects different examples. Previously completed
  // authored tasks must remain valid when the current selection changes.
  if (!SESSION_TASK_COVERAGE.has(cycle.id)) {
    const inventory = Object.values(buildCyclePracticePools(cycle, 'session-blueprint')).flat();
    SESSION_TASK_COVERAGE.set(cycle.id, new Map(inventory.map(round => [round.semanticKey, round.coverageTags])));
    SESSION_REQUIRED_COVERAGE.set(cycle.id, requiredCoverage(cycle, inventory));
  }
  return blueprint;
}

export function cyclePracticeReadiness(cycle, records = [], activeSeconds = 0) {
  // The initial plan already prepared the complete authored coverage. Reuse
  // it when an answer finishes, instead of building another practice/check
  // plan synchronously in the child's feedback callback.
  if (!SESSION_TASK_COVERAGE.has(cycle.id)) cyclePracticeSessionBlueprint(cycle);
  const completed = records.filter(record => record.activityCompleted === true || record.evidence?.activityCompleted === true);
  const authoredCoverage = SESSION_TASK_COVERAGE.get(cycle.id);
  const semanticKeys = new Set(completed.map(record => record.semanticKey || record.evidence?.semanticKey).filter(key => authoredCoverage.has(key)));
  // Recovered evidence cannot invent a completed category by supplying tags.
  // The current authored task is the authority for what the action practised.
  const covered = new Set([...semanticKeys].flatMap(key => authoredCoverage.get(key)));
  const missingCategories = SESSION_REQUIRED_COVERAGE.get(cycle.id).filter(tag => !covered.has(tag));
  const timeReady = Number.isFinite(Number(activeSeconds)) && Number(activeSeconds) >= CYCLE_PRACTICE_MINIMUM_SECONDS;
  const coverageReady = semanticKeys.size >= MINIMUM_COMPLETED_TASKS && !missingCategories.length;
  return {
    ready: timeReady && coverageReady, timeReady, coverageReady,
    completedTasks: semanticKeys.size, totalTasks: authoredCoverage.size,
    minimumCompletedTasks: MINIMUM_COMPLETED_TASKS,
    missingCategories,
    missingFocus: missingCategories.filter(tag => tag.startsWith('focus:')).map(tag => tag.slice(6)),
    missingHighFrequencyWords: unique(missingCategories.filter(tag => /^hfw(?:Copy|Listen):/.test(tag)).map(tag => tag.split(':')[1])),
  };
}
