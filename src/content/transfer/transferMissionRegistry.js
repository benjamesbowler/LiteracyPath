import { TRANSFER_MISSION_REVIEW } from "./transferMissionReviews.js";

function word(id, prompt, choices, answer, incorrectFeedback) {
  return Object.freeze({ id, prompt, choices: Object.freeze(choices), answer, incorrectFeedback });
}

// A word recorded for a listening cue is never printed before the first choice.
// The clue also stands on its own when a child cannot hear the recording.
function spelling(id, prompt, choices, answer, completedWord, listen = false) {
  const position = completedWord.startsWith(answer) ? "starts" : "ends";
  const name = completedWord[0].toUpperCase() + completedWord.slice(1);
  return Object.freeze({
    ...word(id, prompt, choices, answer, name + " " + position + " with " + answer + ". Tap " + answer + "."),
    completedWord,
    listen
  });
}

const rehearsals = {
  cvc_short_vowels: word("practice-cvc", "Which word has short i, as in sit?", ["ban", "bin", "bun"], "bin", "Bin has the same middle sound as sit. Tap bin."),
  digraphs: spelling("practice-dg", "A plate is a kind of di__.", ["sh", "th", "ch"], "sh", "dish", true),
  blends: spelling("practice-bl", "On ice, you might __ip.", ["br", "dr", "sl"], "sl", "slip", true)
};

function mission(id, targetKey, context, responseFormat, instruction, items) {
  return Object.freeze({
    id, targetKey, context, responseFormat, instruction,
    evidenceUnit: targetKey === "cvc_short_vowels" ? "short_vowel" : "phonics_pattern",
    prerequisiteKeys: Object.freeze([targetKey]),
    contentVersion: TRANSFER_MISSION_REVIEW.contentVersion,
    mechanic: "choice",
    mechanicRehearsal: rehearsals[targetKey],
    items: Object.freeze(items),
    accessibilityAlternative: "keyboard_or_touch_choice",
    masteryEligible: false,
    review: TRANSFER_MISSION_REVIEW
  });
}

export const TRANSFER_MISSIONS = Object.freeze([
  mission("transfer-cvc-new-word", "cvc_short_vowels", "unfamiliar_word", "SHORT_VOWEL_WORD", "Tap the word with the same middle sound.", [
    word("cvc-nw-1", "Which word has short a, as in cat?", ["beg", "bag", "big"], "bag", "Bag and cat have the same middle sound. Tap bag."),
    word("cvc-nw-2", "Which word has short o, as in log?", ["dog", "dig", "dug"], "dog", "Dog and log have the same middle sound. Tap dog."),
    word("cvc-nw-3", "Which word has short e, as in bed?", ["pin", "pan", "pen"], "pen", "Pen and bed have the same middle sound. Tap pen.")
  ]),
  mission("transfer-cvc-sentence", "cvc_short_vowels", "controlled_sentence", "SHORT_VOWEL_WORD", "Tap the word that fits.", [
    word("cvc-s-1", "I put a ___ on my head.", ["hit", "hut", "hat"], "hat", "A hat goes on your head. Tap hat."),
    word("cvc-s-2", "A ___ can lay an egg.", ["hug", "hen", "ham"], "hen", "A hen lays eggs. Tap hen."),
    word("cvc-s-3", "Put the ___ on the pot.", ["lid", "lad", "led"], "lid", "A lid goes on a pot. Tap lid.")
  ]),
  mission("transfer-cvc-text", "cvc_short_vowels", "connected_text", "SHORT_VOWEL_WORD", "Read both sentences. Tap the missing word.", [
    word("cvc-t-1", "I get in the tub. Now I am ___.", ["wet", "wit", "win"], "wet", "The water in the tub makes you wet. Tap wet."),
    word("cvc-t-2", "Dad pours milk. It fills my ___.", ["cap", "cop", "cup"], "cup", "A cup holds milk. Tap cup."),
    word("cvc-t-3", "Mud is on the floor. I wipe it up with a ___.", ["map", "mop", "mug"], "mop", "A mop cleans the floor. Tap mop.")
  ]),
  mission("transfer-digraph-new-word", "digraphs", "unfamiliar_word", "DIGRAPH_COMPLETE_WORD", "Use the clue. Tap the missing letters.", [
    spelling("dg-nw-1", "A place to buy a toy. __op", ["ch", "th", "sh"], "sh", "shop", true),
    spelling("dg-nw-2", "Just below your mouth. __in", ["ch", "sh", "th"], "ch", "chin", true),
    spelling("dg-nw-3", "A wash in a tub. ba__", ["sh", "th", "ch"], "th", "bath", true)
  ]),
  mission("transfer-digraph-sentence", "digraphs", "controlled_sentence", "DIGRAPH_COMPLETE_WORD", "Tap the missing pair of letters.", [
    spelling("dg-s-1", "Please __ut the door.", ["ch", "sh", "th"], "sh", "shut"),
    spelling("dg-s-2", "I ate the last potato __ip.", ["th", "sh", "ch"], "ch", "chip"),
    spelling("dg-s-3", "We walk on the pa__.", ["th", "ch", "sh"], "th", "path")
  ]),
  mission("transfer-digraph-text", "digraphs", "connected_text", "DIGRAPH_COMPLETE_WORD", "Read both sentences. Tap the missing letters.", [
    spelling("dg-t-1", "I cast my line. A fi__ bites!", ["sh", "ch", "th"], "sh", "fish"),
    spelling("dg-t-2", "Dad has a log. He can __op it in two.", ["sh", "ch", "th"], "ch", "chop"),
    spelling("dg-t-3", "A bug flies to my lamp. It is a mo__.", ["ch", "sh", "th"], "th", "moth")
  ]),
  mission("transfer-blend-new-word", "blends", "unfamiliar_word", "BLEND_COMPLETE_WORD", "Tap the two letters at the start.", [
    spelling("bl-nw-1", "It waves on a pole. __ag", ["fl", "dr", "br"], "fl", "flag", true),
    spelling("bl-nw-2", "It hops and says ribbit. __og", ["cl", "fr", "bl"], "fr", "frog", true),
    spelling("bl-nw-3", "A purple fruit. __um", ["dr", "sl", "pl"], "pl", "plum", true)
  ]),
  mission("transfer-blend-sentence", "blends", "controlled_sentence", "BLEND_COMPLETE_WORD", "Tap the two letters at the start.", [
    spelling("bl-s-1", "I can __ap my hands.", ["br", "st", "cl"], "cl", "clap"),
    spelling("bl-s-2", "Fish can __im.", ["sw", "br", "sl"], "sw", "swim"),
    spelling("bl-s-3", "I beat a __um.", ["pl", "dr", "sl"], "dr", "drum")
  ]),
  mission("transfer-blend-text", "blends", "connected_text", "BLEND_COMPLETE_WORD", "Read both sentences. Tap the first two letters.", [
    spelling("bl-t-1", "It has two claws. The __ab walks sideways.", ["st", "cr", "fl"], "cr", "crab"),
    spelling("bl-t-2", "I hear a funny joke. I __in.", ["cl", "br", "gr"], "gr", "grin"),
    spelling("bl-t-3", "The light is red. Cars must __op.", ["st", "pl", "cl"], "st", "stop")
  ])
]);
