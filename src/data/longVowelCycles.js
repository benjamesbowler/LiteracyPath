// Preserve the original examples and ordering for Cycle Checks that pupils
// have already started. Current teaching uses the sequence below.
const previousLessons = {
  16: {
    vowel: "A",
    monday: [
      ["a_e", ["cake", "gate", "plane"], "a_e"],
      ["ai", ["rain", "train", "snail"], "ai"],
      ["ay", ["day", "play", "tray"], "ay"],
      ["a", ["apron", "acorn", "table"], "a_e"]
    ],
    tuesday: [
      ["eigh", ["eight", "weigh", "weight"], "a_e"],
      ["ey", ["they", "grey", "obey"], "a_e"],
      ["ei", ["vein", "veil"], "a_e"],
      ["ea", ["steak", "break", "great"], "a_e"],
      ["aigh", ["straight", "straighten"], "a_e"],
      ["au", ["gauge"], "a_e"]
    ]
  },
  17: {
    vowel: "I",
    monday: [
      ["i_e", ["kite", "bike", "slide"], "i_e"],
      ["igh", ["light", "night", "bright"], "igh"],
      ["y", ["fly", "cry", "sky"], "y_ie"]
    ],
    tuesday: [
      ["ie", ["pie", "tie", "lie"], "ie"],
      ["i", ["tiger", "pilot", "spider"], "i_e"],
      ["uy", ["buy", "guy"], "i_e"],
      ["ye", ["dye", "rye"], "i_e"],
      ["eigh", ["height"], "i_e"],
      ["ai", ["aisle"], "i_e"]
    ]
  },
  18: {
    vowel: "O",
    monday: [
      ["o_e", ["home", "rope", "bone"], "o_e"],
      ["oa", ["boat", "coat", "goat"], "oa"],
      ["ow", ["snow", "grow", "yellow"], "ow"]
    ],
    tuesday: [
      ["oe", ["toe", "toes", "foe"], "oe"],
      ["o", ["go", "no", "open"], "o_e"],
      ["ou", ["soul", "shoulder"], "o_e"],
      ["ough", ["though", "dough"], "o_e"],
      ["ew", ["sew", "sewn"], "o_e"],
      ["eau", ["beau", "chateau"], "o_e"]
    ]
  },
  19: {
    vowel: "U",
    soundLabel: "the vowel sounds in cube and moon",
    monday: [
      ["u_e", ["cube", "cute", "flute"], "", "as in cube or flute"],
      ["u", ["music", "unicorn", "tulip"], "", "as in music or tulip"],
      ["ue", ["blue", "glue", "rescue"], "", "as in blue or rescue"],
      ["ew", ["few", "chew", "grew"], "", "as in few or chew"]
    ],
    tuesday: [
      ["oo", ["moon", "spoon", "food"], "oo", "as in moon"],
      ["ui", ["fruit", "suit", "juice"], "oo", "as in fruit"],
      ["ou", ["soup", "group"], "oo", "as in soup"],
      ["ough", ["through"], "oo", "as in through"],
      ["oe", ["shoe", "shoes"], "oo", "as in shoe"],
      ["o", ["do", "who"], "oo", "as in do"],
      ["o_e", ["move", "prove"], "oo", "as in move"],
      ["eu", ["feud"], "ew_yoo", "as in feud"],
      ["iew", ["view", "review"], "ew_yoo", "as in view"]
    ]
  },
  20: {
    vowel: "E",
    monday: [
      ["e_e", ["these", "theme", "complete"], "e_e"],
      ["ee", ["bee", "tree", "sheep"], "ee"],
      ["ea", ["leaf", "team", "beach"], "ea"],
      ["e", ["me", "he", "she"], "e_e"]
    ],
    tuesday: [
      ["y", ["happy", "baby", "puppy"], "y_ee"],
      ["ey", ["key", "monkey", "honey"], "ee"],
      ["ie", ["field", "piece", "chief"], "ee"],
      ["ei", ["ceiling", "receive"], "ee"],
      ["eo", ["people"], "ee"],
      ["i", ["ski", "machine"], "ee"]
    ]
  }
};

const previousCycleTopics = Object.fromEntries(Object.entries(previousLessons).map(([number, lesson]) => [
  number,
  {
    vowel: lesson.vowel,
    topic: `Long ${lesson.vowel} sound`,
    soundLabel: lesson.soundLabel || `the long ${lesson.vowel} sound`,
    spellings: [["Monday", lesson.monday], ["Tuesday", lesson.tuesday]].flatMap(([day, patterns]) =>
      patterns.map(([spelling, words, audioKey, soundExample = ""]) => ({ spelling, words, day, audioKey, soundExample }))
    )
  }
]));

const cycleTopics = Object.fromEntries([
  [16, ["a_e", "ai"], ["ay"]],
  [17, ["igh"], ["ie"]],
  [18, ["oa"], ["ow"]],
  [19, ["oo"], ["ui", "ue"]],
  [20, ["ee", "ea"], ["ey"]]
].map(([number, monday, tuesday]) => {
  const previous = previousCycleTopics[number];
  const cards = new Map(previous.spellings.map(card => [card.spelling, card]));
  const soundLabel = number === 19 ? "the vowel sound in moon" : previous.soundLabel;
  if (number === 19) {
    cards.set("ue", { spelling: "ue", words: ["blue", "glue"], audioKey: "ue", soundExample: "as in blue" });
  }
  const spellings = [["Monday", monday], ["Tuesday", tuesday]].flatMap(([day, sequence]) =>
    sequence.map(spelling => ({ ...cards.get(spelling), day }))
  );
  return [number, { ...previous, soundLabel, spellings }];
}));

export function longVowelCycle(cycleNumber) {
  return Object.hasOwn(cycleTopics, cycleNumber) ? cycleTopics[cycleNumber] : undefined;
}

export function previousLongVowelCycle(cycleNumber) {
  return Object.hasOwn(previousCycleTopics, cycleNumber) ? previousCycleTopics[cycleNumber] : undefined;
}

export function longVowelSpellingAppearsInWord(spelling, word) {
  return spelling.includes('_') ? new RegExp(spelling.replace('_', '[a-z]'), 'u').test(word) : word.includes(spelling);
}
