import { initialSoundWordBank } from "../content/initialSounds/initialSoundWordBank.js";

// Counts are authored for the spoken word, independent of its written vowel
// groups. Each entry has an exact picture and a recorded whole-word cue.
const wordsByBeatCount = [
  [
    "cat", "map", "sun", "dog", "fish", "goat", "bird", "tent", "sock", "nest",
    "fan", "log", "rug", "hen", "mouse", "lamp", "bag", "web", "quilt", "cup",
    "pan", "box", "egg", "vest", "kite", "jug", "van", "jump", "shell", "chair",
    "ball", "call", "ink", "pig", "ox", "pot", "net", "whale", "wheel", "sink",
    "pink", "ring", "sing", "bell", "dress", "day", "stay", "cry", "shy", "song",
    "long", "bread", "rice", "corn", "soup", "cake", "train", "car", "bus", "truck",
    "frog", "duck", "horse", "sheep", "bear", "snake", "fox", "book", "desk",
    "clock", "shoe", "shirt", "coat", "bat", "cap", "hat", "mat", "slide", "tree",
    "leaf", "rock", "rain", "cloud", "moon", "star", "bench", "fork", "knife", "dish"
  ],
  [
    "apple", "rabbit", "pencil", "window", "monkey", "igloo", "rainbow",
    "birthday", "basket", "puppy", "lemon", "orange", "kiwi", "tiger", "zebra",
    "mountain", "picnic", "elbow", "magnet", "table", "backpack", "toothbrush",
    "baseball", "football", "snowman", "playground", "kitchen", "kitten", "pizza",
    "carrot", "ladder", "hammer", "scooter", "dolphin", "turtle", "penguin",
    "reindeer", "guitar", "necklace", "jacket", "garden", "rocket",
    "candle", "daisy", "engine", "kettle", "mirror", "napkin", "pumpkin", "ruler",
    "yellow", "zipper", "zero", "goggles", "hairbrush", "lighthouse", "mushroom",
    "notebook", "paintbrush", "pretzel", "raccoon", "sandwich", "sailboat", "suitcase"
  ],
  [
    "elephant", "butterfly", "umbrella", "octopus", "tomato", "potato",
    "dinosaur", "kangaroo", "unicorn", "volcano", "banana", "bicycle",
    "cucumber", "flamingo", "gorilla", "jellyfish", "pineapple", "telephone",
    "telescope", "microphone", "radio", "submarine", "ambulance", "astronaut",
    "koala", "waterfall", "honeybee", "lemonade", "pajamas", "wheelbarrow",
    "woodpecker", "newspaper"
  ]
];

export const PRESENT_SYLLABLE_WORDS = wordsByBeatCount.flatMap((words, index) =>
  words.map(word => ({ word, beats: index + 1 }))
);

export function presentSyllablePictureFallback(word) {
  return initialSoundWordBank.find(item => item.active && item.targetWord === word)?.imagePath || "";
}
