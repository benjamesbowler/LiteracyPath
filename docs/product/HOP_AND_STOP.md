# Hop and Stop

Original Meadow Pals action-song unit requested 2 November 2026. The complete
deliverable is a finished 60–90-second 2D song video, matching eight-page reader,
and usable game activity. The exact manuscript and production inputs are in
`Little-Literacy-Animation/Meadow-Pals/Songs/Hop-and-Stop/production/lesson-plan.json`.

Use the same Bouncy/Speedy identity and safe grassy location throughout. Current
book-17 pages 3, 4 and 9 govern likeness. Bouncy has two silver coil-spring legs,
dark cloven hooves and a red neckerchief. Speedy is the black/white collie without
clothing. Clean outlined flat 2D art applies to characters and background.

The reader is explicitly Read Together. Broader names and butterfly vocabulary
are supported language, not an independent-decoding or placement claim. The
game offers eight untimed two-picture choices practising hop, stop, up and down.
It has no score, learner evidence, cloud writes or mastery conclusions. Recorded
word replay and text/teacher support remain explicit; missing audio is never
described as delivered. Controls use the existing accessibility and blue UI
standards. Page/tab changes stop owned media.

The finished unit belongs in Books with a real child/teacher entry and a direct
preview for verification. Preserve locked student-session restrictions. Include
downloadable video and printable reader. Do not publish incomplete media or use
placeholders as release assets.

Current production state: complete local Watch, Read Together and Play unit.
The final video is 1,748 frames at 24 fps, 1920×1080, with the original
72.803-second sung track. Bouncy uses a native semantic 2D rig with exactly
two coil-spring legs; Speedy uses inspected isolated source performances.
The butterfly and caption staging are native. The user-reported staring eyes
were corrected to round pupils and authored closed-eye cels throughout the
film. The overlapping hop transition at 44 seconds was also corrected.

The final MP4 passed full decode, actual complete normal/half-speed browser
playback and direct visual review of 73 regular final-film samples plus the
changed face poses. All 13 MP3 files decode to finite samples without clipping.
The exact performed wording was checked through independent audio analysis
and local transcription. These are agent and automated checks; human listening,
artistic approval, classroom use and physical-device testing are not claimed.

The complete downloadable Watch, Read and Play pack includes the video, song,
eight illustrated/narrated reader pages, eight-round game, embedded fonts and
nine-page printable reader PDF. Its actual standalone build was exercised over
loopback HTTP at desktop and phone sizes through Watch, all pages and all rounds.
All 27 packaged media files match the runtime bytes, and ZIP CRC checks pass.
Direct file-URL browser verification was unavailable under browser policy.

The producer's complete release receipt binds all 27 media paths to SHA-256
values. Story Content Policy registration, source fingerprints and release
approval pass. Current evidence is in ignored `.artifacts/hop-and-stop/`;
native sources and production review receipts are in the animation project.
Jimeng was retained as the chosen optional generation route after the user
abandoned Vidu login. No Jimeng job was submitted: its reference chooser did
not open despite enabled file access. Existing source footage and our native
2D tools completed the film without further generation credits or a Vidu login.
fal remains optional and must not be retried until credits are confirmed.

## Application and release contract

`src/data/hopAndStop.js` owns the exact eight-page manuscript, matched
hop/stop and butterfly up/down picture contrasts, and eight unscored rounds.
The dedicated `/preview/hop-and-stop.html` runs the same component used by
Books. It remains usable for local reader/game verification without a release
receipt; missing recordings and pictures have explicit supported fallbacks.
No song/video placeholder is supplied.

The child Books entry is eligible only in an unrestricted, available library,
with no focus or exact-book lock. Teacher libraries exclude active shared
reading and admin review. Both entry points fail closed until
`/action-songs/hop-and-stop/release.json` returns a complete media receipt:

```json
{
  "schemaVersion": 1,
  "id": "hop-and-stop",
  "status": "complete",
  "verifiedMedia": ["every exact path in HOP_AND_STOP_REQUIRED_MEDIA"]
}
```

The web receipt covers 29 media files. The original 27 are the video, song,
printable reader, eight reader pictures, eight page recordings, four action
pictures and four exact word recordings. The web practice screen adds a short
silent demonstration and its static image. Partial or malformed receipts
do not expose a half-finished unit. This is a bounded media-integrity receipt,
not a personal approval queue or a new assessment result.

All playback starts from an explicit control. Changing activity or page,
leaving the unit, hiding the page and unmounting stop its owned media. A word
recording is described as heard only after actual completion; a failed cue
opens text/teacher support. The game has no answer deadline, lives, scores,
mastery statements, learner identifier, storage or network progress writes.

## Bouncy’s hop demonstration

The web unit offers an optional practice screen before the child starts the
picture rounds. Bouncy springs up and lands on both feet. The clip starts only
on an explicit tap, can be stopped or replayed, and stops on navigation or when
the page is hidden. When reduced motion is enabled or the clip fails, the screen
uses a still of Bouncy mid-hop. Start game is available throughout. The picture
rounds preserve the same still choices and recorded word support. The existing
reader-and-game preview with `song=unavailable` takes the child straight into
the rounds, matching the previously packaged reader and game.

The clip is derived from the published `hop-and-stop.mp4` in this repository.
Its SHA-256 `63e7cfc853086b034a35e706598f2d0204748de179515375718d0ece587defba`
matches the studio’s final movie and delivery manifest. The export keeps
source frames 503–556 inclusive (zero-based), removes the bottom 120 pixels
containing the song lyric strip and scales to 480 × 240. Source frame 523
becomes the static WebP. Bouncy’s two spring legs and hooves stay in view from
takeoff through landing and recovery. The edit uses the original 24 fps with
no interpolation or new character imagery.

The 54-frame H.264 MP4 is 129,066 bytes and the still is 25,378 bytes. An
equivalent single-play animated WebP encoded with Sharp 0.35.5 at quality 80
was 564,452 bytes. The MP4 allows explicit start, stop and replay and travels
only when the learner asks for motion. The web receipt records the exact bytes
of both selected assets.
