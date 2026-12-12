import { getMasteryRule } from "../masterySystem.js";
import { skillTree } from "../skillTree.js";
import { localDateKey } from "./localDateKey.js";

// The question bank and the session picker use different IDs for six skills.
const pickerIds = new Map(skillTree.map(skill => [getMasteryRule(skill.id).skillId, skill.id]));
export function groupSkillId(id) {
  return pickerIds.get(id) || skillTree.find(row => row.id === id)?.id || "";
}

// Examples to teach with. Never present these as individual errors or test items.
const wordLesson = words => [words, "Read the first word. Say a sentence that uses it. Build each word with letters, shuffle the cards and take turns reading them in a new sentence."];
const lessons = {
  initial_sounds: ["sun sock map", "Stretch the first sound in sun. Say sock and map. Which starts like sun? Take turns finding something else that starts with /s/."],
  final_sounds: ["cat hat map", "Say cat slowly. Tap as you hear /t/ at the end. Say hat and map. Which ends like cat? Ask each child for another word ending in /t/."],
  rhyming: ["cat hat sun", "Say cat and hat, stretching the part that sounds the same. Slip sun into the pair. Which word breaks the rhyme? Try a new pair together."],
  cvc_short_vowels: ["cat mat sat", "Move one counter for each sound in cat. Slide them together and read cat. Swap the first letter to make mat, then sat. Take turns blending."],
  short_vowel_discrimination: ["pin pan pen", "Say pin. Stretch its middle sound. Change just the middle to make pan, then pen. Say the words out of order and let each child point and read."],
  hfw_1_25: wordLesson("and at for"),
  hfw_26_50: wordLesson("can all by"),
  hfw_51_75: wordLesson("go into like"),
  hfw_76_100: wordLesson("come down day"),
  blends: ["spin stop slip", "Stretch the first two sounds of spin. Tap /s/ then /p/ before blending the word. Read stop and slip. Which second sound changes each time?"],
  digraphs: ["ship chat moth", "Say ship, chat and moth. Make piles for sh, ch and th. Sort each card, trace the two letters that make one sound and read the word together."],
  long_vowels: ["cap cape kit kite", "Read cap. Add a silent e and listen to the vowel in cape. Build kit and kite. Take turns changing a word and reading the new one."],
  vowel_teams: ["rain tail sail", "Circle ai in rain. Blend the three sounds together. Find the same pair in tail and sail. Read both words and act out one meaning."],
  r_controlled: ["car park star", "Mark ar in car. Hold that sound as you read. Spot ar in park and star, then take turns reading the words and using them in a sentence."],
  nouns: ["dog ball park", "Tell a tiny story about a dog chasing a ball in a park. Point to the word naming the animal. Find the object and place. Swap one noun and retell."],
  verbs: ["hop tiptoe crawl", "Say “I hop” and show the action. Choose a card and mime the new action. Let a partner say the whole sentence, then swap roles."],
  adjectives: ["soft wet red", "Describe a towel without naming it. Which words helped you guess? Pick a card and describe something else in the room for a friend to find."],
  prepositions: ["on under beside", "Put a pen on a book and say where it is. Ask a partner to move it under or beside the book. Take turns giving and checking directions."],
  plurals: ["cat cats bus buses", "Draw one cat, then two cats. Read both words and mark what changed. Try the same with bus. Listen for the extra syllable in buses."],
  prefix_suffix: ["pack unpack slow slowly", "Mime pack and unpack. What does un- change? Turn slow into slowly. Ask a partner to walk slowly and find the part that carries the old meaning."],
  antonyms_synonyms: ["big large small", "Show a big box. Describe it again using large. Which word would suit a tiny box? Let pairs act out a new pair of opposites."],
  homophones: ["sea see two too", "Say “I see the sea.” Point to each spelling and explain the meaning. Say “I have two shells too.” Match each word to its job."],
  sentence_comprehension: ["who what where", "Read “Sam is on the mat.” Draw what happened. Now read “I sit on Sam.” Who is on top? Point to the words that tell you.", "small-steps-01"],
  key_details: ["animal need evidence", "Read about two pets. Name one thing a dog needs. Find the exact words. Ask a partner what a fish needs and point to the line together.", "gr-a-26"],
  sequencing: ["first next last", "Read how a seed grows. Draw a root, a shoot and a leaf. Mix the drawings. Retell the steps and check their order against the pages.", "first-facts-level-a-17-a-seed-grows"],
  main_idea: ["topic detail message", "Read about three pets. Ask what each needs. Suggest a title that fits all three pages. Why would a title about just dogs leave something out?", "gr-a-26"],
  inference: ["clue idea why", "Read until Grumpy frowns. How might he feel? Find a clue. Read the ending and ask what changed his mind. Accept another idea with evidence.", "meadow-pals-16-muddy-and-splashy-make-a-mess"],
  cause_effect: ["because so result", "Read about Muddy’s bath. Why does the water turn brown? Use because in the answer. Explain why he washes again, this time using so.", "meadow-pals-01-muddy-has-a-bath"],
  context_clues: ["word clue meaning", "Read the sentence about a nest. What could shelter mean? Check your idea against the sentence about a den. Say the idea in your own words.", "gr-d-44"],
  theme: ["problem choice lesson", "Read about Bouncy’s mishaps. Compare the first hop with the last. How does she help? Offer advice to another friend and explain it with a page.", "meadow-pals-04-bouncy-wont-stop"]
};

