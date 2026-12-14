# SoundKeys authored instrument performance

SoundKeys now plays a complete 24-word performance at every difficulty. Every
performance visits three eight-word bands: Speedy and Clucky in the Meadow
workshop, Chompy/Sunny/Dozy in the fossil studio, then Pip/Wren/Fern in the
Moonwood organ hall. These bands are the existing session structure, independent
of difficulty. Native keys, whole-word pictures and recorded teaching clips
remain live; the target spelling appears only when completed. Two deliberate
spelling errors expose a partial hint. Errors retain the accepted prefix.

The full-screen Canvas composition uses three original deep venues, three
independent instrument kits and eight canonical 16-pose action sheets. A selected
key depresses immediately and the registered anatomical contact meets that
physical bar on the first rendered frame. Hold, release, recovery and finale
poses are distinct. Forepaw, wing-tip, forefoot and fingertip registrations use
the visible anatomy; Sunny remains a quadruped. Free instrument exploration
continues between word performances and never produces literacy evidence.

The Next control keeps the current key-bank position visible (for example,
`2/3`) even when error feedback, MIDI status or free-play text occupies the status
strip. Both paging controls describe the current bank and actual key range for
assistive technology. Paging still releases held tones, preserves the selected
word/prefix and writes no language response; it never highlights the bank that
contains the expected answer. This indicator uses the existing control area and
does not move the physical instrument keys.

The keyboard keeps its touch bounds fixed as the physical bar depresses.
The painted contact, label travel and ring start on the pressed bar. Held
keys sustain their position and short taps get a brief visible attack.
Free play, MIDI, duet, touch and typing use the same presentation. The
decoration cannot read an answer. Reduced motion retains the played pose
and active colour without moving the bar or adding rising ornaments.

## Runtime and authoring authority

The leaf is `SoundKeysGame.jsx/.css` with `soundKeysWorld.js`, generated
`soundKeysArtData.js`, `soundKeysSession.js` and `soundKeysCueQueue.js`. Existing
`features/soundkeys` content, key/phoneme/MIDI mappings and input providers remain
authoritative. The standalone MIDI playground is unchanged. Shared registered
art, audio ownership, optional instrument duck gain, version exports and progress
bridge are owned by the parent integration.

`source-art/arcade/physical-worlds/soundkeys/scene-kit-clean-cartoon.json`
records current source files, runtime hashes/dimensions, alpha bounds and measured
contacts. `clean-cartoon-registration.json` records the current replacement
registrations. The historical `scene-kit-v1.json`, `key-registration-v1.json`,
original PNGs and prompt snapshots remain immutable provenance; they do not
approve historical pixels for current illustration style.
`scripts/generate-soundkeys-art.py` uses `soundkeysCleanCartoon.py` for the current
bank and `soundkeysArtPacking.py` for retained packing contracts. Native opaque
body pixels are preserved through mechanical packing before WebP encoding;
lossy WebP RGB is not claimed identical to PNG. No target words or UI are baked
into scene art. Current byte counts and dimensions come from the current
manifest rather than a separate static total in this document.

Only the current band is resident. Band changes release old images/action banks
and reject stale decoder callbacks. Separately decoded performer fallbacks and
lower-resolution scene derivatives remain playable on failed primary art.
Reload stage art preserves the exact word, prefix and response history.

The clean cartoon refresh includes direct native, saved-image and local renderer
checks for primary and fallback artwork. A pre-existing short-phone layout can
partly cover Fern's face with the upper native keys on the lower key bank; the
old artwork with the same layout reproduces this. Source and contact acceptance
does not establish a full-game, physical-device, listening or hardware-MIDI pass.

## Learning, audio and recovery

The construct is `heard-word-ordered-grapheme-encoding`, version `soundkeys-v2`.
Practice is explicitly not formal assessment or mastery. A deliberate committed
key creates an immutable first response or assisted retry. Musical tones,
down-only input, free chords, hover, undo and motor play cannot create evidence.
Only a matching target-word/round receipt from the real owned Howler `end`
callback can claim delivered target audio at the response. Unit recordings and
synth notes are separate. The cue queue finishes the current unit before the
final word blend and keeps rhythm/instrument input immediately available.

The existing scoped practiceSession retains seed, journey, 24-round index,
originRound, prefix, errors, support and local audio receipts. Completion sends
immutable response/completion steps with matched receipts, excluding mutable
audio history. Legacy partial origins keep honest denominators. Replay, undo,
prior error, resumed practice and unavailable audio remain supported practice.
Pause, Tools, focus loss, page hiding and unmount cancel owned cues/held tones;
hidden time cannot advance the word dwell. Local quota failure exposes Try
saving again and retries the exact prefix/history snapshot. MIDI disconnect,
late permission settlement and unavailable AudioContext retain keyboard play.

## Retained verification

The 27 October bank-indicator change passes the focused native browser check
through wrong-key feedback, Next, free-play paging and Prev, preserving response,
retry and completion evidence. The broader ten-case Lantern/SoundKeys regression
also passes prefix repair/reload, held-chord cancellation, emulated MIDI,
completed-phrase pause and local-save recovery. Direct desktop, tablet,
portrait-phone and short-landscape pixels retain the current bank inside the existing control;
the error status and physical keys stay visible with no page errors. Current
receipts and before/after images are under the ignored
`.artifacts/games-improvements-20261027/lantern-soundkeys-regression/` and
`roster-after-*/` directories. These are local Chromium observations, without a
new physical-device, human-listening or performance claim.

