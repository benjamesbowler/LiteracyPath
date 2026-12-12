// Sentence intervals in seconds on the approved page recording, measured with offline
// word timestamps and checked against decoded speech and pauses. The integrity test
// binds every entry to the current book text and audio bytes.
export const GUIDED_READING_SENTENCE_TIMINGS = {
  "small-steps-01": {
    1: {
      text: "I am a cat.",
      audioPath: "/audio/production/en-US/guided_page/i-am-a-cat-655a006014.mp3",
      audioSha256: "12f48abcbc5053f84de17f4f4a86eadf7c0ff2322d3182b928a83af3f2a31b25",
      intervals: [[0.6, 1.25]]
    },
    2: {
      text: "Sam is on the mat.",
      audioPath: "/audio/production/en-US/guided_page/sam-is-on-the-mat-e0d6c762c1.mp3",
      audioSha256: "3126114281c75cd60b7e6657a0d925187cb6cdbd4ce1dbe9dd71a816cbf3a599",
      intervals: [[0, 1.29]]
    },
    3: {
      text: "Can I fit on the mat?",
      audioPath: "/audio/production/en-US/guided_page/can-i-fit-on-the-mat-d83f0b1514.mp3",
      audioSha256: "9aaa5fa0845c18693a33652e0a36dc08181990b02f3ffd177914f5298109f106",
      intervals: [[0, 1.12]]
    },
    4: {
      text: "I sit. I do not fit.",
      audioPath: "/audio/production/en-US/guided_page/i-sit-i-do-not-fit-ad3a4c3323.mp3",
      audioSha256: "e8b222d889fb805602562fb2f66a98733efd663da76df7e63820b2030fda3579",
      intervals: [[0, 0.55], [0.89, 1.59]]
    },
    5: {
      text: "Sam is big.\nI sit on Sam.",
      audioPath: "/audio/production/en-US/guided_page/sam-is-big-i-sit-on-sam-7ceb7d9483.mp3",
      audioSha256: "750a619ac6e0de62b72508e90ad349c34398d874305bc2c605a653ad6be5cccf",
      intervals: [[0, 0.99], [1.43, 2.69]]
    },
    6: {
      text: "I fit!",
      audioPath: "/audio/production/en-US/guided_page/i-fit-fe5594372e.mp3",
      audioSha256: "8e71fe2688bdd2ed90dab2784a5e03402d0c1fa82a1c49a0268668d586f140f7",
      intervals: [[0.05, 0.63]]
    },
  },
  "next-steps-10": {
    1: {
      text: "I get a box.\nIt is a den for the cat.",
      audioPath: "/audio/production/en-US/guided_page/i-get-a-box-it-is-a-den-for-the-cat-f157b603e0.mp3",
      audioSha256: "4eca2a31ec651593d5794d50a52983d91e5b09670417565d677b30fa51a43c95",
      intervals: [[0.66, 1.64], [1.87, 3.38]]
    },
    2: {
      text: "Dot and I get a rag.",
      audioPath: "/audio/production/en-US/guided_page/dot-and-i-get-a-rag-b6f752b7be.mp3",
      audioSha256: "dac6dd651542a7127c48c46fd6319222b444cfd5c11ee86e29816fd73c009c7d",
      intervals: [[0, 1.0]]
    },
    3: {
      text: "The rag is on the box.\nIt is on the cat!",
      audioPath: "/audio/production/en-US/guided_page/the-rag-is-on-the-box-it-is-on-the-cat-b0f057a280.mp3",
      audioSha256: "85a1423e73a180f06559d670cf96f2113ba9a9f4a56a2507852d5969263bbed6",
      intervals: [[0.38, 1.62], [2.03, 2.78]]
    },
    4: {
      text: "I tug at the rag.\nThe rag is on Dot!",
      audioPath: "/audio/production/en-US/guided_page/i-tug-at-the-rag-the-rag-is-on-dot-b32660f3c3.mp3",
      audioSha256: "132c033b0a762ebe1eca1c5d061d773dc9d5f790f94546c440555a833d6ccab7",
      intervals: [[0, 0.98], [1.41, 2.61]]
    },
    5: {
      text: "I get a peg for the rag.",
      audioPath: "/audio/production/en-US/guided_page/i-get-a-peg-for-the-rag-5f6fe9d4f5.mp3",
      audioSha256: "da588da62a3c760176de525588fb782e568c882e8aa83fc2f0c7eb16c3d8d761",
      intervals: [[0.65, 1.92]]
    },
    6: {
      text: "I peg the rag to the box.",
      audioPath: "/audio/production/en-US/guided_page/i-peg-the-rag-to-the-box-6bc7266cd8.mp3",
      audioSha256: "36fa676b82441d4ae2ef9bbd1ba3e8a168d98bb983c24f09ecbeb9dae74e3120",
      intervals: [[0.35, 1.9]]
    },
    7: {
      text: "The rag is up.\nThe cat can get in.",
      audioPath: "/audio/production/en-US/guided_page/the-rag-is-up-the-cat-can-get-in-11a0136fdb.mp3",
      audioSha256: "7207fad43fcf731f06f3a3832749054aa51ddce61e79c84332986ee22265a9ef",
      intervals: [[0, 1.12], [1.54, 2.76]]
    },
    8: {
      text: "The cat is in the den.\nDot and I can pet it.",
      audioPath: "/audio/production/en-US/guided_page/the-cat-is-in-the-den-dot-and-i-can-pet-it-d7ba563fc2.mp3",
      audioSha256: "a7dd66f49ec6fda3066a7770271026e52cc15713773f640a3dcc67c33abfdc25",
      intervals: [[0.74, 2.05], [2.45, 3.66]]
    },
  },
  "small-steps-02": {
    1: {
      text: "Mud is on the rug.",
      audioPath: "/audio/production/en-US/guided_page/mud-is-on-the-rug-f32b6e866d.mp3",
      audioSha256: "57a4e2264eef84ec6fae14262904dda04a9b223dbc45568d24998f6cece4a826",
      intervals: [[0, 1.25]]
    },
    2: {
      text: "I rub the rug.",
      audioPath: "/audio/production/en-US/guided_page/i-rub-the-rug-c5f2f9e4cc.mp3",
      audioSha256: "bdd610c342ddc9629a335d8a33b0ffe7c00d896b8147fec61e9dea33eb0549c5",
      intervals: [[0.62, 1.6]]
    },
    3: {
      text: "Mud is on my rag.",
      audioPath: "/audio/production/en-US/guided_page/mud-is-on-my-rag-89d98688e6.mp3",
      audioSha256: "52b0dcfa91411ef9568ca339cadb681e3a28b4ead808a6a30791247e6ad40193",
      intervals: [[0, 1.2]]
    },
    4: {
      text: "I rub.\nMud is on my rug!",
      audioPath: "/audio/production/en-US/guided_page/i-rub-mud-is-on-my-rug-64b9c9ac42.mp3",
      audioSha256: "bdb8c4b947a38e8533cefe5bdc82228b5321b1cd737a09ac82d1128ab6f7ac8f",
      intervals: [[0, 0.62], [1.15, 2.48]]
    },
    5: {
      text: "I rub my rag in a tub.",
      audioPath: "/audio/production/en-US/guided_page/i-rub-my-rag-in-a-tub-4e716d64a3.mp3",
      audioSha256: "ff8d1c2f34508cf8fed83301389dda5be4d809003e53059b1a1d33721760d97f",
      intervals: [[0.65, 2.22]]
    },
    6: {
      text: "No mud on my rag.\nI rub the rug.",
      audioPath: "/audio/production/en-US/guided_page/no-mud-on-my-rag-i-rub-the-rug-fd19622029.mp3",
      audioSha256: "f5b23b546343b56bcf59f4ca7795bf24288bb3a47652a89a1951eff907122478",
      intervals: [[0, 1.4], [1.91, 2.76]]
    },
    7: {
      text: "No mud on the rug!",
      audioPath: "/audio/production/en-US/guided_page/no-mud-on-the-rug-0d95b917ab.mp3",
      audioSha256: "bd67985141eef4c7fb28af8ffc50824bf1eddbeb4543d32f0a5e459f0c2c3ecd",
      intervals: [[0, 0.95]]
    },
    8: {
      text: "Mud is on my hat!",
      audioPath: "/audio/production/en-US/guided_page/mud-is-on-my-hat-18708c5a1f.mp3",
      audioSha256: "23cd016466c42b6cca5dcba2965444b0dd31f9a6ec49557a5a50b3361ba3a938",
      intervals: [[0, 1.19]]
    },
  },
  "bright-ideas-20": {
    1: {
      text: "Sam parks a toy bus on a model street. Dot turns a tiny tap, but the model sink stays dry. “Where would real water come from?” she asks. Dad lifts a road panel. Beneath it lie several routes, each going somewhere different.",
      audioPath: "/audio/production/en-US/guided_page/sam-parks-a-toy-bus-on-a-model-street-dot-turns-a-tiny-tap-but-the-model-sink-stays-dry-where-would-real-water-come-from-she-asks-dad-lifts-a-road-panel-beneath-it-lie-several-routes-each-going-somewhere-different-72000bbb2d.mp3",
      audioSha256: "df659439a421214f10047e66916947b80fc9984aeef6e801088cca398b88e305",
      intervals: [[0.04, 3.05], [3.05, 7.27], [7.52, 9.48], [9.48, 10.51], [10.6, 12.2], [12.29, 16.55]]
    },
    2: {
      text: "“This is one example street,” Dad says. “Real streets do not all have the same pipes.” Blue model pipes lead toward the houses. Brown pipes lead away. A gray drain and an orange cable follow other routes. The colors help us track this model; real pipes may look different.",
      audioPath: "/audio/production/en-US/guided_page/this-is-one-example-street-dad-says-real-streets-do-not-all-have-the-same-pipes-blue-model-pipes-lead-toward-the-houses-brown-pipes-lead-away-a-gray-drain-and-an-orange-cable-follow-other-routes-the-colors-help-us-track-3db4502974.mp3",
      audioSha256: "5ed89f8456a6420c909a2cecb657d62475fbd53f02729ce8a2e53d992e76cb93",
      intervals: [[0.1, 3.24], [3.53, 7.22], [7.32, 9.85], [10.07, 11.71], [11.78, 15.6], [15.6, 19.88]]
    },
    3: {
      text: "Dot follows a blue pipe back to a small water tower. “In some towns, pumps lift water into a high tank,” Dad explains. “Gravity helps it flow from there through pipes.” Dot traces the route from the tower toward the houses. Water flows down from the tank.",
      audioPath: "/audio/production/en-US/guided_page/dot-follows-a-blue-pipe-back-to-a-small-water-tower-in-some-towns-pumps-lift-water-into-a-high-tank-dad-explains-gravity-helps-it-flow-from-there-through-pipes-dot-traces-the-route-from-the-tower-toward-the-houses-water-e951fe8ed8.mp3",
      audioSha256: "da2d3859e0c41cdb308c62b3a80cebd164c7bcb8d733b342ab568659fe870743",
      intervals: [[0.06, 4.05], [4.15, 8.99], [9.32, 11.85], [11.96, 15.49], [15.64, 17.81]]
    },
    4: {
      text: "The supply pipes branch beneath the street and enter the buildings. Water for drinking has to meet safety standards before people use it. In this example, it comes from a water-treatment plant. “So the tap is near the end of a long route,” Dot says, following the last branch.",
      audioPath: "/audio/production/en-US/guided_page/the-supply-pipes-branch-beneath-the-street-and-enter-the-buildings-water-for-drinking-has-to-meet-safety-standards-before-people-use-it-in-this-example-it-comes-from-a-water-treatment-plant-so-the-tap-is-near-the-end-of-421b14a6d6.mp3",
      audioSha256: "10bfcfda5e677e1e63f4eb97f4f33927a4b21744bebfb8ee6cb34a77a81d6bec",
      intervals: [[0.1, 4.56], [4.67, 8.72], [8.72, 12.3], [12.3, 17.92]]
    },
    5: {
      text: "Sam points to the sink’s drain. “Does used water go back that way?” Dad shows him a different pipe. Water from sinks and toilets can enter a sewer. In this street model, the brown sewer carries that used water toward a wastewater-treatment plant, not back to the drinking-water tower.",
      audioPath: "/audio/production/en-US/guided_page/sam-points-to-the-sink-s-drain-does-used-water-go-back-that-way-dad-shows-him-a-different-pipe-water-from-sinks-and-toilets-can-enter-a-sewer-in-this-street-model-the-brown-sewer-carries-that-used-water-toward-a-wastewat-5b60183512.mp3",
      audioSha256: "8cff730e1e8d6b00b6b14ee450f9959eef294de259c80faeef247467f357c0eb",
      intervals: [[0.03, 2.52], [2.52, 5.06], [5.06, 7.3], [7.42, 11.11], [11.21, 19.06]]
    },
    6: {
      text: "At the wastewater plant, screens catch large bits of waste. Other steps let solids settle, and tiny living things help break down waste. Treatment also reduces harmful germs. Sam moves his finger from tank to tank. “Used water has a longer journey than I thought.”",
      audioPath: "/audio/production/en-US/guided_page/at-the-wastewater-plant-screens-catch-large-bits-of-waste-other-steps-let-solids-settle-and-tiny-living-things-help-break-down-waste-treatment-also-reduces-harmful-germs-sam-moves-his-finger-from-tank-to-tank-used-water-d3458f5e9e.mp3",
      audioSha256: "07be68de57ed813bc16562718d20cd363f11d0fa30ed527dd6af44ec336f3983",
      intervals: [[0.1, 4.38], [4.38, 10.42], [10.6, 13.2], [13.29, 15.99], [15.99, 19.2]]
    },
    7: {
      text: "Dot finds a grate beside the model curb. “Rain goes here,” she says. In this example, a separate storm pipe carries runoff toward a waterway. Some places combine rainwater and sewage in one system instead. “Another journey,” Dot says, moving her finger from the curb to the little river.",
      audioPath: "/audio/production/en-US/guided_page/dot-finds-a-grate-beside-the-model-curb-rain-goes-here-she-says-in-this-example-a-separate-storm-pipe-carries-runoff-toward-a-waterway-some-places-combine-rainwater-and-sewage-in-one-system-instead-another-journey-dot-sa-b3219f5619.mp3",
      audioSha256: "987af7bdabbc889571bec48523958053ea800b3e6351e6d1db3a4731680ad6fe",
      intervals: [[0.04, 2.77], [2.77, 4.93], [4.93, 9.31], [9.31, 13.77], [13.77, 19.18]]
    },
    8: {
      text: "The orange route has no water in it. It represents an electrical cable. Cables can carry electricity beneath streets to buildings and lights. Elsewhere, wires may run above the ground on poles. “The streetlamp needs a connection too,” Sam says, tracing the cable to its base.",
      audioPath: "/audio/production/en-US/guided_page/the-orange-route-has-no-water-in-it-it-represents-an-electrical-cable-cables-can-carry-electricity-beneath-streets-to-buildings-and-lights-elsewhere-wires-may-run-above-the-ground-on-poles-the-streetlamp-needs-a-connecti-0f59c711cc.mp3",
      audioSha256: "dbbcb08e761928d428d59719b805a1c8f612652bf07297105fdfe11ac859ff00",
      intervals: [[0.01, 2.68], [2.8, 5.14], [5.22, 10.65], [10.75, 13.91], [14.08, 19.25]]
    },
    9: {
      text: "Sam notices a model worker beside a loose road panel. “How do workers find the right pipe?” he asks. “They use maps and special tools,” Dad says. The workers find pipes under the road. They check for leaks and fix broken pipes.",
      audioPath: "/audio/production/en-US/guided_page/sam-notices-a-model-worker-beside-a-loose-road-panel-how-do-workers-find-the-right-pipe-he-asks-they-use-maps-and-special-tools-dad-says-the-workers-find-pipes-under-the-road-they-check-for-leaks-and-fix-broken-pipes-554654509c.mp3",
      audioSha256: "a2fe505a3965abcee6e5c3f0c185a3ce205382fd97c91cd48a028daa7cd5bac9",
      intervals: [[0.01, 3.75], [3.82, 5.72], [5.72, 6.54], [6.54, 10.09], [10.09, 12.74], [12.74, 15.52]]
    },
    10: {
      text: "“One big tunnel for everything?” Sam asks. Dot follows the separate model routes. Drinking water comes in, used water goes away, and the cable carries electricity. The cable is separate from the pipes. Dot puts her finger between the blue and brown pipes. There is a gap all along.",
      audioPath: "/audio/production/en-US/guided_page/one-big-tunnel-for-everything-sam-asks-dot-follows-the-separate-model-routes-drinking-water-comes-in-used-water-goes-away-and-the-cable-carries-electricity-the-cable-is-separate-from-the-pipes-dot-puts-her-finger-between-d4064b9859.mp3",
      audioSha256: "ca1f3dd554addf9f773871cbaefd5fd423713cf52a591f6f25c2f48de8f3f509",
      intervals: [[0.05, 1.59], [1.72, 2.88], [3.01, 5.18], [5.31, 9.66], [9.73, 11.97], [12.04, 14.96], [15.1, 17.06]]
    },
    11: {
      text: "Before replacing the road, Dot traces each route once more. Sam checks the houses, lamp, and curb drain above them. They match each visible object to its hidden connection. Then they lower the panels without moving any pipes. The street looks ordinary again, but now they can explain what it covers.",
      audioPath: "/audio/production/en-US/guided_page/before-replacing-the-road-dot-traces-each-route-once-more-sam-checks-the-houses-lamp-and-curb-drain-above-them-they-match-each-visible-object-to-its-hidden-connection-then-they-lower-the-panels-without-moving-any-pipes-t-30cfeac033.mp3",
      audioSha256: "f3881b5afe855567df7e2e4fd02606fad0d5a8cfe505ddd9bf6824a0f63cec31",
      intervals: [[0.3, 4.85], [4.85, 9.04], [9.04, 12.41], [12.41, 15.36], [15.43, 19.99]]
    },
    12: {
      text: "Sam drives the bus past the little houses. “Water coming in. Used water going out. Power for the light.” Dot taps the road gently. “All underneath this quiet street.” “Beep, beep!” Sam says. Dot laughs. The model street is quiet underneath, but the bus is not.",
      audioPath: "/audio/production/en-US/guided_page/sam-drives-the-bus-past-the-little-houses-water-coming-in-used-water-going-out-power-for-the-light-dot-taps-the-road-gently-all-underneath-this-quiet-street-beep-beep-sam-says-dot-laughs-the-model-street-is-quiet-underne-a578196fea.mp3",
      audioSha256: "b19e649bb35db2b6a36147319c7f626999d59ff1d2889d88f5c25d295798190a",
      intervals: [[0.02, 2.45], [2.55, 3.73], [3.96, 5.16], [5.6, 7.44], [7.63, 9.39], [9.65, 12.03], [12.1, 13.25], [13.25, 14.4], [14.4, 15.89], [15.89, 20.08]]
    },
  },
  "moonwood-tales-c-35": {
    1: {
      text: "Before moonrise, Pip listened to Hollow Oak's four root chimes. One clanged. Another barely made a sound. Beside him, Stone checked the cords.",
      audioPath: "/audio/production/en-US/guided_page/before-moonrise-pip-listened-to-hollow-oak-s-four-root-chimes-one-clanged-another-barely-made-a-sound-beside-him-stone-checked-the-cords-5eaa29d041.mp3",
      audioSha256: "82151e8853bbc072ebaeca57b8d674cff209acbc061cb3f781754168dada44ea",
      intervals: [[0.39, 4.39], [4.81, 6.27], [6.57, 8.87], [9.02, 11.43]]
    },
    2: {
      text: "Luna waited outside Hollow Oak's doors. \"Can you tune them before I open the doors?\" she asked. Pip nodded, and Stone picked up a large pebble.",
      audioPath: "/audio/production/en-US/guided_page/luna-waited-outside-hollow-oak-s-doors-can-you-tune-them-before-i-open-the-doors-she-asked-pip-nodded-and-stone-picked-up-a-large-pebble-556e9ed89e.mp3",
      audioSha256: "e6ab3baccd34b81188116b549c6a307ab69f7163a13ea7621692ec5851540aa2",
      intervals: [[0.01, 2.8], [2.88, 5.2], [5.2, 6.28], [6.28, 9.35]]
    },
    3: {
      text: "Stone tapped the largest chime with his pebble, then tapped the other three just as hard. The chimes made loud sounds. Pip covered his ears.",
      audioPath: "/audio/production/en-US/guided_page/stone-tapped-the-largest-chime-with-his-pebble-then-tapped-the-other-three-just-as-hard-the-chimes-made-loud-sounds-pip-covered-his-ears-634f854311.mp3",
      audioSha256: "ef9b8f146602642b50bd083882ac8458d87a79f3cea3ed51f5e5d7cb0510848b",
      intervals: [[0.01, 5.41], [5.48, 8.23], [8.3, 9.67]]
    },
    4: {
      text: "CLANG! Four harsh notes crashed together inside Hollow Oak. The smallest chime twisted on its cord, and Stone quickly lowered the pebble. \"That did not work.\"",
      audioPath: "/audio/production/en-US/guided_page/clang-four-harsh-notes-crashed-together-inside-hollow-oak-the-smallest-chime-twisted-on-its-cord-and-stone-quickly-lowered-the-pebble-that-did-not-work-5f33d8045f.mp3",
      audioSha256: "38c5a378e9058051af5ce09c7e741946f011b8fdee33e2ae71964da75734a7b7",
      intervals: [[0.02, 1.26], [2.54, 5.65], [6.08, 10.64], [11.01, 11.97]]
    },
    5: {
      text: "Pip laid out an acorn, a leaf stem, and a smooth stone. He tried each on the chimes, then tapped the smallest with his fingertip. Stone listened.",
      audioPath: "/audio/production/en-US/guided_page/pip-laid-out-an-acorn-a-leaf-stem-and-a-smooth-stone-he-tried-each-on-the-chimes-then-tapped-the-smallest-with-his-fingertip-stone-listened-69dcb937bc.mp3",
      audioSha256: "46e9a05ca949edef07ff148f90fba301576d88d5ece987139e6c3c69b8a94176",
      intervals: [[0.21, 4.31], [4.4, 9.33], [9.5, 10.51]]
    },
    6: {
      text: "The acorn made a low note on the largest chime. Pip used the leaf stem and smooth stone for the middle two. He tapped the smallest with his fingertip. It made a high note.",
      audioPath: "/audio/production/en-US/guided_page/the-acorn-made-a-low-note-on-the-largest-chime-pip-used-the-leaf-stem-and-smooth-stone-for-the-middle-two-he-tapped-the-smallest-with-his-fingertip-it-made-a-high-note-34675da074.mp3",
      audioSha256: "4106ee058aa06d5d9d159830f388cd8e6be182ac4f02873bbc666d3ca2b9b072",
      intervals: [[0.06, 3.47], [3.68, 8.47], [8.64, 11.14], [11.27, 12.79]]
    },
    7: {
      text: "Stone pointed to the smallest chime, still tilted on its cord. Pip reached up and untwisted it. Stone steadied the chime until it hung straight again.",
      audioPath: "/audio/production/en-US/guided_page/stone-pointed-to-the-smallest-chime-still-tilted-on-its-cord-pip-reached-up-and-untwisted-it-stone-steadied-the-chime-until-it-hung-straight-again-f49bbbb119.mp3",
      audioSha256: "83fd94ce33ad02c90b4e19f158b8a32c65044b242052a0857c39714bc8bd1b53",
      intervals: [[0.04, 4.18], [4.26, 6.69], [6.69, 9.99]]
    },
    8: {
      text: "Pip placed the acorn, leaf stem, and stone beneath their matching chimes. Beside the smallest one, he held up his finger. They were ready to play.",
      audioPath: "/audio/production/en-US/guided_page/pip-placed-the-acorn-leaf-stem-and-stone-beneath-their-matching-chimes-beside-the-smallest-one-he-held-up-his-finger-they-were-ready-to-play-db4876ce3c.mp3",
      audioSha256: "137cd32c0362adc2f22b2e2e686f100b5337f490ba881be6bb1788c6f65db240",
      intervals: [[0.05, 5.62], [5.62, 8.76], [8.87, 10.36]]
    },
    9: {
      text: "Stone tapped the largest chime with the acorn. Pip tapped the next with the leaf stem. They used the smooth stone on the third. Then Pip tapped the smallest with his fingertip.",
      audioPath: "/audio/production/en-US/guided_page/stone-tapped-the-largest-chime-with-the-acorn-pip-tapped-the-next-with-the-leaf-stem-they-used-the-smooth-stone-on-the-third-then-pip-tapped-the-smallest-with-his-fingertip-143d017e44.mp3",
      audioSha256: "94f121ef488b4f43aa0525181d770de09d0a0c39e97983e619b99f8ccf4a49a3",
      intervals: [[0.04, 3.41], [3.53, 5.77], [5.77, 8.61], [8.69, 11.8]]
    },
    10: {
      text: "Dong, ding, ting, tink! Luna opened Hollow Oak’s doors. The friends played the four chimes again. This time, everyone could hear each clear note.",
      audioPath: "/audio/production/en-US/guided_page/dong-ding-ting-tink-luna-opened-hollow-oak-s-doors-the-friends-played-the-four-chimes-again-this-tim-949f254e94.mp3",
      audioSha256: "949f254e94101e2ea9a49d578743e474341040f2345fb917dfc4a70c511c5a4d",
      intervals: [[0.27, 4.5], [4.5, 7.4], [7.47, 10.3], [10.3, 13.38]]
    },
  },
};
