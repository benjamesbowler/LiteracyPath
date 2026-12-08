// Additional teaching alongside the existing later-cycle core. The examples
// fix the intended sound when a spelling can represent more than one sound.
const extensionLessons = {
  16: {
    topic: "the -all word family",
    cycleTitle: "Long A sound and the -all word family",
    goal: "Read and compare the ending in ball, fall, wall and call.",
    childGoal: "I can read words with the long A sound and words that end in -all.",
    patterns: [
      ["all", "all", "the ending sound in ball", ["ball", "fall", "wall", "call"], "-all"]
    ]
  },
  21: {
    topic: "ar and or spellings",
    cycleTitle: "wh and the ar and or spellings",
    goal: "Read words with the vowel sounds in car and fork.",
    patterns: [
      ["ar", "ar", "the vowel sound in car", ["car", "farm", "park"]],
      ["or", "or", "the vowel sound in fork", ["fork", "corn", "storm"]]
    ]
  },
  22: {
    topic: "er, ir and ur spellings",
    cycleTitle: "nk plus er, ir and ur",
    goal: "Read three spellings for the vowel sound in her, bird and turn.",
    patterns: [
      ["er", "er", "the vowel sound in her", ["her", "fern", "term"]],
      ["ir", "ir", "the vowel sound in bird", ["bird", "shirt", "girl"]],
      ["ur", "ur", "the vowel sound in turn", ["turn", "hurt", "nurse"]]
    ]
  },
  23: {
    topic: "the -ing ending",
    cycleTitle: "ng families and the -ing ending",
    goal: "Read -ing at the end of action words such as jumping.",
    patterns: [
      ["ing", "ing", "the ending sound in jumping", ["singing", "jumping", "looking"], "-ing", { singing: "sing", jumping: "jump", looking: "look" }]
    ]
  },
  24: {
    topic: "aw, au, air and are spellings",
    cycleTitle: "fizzle letters, aw and air",
    goal: "Compare the vowel in saw and pause with the sound in chair and care.",
    patterns: [
      ["aw", "aw", "the vowel sound in saw", ["saw", "paw", "draw"]],
      ["au", "aw", "the vowel sound in pause", ["pause", "author"]],
      ["air", "air", "the vowel sound in chair", ["chair", "hair", "fair"]],
      ["are", "are", "the vowel sound in care", ["care", "share", "bare"]]
    ]
  },
  26: {
    topic: "the -tion ending",
    cycleTitle: "Pattern Power and the -tion ending",
    goal: "Read -tion as the ending in action, station and motion.",
    patterns: [
      ["tion", "tion", "the ending sound in station", ["action", "station", "motion"], "-tion"]
    ]
  }
};

const lessons = Object.fromEntries(Object.entries(extensionLessons).map(([cycleNumber, { topic, cycleTitle, goal, childGoal, patterns }]) => [
  cycleNumber,
  {
    topic,
    cycleTitle,
    goal,
    ...(childGoal ? { childGoal } : {}),
    spellings: patterns.map(([spelling, audioKey, soundLabel, words, display, baseWords]) => ({
      spelling,
      audioKey,
      soundLabel,
      words,
      day: "Tuesday",
      display: display || spelling,
      ...(baseWords ? { baseWords } : {}),
      soundExample: `as in ${words[0]}`
    }))
  }
]));

export function cycleSpellingExtension(cycleNumber) {
  return Object.hasOwn(lessons, cycleNumber) ? lessons[cycleNumber] : undefined;
}
