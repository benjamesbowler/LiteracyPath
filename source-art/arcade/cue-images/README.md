# Arcade learning pictures

The manifests in this folder own the original prompts, source pixels, runtime
derivatives and hashes for the reviewed picture-cue repairs. The game engines
own responses and recording delivery; an image path or an encoded file does not
establish that a learner heard a cue or answered independently.

- `manifest.json` records three original pictures (magnet, chill and thud) and
  forty-one retained word pictures for Sound Beat and Spell & Skate. It includes
  the reviewed lamp for "light", the sun scene for "bright" and the isolated
  smiling face. The shared child-word resolver selects these pictures.
- `letter-garden/manifest.json` records the nine new and five existing
  illustrations for Letter Garden and Blend and Build. The shared assessment
  resolver and the historical QA pictures stay unchanged. The runtime and
  the finite image audit use `buildingPicture` for the same spelling choices,
  including pictures that appear only after a miss.
- `letter-leap/manifest.json` records an isolated stump and eight sentence
  scenes. Letter Leap marks those scenes as sentence context, preserving the
  distinction between a scene illustration and an independently recognisable
  word. Its v2 plan changes only the two missing-recording slots, from grump to
  stump and robot to rocket; the global curriculum banks are unchanged.
- `action/manifest.json` records nine original and twenty-eight retained Arcade
  cue pictures for Rhyme Pop and Reel & Read. Broad scenes such as "helpful" are
  explicitly recorded-word meaning context and stay outside assessment image
  matching. Its generated lookup is consumed through `getArcadeCuePicture`.
  The flat square replaces the cube in Arcade; "glow" uses a close luminous
  firefly rather than a tiny jar in a crowded scene. Two retained Cycle Leda
  recordings, cupcake and itch, keep their current exact authoring provenance.
- `safari/manifest.json` records twenty-three retained picture cues for Sound
  Safari. Material, action, number and landscape illustrations declare their
  recorded-word context. Its entries join the scoped Arcade lookup and leave
  shared assessment picture registries unchanged. Recorded-file existence and
  decoded pictures do not establish native cue delivery.

Rebuild the three originals with `node tools/buildArcadeCueMedia.mjs`. Add `--letter-leap`
to rebuild all nine Leap deliveries as well. The encoder reads the retained
originals, writes WebP derivatives and refreshes their exact hashes. The seed
scene's first image is retained as the input to its reviewed repair; the
complete watering-can version is the selected runtime source.

Add `--action` to encode its nine originals and regenerate the scoped Arcade
lookup from the Action and Safari manifests. Add `--lookup-only` to refresh the
lookup and retained-file hashes without re-encoding existing originals. This
performs local work only, with no recording or generation API.

The delivered cues have no printed spelling targets. Reviewed source pixels,
actual decoding and local recorded-file coverage are separate from native
playback receipts. Automated review does not imply human listening, classroom
observation or physical-device verification.
