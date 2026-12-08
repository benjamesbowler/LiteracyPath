import { ADVENTURE_MAP_INSTRUCTION_AUDIO } from "../../data/generated/adventureMapInstructionAudio.generated.js";
import { getCyclePracticeInstructionAudio } from "../cycle-practice/cyclePracticeAudio.js";
import {
  getLedaInstructionAudioPath,
  getLedaProductionAudioPath,
  getLedaWordAudioPath,
  normalizeLedaAudioText
} from "../../data/ledaProductionAudio.js";
import { isAdventureContextSpellingRound, isAdventureEndingSpellingRound } from "./adventureRoundModel.js";

export const ADVENTURE_MAP_INSTRUCTIONS = Object.freeze({
  mapEntry: "Tap the card with the arrow to start.",
  letterPair: "Find the small letter.",
  letterPairUpper: "Find the big letter.",
  soundChoice: "Listen. Choose the letter for this sound.",
  soundChoiceTeam: "Listen. Choose the letter team for this sound.",
  soundChoiceEnding: "Choose the ending letters.",
  vowelSpelling: "Which letters spell the vowel sound in the word you hear?",
  suffixSpelling: "Listen. Tap the letters that make this ending.",
  sceneHunt: "Find the picture that starts with this sound.",
  sceneHuntEnding: "Listen. Tap the picture that ends with this sound.",
  sceneHuntEndingChunk: "Listen. Tap the picture with this ending.",
  longVowelPicturesA: "Choose all the pictures with a long A sound.",
  longVowelPicturesE: "Choose all the pictures with a long E sound.",
  longVowelPicturesI: "Choose all the pictures with a long I sound.",
  longVowelPicturesO: "Choose all the pictures with a long O sound.",
  longVowelPicturesU: "Choose all the pictures with a long U sound.",
  pictureMeaning: "Listen. Tap the picture.",
  wordMemory: "Turn over two cards. Find the matching words.",
  sightWordChoice: "Listen. Tap the word.",
  letterGrid: "Find all the big and small letters.",
  missingLetterStart: "Choose the first letter.",
  missingLetterEnd: "Choose the last letter.",
  missingLetterMiddle: "Listen. Tap the missing letter.",
  rhymePair: "Find the two words that rhyme.",
  compoundPicture: "What word do these two pictures make?",
  pictureSearch: "Find all the pictures that start with this sound."
});

export const ADVENTURE_MAP_AUDIO_TEXTS = Object.freeze(Object.values(ADVENTURE_MAP_INSTRUCTIONS));

export function resolveAdventureInstructionAudio(text) {
  return ADVENTURE_MAP_INSTRUCTION_AUDIO[normalizeLedaAudioText(text)]
    || getLedaInstructionAudioPath(text)
    || getCyclePracticeInstructionAudio(text)
    || "";
}

function uniqueAudio(paths = []) {
  return [...new Set(paths.filter(Boolean))];
}

function result(instructionText, targetAudio = []) {
  const instructionAudio = instructionText ? resolveAdventureInstructionAudio(instructionText) : "";
  const targets = uniqueAudio(targetAudio).filter(path => path !== instructionAudio);
  return {
    instructionText,
    instructionAudio,
    targetAudio: targets,
    contentAudio: "",
    detailText: ""
  };
}

function pictureNames(round) {
  return (round.choices || []).map(choice => (
    getLedaWordAudioPath(typeof choice === "string" ? choice : choice.word)
  ));
}

export function resolveAdventureRoundAudio(round = {}) {
  switch (round.mechanicId) {
    case "letterPair":
      return result(
        String(round.partnerForm || round.answer) === String(round.partnerForm || round.answer).toUpperCase()
          ? ADVENTURE_MAP_INSTRUCTIONS.letterPairUpper
          : ADVENTURE_MAP_INSTRUCTIONS.letterPair,
        [round.audio]
      );
    case "soundChoice":
      return result(
        isAdventureContextSpellingRound(round)
          ? isAdventureEndingSpellingRound(round) ? ADVENTURE_MAP_INSTRUCTIONS.suffixSpelling : ADVENTURE_MAP_INSTRUCTIONS.vowelSpelling
          : round.soundPosition === "end"
          ? ADVENTURE_MAP_INSTRUCTIONS.soundChoiceEnding
          : String(round.targetGrapheme || round.answer || "").length > 1
          ? ADVENTURE_MAP_INSTRUCTIONS.soundChoiceTeam
          : ADVENTURE_MAP_INSTRUCTIONS.soundChoice,
        [round.audio]
      );
    case "sceneHunt":
      if (round.variant === "longVowelHunt") return result(round.instruction, [round.audio, round.additionalAudio]);
      return result(round.variant === 'wordMeaning' ? ADVENTURE_MAP_INSTRUCTIONS.pictureMeaning
        : round.endingUnit === 'chunk' ? ADVENTURE_MAP_INSTRUCTIONS.sceneHuntEndingChunk
        : round.soundPosition === 'ending' ? ADVENTURE_MAP_INSTRUCTIONS.sceneHuntEnding
          : ADVENTURE_MAP_INSTRUCTIONS.sceneHunt, [round.audio]);
    case "wordMemory":
      return result(ADVENTURE_MAP_INSTRUCTIONS.wordMemory);
    case "sightWordChoice":
      return result(ADVENTURE_MAP_INSTRUCTIONS.sightWordChoice, [round.audio || getLedaWordAudioPath(round.word)]);
    case "letterGrid":
      return result(ADVENTURE_MAP_INSTRUCTIONS.letterGrid, (round.targetLetters || []).map(letter => (
        getLedaProductionAudioPath(letter, ["letter_name"])
      )));
    case "missingLetter":
      return result(
        round.missingPosition === "end"
          ? ADVENTURE_MAP_INSTRUCTIONS.missingLetterEnd
          : round.missingPosition === "middle" ? ADVENTURE_MAP_INSTRUCTIONS.missingLetterMiddle
          : ADVENTURE_MAP_INSTRUCTIONS.missingLetterStart,
        [round.audio || getLedaWordAudioPath(round.word || round.answer)]
      );
    case "rhymePair":
      return result(ADVENTURE_MAP_INSTRUCTIONS.rhymePair, pictureNames(round));
    case "compoundPicture":
      return result(ADVENTURE_MAP_INSTRUCTIONS.compoundPicture, [
        ...(round.parts || []).map(part => getLedaWordAudioPath(part.word)),
        ...pictureNames(round)
      ]);
    case "pictureSearch":
      return result(ADVENTURE_MAP_INSTRUCTIONS.pictureSearch, [round.audio]);
    default:
      return result("");
  }
}

export function withAdventureAudioEvidence(round, outcome, deliveredSources = []) {
  const targets = resolveAdventureRoundAudio(round).targetAudio;
  const delivered = new Set(deliveredSources);
  const audioDelivered = targets.length > 0 && targets.every(src => delivered.has(src));
  return {
    ...outcome,
    evidence: {
      ...outcome.evidence,
      audioRequired: round.audioRequired === true,
      audioDelivered,
      // Early responses still complete the game. An unheard target cannot
      // provide evidence of independent listening discrimination.
      ...(round.audioRequired && !audioDelivered ? { independent: false } : {})
    }
  };
}
