// Authored, reviewed repairs to already published audio. New URLs preserve
// cache identity: the old file remains available with its original bytes.
import { WORLD_DISCOVERY_AUDIO_REPAIRS } from "./worldDiscoveryAudioRepairs.mjs";
import { WORLD_DISCOVERY_EXPANSION_AUDIO_REPAIRS } from "./worldDiscoveryExpansionAudioRepairs.mjs";
import { WORLD_DISCOVERY_NONFICTION_AUDIO_REPAIRS } from "./worldDiscoveryNonfictionAudioRepairs.mjs";
import { GUIDED_READING_REMEDIATION_AUDIO_REPAIRS } from "./guidedReadingRemediationAudioRepairs.mjs";

export const GUIDED_READING_AUDIO_REPAIRS = Object.freeze({
  ...WORLD_DISCOVERY_AUDIO_REPAIRS,
  ...WORLD_DISCOVERY_EXPANSION_AUDIO_REPAIRS,
  ...WORLD_DISCOVERY_NONFICTION_AUDIO_REPAIRS,
  ...GUIDED_READING_REMEDIATION_AUDIO_REPAIRS,
  "guided_page:the big dino shadow takes a bow": Object.freeze({
    role: "guided_page",
    normalizedLookupText: "the big dino shadow takes a bow",
    spokenText: "The big dino shadow takes a bow!",
    voiceName: "en-US-Chirp3-HD-Leda",
    audioPath: "/audio/production/en-US/guided_page/the-big-dino-shadow-takes-a-bow-4e7c7d5ba3.mp3",
    audioSha256: "4e7c7d5ba3c2f291f744342788d2ff0c01192621736bea0cce304e916705f1c3",
    reviewedAt: "2026-12-13",
    phrase: "bow",
    pronunciation: "baʊ",
    pronunciationEncoding: "PHONETIC_ENCODING_IPA",
    pronunciationSource: "https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd#custom-pronunciations",
    reviewEvidence: "The shadow takes a stage bow (/baʊ/). Decoded audio, exact transcript and pronunciation checked at normal and reduced speed. Automated review."
  }),
  "guided_page:a sun hat shades my face": Object.freeze({
    role: "guided_page",
    normalizedLookupText: "a sun hat shades my face",
    spokenText: "A sun hat shades my face.",
    voiceName: "en-US-Chirp3-HD-Leda",
    audioPath: "/audio/production/en-US/guided_page/a-sun-hat-shades-my-face-1545f66703.mp3",
    audioSha256: "1545f667035ca70620c8141fd24781caf913be6bd957e8b13fd58dc5148af5e6",
    reviewedAt: "2026-12-13",
    phrase: "A",
    pronunciation: "eɪ",
    pronunciationEncoding: "PHONETIC_ENCODING_IPA",
    pronunciationSource: "https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd#custom-pronunciations",
    reviewEvidence: "The first article is clearly A (/eɪ/). Decoded audio, exact transcript and pronunciation checked at normal and reduced speed. Automated review."
  }),
  "guided_page:sneezy blows a leaf past every flag. one more bow": Object.freeze({
    role: "guided_page",
    normalizedLookupText: "sneezy blows a leaf past every flag. one more bow",
    spokenText: "Sneezy blows a leaf past every flag. One more bow!",
    voiceName: "en-US-Chirp3-HD-Leda",
    audioPath: "/audio/production/en-US/guided_page/sneezy-blows-a-leaf-past-every-flag-one-more-bow-45737721d0.mp3",
    audioSha256: "45737721d024f43ed8953663b10e4842e0085b774c3b66859c8b8d762d1a7653",
    reviewedAt: "2026-12-13",
    phrase: "bow",
    pronunciation: "boʊ",
    pronunciationEncoding: "PHONETIC_ENCODING_IPA",
    pronunciationSource: "https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd#custom-pronunciations",
    reviewEvidence: "The prize is another ribbon bow (/boʊ/). Decoded audio, exact transcript and pronunciation checked at normal and reduced speed. Automated review."
  }),
  "guided_page:woolly chases the loose wool": Object.freeze({
    role: "guided_page",
    normalizedLookupText: "woolly chases the loose wool",
    spokenText: "Woolly chases the loose wool.",
    voiceName: "en-US-Chirp3-HD-Leda",
    audioPath: "/audio/production/en-US/guided_page/woolly-chases-the-loose-wool-1d879edf3d.mp3",
    audioSha256: "1d879edf3dbaa63b468051477e4a25dabbb516e1dcc3a33f5fbbeb6e5ada56e3",
    reviewedAt: "2026-11-05",
    pronunciation: "ˈwʊli",
    pronunciationEncoding: "PHONETIC_ENCODING_IPA",
    pronunciationSource: "https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd#custom-pronunciations",
    reviewEvidence: "Exact page text with Google's explicit Woolly pronunciation override; decoded signal and independent speech screening recorded. Automated evidence, not human listening."
  }),
  "isolated_word:plip": Object.freeze({
    role: "isolated_word",
    normalizedLookupText: "plip",
    spokenText: "Plip.",
    voiceName: "en-US-Chirp3-HD-Leda",
    audioPath: "/audio/production/en-US/isolated_word/plip-d27250beab.mp3",
    audioSha256: "d27250beab92a05abc71341074619625db1d0c36bf98be9d556f7d558df6acc3",
    reviewedAt: "2026-11-05",
    pronunciation: "plɪp",
    pronunciationEncoding: "PHONETIC_ENCODING_IPA",
    pronunciationSource: "https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd#custom-pronunciations",
    reviewEvidence: "Exact-text Google Leda custom IPA pronunciation; full FFmpeg decode and speech-window signal. Unprompted recognizers normalize this invented splash word variably. Automated evidence, not human listening."
  }),
  "isolated_word:stood": Object.freeze({
    role: "isolated_word",
    normalizedLookupText: "stood",
    spokenText: "Stood.",
    voiceName: "en-US-Chirp3-HD-Leda",
    audioPath: "/audio/production/en-US/isolated_word/stood-de8407816c.mp3",
    audioSha256: "de8407816c3ab0b0c4ac10428f0625228efdd905b30dcc2c0978d686d18f51e3",
    reviewedAt: "2026-10-29",
    reviewEvidence: "Exact-text Leda repair; independent unprompted small.en and tiny.en recover Stood; complete FFmpeg decode. Automated evidence, not human listening."
  })
});
