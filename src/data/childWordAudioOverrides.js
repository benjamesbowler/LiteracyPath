// Corrected isolated words take precedence in both the full Leda catalogue
// and the lightweight child-word lookup. Regeneration must not restore an
// older recording. "Bow" is the ribbon /boʊ/, as in rainbow.
// Bow source: Google en-US-Chirp3-HD-Leda, 2026-09-13, speaking rate 0.9,
// SSML <speak><phoneme alphabet="ipa" ph="boʊ">bow</phoneme></speak>.
export const CHILD_WORD_AUDIO_OVERRIDES = Object.freeze({
  // Google en-US-Chirp3-HD-Leda, 2026-12-13. Exact isolated words at
  // rate 0.88 with IPA cues. Keep shared word help and Story Quests in sync.
  "call": "/audio/production/en-US/isolated_word/call-5bd8ab40ad.mp3", // /kɔl/
  "knocks": "/audio/production/en-US/isolated_word/knocks-f949405e06.mp3", // /nɑks/
  "fit": "/audio/production/en-US/isolated_word/fit-77a429110b.mp3", // /fɪt/
  "listens": "/audio/production/en-US/isolated_word/listens-39c2c9d713.mp3", // /ˈlɪsənz/
  "that's": "/audio/production/en-US/isolated_word/that-s-6d557d0673.mp3", // /ðæts/
  "head": "/audio/production/en-US/isolated_word/head-38a7334566.mp3", // /hɛd/
  "me": "/audio/production/en-US/isolated_word/me-423ee6465b.mp3", // /mi/
  "too": "/audio/production/en-US/isolated_word/too-a04c4dfc1f.mp3", // /tu/
  "plip": "/audio/production/en-US/isolated_word/plip-0e61784934.mp3", // /plɪp/
  "hill": "/audio/production/en-US/isolated_word/hill-a1f16f4dd0.mp3", // /hɪl/
  // Retained Cycle recordings: exact text/role/Leda voice and file hashes are
  // owned by cyclePracticeInstructionAudio.generated.js. No new synthesis.
  cupcake: "/audio/production/en-US/isolated_word/cupcake-93f3418ff2.mp3",
  itch: "/audio/production/en-US/isolated_word/itch-adc2eb033f.mp3",
  bow: "/audio/production/en-US/isolated_word/bow-e8c4e7379e.mp3",
  zipper: "/audio/production/en-US/isolated_word/zipper-10a58c0597.mp3",
  vase: "/audio/production/en-US/isolated_word/vase-8d705e6355.mp3",
  umbrella: "/audio/production/en-US/isolated_word/umbrella-5058250ea7.mp3"
});