export function teachingExample(skillId, item = "") {
  const lesson = lessons[skillId];
  if (!lesson || !Array.isArray(lesson)) return null;
  const [words, activity, bookId] = lesson;
  if (item) {
    const term = String(item).toLowerCase().trim().replace(/^-/, "");
    if (!/^[a-z']{1,22}$/.test(term)) return null;
    return { cards: [term], activity: "Target “" + term + "”. Model the target on the card. Use it in two familiar words or sentences. Take turns finding another example and explaining how it fits.", bookId: "" };
  }
  return { cards: words.split(" "), activity, bookId: bookId || "" };
}

export function cardTarget(activity) {
  return /^Target “([a-z']{1,22})”\./.exec(activity)?.[1] || "";
}

export function checkDateAfter(date) {
  if (!date || !localDateKey(date)) return "";
  const next = new Date(date + "T12:00:00");
  next.setDate(next.getDate() + 7);
  return localDateKey(next);
}

// Keep the date and skill legible in the existing 240-character plan on every
// client. Only an exact, valid final line can preselect an independent check.
export function checkLine(skillId, date) {
  const skill = skillTree.find(row => row.id === skillId);
  return skill && date && localDateKey(date) === date ? "\nCheck " + skill.label + " on " + date + "." : "";
}

export function readGroupCheck(activity = "") {
  const match = /\nCheck ([^\n]+) on (\d{4}-\d{2}-\d{2})\.$/.exec(activity);
  const skill = match && skillTree.find(row => row.label === match[1]);
  if (!skill || checkLine(skill.id, match[2]) !== match[0]) return { activity };
  return { activity: activity.slice(0, match.index), skillId: skill.id, checkOn: match[2] };
}

export function initialGroupDraft(seed) {
  const group = seed?.reportGroup;
  if (!group) return readGroupCheck(seed?.activity);
  const skillId = groupSkillId(group.skillId);
  return {
    skillId, checkOn: checkDateAfter(localDateKey()),
    activity: teachingExample(skillId, group.itemKey)?.activity || group.suggestedActivity || ""
  };
}

// Labels are private to the planner. Use the current class roster, including
// pupils outside the selected group, so a change of selection cannot renumber them.
export function groupRosterLabels(rows = []) {
  const groups = new Map();
  for (const row of rows) {
    const key = String(row.name || "").trim().normalize("NFKC").toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  const labels = new Map();
  for (const group of groups.values()) {
    group.sort((a, b) => String(a.id).localeCompare(String(b.id), "en"));
    group.forEach(({id,name}, index) => labels.set(id, group.length > 1 ? String(name || "Student").trim() + " (" + (index + 1) + ")" : name));
  }
  return labels;
}
