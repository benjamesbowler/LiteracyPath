import { sharesSound } from "../../../../utils/questRounds.js";
import { getChildWordAsset } from "../../../../data/childAssets.js";

export const BUILDING_FAMILIES = Object.freeze({
  easy: [["at", "cat", "hat", "bat", "mat", "rat"], ["an", "fan", "can", "pan", "man"], ["ig", "pig", "wig", "fig"], ["op", "mop", "top"], ["un", "sun", "bun"], ["en", "hen", "pen", "den"], ["et", "net", "jet", "vet"], ["ot", "pot", "dot", "cot"], ["ug", "bug", "mug", "rug", "jug"], ["in", "pin", "fin", "bin", "tin"]],
  medium: [["op", "shop", "chop", "mop", "top"], ["ip", "ship", "trip", "lip"], ["ock", "clock", "rock", "sock"], ["ell", "shell", "bell"], ["amp", "stamp", "lamp"], ["and", "hand", "band"]],
  hard: [["ing", "string", "spring", "ring", "king"], ["ain", "train", "brain", "rain"], ["ock", "clock", "rock", "sock"], ["amp", "stamp", "lamp"], ["est", "nest", "vest"]]
});

export function shuffleBuildingChoices(values, random = Math.random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}

// The prompt asks for a sound. A second spelling of that same sound would
// be a defensible response. Shuffle first to preserve unambiguous saved banks.
export function buildWorkshopTiles(rounds, target, random = Math.random) {
  const sounds = new Map(rounds.flatMap(item => item.units.map(unit => [unit.grapheme, unit.phoneme || unit.grapheme])));
  const candidates = shuffleBuildingChoices([...sounds.keys()].filter(tile => tile !== target.grapheme), random);
  const tiles = [target.grapheme];
  for (const candidate of candidates) {
    if (tiles.some(tile => sharesSound(sounds.get(tile), sounds.get(candidate)))) continue;
    tiles.push(candidate);
    if (tiles.length === 3) break;
  }
  return shuffleBuildingChoices(tiles, random);
}

// Later worlds require digraph/cluster onsets and longer rimes, rather than
// motor speed or more identical CVC rounds. Every shown target is an owned,
// reviewed pictured word. Rimes retain the same spoken vowel within a family.
export function buildPhonicsBlendMissions(difficulty = "easy", random = Math.random) {
  const tier = BUILDING_FAMILIES[difficulty] || BUILDING_FAMILIES.easy;
  return shuffleBuildingChoices(tier, random).map(([rime, ...words], index) => {
    // Keep the harder opening within a family that teaches its cluster.
    // Draw an opener independently from the positions of the onset tiles.
    const starts = difficulty === "hard" && rime === "ing" ? ["string", "spring"]
      : difficulty === "hard" && rime === "ain" ? ["brain", "train"]
      : difficulty === "medium" && rime === "op" ? ["shop", "chop"] : words;
    const word = starts[Math.floor(random() * starts.length)];
    const others = shuffleBuildingChoices(words.filter(item => item !== word), random);
    return {
      id: `blend-${difficulty}-${index}-${rime}`, familyId: `-${rime.toUpperCase()}`, rime,
      word, onset: word.slice(0, -rime.length), familyWords: words,
      targets: [word, ...others].slice(0, difficulty === "easy" ? 3 : words.length), label: `Picture for ${word}`
    };
  });
}

// Extra real, illustrated joins stay available as comparisons even when a
// family has only two targets. A saved outing retains its target sequence.
export function blendFamilyChoices(mission) {
  const extra = { op: "hop", un: "run", ell: "yell", amp: "camp" }[mission.rime];
  return extra && mission.familyWords.length < 3 ? [...mission.familyWords, extra] : mission.familyWords;
}

// This is the approved Sound Seekers camp scene. The vocabulary entry
// for the older damp comparison is retained for historical review only.
export function blendChoicePicture(word) {
  return word === "camp" ? "/images/sound-seekers/questions/camp-10ezipw-13rgz1s.webp" : getChildWordAsset(word)?.image;
}