Eighteen focused art/contact/session/cue/instrument/lifecycle unit checks passed.
The five all-band native anchors passed in 42.36 seconds: all eight key contacts in
each band, freeplay separation, independent art failures/reload, and nine
completed-word phone/short frames. Direct pixel review shows separated faces at
320×568,320×340 and568×260; the original Clucky-over-Speedy finale failure is
retained with its corrected proof.

The complete owner run passed 8/9 in263.33 seconds, including all three 24-word
performances, held/chord/outside-pointer cancellation, browser-emulated MIDI
disconnect/reconnect, late MIDI grant cleanup, blocked teaching/synth audio and
quota retry. The remaining observer selected an intentionally CSS-hidden compact
hint in a wide viewport. Its corrected native case passed with exactly one
visible hint before/after real reload, unchanged prefix/two-wrong/first-response
history and assisted completion. That bounded rerun also matched the unchanged
quota case: 2/2 in4.57 seconds. These are nine passing owner scenarios across the
two honest runs; the original failure is not relabelled as passing.

| Ordinary-clock full outing | Easy | Medium | Hard |
| --- | ---: | ---: | ---: |
| Unique completed words |24|24|24|
| Wall time, seconds |80.004|85.697|75.826|
| Immutable responses with matched target receipt |72|72|74|
| Sustained frame samples |4346|4754|4156|
| Sustained mean/p95, ms |16.686/18.5|16.681/18.2|16.683/18.6|
| Sustained maximum, ms |52.0|35.1|34.7|
| Native key→next-rendered maximum, ms |14.0|14.9|12.6|

All outings use real native 1–8 input after visible bank selection and the
ordinary clock. No virtual tempo, controller advancement or answer injection
is used. Every first rendered input has an actual authored contact with
floating-point separation below .0001 px. Page errors were zero; all three replay
routes returned to round 0 with cleared prefix/score/response history.

Reports, exact frames/native WebMs and compact measurements live under ignored
`.artifacts/arcade-standard-upgrade/`: `soundkeys-all-band-v3-*`,
`soundkeys-final-owner-*`, `soundkeys-prefix-reload-corrected-*`,
`soundkeys-final-native-summary.json` and `soundkeys-all-band-encoded-proof.json`.
Parent integration passes thirteen affected native cases: the six input/lifecycle
cases, all three band contact/finale cases, both independent art recovery cases,
the shared replay control and three paused-resize viewports in one recovery case.
Two separate 390×844/844×390 reachability checks also pass. The picture/Hear
button has a16 px label and a minimum56 px hit area; its actual sound-off text
fits320×568,320×340 and568×260. Resizing while paused originally cleared the
Canvas; one frozen-state repaint repairs it without advancing the clock or
changing responses. That failure and the corrected native proof are retained.

Shared integration passes108 device-matrix and12 child-surface cases, the
question/image/audio profiles, including18 settled assessment-image browser
cases and10,752 decoded recorded speech files. The image contrast observer now
waits for the existing entrance opacity to settle before the unchanged Axe
rules; the original transition failure remains retained. The first full unit
run had four obsolete renderer/control references; their corrected34-case run
passes. The final complete unit run passes all 4,581 current tests with zero
failures; final lint, the exact committed build and hygiene pass. Parent receipts and transferred owner proof live
under `keys-integration/` in the same ignored evidence directory.
Browser-emulated MIDI proves the actual provider/controller lifecycle, not a
physical keyboard. Human listening, physical iPad, hardware MIDI and classroom
use remain UNKNOWN. Published release `313f5c30877bad2b6c4a2d519f71bac5c6140204`
has automatic production deployment `dpl_7cnwC6kotd9FE61PSsF3TdcRGkcu` in READY
state on `literacy.guide`. Live verification covers 73 linked modules by exact
program bytes after relocating only generated asset URLs (52 match raw bytes),
and 41 selected artwork/audio files by exact raw bytes. The production build
does not include the development-only game preview. A live public no-login Try
visit passes the normal menu launch, wrong pointer input, corrective pointer
input, native keyboard input and one supported word followed by the next word.
Its original wrong response, real target-end receipt and support remain intact;
all keys release and console errors are zero. Direct screenshots show the
authored stage and physical instrument with the target hidden before answering.
This bounded live action is separate from the three local full performances.
Authenticated hosted save remains unperformed.

Scoped cleanup removed only the exact duplicate registration, generated Python
bytecode and mistaken temporary Vitest runner cache after reference checks.
Original art/prompts, current derivatives, registration and failed/passing
native evidence remain active provenance/QC. Parent cleanup removed three
disposable trace ZIP containers only after CRC and exact entry-byte transfer;
all native trace events, frames and resources remain in `trace-entries/`, with
per-entry hashes and packaging receipts. No source artwork or failed native
QC payload was removed. Exact removal hashes and recovery
details are in `soundkeys-cleanup-ledger.json`.