// Each row is a reversible pair plus an explicit third spelling for the same
// slot. Only the first two are picture targets. The third is shown as a word
// after a miss and gets a picture only when there is an owned illustration.
// Sample five beginnings, four middles and four endings before reversing.
const GARDEN_BEDS = {
  easy: [
    [["cat", "bat", "hat"], ["pig", "fig", "wig"], ["sun", "bun", "run"],
      ["pot", "dot", "hot"], ["bug", "jug", "rug"], ["van", "can", "pan"], ["net", "jet", "vet"]],
    [["bag", "bug", "big"], ["pan", "pin", "pen"], ["cap", "cup", "cop"],
      ["hat", "hut", "hot"], ["tap", "top", "tip"], ["tin", "ten", "tan"]],
    [["map", "mat", "man"], ["bus", "bun", "bug"], ["cap", "cat", "can"],
      ["pin", "pig", "pit"], ["mud", "mug", "mum"]]
  ],
  medium: [
    [["boat", "coat", "goat"], ["king", "ring", "sing"], ["fish", "dish", "wish"],
      ["cats", "hats", "bats"], ["nest", "vest", "rest"], ["hand", "band", "sand"]],
    [["ball", "bell", "bull"], ["rope", "rode", "rose"], ["song", "sing", "sang"],
      ["spot", "spit", "spat"], ["chip", "chop", "chap"]],
    [["fork", "fort", "form"], ["wool", "wood", "woof"], ["feet", "feed", "feel"],
      ["chip", "chin", "chit"], ["roof", "room", "root"]]
  ],
  hard: [
    [["train", "brain", "drain"], ["night", "light", "right"], ["lunch", "munch", "bunch"],
      ["dishes", "wishes", "fishes"], ["pound", "sound", "round"]],
    [["chick", "check", "chuck"], ["shade", "shake", "shape"], ["paint", "point", "print"],
      ["short", "shout", "shoot"]],
    [["train", "trail", "trait"], ["chip", "chin", "chit"], ["roof", "room", "root"],
      ["charm", "chart", "chard"], ["wool", "wood", "woof"]]
  ]
};

export const GARDEN_LETTER_CONTRASTS = Object.freeze(Object.fromEntries(
  Object.entries(GARDEN_BEDS).map(([tier, beds]) => [tier, beds.flat().map(([a, b]) => [a, b])])
));
const FLOWERS = ["sunflower", "daisy", "bluebell", "rose", "poppy", "berry bush"];

export function buildPhonicsGardenRounds(difficulty = "easy", random = Math.random) {
  const beds = GARDEN_BEDS[difficulty] || GARDEN_BEDS.easy;
  // The first two plots share a word. Keep both edits and the picnic
  // contrast in the original position quotas before shuffling the rest.
  const row = beds === GARDEN_BEDS.easy
    ? random() < .5 ? ["cat","cap","cup"] : ["pig","pin","pan"]
    : beds === GARDEN_BEDS.medium ? ["chin","chip","chop"] : ["brain","train","trail"];
  if (random() < .5) row.reverse();
  const pairs = row.slice(1).map((target, i) => {
    const from = row[i];
    const bed = beds.flat().find(([a,b]) => (a === from && b === target) || (a === target && b === from));
    return [from, target, bed[2]];
  });
  const selected = beds.flatMap((rows, index) => {
    const remaining = rows.filter(([a,b]) => !pairs.some(pair => pair.includes(a) && pair.includes(b)));
    const count = (index === 0 ? 5 : 4) - (rows.length - remaining.length);
    if (index === 2 && beds === GARDEN_BEDS.easy) return [rows[0], ...shuffleBuildingChoices(remaining.slice(1), random).slice(0, count - 1)];
    return shuffleBuildingChoices(remaining, random).slice(0, count);
  });
  const queue = shuffleBuildingChoices(selected, random);
  // Keep the repeated sight of a word away from its last change, including
  // at the join between the forward and return paths.
  const overlaps = (left, right) => right && left.slice(0, 2).some(word => right.slice(0, 2).includes(word));
  while (queue.length) {
    const index = queue.findIndex(row => !overlaps(row, pairs.at(-1)) && (queue.length > 1 || !overlaps(row, pairs[0])));
    const [[a, b, spare]] = queue.splice(Math.max(0, index), 1);
    const row = random() < .5 ? [a, b, spare] : [b, a, spare];
    if (index >= 0) pairs.push(row);
    else {
      const slot = pairs.findIndex((entry, i) => i > 1 && !overlaps(row, entry) && !overlaps(row, pairs[i - 1]));
      pairs.splice(slot, 0, row);
    }
  }
  const reverse = pairs.map(([a, b, spare]) => [b, a, spare]);
  return [...pairs, ...reverse].map(([sourceWord, word, spare], index) => {
    const changeIndex = [...sourceWord].findIndex((letter, i) => letter !== word[i]);
    const bank = shuffleBuildingChoices([word[changeIndex], sourceWord[changeIndex], spare[changeIndex]], random);
    return { sourceWord, word, id: `garden-${difficulty}-${index}-${sourceWord}-${word}`, targetLabel: `Picture for ${word}`, changeIndex, contrastWord: spare,
      flower: FLOWERS[index % FLOWERS.length], plantName: FLOWERS[index % FLOWERS.length], bank };
  });
}
