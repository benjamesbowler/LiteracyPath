// Authoritative Story Quest manuscripts and route state.
// Production contract: docs/content/STORY_QUEST_PRODUCTION.md.
// Stable IDs preserve historical progress; contentRevision restarts incompatible routes.
// Early is a phonics track; A/B/C are supported reading profiles, not age claims.

export const storyQuests = [
  {
    "id": "mw_ra_c_01_pip_stone_loud_thing",
    "title": "Pip and Stone: The Loud Thing",
    "level": "C",
    "ageRange": "Ages 5-6",
    "adventureType": "Reading Adventure",
    "skillFocus": "Following sound and tracks; understanding a failed attempt and a changed strategy",
    "cycleFocus": "guided_reading_level_c_story_choice",
    "series": "Moonwood Tales",
    "characters": [
      "Pip",
      "Stone"
    ],
    "location": "Moonwood - Hollow Oak, Fog Marsh, reeds, dark water",
    "targetWords": [
      "Pip",
      "Stone",
      "frog",
      "marsh",
      "tracks",
      "reeds",
      "rock",
      "root",
      "call",
      "family",
      "water",
      "hand"
    ],
    "highFrequencyWords": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "hfw": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "mediaFolder": "pip-stone-loud-thing",
    "sentenceFrame": "",
    "genuineFailurePageId": "p08_stone_calls",
    "coverImageUrl": "/images/story-quests/covers/loud-thing.webp?v=a39e0e7ba94f",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "A huge croak shakes Hollow Oak.",
          "Pip and Stone turn toward Fog Marsh.",
          "\"Who is out there?\" says Pip."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p01_start.webp?v=ac7262993652",
        "imageAlt": "Pip and the much taller Stone turn from Hollow Oak toward the misty marsh, startled by one enormous croak beyond the reeds.",
        "audioUrl": "/audio/production/en-US/story_page/a-huge-croak-shakes-hollow-oak-pip-and-stone-turn-toward-fog-marsh-who-i-6ac0877be6.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pip",
          "stone",
          "marsh"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_inside_marsh"
          }
        ]
      },
      {
        "id": "p04_inside_marsh",
        "text": [
          "Pip and Stone reach the marsh.",
          "Reeds shake beside a mossy rock.",
          "Wet tracks cross the mud."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p04_inside_marsh.webp?v=43dfa6331301",
        "imageAlt": "Pip and Stone stand on firm ground beside the marsh. Distinct wet frog tracks cross the mud toward a mossy rock half hidden by shaking reeds.",
        "audioUrl": "/audio/production/en-US/story_page/pip-and-stone-reach-the-marsh-reeds-shake-beside-a-mossy-rock-wet-tracks-dbcad70f9c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they find the caller?",
        "skillTags": [
          "pip",
          "stone",
          "marsh",
          "tracks",
          "reeds",
          "rock"
        ],
        "choices": [
          {
            "label": "Follow the tracks",
            "nextPageId": "p05_tiny_tracks"
          },
          {
            "label": "Part the reeds",
            "nextPageId": "p05_reeds_shake"
          }
        ],
        "play": {
          "prompt": "What left those marks?",
          "actions": [
            {
              "label": "Trace the tracks",
              "reveal": "Little prints lead straight to the rock.",
              "icon": "touch",
              "target": [
                51,
                78
              ]
            },
            {
              "label": "Watch the reeds",
              "reveal": "Only the reeds by the rock shake. Something is there!",
              "icon": "look",
              "target": [
                84,
                59
              ]
            }
          ]
        }
      },
      {
        "id": "p05_tiny_tracks",
        "text": [
          "The wet tracks stop at the rock.",
          "“Look, Stone!” says Pip.",
          "Tiny toes stick out from under the moss."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p05_tiny_tracks.webp?v=4f55434462bd",
        "imageAlt": "Pip crouches beside three clear wet frog prints ending at the mossy rock. Stone bends above him. One tiny green frog foot peeps behind the moss.",
        "audioUrl": "/audio/production/en-US/story_page/the-wet-tracks-stop-at-the-rock-look-stone-says-pip-tiny-toes-stick-out-a2607e2eef.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pip",
          "stone",
          "tracks",
          "rock"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_mossy_stone"
          }
        ]
      },
      {
        "id": "p05_reeds_shake",
        "text": [
          "Pip parts the shaking reeds by the rock.",
          "“Look, Stone!”",
          "A tiny green face opens a huge mouth."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p05_reeds_shake.webp?v=84f06295ac01",
        "imageAlt": "Pip holds two reeds apart, revealing a tiny green frog with its mouth opening on the mossy rock. Stone bends to look, remaining much larger than Pip.",
        "audioUrl": "/audio/production/en-US/story_page/pip-parts-the-shaking-reeds-by-the-rock-look-stone-a-tiny-green-face-ope-edd6c54cd7.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pip",
          "stone",
          "reeds",
          "rock"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_mossy_stone"
          }
        ]
      },
      {
        "id": "p06_mossy_stone",
        "text": [
          "A tiny frog gives a huge CROAK.",
          "Stone sits down with a thump.",
          "\"All that noise from you?\" says Pip."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p06_mossy_stone.webp?v=75e8731bc23c",
        "imageAlt": "The tiny green frog croaks from the rock. Pip stares in surprise. The enormous Stone has landed on his bottom beside Pip, startled by the frog’s big sound.",
        "audioUrl": "/audio/production/en-US/story_page/a-tiny-frog-gives-a-huge-croak-stone-sits-down-with-a-thump-all-that-noi-d0ad2ce5be.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pip",
          "stone",
          "frog"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_pip_speaks"
          }
        ]
      },
      {
        "id": "p07_pip_speaks",
        "text": [
          "\"I am lost,\" says the frog.",
          "\"I cannot hear my family.\"",
          "\"I can call!\" says Stone."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p07_pip_speaks.webp?v=32d8ce73f326",
        "imageAlt": "The frog faces Pip and Stone from the mossy rock. Stone lifts his head and opens his mouth to offer a call; Pip watches the small frog.",
        "audioUrl": "/audio/production/en-US/story_page/i-am-lost-says-the-frog-i-cannot-hear-my-family-i-can-call-says-stone-2c39ad5735.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "stone",
          "frog",
          "call",
          "family"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_stone_calls"
          }
        ]
      },
      {
        "id": "p08_stone_calls",
        "text": [
          "\"CROAK!\" says Stone.",
          "Pip claps his hands over his ears.",
          "The frog dives behind a root."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p08_stone_calls.webp?v=2fd26b1494a1",
        "imageAlt": "Stone gives a loud call with his mouth open. Pip covers both ears. The tiny frog ducks behind a tree root, with only its eyes peeping out.",
        "audioUrl": "/audio/production/en-US/story_page/croak-says-stone-pip-claps-his-hands-over-his-ears-the-frog-dives-behind-f46abedf4c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pip",
          "stone",
          "frog",
          "root"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_pip_covers_ears"
          }
        ],
        "play": {
          "prompt": "Stone's call is too big!",
          "actions": [
            {
              "label": "Check the root",
              "reveal": "The frog slips out of sight, down by the root.",
              "icon": "look",
              "target": [
                72,
                88
              ]
            },
            {
              "label": "Signal to Stone",
              "reveal": "Pip can put one finger to his lips. Shhh, Stone!",
              "icon": "help",
              "target": [
                42,
                23
              ]
            }
          ]
        }
      },
      {
        "id": "p09_pip_covers_ears",
        "text": [
          "Stone closes his mouth.",
          "He lowers one hand beside the root.",
          "The frog peeps out."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p09_pip_covers_ears.webp?v=34aa7df574a3",
        "imageAlt": "Stone kneels silently, holding one broad open hand low beside the root without touching the frog. The frog cautiously peeps out while Pip lowers his hands.",
        "audioUrl": "/audio/production/en-US/story_page/stone-closes-his-mouth-he-lowers-one-hand-beside-the-root-the-frog-peeps-6b97a9e8b5.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "stone",
          "frog",
          "root",
          "hand"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_pip_listens"
          }
        ]
      },
      {
        "id": "p09_pip_listens",
        "text": [
          "Pip cups one ear.",
          "A small croak comes from across the water.",
          "The frog hops out to listen."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p09_pip_listens.webp?v=088b6ec378dc",
        "imageAlt": "Pip cups an ear toward reeds on the far bank. The frog has emerged beside Stone’s open hand and also faces the distant reeds.",
        "audioUrl": "/audio/production/en-US/story_page/pip-cups-one-ear-a-small-croak-comes-from-across-the-water-the-frog-hops-688767f728.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can the frog reach its family?",
        "skillTags": [
          "pip",
          "frog",
          "water"
        ],
        "choices": [
          {
            "label": "Let the frog call",
            "nextPageId": "p09_toadling_calls"
          },
          {
            "label": "Ask Stone to carry",
            "nextPageId": "p08_search_family"
          }
        ],
        "play": {
          "prompt": "Help the frog get home.",
          "actions": [
            {
              "label": "Cup your ear",
              "reveal": "That little croak comes from the far bank.",
              "icon": "listen",
              "target": [
                47,
                50
              ]
            },
            {
              "label": "Check Stone's hand",
              "reveal": "His palm is as wide as a little raft.",
              "icon": "look",
              "target": [
                15,
                64
              ]
            }
          ]
        }
      },
      {
        "id": "p09_toadling_calls",
        "text": [
          "The frog climbs onto a log.",
          "\"CROAK!\"",
          "Small croaks answer from the reeds."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p09_toadling_calls.webp?v=86fdbbe569b1",
        "imageAlt": "The frog calls from a log on the near bank. Several small green frog faces peer from reeds on the opposite bank. Pip and Stone listen quietly.",
        "audioUrl": "/audio/production/en-US/story_page/the-frog-climbs-onto-a-log-croak-small-croaks-answer-from-the-reeds-281d702664.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "frog",
          "reeds"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p11_toadling_answer"
          }
        ]
      },
      {
        "id": "p11_toadling_answer",
        "text": [
          "The reeds part.",
          "The frog’s family hops onto the log.",
          "Pip and Stone make room."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p11_toadling_answer.webp?v=6f9e395e3d29",
        "imageAlt": "The frog’s family has crossed the narrow shallows and joins it on the near-bank log. Pip steps back and Stone moves his huge hand aside, leaving the reunited frogs together.",
        "audioUrl": "/audio/production/en-US/story_page/the-reeds-part-the-frog-s-family-hops-onto-the-log-pip-and-stone-make-ro-59b9db23f9.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "pip",
          "stone",
          "reeds",
          "family"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "Could Stone carry the frog across?",
        "endingTitle": "The Log Reunion"
      },
      {
        "id": "p08_search_family",
        "text": [
          "Stone lifts the frog in one palm.",
          "He steps across the shallow water.",
          "Pip walks along the bank."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p08_search_family.webp?v=027d783ea223",
        "imageAlt": "Stone stands in ankle-deep water with the tiny frog resting in one open palm, taking a long step toward the far bank. Pip follows on the firm bank.",
        "audioUrl": "/audio/production/en-US/story_page/stone-lifts-the-frog-in-one-palm-he-steps-across-the-shallow-water-pip-w-ad7cbfd6ed.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pip",
          "stone",
          "frog",
          "water"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p10_family_found"
          }
        ]
      },
      {
        "id": "p10_family_found",
        "text": [
          "The frog leaps onto the far bank.",
          "Its family crowds round.",
          "Stone gives a very small wave."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p10_family_found.webp?v=87235adb5351",
        "imageAlt": "The frog lands among its family on the far bank. Stone, still much taller than Pip, gives a tiny finger-wave beside the shallow water. Pip watches the reunion.",
        "audioUrl": "/audio/production/en-US/story_page/the-frog-leaps-onto-the-far-bank-its-family-crowds-round-stone-gives-a-v-396128d5fb.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "stone",
          "frog",
          "family"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "Could the frog call its family over?",
        "endingTitle": "Stone's Tiny Wave"
      }
    ],
    "shortTitle": "The Loud Thing",
    "childSynopsis": "That croak shook the whole oak!",
    "hook": "A croak shakes Hollow Oak. What in the marsh made that sound?",
    "readingSupport": "Listen together or read with an adult; independent reading depends on the child’s taught words and reading experience.",
    "coverImageAlt": "A tiny voice makes a very big noise.",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "mw_ra_c_02_fern_wren_walking_garden",
    "title": "Fern and Wren: The Walking Garden",
    "level": "C",
    "ageRange": "Ages 5-6",
    "adventureType": "Reading Adventure",
    "skillFocus": "Reading cause and effect; following a stated potion rule and a chosen retrieval method",
    "cycleFocus": "guided_reading_level_c_story_choice",
    "series": "Moonwood Tales",
    "characters": [
      "Fern",
      "Wren"
    ],
    "location": "Moonwood - Fern's garden, Hollow Oak, Crystal Stream",
    "targetWords": [
      "Fern",
      "Wren",
      "plant",
      "pot",
      "pots",
      "purple",
      "green",
      "water",
      "feet",
      "gate",
      "drop"
    ],
    "highFrequencyWords": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "hfw": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "mediaFolder": "fern-wren-walking-garden",
    "sentenceFrame": "",
    "genuineFailurePageId": "p05_too_late",
    "coverImageUrl": "/images/story-quests/covers/walking-garden.webp?v=083904a854cb",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "Fern’s little plant droops in its pot.",
          "Wren carries two bottles.",
          "\"My green potion helps leaves,\" she says."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p01_start.webp?v=972ad262989a",
        "imageAlt": "Fern points to a drooping two-leaf seedling in a small terracotta pot. Wren arrives carrying one green potion bottle and one purple bottle; an empty cauldron and closed book sit nearby.",
        "audioUrl": "/audio/production/en-US/story_page/fern-s-little-plant-droops-in-its-pot-wren-carries-two-bottles-my-green-500b65aec7.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "wren",
          "plant",
          "pot",
          "green"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_recipe"
          }
        ]
      },
      {
        "id": "p02_recipe",
        "text": [
          "\"Purple drops grow feet.",
          "Water washes them away,\" reads Fern.",
          "Wren reaches for the green bottle."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p02_recipe.webp?v=7fc48496199d",
        "imageAlt": "Fern reads an open recipe book showing purple drops making feet beneath a pot and blue water washing those feet away. Wren reaches toward the green bottle; the purple bottle stands beside her sleeve.",
        "audioUrl": "/audio/production/en-US/story_page/purple-drops-grow-feet-water-washes-them-away-reads-fern-wren-reaches-fo-ada643110b.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fern",
          "wren",
          "purple",
          "green",
          "water",
          "feet"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_pour_potion"
          }
        ],
        "play": {
          "prompt": "Try Fern's picture recipe.",
          "actions": [
            {
              "label": "Test a purple drop",
              "reveal": "In the book, two root feet pop out of a pot. Pit-pat!",
              "icon": "touch",
              "target": [
                41,
                38
              ]
            },
            {
              "label": "Test a water drop",
              "reveal": "In the book, the feet tuck back inside the pot.",
              "icon": "touch",
              "target": [
                49,
                39
              ]
            }
          ]
        }
      },
      {
        "id": "p03_pour_potion",
        "text": [
          "Wren reaches past the green bottle.",
          "Her sleeve tips the purple one.",
          "Potion splashes from pot to pot."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p03_pour_potion.webp?v=42dfeafae182",
        "imageAlt": "Wren’s loose sleeve knocks over the purple bottle as she reaches toward the green one. A connected purple splash runs into the row of terracotta pots, including the small drooping seedling.",
        "audioUrl": "/audio/production/en-US/story_page/wren-reaches-past-the-green-bottle-her-sleeve-tips-the-purple-one-potion-c71d5c24dc.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "wren",
          "pot",
          "purple",
          "green"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_all_walk"
          }
        ]
      },
      {
        "id": "p04_all_walk",
        "text": [
          "Roots poke out beneath the pots.",
          "Pit-pat! The pots march through the gate.",
          "\"Those are not leaves!\" says Wren."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p04_all_walk.webp?v=7295717a62ff",
        "imageAlt": "The same three terracotta pots march through the open garden gate on pairs of little root-feet. Wren looks from the spilled purple bottle to the departing pots; Fern turns toward the gate.",
        "audioUrl": "/audio/production/en-US/story_page/roots-poke-out-beneath-the-pots-pit-pat-the-pots-march-through-the-gate-517838bbda.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "wren",
          "pots",
          "gate"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_too_late"
          }
        ]
      },
      {
        "id": "p05_too_late",
        "text": [
          "Wren grabs for the smallest pot.",
          "It steps over her hands.",
          "Fern hums. Two pots turn."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p05_too_late.webp?v=7f57e223b8b6",
        "imageAlt": "Wren kneels reaching for the smallest walking pot, which steps over her open hands. Fern hums beside her; the other two pots turn toward Fern, responding to the sound.",
        "audioUrl": "/audio/production/en-US/story_page/wren-grabs-for-the-smallest-pot-it-steps-over-her-hands-fern-hums-two-po-566c15ea63.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they bring the pots home?",
        "skillTags": [
          "fern",
          "wren",
          "pot",
          "pots"
        ],
        "choices": [
          {
            "label": "Follow the small pot",
            "nextPageId": "p04_small_plant"
          },
          {
            "label": "Sing to the pots",
            "nextPageId": "p07_sing_softly"
          }
        ],
        "play": {
          "prompt": "Watch the runaway pots.",
          "actions": [
            {
              "label": "Follow their feet",
              "reveal": "The little pot can step right over Wren's hands.",
              "icon": "look",
              "target": [
                52,
                81
              ]
            },
            {
              "label": "Hum with Fern",
              "reveal": "Two pots turn toward the tune. They like that beat!",
              "icon": "listen",
              "target": [
                38,
                32
              ]
            }
          ]
        }
      },
      {
        "id": "p04_small_plant",
        "text": [
          "The small pot trots toward a round door.",
          "Wren grabs her empty cauldron.",
          "Fern follows with the other pots."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p04_small_plant.webp?v=2a80f301a437",
        "imageAlt": "The small terracotta sprout pot trots toward a low round woodland door. The other two pots follow it in a line, with Fern and Wren behind; Wren carries the empty cauldron.",
        "audioUrl": "/audio/production/en-US/story_page/the-small-pot-trots-toward-a-round-door-wren-grabs-her-empty-cauldron-fe-a2f7558a9e.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fern",
          "wren",
          "pot",
          "pots"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_tiny_escape"
          }
        ]
      },
      {
        "id": "p05_tiny_escape",
        "text": [
          "The little pot knocks on the door.",
          "Nobody answers.",
          "Wren holds out her empty cauldron."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p05_tiny_escape.webp?v=5a65e48fa87f",
        "imageAlt": "The little pot taps the closed round door with a root-foot. The door stays closed. Wren crouches holding the empty cauldron open at ground level while the other pots queue behind.",
        "audioUrl": "/audio/production/en-US/story_page/the-little-pot-knocks-on-the-door-nobody-answers-wren-holds-out-her-empt-31750af262.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "wren",
          "pot"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_almost_fixed"
          }
        ]
      },
      {
        "id": "p08_almost_fixed",
        "text": [
          "The pots pile into Wren’s empty cauldron.",
          "\"A pot of pots!\" she says.",
          "She carries them back to the garden."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p08_almost_fixed.webp?v=143691d6a3d1",
        "imageAlt": "Wren walks toward the clearly recognisable garden gate carrying her cauldron with all three small terracotta pots nested visibly inside. Fern walks beside her, leaving the closed round door behind.",
        "audioUrl": "/audio/production/en-US/story_page/the-pots-pile-into-wren-s-empty-cauldron-a-pot-of-pots-she-says-she-carr-3b63bd7f10.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pot",
          "pots"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_return_home"
          }
        ]
      },
      {
        "id": "p07_sing_softly",
        "text": [
          "Fern hums a marching tune.",
          "One pot taps a foot.",
          "The other pots turn toward her."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p07_sing_softly.webp?v=f847bb8c6bef",
        "imageAlt": "Fern stands at her established full height and hums. The smallest pot taps one root-foot in rhythm; the other two pots turn to face her while Wren watches.",
        "audioUrl": "/audio/production/en-US/story_page/fern-hums-a-marching-tune-one-pot-taps-a-foot-the-other-pots-turn-toward-0e4488b9a5.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fern",
          "pot",
          "pots"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_tiny_dance"
          }
        ]
      },
      {
        "id": "p08_tiny_dance",
        "text": [
          "Fern steps backward toward the garden.",
          "The pots dance after her.",
          "Wren holds the gate wide."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p08_tiny_dance.webp?v=4d875b7f417c",
        "imageAlt": "Fern walks backward through the garden gate, leading the same three pots in a dancing line. Wren holds the gate open; the empty cauldron remains beside the garden path.",
        "audioUrl": "/audio/production/en-US/story_page/fern-steps-backward-toward-the-garden-the-pots-dance-after-her-wren-hold-0f13180bbf.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fern",
          "wren",
          "pots",
          "gate"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_return_home"
          }
        ]
      },
      {
        "id": "p08_return_home",
        "text": [
          "Fern lines the pots up by a bowl.",
          "\"Time to wash those feet!\" says Wren.",
          "The smallest pot twirls."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p08_return_home.webp?v=f7b276c7a5b2",
        "imageAlt": "All three pots are inside the garden again. Wren fills a broad bowl with water from a jug; Fern stands near the smallest pot as it gives a little twirl.",
        "audioUrl": "/audio/production/en-US/story_page/fern-lines-the-pots-up-by-a-bowl-time-to-wash-those-feet-says-wren-the-s-4d5968123f.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Which feet shall they wash?",
        "skillTags": [
          "fern",
          "wren",
          "pot",
          "pots",
          "feet"
        ],
        "choices": [
          {
            "label": "Wash every pot",
            "nextPageId": "p09_plants_settle"
          },
          {
            "label": "Keep one dancer",
            "nextPageId": "p09_silly_garden"
          }
        ],
        "play": {
          "prompt": "The pots are home. Now what?",
          "actions": [
            {
              "label": "Check the water",
              "reveal": "Plain water can tuck those roots back inside the pots.",
              "icon": "touch",
              "target": [
                65,
                79
              ]
            },
            {
              "label": "Copy the twirl",
              "reveal": "Round and round! The little plant can dance, even with droopy leaves.",
              "icon": "move",
              "target": [
                33,
                79
              ]
            }
          ]
        }
      },
      {
        "id": "p09_plants_settle",
        "text": [
          "Fern washes the purple feet.",
          "The roots slip back inside each pot.",
          "Wren picks up the green bottle."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p09_plants_settle.webp?v=53dac74006fa",
        "imageAlt": "Fern pours a small cup of water over the last purple root-feet as they retract beneath their terracotta pot. All three pots now sit on the ground; Wren holds the green bottle.",
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-the-purple-feet-the-roots-slip-back-inside-each-pot-wren-pic-e7d5bfb5e9.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fern",
          "wren",
          "pot",
          "purple",
          "green",
          "feet"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p10_garden_safe"
          }
        ]
      },
      {
        "id": "p10_garden_safe",
        "text": [
          "Wren adds one green drop.",
          "The small plant lifts its leaves.",
          "\"Leaves!\" says Wren. \"At last!\""
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p10_garden_safe.webp?v=635886b5a25a",
        "imageAlt": "Wren carefully releases one clearly visible green drop onto the same smallest seedling. It has no feet and its two leaves stand upright. Fern watches beside the other resting pots.",
        "audioUrl": "/audio/production/en-US/story_page/wren-adds-one-green-drop-the-small-plant-lifts-its-leaves-leaves-says-wr-066fe234f2.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "wren",
          "plant",
          "green",
          "drop"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "What if you let one pot keep its feet?",
        "endingTitle": "A Still Little Garden"
      },
      {
        "id": "p09_silly_garden",
        "text": [
          "Fern washes the other pots.",
          "The smallest pot twirls beside Wren.",
          "\"Those feet can stay!\" says Fern."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p09_silly_garden.webp?v=877f83d6852a",
        "imageAlt": "Fern washes the broadleaf pot in the blue bowl while the fern pot rests without feet beside it. The smallest pot twirls on two root feet beside Wren, with its leaves still drooping.",
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-the-other-pots-the-smallest-pot-twirls-beside-wren-those-fee-6ea7454e07.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fern",
          "wren",
          "pot",
          "pots",
          "feet"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p12_ending_calm"
          }
        ]
      },
      {
        "id": "p12_ending_calm",
        "text": [
          "Wren gives the dancer one green drop.",
          "Up go the leaves. Pit-pat!",
          "“Leaves and feet!” says Wren."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p12_ending_calm.webp?v=e1f0f321ab8d",
        "imageAlt": "Wren releases one green drop onto the smallest dancing seedling. Its two leaves rise upright while its purple root-feet keep tapping. Fern watches beside the other two washed, resting pots inside the closed garden gate.",
        "audioUrl": "/audio/production/en-US/story_page/wren-gives-the-dancer-one-green-drop-up-go-the-leaves-pit-pat-leaves-and-133463df6a.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "wren",
          "green",
          "feet",
          "drop"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "Can all three pots sit still?",
        "endingTitle": "The Pot That Dances"
      }
    ],
    "shortTitle": "The Walking Garden",
    "childSynopsis": "Wren’s potion gives the flowerpots feet.",
    "hook": "Wren’s potion gives the flowerpots feet.",
    "readingSupport": "Listen together or read with an adult; independent reading depends on the child’s taught words and reading experience.",
    "coverImageAlt": "Wren’s potion gives the flowerpots feet.",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "mw_ra_c_03_luna_burrow_star_shell_door",
    "title": "Luna and Burrow: The Star Shell Door",
    "level": "C",
    "ageRange": "Ages 5-6",
    "adventureType": "Reading Adventure",
    "skillFocus": "Following a map, comparing routes, and seeing how a broken object can still be used",
    "cycleFocus": "guided_reading_level_c_story_choice",
    "series": "Moonwood Tales",
    "characters": [
      "Luna",
      "Burrow"
    ],
    "location": "Moonwood - Hollow Oak, Crystal Stream, old roots, star room",
    "targetWords": [
      "Luna",
      "Burrow",
      "shell",
      "map",
      "door",
      "stars",
      "stream",
      "roots",
      "stone",
      "wing",
      "point",
      "path"
    ],
    "highFrequencyWords": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "hfw": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "mediaFolder": "luna-burrow-star-shell-door",
    "sentenceFrame": "",
    "genuineFailurePageId": "p05_cracked_shell",
    "coverImageUrl": "/images/story-quests/covers/star-shell-door.webp?v=3bcbbd9aa9b4",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "Luna finds a star shell.",
          "A folded map lies beneath it.",
          "\"A star room! Let’s look!\" says Burrow."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p01_start.webp?v=70f9bb4c7efe",
        "imageAlt": "Luna looks at a palm-sized five-point star shell lying beside a folded map under a tree. Burrow unfolds the map and points to a clear drawing of a round door and a room containing stars.",
        "audioUrl": "/audio/production/en-US/story_page/luna-finds-a-star-shell-a-folded-map-lies-beneath-it-a-star-room-let-s-l-0c8b0437cb.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "luna",
          "burrow",
          "shell",
          "map"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_moon_map"
          }
        ]
      },
      {
        "id": "p02_moon_map",
        "text": [
          "Moonlight lights a path on the map.",
          "Burrow traces it toward old roots.",
          "Luna packs the shell."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p02_moon_map.webp?v=c48c21e1d7c5",
        "imageAlt": "Under a full moon, a silver route glows on the same map from the stream to a round door among roots. Burrow traces it. Luna uses her beak and wing to place the star shell into a small satchel.",
        "audioUrl": "/audio/production/en-US/story_page/moonlight-lights-a-path-on-the-map-burrow-traces-it-toward-old-roots-lun-3b37a4eb6c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "luna",
          "burrow",
          "shell",
          "map",
          "roots",
          "path"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_stream_path"
          }
        ]
      },
      {
        "id": "p03_stream_path",
        "text": [
          "The path runs across the stream.",
          "Stones lead to the far bank.",
          "Roots hide a low tunnel."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p03_stream_path.webp?v=20a50db6611c",
        "imageAlt": "Luna and Burrow stand at a narrow stream. Two clearly distinct routes lead to the same root-covered bank: stepping stones across the water and a low opening beneath a large arching root.",
        "audioUrl": "/audio/production/en-US/story_page/the-path-runs-across-the-stream-stones-lead-to-the-far-bank-roots-hide-a-a8bde787f0.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Which way shall they try?",
        "skillTags": [
          "stream",
          "roots",
          "path"
        ],
        "choices": [
          {
            "label": "Cross the stones",
            "nextPageId": "p04_upstream"
          },
          {
            "label": "Dig through the roots",
            "nextPageId": "p04_burrow_digs"
          }
        ],
        "play": {
          "prompt": "Read the stream like a map.",
          "actions": [
            {
              "label": "Trace the stepping stones",
              "reveal": "The stones make a path across the water. Their tops look wet.",
              "icon": "look",
              "target": [
                63,
                66
              ]
            },
            {
              "label": "Peek under roots",
              "reveal": "There is a low gap. Burrow can dig it wider.",
              "icon": "look",
              "target": [
                24,
                34
              ]
            }
          ]
        }
      },
      {
        "id": "p04_upstream",
        "text": [
          "Burrow steps onto a wet stone.",
          "His back foot slips.",
          "Luna holds out one strong wing."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p04_upstream.webp?v=5d55a40a2a43",
        "imageAlt": "Burrow’s rear paw slips on the first broad wet stepping stone. Luna stands on the next stone with one feathered wing extended to him; the banks are close and water shallow.",
        "audioUrl": "/audio/production/en-US/story_page/burrow-steps-onto-a-wet-stone-his-back-foot-slips-luna-holds-out-one-str-0910bbeb09.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How should Burrow get across?",
        "skillTags": [
          "luna",
          "burrow",
          "stone",
          "wing"
        ],
        "choices": [
          {
            "label": "Hold Luna's wing",
            "nextPageId": "p05_cross_stones"
          },
          {
            "label": "Dig from the bank",
            "nextPageId": "p04_burrow_digs"
          }
        ]
      },
      {
        "id": "p05_cross_stones",
        "text": [
          "Burrow holds Luna’s wing and stops wobbling.",
          "They cross to the far bank.",
          "The round door waits among the roots."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p05_cross_stones.webp?v=b5a41074dbf7",
        "imageAlt": "Burrow steadies himself by holding the edge of Luna’s feathered wing as they reach the far bank. A round stone door with an empty star-shaped recess is visible among the roots.",
        "audioUrl": "/audio/production/en-US/story_page/burrow-holds-luna-s-wing-and-stops-wobbling-they-cross-to-the-far-bank-t-da64a4d2c9.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "burrow",
          "door",
          "roots",
          "wing"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_hidden_door"
          }
        ]
      },
      {
        "id": "p04_burrow_digs",
        "text": [
          "Burrow digs under the thick roots.",
          "Luna follows through the tunnel.",
          "His nose bumps a round stone door."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p04_burrow_digs.webp?v=52146bc37708",
        "imageAlt": "Burrow has dug a short tunnel under the roots to the round stone door. His nose gently touches its closed surface; Luna follows behind, wearing the same small satchel.",
        "audioUrl": "/audio/production/en-US/story_page/burrow-digs-under-the-thick-roots-luna-follows-through-the-tunnel-his-no-8bba7809f3.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "luna",
          "burrow",
          "door",
          "roots",
          "stone"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_hidden_door"
          }
        ]
      },
      {
        "id": "p06_hidden_door",
        "text": [
          "A star-shaped hole sits in the door.",
          "Luna unpacks the shell.",
          "Burrow pushes it in upside down."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p06_hidden_door.webp?v=0866aa938f2f",
        "imageAlt": "At the same round stone door, Luna’s open satchel rests beside her. Burrow pushes the five-point star shell upside down against the shallow star-shaped recess; its downward point does not match the recess’s upward point.",
        "audioUrl": "/audio/production/en-US/story_page/a-star-shaped-hole-sits-in-the-door-luna-unpacks-the-shell-burrow-pushes-195cb36b54.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "luna",
          "burrow",
          "shell",
          "door"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_cracked_shell"
          }
        ]
      },
      {
        "id": "p05_cracked_shell",
        "text": [
          "The shell sticks.",
          "Burrow gives it one hard push.",
          "A point snaps off. The door stays shut."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p05_cracked_shell.webp?v=ad27e6470d0c",
        "imageAlt": "Burrow presses the misaligned star shell into the recess. One distinct point has snapped off and lies on the stone below; the larger four-point remainder stays caught against the closed door. Luna watches with natural wings, no hands or spectacles.",
        "audioUrl": "/audio/production/en-US/story_page/the-shell-sticks-burrow-gives-it-one-hard-push-a-point-snaps-off-the-doo-0af4958837.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "burrow",
          "shell",
          "door",
          "point"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_burrow_repairs"
          }
        ]
      },
      {
        "id": "p05_burrow_repairs",
        "text": [
          "Burrow picks up the broken point.",
          "He lays both pieces on the map.",
          "\"They still fit,\" says Luna."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p05_burrow_repairs.webp?v=37ff99525788",
        "imageAlt": "Burrow lays the detached point beside the matching four-point shell remainder on his unfolded map. Together the two pieces outline the original star; Luna points toward the matching door recess with a wing.",
        "audioUrl": "/audio/production/en-US/story_page/burrow-picks-up-the-broken-point-he-lays-both-pieces-on-the-map-they-sti-21d343a82d.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "luna",
          "burrow",
          "map",
          "point"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_door_opens"
          }
        ],
        "play": {
          "prompt": "Look at both shell pieces.",
          "actions": [
            {
              "label": "Match the edges",
              "reveal": "The loose point fits the broken edge. The shell has five points again.",
              "icon": "touch",
              "target": [
                55,
                79
              ]
            },
            {
              "label": "Find the top",
              "reveal": "The point at the top of the door tells Burrow which way to turn the shell.",
              "icon": "look",
              "target": [
                71,
                45
              ]
            }
          ]
        }
      },
      {
        "id": "p07_door_opens",
        "text": [
          "Burrow turns both pieces to fit the hole.",
          "He presses with one paw.",
          "The door swings open."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p07_door_opens.webp?v=ffeb08902a5b",
        "imageAlt": "Burrow has rotated the two star-shell pieces upright, flat and aligned in the matching star recess. He presses with one paw as the round stone door opens to blue stars; Luna watches beside him.",
        "audioUrl": "/audio/production/en-US/story_page/burrow-turns-both-pieces-to-fit-the-hole-he-presses-with-one-paw-the-doo-8ad461366d.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "burrow",
          "door"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_map_inside"
          }
        ]
      },
      {
        "id": "p08_map_inside",
        "text": [
          "Blue stars hang over a stone table.",
          "Two paths shine on the floor.",
          "Burrow sets down the map."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p08_map_inside.webp?v=d5f640b16b9c",
        "imageAlt": "Inside the room, glowing blue star crystals hang over a stone table. Burrow lays his map on the table. A short gold path leads toward a high window; blue star reflections make a second path beside the table.",
        "audioUrl": "/audio/production/en-US/story_page/blue-stars-hang-over-a-stone-table-two-paths-shine-on-the-floor-burrow-s-097ef2701e.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What shall they explore?",
        "skillTags": [
          "burrow",
          "map",
          "stars",
          "stone"
        ],
        "choices": [
          {
            "label": "Follow the gold path",
            "nextPageId": "p09_gold_path"
          },
          {
            "label": "Draw the blue stars",
            "nextPageId": "p10_door_open_ending"
          }
        ],
        "play": {
          "prompt": "Two lights, two ways to look.",
          "actions": [
            {
              "label": "Trace the gold path",
              "reveal": "The gold goes up to a high window. What can you see from there?",
              "icon": "touch",
              "target": [
                83,
                71
              ]
            },
            {
              "label": "Join the blue stars",
              "reveal": "Two bright points sit side by side. They look like a pair of eyes.",
              "icon": "look",
              "target": [
                51,
                23
              ]
            }
          ]
        }
      },
      {
        "id": "p09_gold_path",
        "text": [
          "The gold path leads to a high window.",
          "Moonwood shines beneath them.",
          "\"The paths look like ribbons!\" says Burrow."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p09_gold_path.webp?v=6b907456a660",
        "imageAlt": "Luna and Burrow look through a high window at Moonwood’s treetops, stars and glowing paths below. The gold path is visible behind them inside the stone room; the map remains on the nearby table.",
        "audioUrl": "/audio/production/en-US/story_page/the-gold-path-leads-to-a-high-window-moonwood-shines-beneath-them-the-pa-46928c23c1.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "burrow",
          "path"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "What shape will you find in the stars?",
        "endingTitle": "Moonwood From Above"
      },
      {
        "id": "p10_door_open_ending",
        "text": [
          "Burrow draws the blue stars on his map.",
          "Luna points. Two eyes. Two wings.",
          "“It’s you, Luna!” says Burrow."
        ],
        "imageUrl": "/images/story-quests/moonwood/luna-burrow-star-shell-door/p10_door_open_ending.webp?v=0e3345e5909d",
        "imageAlt": "Burrow draws an owl-shaped arrangement of the room’s blue star crystals in an empty corner of his map. Luna indicates the matching constellation above them with her feathered wing; the door remains open behind them.",
        "audioUrl": "/audio/production/en-US/story_page/burrow-draws-the-blue-stars-on-his-map-luna-points-two-eyes-two-wings-it-49bf6530f7.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "luna",
          "burrow",
          "map",
          "stars"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "Where will the gold path take you?",
        "endingTitle": "An Owl Made of Stars"
      }
    ],
    "shortTitle": "The Star Shell Door",
    "childSynopsis": "A glowing map leads to a locked door.",
    "hook": "A glowing map leads to a locked door.",
    "readingSupport": "Listen together or read with an adult; independent reading depends on the child’s taught words and reading experience.",
    "coverImageAlt": "A glowing map leads to a locked door.",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "mw_ra_c_04_dewdrop_flint_lost_glow",
    "title": "Dewdrop and Flint: The Hidden Glow",
    "level": "C",
    "ageRange": "Ages 5-6",
    "adventureType": "Reading Adventure",
    "skillFocus": "Following visible clues, explaining cause and effect, and adapting a solution to another creature’s needs",
    "cycleFocus": "guided_reading_level_c_story_choice",
    "series": "Moonwood Tales",
    "characters": [
      "Dewdrop",
      "Flint"
    ],
    "location": "Moonwood - Crystal Stream, Deep Dark, glow cave",
    "targetWords": [
      "Flint",
      "Dewdrop",
      "glow",
      "water",
      "stream",
      "path",
      "roots",
      "moss",
      "slab",
      "lantern",
      "cave",
      "gold"
    ],
    "highFrequencyWords": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "hfw": [
      "the",
      "a",
      "and",
      "in",
      "to"
    ],
    "mediaFolder": "dewdrop-flint-lost-glow",
    "sentenceFrame": "",
    "genuineFailurePageId": "p06_lantern_pop",
    "coverImageUrl": "/images/story-quests/covers/hidden-glow.webp?v=918a8fb97692",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "Gold light usually runs through Crystal Stream.",
          "Tonight, the little glow is missing.",
          "Flint cannot see the path."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p01_start.webp?v=731f622c2b19",
        "imageAlt": "At night, Flint lifts his lit lantern beside a faint blue stream and an unlit woodland path. Dewdrop looks toward an empty mossy stream niche; no gold light reaches the path.",
        "audioUrl": "/audio/production/en-US/story_page/gold-light-usually-runs-through-crystal-stream-tonight-the-little-glow-i-94880b6507.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "glow",
          "stream",
          "path",
          "gold"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_water_whisper"
          }
        ]
      },
      {
        "id": "p03_water_whisper",
        "text": [
          "Dewdrop finds a dry stream channel.",
          "\"The glow follows running water,\" she says.",
          "A fallen slab blocks the flow."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p03_water_whisper.webp?v=e82f1004afd8",
        "imageAlt": "Dewdrop kneels touching the dry channel where it branches from the stream. A fallen stone slab visibly blocks that channel; blue water piles on the upstream side while Flint looks along the dry bed.",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-finds-a-dry-stream-channel-the-glow-follows-running-water-she-sa-43d9293c34.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "dewdrop",
          "glow",
          "water",
          "stream",
          "slab"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_deep_dark_edge"
          }
        ]
      },
      {
        "id": "p04_deep_dark_edge",
        "text": [
          "The dry channel runs under the roots.",
          "Flint lifts his lantern.",
          "A gold speck shines on the moss."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p04_deep_dark_edge.webp?v=a094a06418a3",
        "imageAlt": "Flint and Dewdrop stand where the dry channel enters tree roots. His lit lantern reveals two gold specks on the moss. A small dark cave opening is partly concealed farther along the bank.",
        "audioUrl": "/audio/production/en-US/story_page/the-dry-channel-runs-under-the-roots-flint-lifts-his-lantern-a-gold-spec-2d3d122f9c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they find the glow?",
        "skillTags": [
          "flint",
          "roots",
          "moss",
          "lantern",
          "gold"
        ],
        "choices": [
          {
            "label": "Follow the gold specks",
            "nextPageId": "p06_moth_path"
          },
          {
            "label": "Listen with Dewdrop",
            "nextPageId": "p06_quiet_tree"
          }
        ],
        "play": {
          "prompt": "Search the dark bank.",
          "actions": [
            {
              "label": "Lift the lantern",
              "reveal": "One gold speck, then another. They shine along the dry channel.",
              "icon": "move",
              "target": [
                77,
                68
              ]
            },
            {
              "label": "Listen by the roots",
              "reveal": "There is a little hollow under the roots. Dewdrop can listen there.",
              "icon": "listen",
              "target": [
                85,
                55
              ]
            }
          ]
        }
      },
      {
        "id": "p06_moth_path",
        "text": [
          "Gold specks line the dry channel.",
          "Flint follows them to a cave.",
          "A tiny snore comes from inside."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p06_moth_path.webp?v=1c069aeda09a",
        "imageAlt": "Flint follows a short trail of distinct gold specks along the dry channel toward the mossy cave, holding his lit lantern. Dewdrop accompanies him; no moth or unrelated guide appears.",
        "audioUrl": "/audio/production/en-US/story_page/gold-specks-line-the-dry-channel-flint-follows-them-to-a-cave-a-tiny-sno-7f1efa6009.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "cave",
          "gold"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_glow_cave"
          }
        ]
      },
      {
        "id": "p06_quiet_tree",
        "text": [
          "Dewdrop listens beside the roots.",
          "A tiny snore comes from a mossy cave.",
          "She leads Flint to the sound."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p06_quiet_tree.webp?v=aa870b24ec73",
        "imageAlt": "Dewdrop leans close to the roots with a listening gesture and points to the partly hidden cave. Flint follows with his lit lantern along the dry channel; gold specks remain incidental background evidence.",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-listens-beside-the-roots-a-tiny-snore-comes-from-a-mossy-cave-sh-2863945dd7.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "dewdrop",
          "roots",
          "cave"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_glow_cave"
          }
        ]
      },
      {
        "id": "p06_glow_cave",
        "text": [
          "A tiny snore. Dewdrop nods. “That’s our glow.”",
          "It sleeps on the dry moss.",
          "Gold light spills across the empty stream."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p06_glow_cave.webp?v=5e26e9722756",
        "imageAlt": "A small round gold creature sleeps curled on a dry moss mound inside the cave. The empty stream channel reaches the mound. Flint and Dewdrop look in from the entrance; Flint’s lantern is still lit.",
        "audioUrl": "/audio/production/en-US/story_page/a-tiny-snore-dewdrop-nods-that-s-our-glow-it-sleeps-on-the-dry-moss-gold-0937a2a4b2.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "dewdrop",
          "glow",
          "stream",
          "moss",
          "gold"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_glow_sleeps"
          }
        ]
      },
      {
        "id": "p07_glow_sleeps",
        "text": [
          "\"Wake up!\" says Flint.",
          "The glow curls tighter and covers its ears.",
          "Dewdrop lifts a finger to her lips."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p07_glow_sleeps.webp?v=95ab1e703172",
        "imageAlt": "Flint calls toward the glow. The gold creature curls tightly with small paws covering its ears. Dewdrop gives Flint a quiet finger-to-lips signal; the dry channel remains visible.",
        "audioUrl": "/audio/production/en-US/story_page/wake-up-says-flint-the-glow-curls-tighter-and-covers-its-ears-dewdrop-li-c4c2c1f514.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "dewdrop",
          "glow"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_lantern_pop"
          }
        ]
      },
      {
        "id": "p06_lantern_pop",
        "text": [
          "Flint hurries back to the fallen slab.",
          "His boot slips. Splash!",
          "His lantern goes out in the water."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p06_lantern_pop.webp?v=d1cd8f7bd6cb",
        "imageAlt": "Beside the same blocked channel, Flint slips onto his bottom in shallow water. His lantern has splashed into the water and is dark. Dewdrop reaches toward it; the slab still blocks the flow.",
        "audioUrl": "/audio/production/en-US/story_page/flint-hurries-back-to-the-fallen-slab-his-boot-slips-splash-his-lantern-94b5cbc245.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "water",
          "slab",
          "lantern"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_heavy_crystal"
          }
        ]
      },
      {
        "id": "p07_heavy_crystal",
        "text": [
          "Dewdrop lifts out the dark lantern.",
          "Flint sets it down.",
          "He pushes the slab. It will not move."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p07_heavy_crystal.webp?v=420d4cfbd653",
        "imageAlt": "The unlit wet lantern rests on the bank beside Dewdrop. Flint pushes the same fallen slab with both hands, but it remains across the dry channel; one small stone is visible wedged beneath its edge.",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-lifts-out-the-dark-lantern-flint-sets-it-down-he-pushes-the-slab-ebc6f4ad3b.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "dewdrop",
          "slab",
          "lantern"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_team_pull"
          }
        ],
        "play": {
          "prompt": "See what stops the stream.",
          "actions": [
            {
              "label": "Look upstream",
              "reveal": "Water piles up on this side. The slab blocks its way.",
              "icon": "look",
              "target": [
                18,
                46
              ]
            },
            {
              "label": "Search under the edge",
              "reveal": "A small stone sticks out below the big slab. That one might move.",
              "icon": "look",
              "target": [
                72,
                73
              ]
            }
          ]
        }
      },
      {
        "id": "p08_team_pull",
        "text": [
          "Dewdrop spots a loose stone beneath the slab.",
          "Flint pulls it free.",
          "Water rushes through the narrow gap."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p08_team_pull.webp?v=4a1cc30f6d8c",
        "imageAlt": "Dewdrop points to the small wedged stone; Flint pulls it free from under the slab. Blue water begins flowing through the new gap into the channel. His dark lantern stays on the bank.",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-spots-a-loose-stone-beneath-the-slab-flint-pulls-it-free-water-r-949ea3454a.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "dewdrop",
          "water",
          "slab"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_crystal_moves"
          }
        ]
      },
      {
        "id": "p08_crystal_moves",
        "text": [
          "Dewdrop guides water under the slab.",
          "Flint slips a branch beneath it.",
          "He leans down. The slab tips."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p08_crystal_moves.webp?v=3b1009c05f62",
        "imageAlt": "Flint uses a sturdy fallen branch as a lever under the slab while Dewdrop guides a clear flow of water below it. The slab tips to one side, opening the channel. The wet dark lantern remains on the bank.",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-guides-water-under-the-slab-flint-slips-a-branch-beneath-it-he-l-bc63698e2d.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "flint",
          "dewdrop",
          "water",
          "slab"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_glow_wakes"
          }
        ]
      },
      {
        "id": "p07_glow_wakes",
        "text": [
          "Water trickles onto the moss.",
          "The glow opens one bright eye.",
          "It noses along the wet trail."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p07_glow_wakes.webp?v=103d9f7de820",
        "imageAlt": "Back inside the cave, a visible trickle flows down the restored channel onto the moss. The gold creature is awake with one eye open, stretching its nose along the wet trail. Flint and Dewdrop watch quietly; no lantern is carried.",
        "audioUrl": "/audio/production/en-US/story_page/water-trickles-onto-the-moss-the-glow-opens-one-bright-eye-it-noses-alon-930f8f708f.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "glow",
          "water",
          "moss"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_sorry_glow"
          }
        ]
      },
      {
        "id": "p08_sorry_glow",
        "text": [
          "The glow covers its ears beside the waterfall.",
          "A quiet bend lies beyond the rocks.",
          "\"This way?\" says Dewdrop."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p08_sorry_glow.webp?v=1b89bcef28cc",
        "imageAlt": "The awake glow pauses with paws over its ears beside the small splashing waterfall at the channel’s outlet. Dewdrop points toward a calm side bend beyond the rocks. Flint looks at moss beneath the falling water.",
        "audioUrl": "/audio/production/en-US/story_page/the-glow-covers-its-ears-beside-the-waterfall-a-quiet-bend-lies-beyond-t-b787c46ff4.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they make a quieter home?",
        "skillTags": [
          "dewdrop",
          "glow"
        ],
        "choices": [
          {
            "label": "Quiet the falling water",
            "nextPageId": "p10_gentle_ending"
          },
          {
            "label": "Open the quiet bend",
            "nextPageId": "p09_glow_chooses"
          }
        ],
        "play": {
          "prompt": "Try the glow's two spots.",
          "actions": [
            {
              "label": "Test the moss",
              "reveal": "Moss feels soft like a sponge. It could catch those noisy drops.",
              "icon": "touch",
              "target": [
                81,
                71
              ]
            },
            {
              "label": "Listen at the bend",
              "reveal": "The bend is so still. A leaf hangs over it like a roof.",
              "icon": "listen",
              "target": [
                11,
                58
              ]
            }
          ]
        }
      },
      {
        "id": "p10_gentle_ending",
        "text": [
          "Flint puts moss beneath the falling water.",
          "The glow slips into the quiet pool.",
          "Gold light fills the path."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p10_gentle_ending.webp?v=2cde0a267dc4",
        "imageAlt": "Flint places a thick moss cushion where the small waterfall lands, visibly softening the splash. The gold creature curls in the now-quiet pool. Gold light travels along the water to illuminate the previously dark path; Dewdrop watches.",
        "audioUrl": "/audio/production/en-US/story_page/flint-puts-moss-beneath-the-falling-water-the-glow-slips-into-the-quiet-71769b3a32.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "flint",
          "glow",
          "water",
          "path",
          "moss",
          "gold"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "Where else could the glow make a home?",
        "endingTitle": "The Soft Splash"
      },
      {
        "id": "p09_glow_chooses",
        "text": [
          "Dewdrop sends water round the quiet bend.",
          "The glow follows beneath a leaf.",
          "Gold light fills the path."
        ],
        "imageUrl": "/images/story-quests/moonwood/dewdrop-flint-lost-glow/p09_glow_chooses.webp?v=50594949cd5c",
        "imageAlt": "Dewdrop opens a small clear channel around the quiet bend. The gold creature follows the flowing water into a sheltered pool beneath a leaf, and gold light reaches the same previously dark path. Flint crouches quietly beside her, without the lantern.",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-sends-water-round-the-quiet-bend-the-glow-follows-beneath-a-leaf-9bfe1b3c83.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Read again or finish?",
        "skillTags": [
          "dewdrop",
          "glow",
          "water",
          "path",
          "gold"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "replayPrompt": "Could you quiet the waterfall itself?",
        "endingTitle": "A Leaf Overhead"
      }
    ],
    "shortTitle": "The Hidden Glow",
    "childSynopsis": "Find the missing glow in the dark.",
    "hook": "The paths are dark. Where is the little glow?",
    "readingSupport": "Listen together or read with an adult; independent reading depends on the child’s taught words and reading experience.",
    "coverImageAlt": "The paths are dark. Where is the little glow?",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "dp_ra_b_01_chompy_big_lunch_hunt",
    "title": "Chompy’s Picnic",
    "level": "B",
    "ageRange": "Ages 5-6",
    "adventureType": "Dino Pals Reading Adventure",
    "skillFocus": "Reading connected actions about offering, choosing and sharing food.",
    "cycleFocus": "guided_reading_level_b_story_choice",
    "series": "Dino Pals",
    "characters": [
      "Chompy",
      "Sunny",
      "Grumpy",
      "Bouncy"
    ],
    "location": "Sunny Hollow - Cozy Cave, Berry Bush Corner, Big Flat Rock, Muddy Puddle Pool, Long Meadow",
    "targetWords": [
      "Chompy",
      "Sunny",
      "Grumpy",
      "Bouncy",
      "berries",
      "berry",
      "leaf",
      "basket",
      "melon",
      "leaves",
      "picnic",
      "food",
      "fruit",
      "bowl",
      "rock",
      "four"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "I",
      "and",
      "on",
      "it",
      "his",
      "to",
      "says",
      "with",
      "for"
    ],
    "hfw": [
      "a",
      "the",
      "I",
      "and",
      "on",
      "it",
      "his",
      "to",
      "says",
      "with",
      "for"
    ],
    "mediaFolder": "chompy-lunch-hunt",
    "sentenceFrame": "Connected present-tense action; repeated concrete words change meaning with the route.",
    "genuineFailurePageId": "p04_grumpy_berries",
    "coverImageUrl": "/images/story-quests/covers/chompy-picnic.webp?v=b55220a4e394",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p01_start.webp?v=5736d4e0bd4b",
        "audioUrl": "/audio/production/en-US/story_page/chompy-plans-a-big-picnic-his-tummy-gives-a-rumble-2823ff7b68.mp3",
        "text": [
          "Chompy plans a big picnic.",
          "His tummy gives a rumble."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_berries"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy sits by Cozy Cave with one hand on his rumbling tummy; a berry bush grows outside.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "picnic"
        ]
      },
      {
        "id": "p02_berries",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p02_berries.webp?v=a851004dc49c",
        "audioUrl": "/audio/production/en-US/story_page/chompy-picks-red-and-purple-berries-he-piles-them-on-a-leaf-ba2db1d593.mp3",
        "text": [
          "Chompy picks red and purple berries.",
          "He piles them on a leaf."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_save_berries"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy puts red and purple berries onto a broad leaf beside the berry bush.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "berries",
          "leaf"
        ]
      },
      {
        "id": "p03_save_berries",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p03_save_berries.webp?v=1e0019c12800",
        "audioUrl": "/audio/production/en-US/story_page/chompy-fills-a-leaf-basket-who-wants-a-picnic-he-calls-458aab7d0a.mp3",
        "text": [
          "Chompy fills a leaf basket.",
          "\"Who wants a picnic?\" he calls."
        ],
        "choices": [
          {
            "label": "Visit Grumpy",
            "nextPageId": "p04_grumpy_berries"
          },
          {
            "label": "Find Sunny",
            "nextPageId": "p04_sunny_shares"
          }
        ],
        "choicePrompt": "Who can Chompy invite?",
        "imageAlt": "Chompy puts the picked berries into a green leaf basket.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "leaf",
          "basket",
          "picnic"
        ],
        "play": {
          "prompt": "Who might eat with Chompy?",
          "actions": [
            {
              "label": "Pick a berry",
              "reveal": "This purple berry is ripe. Will Grumpy want a taste?",
              "icon": "touch",
              "target": [
                52,
                56
              ]
            },
            {
              "label": "Check the basket",
              "reveal": "It is full of berries. Sunny might bring a different fruit.",
              "icon": "look",
              "target": [
                62,
                85
              ]
            }
          ]
        }
      },
      {
        "id": "p04_grumpy_berries",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p04_grumpy_berries.webp?v=8f64e8fb1a6f",
        "audioUrl": "/audio/production/en-US/story_page/chompy-holds-out-a-purple-berry-grumpy-turns-his-head-away-5d68cba169.mp3",
        "text": [
          "Chompy holds out a purple berry.",
          "Grumpy turns his head away."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_grumpy_tiny_smile"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy offers one purple berry; Grumpy gently turns his head away.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "grumpy",
          "berry"
        ]
      },
      {
        "id": "p05_grumpy_tiny_smile",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p05_grumpy_tiny_smile.webp?v=86d25b98427d",
        "audioUrl": "/audio/production/en-US/story_page/no-berries-for-me-says-grumpy-i-want-melon-and-lots-of-leaves-0aa1e2e6ba.mp3",
        "text": [
          "“No berries for me,” says Grumpy.",
          "“I want melon. And lots of leaves!”"
        ],
        "choices": [
          {
            "label": "Wait for leaves",
            "nextPageId": "p06_grumpy_full"
          },
          {
            "label": "Find Sunny's melon",
            "nextPageId": "p04_sunny_shares"
          }
        ],
        "choicePrompt": "How can Chompy help with lunch?",
        "imageAlt": "Grumpy turns from the berry and points towards broad edible leaves beside the path.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "berries",
          "melon",
          "leaves"
        ]
      },
      {
        "id": "p06_grumpy_full",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p06_grumpy_full.webp?v=14b1e52a8db5",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-picks-some-fresh-green-leaves-chompy-calls-sunny-for-some-melon-5646260690.mp3",
        "text": [
          "Grumpy picks some fresh green leaves.",
          "Chompy calls Sunny for some melon."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_ask_sunny"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy gathers broad green leaves as Chompy calls towards Sunny near Cozy Cave.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "sunny",
          "grumpy",
          "melon",
          "leaves"
        ]
      },
      {
        "id": "p03_ask_sunny",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p03_ask_sunny.webp?v=86b0e807579f",
        "audioUrl": "/audio/production/en-US/story_page/sunny-brings-melon-slices-to-the-rock-chompy-brings-his-berry-basket-06168350c8.mp3",
        "text": [
          "Sunny brings melon slices to the rock.",
          "Chompy brings his berry basket."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_big_flat_rock"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny brings melon slices on a leaf plate, Chompy carries his berry basket, and Grumpy follows with leaves to Big Flat Rock.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "sunny",
          "berry",
          "basket",
          "melon",
          "rock"
        ]
      },
      {
        "id": "p05_big_flat_rock",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p05_big_flat_rock.webp?v=6092428929cf",
        "audioUrl": "/audio/production/en-US/story_page/sunny-sets-out-the-melon-slices-grumpy-adds-his-green-leaves-3ef96fb86a.mp3",
        "text": [
          "Sunny sets out the melon slices.",
          "Grumpy adds his green leaves."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_everyone_eats"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny places melon slices on Big Flat Rock; Grumpy puts down his leaves and Chompy sets down the berry basket.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "grumpy",
          "melon",
          "leaves"
        ],
        "play": {
          "prompt": "Help set out lunch.",
          "actions": [
            {
              "label": "Set out melon",
              "reveal": "Grumpy can have a slice all to himself.",
              "icon": "help",
              "target": [
                49,
                67
              ]
            },
            {
              "label": "Make a leaf plate",
              "reveal": "A broad leaf can hold a little of each food.",
              "icon": "help",
              "target": [
                63,
                68
              ]
            }
          ]
        }
      },
      {
        "id": "p06_everyone_eats",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p06_everyone_eats.webp?v=af13ff4431c1",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-joins-them-at-big-flat-rock-chompy-fills-four-leaf-plates-a9caef1462.mp3",
        "text": [
          "Bouncy joins them at Big Flat Rock.",
          "Chompy fills four leaf plates."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_thank_you_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy joins Chompy, Sunny and Grumpy at the picnic rock; Chompy puts different foods on four leaf plates.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "bouncy",
          "leaf",
          "rock",
          "four"
        ]
      },
      {
        "id": "p08_thank_you_ending",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p08_thank_you_ending.webp?v=7fd130d148cc",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-bites-the-melon-chompy-munches-berries-no-more-rumbles-6913218a15.mp3",
        "text": [
          "Grumpy bites the melon. Chompy munches berries.",
          "No more rumbles!"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Grumpy eats melon while Chompy, Sunny and Bouncy enjoy their own picnic plates.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "grumpy",
          "berries",
          "melon"
        ],
        "replayPrompt": "What if you take the berries straight to Sunny?",
        "endingTitle": "Grumpy's Melon Slice"
      },
      {
        "id": "p04_sunny_shares",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p04_sunny_shares.webp?v=5137f6361d19",
        "audioUrl": "/audio/production/en-US/story_page/sunny-brings-fruit-to-the-rock-melon-slices-chompy-sets-down-his-berry-b-33c56086de.mp3",
        "text": [
          "Sunny brings fruit to the rock. Melon slices!",
          "Chompy sets down his berry basket."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_bouncy_lunch"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny holds out a leaf plate of melon slices. Chompy sets his basket of berries on the flat rock.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "sunny",
          "berry",
          "basket",
          "melon",
          "fruit",
          "rock"
        ]
      },
      {
        "id": "p06_bouncy_lunch",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p06_bouncy_lunch.webp?v=905fa5e1bde0",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-lands-beside-the-picnic-rock-his-spring-bumps-the-berry-basket-678a80b893.mp3",
        "text": [
          "Bouncy lands beside the picnic rock.",
          "His spring bumps the berry basket."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_berry_rain"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy’s spring bumps the leaf basket on the rock; Chompy reaches towards it and Sunny watches.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "berry",
          "basket",
          "picnic",
          "rock"
        ]
      },
      {
        "id": "p07_berry_rain",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p07_berry_rain.webp?v=2a2f21995b6e",
        "audioUrl": "/audio/production/en-US/story_page/the-basket-tips-berries-roll-everywhere-bouncy-stops-bouncing-2c9351c0c7.mp3",
        "text": [
          "The basket tips. Berries roll everywhere!",
          "Bouncy stops bouncing."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_berry_mess_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "The same leaf basket tips off the picnic rock; berries spill and Bouncy plants both springs.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "berries",
          "basket"
        ],
        "play": {
          "prompt": "Berries on the loose!",
          "actions": [
            {
              "label": "Follow a berry",
              "reveal": "It rolls right off the rock. Now it needs a wash!",
              "icon": "move",
              "target": [
                66,
                81
              ]
            },
            {
              "label": "Signal to Bouncy",
              "reveal": "Both springs are still. Now Bouncy can help pick up berries.",
              "icon": "help",
              "target": [
                84,
                70
              ]
            }
          ]
        }
      },
      {
        "id": "p08_berry_mess_ending",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p08_berry_mess_ending.webp?v=a6d2feaf1004",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-gathers-the-berries-chompy-washes-them-sunny-guards-the-picnic-fo-f23b06b0f8.mp3",
        "text": [
          "Bouncy gathers the berries. Chompy washes them.",
          "Sunny guards the picnic food."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_leaf_hat"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy gathers the spilled berries, Chompy rinses them beside the rock, and Sunny protects the other picnic food.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "sunny",
          "bouncy",
          "berries",
          "picnic",
          "food"
        ]
      },
      {
        "id": "p07_leaf_hat",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p07_leaf_hat.webp?v=49daed587911",
        "audioUrl": "/audio/production/en-US/story_page/sunny-folds-a-broad-leaf-into-a-bowl-chompy-fills-it-with-clean-berries-ca99c504c6.mp3",
        "text": [
          "Sunny folds a broad leaf into a bowl.",
          "Chompy fills it with clean berries."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_cave_door"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny folds a broad green serving bowl while Chompy fills it with the washed berries.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "sunny",
          "berries",
          "leaf",
          "bowl"
        ]
      },
      {
        "id": "p02_cave_door",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p02_cave_door.webp?v=62ded10efe9f",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-brings-leaves-to-the-picnic-bouncy-sets-out-four-leaf-plates-0e193ca88a.mp3",
        "text": [
          "Grumpy brings leaves to the picnic.",
          "Bouncy sets out four leaf plates."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_leaf_hat_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy arrives with leaves; Bouncy sets four leaf plates on the rock beside Sunny’s fruit and Chompy’s berry bowl.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "bouncy",
          "leaf",
          "leaves",
          "picnic",
          "four"
        ]
      },
      {
        "id": "p08_leaf_hat_ending",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p08_leaf_hat_ending.webp?v=045ab52a5e58",
        "audioUrl": "/audio/production/en-US/story_page/chompy-passes-the-bowl-round-the-rock-four-friends-tuck-into-lunch-75f5d20f66.mp3",
        "text": [
          "Chompy passes the bowl round the rock.",
          "Four friends tuck into lunch."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Chompy passes the berry bowl; Sunny, Grumpy and Bouncy eat different foods from four leaf plates.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "bowl",
          "rock",
          "four"
        ],
        "replayPrompt": "Can you set the table with Grumpy?",
        "endingTitle": "The Berries Bounce Back"
      }
    ],
    "shortTitle": "Chompy’s Picnic",
    "childSynopsis": "Will everyone find a favourite picnic food?",
    "hook": "Will everyone find a favourite picnic food?",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "dp_ra_b_02_sunnys_rainy_day_rescue",
    "title": "Sunny’s Rainy Rescue",
    "level": "B",
    "ageRange": "Ages 5-6",
    "adventureType": "Dino Pals Reading Adventure",
    "skillFocus": "Reading wet/dry contrasts and following a shelter problem through cause and repair.",
    "cycleFocus": "guided_reading_level_b_story_choice",
    "series": "Dino Pals",
    "characters": [
      "Sunny",
      "Grumpy",
      "Dozy"
    ],
    "location": "Sunny Hollow - Muddy Puddle Pool, Big Flat Rock, Cozy Cave, Fernwood forest",
    "targetWords": [
      "Sunny",
      "Grumpy",
      "Dozy",
      "rain",
      "wet",
      "dry",
      "pillow",
      "leaf",
      "leaves",
      "cave",
      "rock",
      "boat",
      "drip",
      "sun"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "and",
      "in",
      "on",
      "it",
      "his",
      "is",
      "says",
      "for"
    ],
    "hfw": [
      "a",
      "the",
      "and",
      "in",
      "on",
      "it",
      "his",
      "is",
      "says",
      "for"
    ],
    "mediaFolder": "sunny-rainy-rescue",
    "sentenceFrame": "Connected present-tense action; repeated concrete words change meaning with the route.",
    "genuineFailurePageId": "p03_dry_rock",
    "coverImageUrl": "/images/story-quests/covers/sunny-rainy-rescue.webp?v=10eefe1431e8",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p01_start.webp?v=e3c45d004217",
        "audioUrl": "/audio/production/en-US/story_page/rain-grumpy-and-sunny-look-for-shelter-dozy-hugs-his-dripping-pillow-5ccf3d0d23.mp3",
        "text": [
          "Rain! Grumpy and Sunny look for shelter.",
          "Dozy hugs his dripping pillow."
        ],
        "choices": [
          {
            "label": "Try the rock",
            "nextPageId": "p02_grumpy"
          },
          {
            "label": "Try the cave",
            "nextPageId": "p02_dozy"
          }
        ],
        "choicePrompt": "Where can they get dry?",
        "imageAlt": "Sunny stands beside wet Grumpy and Dozy in the rain; Dozy hugs his blue star-pattern pillow.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "grumpy",
          "dozy",
          "rain",
          "pillow"
        ],
        "play": {
          "prompt": "Help Sunny find a dry spot.",
          "actions": [
            {
              "label": "Check the pillow",
              "reveal": "Dozy holds it close, but it is soaked.",
              "icon": "look",
              "target": [
                73,
                70
              ]
            },
            {
              "label": "Watch the rain",
              "reveal": "It runs right down Grumpy's back. He needs a roof.",
              "icon": "look",
              "target": [
                55,
                35
              ]
            }
          ]
        }
      },
      {
        "id": "p02_grumpy",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p02_grumpy.webp?v=ece77dd6d10d",
        "audioUrl": "/audio/production/en-US/story_page/rain-drips-off-grumpy-s-back-even-my-tail-is-wet-he-says-79773faa96.mp3",
        "text": [
          "Rain drips off Grumpy’s back.",
          "“Even my tail is wet,” he says."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_dry_rock"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Rain drips from Grumpy’s back and club tail as he stands by Sunny.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "rain",
          "wet"
        ]
      },
      {
        "id": "p03_dry_rock",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p03_dry_rock.webp?v=62d0946832ce",
        "audioUrl": "/audio/production/en-US/story_page/sunny-looks-behind-the-big-rock-rain-splashes-down-both-sides-caa97f66c2.mp3",
        "text": [
          "Sunny looks behind the big rock.",
          "Rain splashes down both sides."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_puddle"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny and Grumpy look around an exposed wet rock; Dozy follows with his pillow.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "rain",
          "rock"
        ]
      },
      {
        "id": "p03_puddle",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p03_puddle.webp?v=cf803fb281fa",
        "audioUrl": "/audio/production/en-US/story_page/sunny-spots-a-broad-green-leaf-it-cannot-cover-all-three-friends-5a21cce5c7.mp3",
        "text": [
          "Sunny spots a broad green leaf.",
          "It cannot cover all three friends."
        ],
        "choices": [
          {
            "label": "Wring out the pillow",
            "nextPageId": "p03_cozy_cave"
          },
          {
            "label": "Huddle in the cave",
            "nextPageId": "p04_cave_grumpy"
          }
        ],
        "choicePrompt": "How can Sunny get them dry?",
        "imageAlt": "Sunny, Grumpy and Dozy look at a broad leaf on the wet ground; it is too small to cover all three.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "leaf"
        ]
      },
      {
        "id": "p02_dozy",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p02_dozy.webp?v=209a2fea10e7",
        "audioUrl": "/audio/production/en-US/story_page/my-pillow-drips-says-dozy-his-chin-drips-too-d2de2b8d31.mp3",
        "text": [
          "“My pillow drips,” says Dozy.",
          "His chin drips too."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_cozy_cave"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Dozy hugs his soaked star-pattern pillow; drops fall from the pillow and his chin.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "dozy",
          "pillow"
        ]
      },
      {
        "id": "p03_cozy_cave",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p03_cozy_cave.webp?v=67d5b3576b63",
        "audioUrl": "/audio/production/en-US/story_page/sunny-squeezes-water-from-the-pillow-a-little-stream-runs-out-a75f6113e4.mp3",
        "text": [
          "Sunny squeezes water from the pillow.",
          "A little stream runs out."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_cave_grumpy"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny squeezes Dozy’s wet pillow in Cozy Cave; Dozy and Grumpy watch water drip onto the cave floor.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "pillow"
        ]
      },
      {
        "id": "p04_cave_grumpy",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p04_cave_grumpy.webp?v=c602c19e19ee",
        "audioUrl": "/audio/production/en-US/story_page/three-friends-huddle-in-cozy-cave-drip-a-roof-crack-leaks-onto-dozy-s-pi-3c217fb2b8.mp3",
        "text": [
          "Three friends huddle in Cozy Cave.",
          "Drip! A roof crack leaks onto Dozy's pillow."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_leaf_roof"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny, Grumpy and Dozy shelter in the cave; a roof crack drips onto their resting spot.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "rain",
          "cave",
          "drip"
        ],
        "play": {
          "prompt": "Find the leak.",
          "actions": [
            {
              "label": "Track a drop",
              "reveal": "Drip! It falls through a crack in the roof.",
              "icon": "look",
              "target": [
                52,
                26
              ]
            },
            {
              "label": "Check the cave mouth",
              "reveal": "The rain stays outside the cave. The water here comes from above.",
              "icon": "look",
              "target": [
                19,
                36
              ]
            }
          ]
        }
      },
      {
        "id": "p05_leaf_roof",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p05_leaf_roof.webp?v=ad6b89d75924",
        "audioUrl": "/audio/production/en-US/story_page/sunny-tucks-broad-leaves-over-the-crack-the-drips-slow-down-cf818d8686.mp3",
        "text": [
          "Sunny tucks broad leaves over the crack.",
          "The drips slow down."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_grumpy_dry"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "At the low cave roof Sunny overlaps broad leaves over the crack; the others watch from the entrance.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "leaves"
        ]
      },
      {
        "id": "p06_grumpy_dry",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p06_grumpy_dry.webp?v=2f179e2152dd",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-presses-the-last-leaf-flat-no-more-drips-456569f6cf.mp3",
        "text": [
          "Grumpy presses the last leaf flat.",
          "No more drips!"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_dozy_dry"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy presses down the last roof leaf with a front foot; the cave below is no longer dripping.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "leaf"
        ]
      },
      {
        "id": "p06_dozy_dry",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p06_dozy_dry.webp?v=cc8552b86469",
        "audioUrl": "/audio/production/en-US/story_page/sunny-spreads-the-pillow-on-dry-moss-dozy-curls-beside-it-fb993c3478.mp3",
        "text": [
          "Sunny spreads the pillow on dry moss.",
          "Dozy curls beside it."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_grumpy_smile"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny spreads the damp blue pillow on moss in the dry cave; Dozy curls beside it and Grumpy rests nearby.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "dozy",
          "dry",
          "pillow"
        ]
      },
      {
        "id": "p06_grumpy_smile",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p06_grumpy_smile.webp?v=347a89b8e7fd",
        "audioUrl": "/audio/production/en-US/story_page/the-rain-stops-sun-warms-the-cave-dozy-s-pillow-dries-2c85bbe5dc.mp3",
        "text": [
          "The rain stops. Sun warms the cave.",
          "Dozy’s pillow dries."
        ],
        "choices": [
          {
            "label": "Rest in the cave",
            "nextPageId": "p08_quiet_ending"
          },
          {
            "label": "Float a leaf boat",
            "nextPageId": "p07_leaf_boat"
          }
        ],
        "choicePrompt": "How can Sunny enjoy the dry day?",
        "imageAlt": "Sunlight reaches the repaired dry cave; the blue pillow dries on moss beside Dozy while Sunny and Grumpy rest.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "rain",
          "pillow",
          "cave",
          "sun"
        ],
        "play": {
          "prompt": "See what the rain leaves.",
          "actions": [
            {
              "label": "Pat the pillow",
              "reveal": "It is dry at last. Dozy can have his nap.",
              "icon": "touch",
              "target": [
                50,
                76
              ]
            },
            {
              "label": "Look outside",
              "reveal": "There is water outside for a little leaf boat.",
              "icon": "look",
              "target": [
                17,
                53
              ]
            }
          ]
        }
      },
      {
        "id": "p08_quiet_ending",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p08_quiet_ending.webp?v=bace8b12d9d0",
        "audioUrl": "/audio/production/en-US/story_page/dozy-rests-on-his-dry-pillow-sunny-and-grumpy-stretch-out-beside-him-b9dce28039.mp3",
        "text": [
          "Dozy rests on his dry pillow.",
          "Sunny and Grumpy stretch out beside him."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "All three friends rest in the dry leaf-roofed cave; Dozy sleeps on his blue pillow.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "grumpy",
          "dozy",
          "dry",
          "pillow"
        ],
        "replayPrompt": "What can Sunny do with a leaf outside?",
        "endingTitle": "Three in the Dry"
      },
      {
        "id": "p07_leaf_boat",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p07_leaf_boat.webp?v=102000989d4d",
        "audioUrl": "/audio/production/en-US/story_page/dozy-naps-sunny-folds-a-leaf-boat-grumpy-gives-it-a-push-f6bed12b9e.mp3",
        "text": [
          "Dozy naps. Sunny folds a leaf boat.",
          "Grumpy gives it a push."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_grumpy_laugh_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Outside the cave Sunny and Grumpy float a green leaf boat; Dozy naps inside on his dry pillow.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "sunny",
          "grumpy",
          "dozy",
          "leaf",
          "boat"
        ]
      },
      {
        "id": "p08_grumpy_laugh_ending",
        "imageUrl": "/images/story-quests/dino-pals/sunny-rainy-rescue/p08_grumpy_laugh_ending.webp?v=448359729494",
        "audioUrl": "/audio/production/en-US/story_page/the-boat-bumps-grumpy-s-foot-he-gives-it-one-more-push-6b4f55c761.mp3",
        "text": [
          "The boat bumps Grumpy’s foot.",
          "He gives it one more push."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "The leaf boat nudges Grumpy’s foot; he gently pushes it back towards Sunny while Dozy remains asleep in the cave.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "boat"
        ],
        "replayPrompt": "Stay inside for a quiet nap next time.",
        "endingTitle": "A Boat for Grumpy"
      }
    ],
    "shortTitle": "Sunny’s Rainy Rescue",
    "childSynopsis": "Help Sunny find shelter from the rain.",
    "hook": "Dozy's pillow is getting soaked. Can Sunny find a dry place?",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "dp_ra_b_03_grumpy_almost_good_day",
    "title": "Grumpy Needs a Nap",
    "level": "B",
    "ageRange": "Ages 5-6",
    "adventureType": "Dino Pals Reading Adventure",
    "skillFocus": "Reading requests, physical consequences and repairs in a search for quiet rest.",
    "cycleFocus": "guided_reading_level_b_story_choice",
    "series": "Dino Pals",
    "characters": [
      "Grumpy",
      "Chompy",
      "Sunny",
      "Wiggly",
      "Fancy"
    ],
    "location": "Sunny Hollow - berry bush, stream, stones, sunny path",
    "targetWords": [
      "Grumpy",
      "Chompy",
      "Sunny",
      "Wiggly",
      "Fancy",
      "nap",
      "twig",
      "quiet",
      "stream",
      "tail",
      "stone",
      "stones",
      "tower",
      "shade",
      "fish",
      "wave",
      "path"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "I",
      "in",
      "on",
      "it",
      "his",
      "to",
      "is",
      "says",
      "with",
      "for"
    ],
    "hfw": [
      "a",
      "the",
      "I",
      "in",
      "on",
      "it",
      "his",
      "to",
      "is",
      "says",
      "with",
      "for"
    ],
    "mediaFolder": "grumpy-almost-good-day",
    "sentenceFrame": "Connected present-tense action; repeated concrete words change meaning with the route.",
    "genuineFailurePageId": "p03_list_making",
    "coverImageUrl": "/images/story-quests/covers/grumpy-nap.webp?v=bd6764090c12",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p01_start.webp?v=78236df4b425",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-tries-for-a-quiet-nap-poke-a-twig-jabs-his-side-3e72ae0157.mp3",
        "text": [
          "Grumpy tries for a quiet nap.",
          "Poke! A twig jabs his side."
        ],
        "choices": [
          {
            "label": "Move the twig",
            "nextPageId": "p02_bush"
          },
          {
            "label": "Try the stream",
            "nextPageId": "p02_stream"
          }
        ],
        "choicePrompt": "How can Grumpy get comfy?",
        "imageAlt": "A single twig pokes Grumpy’s side under a shady berry bush.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "nap",
          "twig",
          "quiet"
        ],
        "play": {
          "prompt": "Check Grumpy's nap spot.",
          "actions": [
            {
              "label": "Test the shade",
              "reveal": "The bush makes a cool spot for a nap.",
              "icon": "look",
              "target": [
                72,
                71
              ]
            },
            {
              "label": "Touch the twig",
              "reveal": "Poke! That hard tip is right at Grumpy's side.",
              "icon": "touch",
              "target": [
                31,
                69
              ]
            }
          ]
        }
      },
      {
        "id": "p02_bush",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p02_bush.webp?v=318447a08401",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-shuffles-away-from-the-twig-poke-it-catches-under-his-side-7a7b520d89.mp3",
        "text": [
          "Grumpy shuffles away from the twig.",
          "Poke! It catches under his side."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_list_making"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy shifts under the bush, but the same twig still presses against his side.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "twig"
        ]
      },
      {
        "id": "p03_list_making",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p03_list_making.webp?v=c8abbdd048e7",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-nudges-the-twig-with-his-nose-one-end-is-stuck-under-a-root-f0d2ef0a36.mp3",
        "text": [
          "Grumpy nudges the twig with his nose.",
          "One end is stuck under a root."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_tell_sunny"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy nudges the twig; its far end is wedged beneath a visible bush root.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "twig"
        ]
      },
      {
        "id": "p04_tell_sunny",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p04_tell_sunny.webp?v=0cd344a090a3",
        "audioUrl": "/audio/production/en-US/story_page/sunny-comes-along-the-path-that-twig-won-t-move-says-grumpy-5ce8b06216.mp3",
        "text": [
          "Sunny comes along the path.",
          "“That twig won’t move,” says Grumpy."
        ],
        "choices": [
          {
            "label": "Pull with Sunny",
            "nextPageId": "p05_sunny_helps"
          },
          {
            "label": "Find another spot",
            "nextPageId": "p07_one_thing_done"
          }
        ],
        "choicePrompt": "What can Grumpy try now?",
        "imageAlt": "Sunny arrives by the path; Grumpy points his nose towards the stuck twig.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "sunny",
          "twig",
          "path"
        ],
        "play": {
          "prompt": "Help Grumpy make a plan.",
          "actions": [
            {
              "label": "Check the root",
              "reveal": "The root holds one end of the twig down.",
              "icon": "look",
              "target": [
                14,
                65
              ]
            },
            {
              "label": "Show Sunny the twig",
              "reveal": "Sunny can hold one end. Grumpy can slide out the other.",
              "icon": "help",
              "target": [
                30,
                72
              ]
            }
          ]
        }
      },
      {
        "id": "p05_sunny_helps",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p05_sunny_helps.webp?v=81e7a0bd2bb3",
        "audioUrl": "/audio/production/en-US/story_page/sunny-lifts-the-twig-grumpy-slides-it-past-the-root-847393897d.mp3",
        "text": [
          "Sunny lifts the twig.",
          "Grumpy slides it past the root."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_twig_fixed"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny lifts one end of the twig with a forefoot; Grumpy slides it out from under the root.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "sunny",
          "twig"
        ]
      },
      {
        "id": "p06_twig_fixed",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p06_twig_fixed.webp?v=9d5cb2038e9f",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-pushes-the-twig-off-the-path-then-he-naps-in-the-cool-shade-2bc025d3a8.mp3",
        "text": [
          "Grumpy pushes the twig off the path.",
          "Then he naps in the cool shade."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "The twig lies safely beside the path; Grumpy sleeps in his cleared shaded spot as Sunny walks away.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "twig",
          "shade",
          "path"
        ],
        "replayPrompt": "Can Grumpy find a quiet spot by the stream?",
        "endingTitle": "No More Pokes"
      },
      {
        "id": "p07_one_thing_done",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p07_one_thing_done.webp?v=272d927fbead",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-walks-past-the-berry-bush-sunny-points-to-a-soft-moss-patch-c93e9fab8e.mp3",
        "text": [
          "Grumpy walks past the berry bush.",
          "Sunny points to a soft moss patch."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_sunny_help_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy walks to a nearby shaded moss patch indicated by Sunny.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "sunny"
        ]
      },
      {
        "id": "p08_sunny_help_ending",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p08_sunny_help_ending.webp?v=8040274e43fc",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-naps-on-the-cool-moss-sunny-rests-farther-down-the-path-1fb5b39e51.mp3",
        "text": [
          "Grumpy naps on the cool moss.",
          "Sunny rests farther down the path."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Grumpy sleeps alone on shaded moss; Sunny rests comfortably farther down the path.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "sunny",
          "path"
        ],
        "replayPrompt": "Can Sunny and Grumpy shift the twig together?",
        "endingTitle": "A Moss Bed"
      },
      {
        "id": "p02_stream",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p02_stream.webp?v=6c5935408dfe",
        "audioUrl": "/audio/production/en-US/story_page/the-stream-splashes-grumpy-s-feet-it-is-no-place-for-a-nap-1f1995072b.mp3",
        "text": [
          "The stream splashes Grumpy’s feet.",
          "It is no place for a nap."
        ],
        "choices": [
          {
            "label": "Sit in the water",
            "nextPageId": "p03_chompy_finds"
          },
          {
            "label": "Step onto the bank",
            "nextPageId": "p03_stones_fall"
          }
        ],
        "choicePrompt": "Where can Grumpy rest?",
        "imageAlt": "Grumpy stands in the shallow stream as water splashes his feet; a grassy bank is close by.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "nap",
          "stream"
        ]
      },
      {
        "id": "p03_chompy_finds",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p03_chompy_finds.webp?v=94cfee62008b",
        "audioUrl": "/audio/production/en-US/story_page/chompy-wades-into-the-stream-want-a-splash-he-says-d20129af50.mp3",
        "text": [
          "Chompy wades into the stream.",
          "“Want a splash?” he says."
        ],
        "choices": [
          {
            "label": "Ask for quiet",
            "nextPageId": "p04_ignore_chompy"
          },
          {
            "label": "Have one splash",
            "nextPageId": "p04_splash_chompy"
          }
        ],
        "choicePrompt": "What does Grumpy want?",
        "imageAlt": "Chompy wades towards Grumpy in shallow water and offers to play.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "stream"
        ],
        "play": {
          "prompt": "Grumpy has two ideas.",
          "actions": [
            {
              "label": "Hear the stream",
              "reveal": "Splash, splash. This spot might be too loud to nap.",
              "icon": "listen",
              "target": [
                40,
                72
              ]
            },
            {
              "label": "Test a tail swish",
              "reveal": "A club tail can send up a big splash.",
              "icon": "move",
              "target": [
                80,
                55
              ]
            }
          ]
        }
      },
      {
        "id": "p04_ignore_chompy",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p04_ignore_chompy.webp?v=9006e84c7d7e",
        "audioUrl": "/audio/production/en-US/story_page/i-need-a-nap-says-grumpy-chompy-steps-back-onto-the-bank-9e2203f3ef.mp3",
        "text": [
          "“I need a nap,” says Grumpy.",
          "Chompy steps back onto the bank."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_quiet_stream"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy asks for quiet and Chompy gives him space by stepping onto the bank.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "chompy",
          "nap"
        ]
      },
      {
        "id": "p05_quiet_stream",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p05_quiet_stream.webp?v=2a72168584b3",
        "audioUrl": "/audio/production/en-US/story_page/chompy-sits-without-a-sound-a-fish-leaps-plip-ae02f3d069.mp3",
        "text": [
          "Chompy sits without a sound.",
          "A fish leaps. Plip!"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_warm_ground_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy sits quietly on the bank; a small fish leaps near Grumpy.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "fish"
        ]
      },
      {
        "id": "p08_warm_ground_ending",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p08_warm_ground_ending.webp?v=f15def09c5cb",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-naps-in-a-shady-patch-chompy-watches-the-fish-49e1dda36f.mp3",
        "text": [
          "Grumpy naps in a shady patch.",
          "Chompy watches the fish."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Grumpy sleeps in bank shade while Chompy quietly watches the fish at a comfortable distance.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "chompy",
          "fish"
        ],
        "replayPrompt": "What if Grumpy tries one splash with Chompy?",
        "endingTitle": "Fish Watch"
      },
      {
        "id": "p04_splash_chompy",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p04_splash_chompy.webp?v=875064e1f6cd",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-swishes-his-club-tail-a-splash-shoots-over-chompy-s-head-6d57fecd0c.mp3",
        "text": [
          "Grumpy swishes his club tail.",
          "A splash shoots over Chompy’s head."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_wiggly_splash"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy uses his club tail to splash Chompy in a shared game.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "tail"
        ]
      },
      {
        "id": "p06_wiggly_splash",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p06_wiggly_splash.webp?v=ea1f1541e085",
        "audioUrl": "/audio/production/en-US/story_page/wiggly-wades-in-to-join-them-his-long-tail-makes-a-wave-b01a10d7a7.mp3",
        "text": [
          "Wiggly wades in to join them.",
          "His long tail makes a wave."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_all_soaked"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Wiggly joins Grumpy and Chompy; his long tail pushes up a wave.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "wiggly",
          "tail",
          "wave"
        ]
      },
      {
        "id": "p07_all_soaked",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p07_all_soaked.webp?v=2f66398796ba",
        "audioUrl": "/audio/production/en-US/story_page/the-wave-washes-over-the-bank-grumpy-s-dry-patch-is-gone-c099c655bf.mp3",
        "text": [
          "The wave washes over the bank.",
          "Grumpy’s dry patch is gone."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_soaked_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Wiggly’s wave reaches the previously dry bank and soaks Grumpy and Chompy.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "wave"
        ]
      },
      {
        "id": "p08_soaked_ending",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p08_soaked_ending.webp?v=b88fe8faf725",
        "audioUrl": "/audio/production/en-US/story_page/the-three-friends-stretch-on-warm-sand-grumpy-naps-in-the-sun-15ec48807b.mp3",
        "text": [
          "The three friends stretch on warm sand.",
          "Grumpy naps in the sun."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Grumpy sleeps on dry warm sand with Chompy and Wiggly resting quietly beside him.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy"
        ],
        "replayPrompt": "What if Grumpy asks Chompy for quiet?",
        "endingTitle": "Snooze in the Sun"
      },
      {
        "id": "p03_stones_fall",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p03_stones_fall.webp?v=7288ab51ca07",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-steps-out-beside-fancy-s-stone-tower-his-tail-knocks-it-down-a668436d31.mp3",
        "text": [
          "Grumpy steps out beside Fancy’s stone tower.",
          "His tail knocks it down."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_tell_fancy"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy steps onto the bank and accidentally knocks Fancy’s stacked stones with his tail.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "tail",
          "stone",
          "tower"
        ]
      },
      {
        "id": "p04_tell_fancy",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p04_tell_fancy.webp?v=1147d718bb8a",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-calls-fancy-to-the-fallen-stones-my-tail-hit-them-he-says-af56c7bfa7.mp3",
        "text": [
          "Grumpy calls Fancy to the fallen stones.",
          "“My tail hit them,” he says."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_rebuild_stones"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy tells Fancy what happened beside the fallen tower.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "fancy",
          "tail",
          "stones"
        ]
      },
      {
        "id": "p06_rebuild_stones",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p06_rebuild_stones.webp?v=d72c143364cf",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-pushes-the-flat-stones-together-fancy-holds-the-stack-still-f317822289.mp3",
        "text": [
          "Grumpy pushes the flat stones together.",
          "Fancy holds the stack still."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_tower_rebuilt"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy and Fancy rebuild the tower beside a shady tree on the stream bank.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "fancy",
          "stones"
        ]
      },
      {
        "id": "p07_tower_rebuilt",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p07_tower_rebuilt.webp?v=8c31d074d414",
        "audioUrl": "/audio/production/en-US/story_page/fancy-pats-the-last-flat-stone-grumpy-naps-under-the-tree-45a6d65e52.mp3",
        "text": [
          "Fancy pats the last flat stone.",
          "Grumpy naps under the tree."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Fancy completes the repaired stone tower; Grumpy sleeps in the nearby tree’s shade.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "fancy",
          "stone"
        ],
        "replayPrompt": "Where can Grumpy nap near the berry bush?",
        "endingTitle": "The Stone Tower Stands"
      }
    ],
    "shortTitle": "Grumpy Needs a Nap",
    "childSynopsis": "Can Grumpy find one quiet, comfy spot?",
    "hook": "Can Grumpy find one quiet, comfy spot?",
    "contentRevision": "2026-09-29-story-quests-v2"
  },
  {
    "id": "dp_ra_b_04_bouncy_big_bounce",
    "title": "Bouncy and the Berries",
    "level": "B",
    "ageRange": "Ages 5-6",
    "adventureType": "Dino Pals Reading Adventure",
    "skillFocus": "Reading action, sound and consequence through berry gathering and a quiet cave crossing.",
    "cycleFocus": "guided_reading_level_b_story_choice",
    "series": "Dino Pals",
    "characters": [
      "Bouncy",
      "Chompy",
      "Grumpy",
      "Dozy"
    ],
    "location": "Sunny Hollow - berry bush corner, cozy cave, stream, big flat rock",
    "targetWords": [
      "Bouncy",
      "Chompy",
      "Grumpy",
      "Dozy",
      "basket",
      "berries",
      "berry",
      "bounce",
      "bounces",
      "branch",
      "leaf",
      "cave",
      "pebble",
      "picnic",
      "rock"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "and",
      "in",
      "on",
      "it",
      "his",
      "they",
      "to",
      "says",
      "with",
      "for"
    ],
    "hfw": [
      "a",
      "the",
      "and",
      "in",
      "on",
      "it",
      "his",
      "they",
      "to",
      "says",
      "with",
      "for"
    ],
    "mediaFolder": "bouncy-big-bounce",
    "sentenceFrame": "Connected present-tense action; repeated concrete words change meaning with the route.",
    "genuineFailurePageId": "p05_legs_give_up",
    "coverImageUrl": "/images/story-quests/covers/bouncy-berries.webp?v=7b080c0f1243",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p01_start.webp?v=7a511da2a59f",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-carries-an-empty-basket-chompy-waves-from-the-berry-bush-93fe0b7392.mp3",
        "text": [
          "Bouncy carries an empty basket.",
          "Chompy waves from the berry bush."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_berry_corner"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy carries an empty brown woven basket towards Chompy at the berry bush.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "chompy",
          "basket",
          "berry"
        ]
      },
      {
        "id": "p02_berry_corner",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p02_berry_corner.webp?v=3c760175d1db",
        "audioUrl": "/audio/production/en-US/story_page/chompy-points-to-a-high-branch-berries-for-the-picnic-he-says-a3c25dea3c.mp3",
        "text": [
          "Chompy points to a high branch.",
          "“Berries for the picnic!” he says."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_help_chompy"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy points to the high berry branch; Bouncy holds the empty basket.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "berries",
          "branch",
          "picnic"
        ]
      },
      {
        "id": "p03_help_chompy",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p03_help_chompy.webp?v=49cc40862b1a",
        "audioUrl": "/audio/production/en-US/story_page/chompy-holds-the-basket-below-bouncy-bends-his-spring-legs-6605aa0bcb.mp3",
        "text": [
          "Chompy holds the basket below.",
          "Bouncy bends his spring legs."
        ],
        "choices": [
          {
            "label": "Try one big bounce",
            "nextPageId": "p04_big_bounce"
          },
          {
            "label": "Try three small bounces",
            "nextPageId": "p04_careful_bounce"
          }
        ],
        "choicePrompt": "How can Bouncy reach the berries?",
        "imageAlt": "Chompy holds the empty basket beneath the branch; Bouncy crouches on his spring legs.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "chompy",
          "basket"
        ],
        "play": {
          "prompt": "Get ready for berry rain.",
          "actions": [
            {
              "label": "Aim the basket",
              "reveal": "Chompy holds it right below the berries.",
              "icon": "help",
              "target": [
                38,
                67
              ]
            },
            {
              "label": "Press a spring",
              "reveal": "Boing! A little push makes a little hop.",
              "icon": "touch",
              "target": [
                73,
                79
              ]
            }
          ]
        }
      },
      {
        "id": "p04_big_bounce",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p04_big_bounce.webp?v=335360a9f300",
        "audioUrl": "/audio/production/en-US/story_page/one-big-bounce-shakes-the-branch-berries-fly-past-the-basket-d4423e5d4f.mp3",
        "text": [
          "One big bounce shakes the branch.",
          "Berries fly past the basket."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_berries_fly"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy’s big bounce shakes berries past Chompy’s basket.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "basket",
          "berries",
          "bounce",
          "branch"
        ]
      },
      {
        "id": "p05_berries_fly",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p05_berries_fly.webp?v=cbddd564314c",
        "audioUrl": "/audio/production/en-US/story_page/chompy-runs-after-the-falling-berries-bouncy-tries-one-more-bounce-c50ff42ba4.mp3",
        "text": [
          "Chompy runs after the falling berries.",
          "Bouncy tries one more bounce."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_legs_give_up"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy chases the scattered berries with the basket while Bouncy begins another bounce.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "chompy",
          "berries",
          "bounce"
        ]
      },
      {
        "id": "p05_legs_give_up",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p05_legs_give_up.webp?v=e4b7979b5ca2",
        "audioUrl": "/audio/production/en-US/story_page/boing-flop-bouncy-lands-in-the-ferns-chompy-sits-beside-him-1a7c73465a.mp3",
        "text": [
          "Boing! Flop! Bouncy lands in the ferns.",
          "Chompy sits beside him."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_everyone_sticky"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy sprawls on soft ferns with slack folded springs; Chompy sits beside him; scattered berries remain on the ground.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy"
        ],
        "play": {
          "prompt": "See where Bouncy lands.",
          "actions": [
            {
              "label": "Feel the ferns",
              "reveal": "The soft ferns make a good place to sit.",
              "icon": "touch",
              "target": [
                33,
                81
              ]
            },
            {
              "label": "Spot a berry",
              "reveal": "Berries lie on the ground. Chompy can help pick them up.",
              "icon": "look",
              "target": [
                56,
                87
              ]
            }
          ]
        }
      },
      {
        "id": "p06_everyone_sticky",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p06_everyone_sticky.webp?v=fe18f0783a06",
        "audioUrl": "/audio/production/en-US/story_page/they-pick-up-the-berries-chompy-rinses-them-in-the-stream-b9ec29f88f.mp3",
        "text": [
          "They pick up the berries.",
          "Chompy rinses them in the stream."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_grumpy_nose"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy gathers spilled berries and Chompy rinses them in a shallow stream beside the berry bush.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "berries"
        ]
      },
      {
        "id": "p07_grumpy_nose",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p07_grumpy_nose.webp?v=5b5462613f08",
        "audioUrl": "/audio/production/en-US/story_page/chompy-carries-the-basket-to-the-rock-bouncy-walks-beside-him-f0898e71f9.mp3",
        "text": [
          "Chompy carries the basket to the rock.",
          "Bouncy walks beside him."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_berry_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Chompy carries the full clean basket to Big Flat Rock; Bouncy walks beside him on relaxed springs.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "chompy",
          "basket",
          "rock"
        ]
      },
      {
        "id": "p08_berry_ending",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p08_berry_ending.webp?v=e4f59e5bebfa",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-and-chompy-share-the-berries-one-berry-bounces-off-chompy-s-chin-00dfdbff99.mp3",
        "text": [
          "Bouncy and Chompy share the berries.",
          "One berry bounces off Chompy’s chin."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Bouncy and Chompy eat berries at the picnic rock; one berry playfully drops from Chompy’s chin.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "chompy",
          "berries",
          "berry",
          "bounces"
        ],
        "replayPrompt": "Can small bounces keep the berries in the basket?",
        "endingTitle": "The Chin Bounce"
      },
      {
        "id": "p04_careful_bounce",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p04_careful_bounce.webp?v=e7e57c156a95",
        "audioUrl": "/audio/production/en-US/story_page/three-small-bounces-shake-two-berries-down-both-land-in-the-basket-1318aafa36.mp3",
        "text": [
          "Three small bounces shake two berries down.",
          "Both land in the basket."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_chompy_catches"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy makes a small bounce and two berries land in Chompy’s basket.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "basket",
          "berries",
          "bounces"
        ]
      },
      {
        "id": "p06_chompy_catches",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p06_chompy_catches.webp?v=06026e6bf2e3",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-joins-them-with-a-broad-leaf-it-slides-more-berries-into-the-bask-f4dea11571.mp3",
        "text": [
          "Grumpy joins them with a broad leaf.",
          "It slides more berries into the basket."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_cozy_cave"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy joins Chompy and Bouncy and uses a low angled broad leaf to funnel berries into their basket.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "grumpy",
          "basket",
          "berries",
          "leaf"
        ]
      },
      {
        "id": "p02_cozy_cave",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p02_cozy_cave.webp?v=0853e11d5648",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-takes-the-basket-through-the-cave-his-friends-walk-round-the-hill-e479ca8603.mp3",
        "text": [
          "Bouncy takes the basket through the cave.",
          "His friends walk round the hill."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_tiptoe_out"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "At the cave entrance Chompy passes the full basket to Bouncy; Grumpy waits on the outside path round the hill.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "basket",
          "cave"
        ]
      },
      {
        "id": "p03_tiptoe_out",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p03_tiptoe_out.webp?v=8428a89ed855",
        "audioUrl": "/audio/production/en-US/story_page/a-pebble-blocks-the-narrow-path-dozy-sleeps-just-beyond-it-50a66a85da.mp3",
        "text": [
          "A pebble blocks the narrow path.",
          "Dozy sleeps just beyond it."
        ],
        "choices": [
          {
            "label": "Step round it",
            "nextPageId": "p04_quiet_exit"
          },
          {
            "label": "Hop over it",
            "nextPageId": "p04_pebble_trip"
          }
        ],
        "choicePrompt": "How can Bouncy pass the pebble?",
        "imageAlt": "Bouncy pauses with the basket before one pebble beside sleeping Dozy and his blue pillow.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "dozy",
          "pebble"
        ],
        "play": {
          "prompt": "Tiptoe past Dozy.",
          "actions": [
            {
              "label": "Check the sides",
              "reveal": "There is room for one foot past the pebble.",
              "icon": "look",
              "target": [
                55,
                72
              ]
            },
            {
              "label": "Listen near Dozy",
              "reveal": "A soft snore. Dozy is fast asleep.",
              "icon": "listen",
              "target": [
                69,
                44
              ]
            }
          ]
        }
      },
      {
        "id": "p04_quiet_exit",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p04_quiet_exit.webp?v=35d7e252b979",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-steps-round-the-pebble-dozy-sleeps-on-affe51cc54.mp3",
        "text": [
          "Bouncy steps round the pebble.",
          "Dozy sleeps on."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_quiet_rock_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy steps around the pebble towards the cave exit; Dozy remains asleep.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "dozy",
          "pebble"
        ]
      },
      {
        "id": "p08_quiet_rock_ending",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p08_quiet_rock_ending.webp?v=86229b3abd02",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-meets-his-friends-at-the-rock-they-share-the-berries-6c0fdca9be.mp3",
        "text": [
          "Bouncy meets his friends at the rock.",
          "They share the berries."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Bouncy, Chompy and Grumpy share berries at Big Flat Rock; Dozy remains asleep back in the cave.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "berries",
          "rock"
        ],
        "replayPrompt": "What if Bouncy hops over the pebble?",
        "endingTitle": "The Quiet Picnic"
      },
      {
        "id": "p04_pebble_trip",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p04_pebble_trip.webp?v=0581cf3063d3",
        "audioUrl": "/audio/production/en-US/story_page/a-spring-taps-the-pebble-click-dozy-opens-one-sleepy-eye-7f6ab03589.mp3",
        "text": [
          "A spring taps the pebble. Click!",
          "Dozy opens one sleepy eye."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_cave_echo"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy’s spring taps the pebble against another stone and Dozy opens one eye.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "dozy",
          "pebble"
        ]
      },
      {
        "id": "p05_cave_echo",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p05_cave_echo.webp?v=33729d2d8831",
        "audioUrl": "/audio/production/en-US/story_page/sorry-dozy-says-bouncy-he-sets-the-basket-down-7818bd5889.mp3",
        "text": [
          "“Sorry, Dozy,” says Bouncy.",
          "He sets the basket down."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_dozy_advice"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy quietly sets the full basket on moss beside Dozy and apologises.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "dozy",
          "basket"
        ]
      },
      {
        "id": "p07_dozy_advice",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p07_dozy_advice.webp?v=2a6a09e74591",
        "audioUrl": "/audio/production/en-US/story_page/a-berry-says-dozy-bouncy-leads-him-to-the-picnic-59fc62d411.mp3",
        "text": [
          "“A berry?” says Dozy.",
          "Bouncy leads him to the picnic."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_rock_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Dozy asks for a berry and follows Bouncy towards the picnic; Bouncy carries the basket, and Dozy leaves his pillow in the cave.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "bouncy",
          "dozy",
          "berry",
          "picnic"
        ]
      },
      {
        "id": "p08_rock_ending",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p08_rock_ending.webp?v=4cbdd2b798db",
        "audioUrl": "/audio/production/en-US/story_page/chompy-and-grumpy-make-room-for-dozy-four-friends-share-the-berries-0bd81de695.mp3",
        "text": [
          "Chompy and Grumpy make room for Dozy.",
          "Four friends share the berries."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "Chompy and Grumpy make space for Bouncy and Dozy at the picnic rock; all four eat berries.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "chompy",
          "grumpy",
          "dozy",
          "berries"
        ],
        "replayPrompt": "Can Bouncy pass Dozy without a sound?",
        "endingTitle": "Room for Dozy"
      }
    ],
    "shortTitle": "Bouncy and the Berries",
    "childSynopsis": "One big bounce—or three little ones?",
    "hook": "One big bounce—or three little ones?",
    "contentRevision": "2026-09-29-story-quests-v2"
  },
  {
    "id": "dp_ra_b_05_shys_snail_shade",
    "title": "Shy’s Snail Trail",
    "level": "B",
    "ageRange": "Ages 5-7",
    "adventureType": "Dino Pals Reading Adventure",
    "skillFocus": "Reading texture, moisture and position words in a gentle causal rescue.",
    "cycleFocus": "guided_reading_level_b_story_choice",
    "series": "Dino Pals",
    "characters": [
      "Shy"
    ],
    "location": "Sunny Hollow - Fernwood edge, stream, shaded fern bank",
    "targetWords": [
      "Shy",
      "snail",
      "sand",
      "shade",
      "leaf",
      "twig",
      "bark",
      "moss",
      "path",
      "gap",
      "log",
      "fern",
      "trail",
      "feelers",
      "damp"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "in",
      "on",
      "it",
      "they",
      "with"
    ],
    "hfw": [
      "a",
      "the",
      "in",
      "on",
      "it",
      "they",
      "with"
    ],
    "mediaFolder": "shy-snail-shade",
    "sentenceFrame": "Connected present-tense action; repeated concrete words change meaning with the route.",
    "genuineFailurePageId": "p02_leaf_failure",
    "coverImageUrl": "/images/story-quests/covers/shy-snail-trail.webp?v=685cfa7164db",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p01_start.webp?v=9e59e57d219b",
        "audioUrl": "/audio/production/en-US/story_page/a-snail-stops-on-the-hot-sand-shy-looks-towards-the-cool-shade-bef07b354a.mp3",
        "text": [
          "A snail stops on the hot sand.",
          "Shy looks towards the cool shade."
        ],
        "choices": [
          {
            "label": "Offer a leaf",
            "nextPageId": "p02_leaf_failure"
          },
          {
            "label": "Lay a twig",
            "nextPageId": "p02_twig_failure"
          }
        ],
        "choicePrompt": "What can Shy try?",
        "imageAlt": "Shy watches a small snail on sunlit sand beside the deep shade of Fernwood.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "shy",
          "snail",
          "sand",
          "shade"
        ],
        "play": {
          "prompt": "Think like a tiny snail.",
          "actions": [
            {
              "label": "Test the sand",
              "reveal": "The sand is hot in the sun. This is a long way for one snail.",
              "icon": "touch",
              "target": [
                57,
                82
              ]
            },
            {
              "label": "Find the shade",
              "reveal": "The trees make a dark, cool spot ahead.",
              "icon": "look",
              "target": [
                75,
                65
              ]
            }
          ]
        }
      },
      {
        "id": "p02_leaf_failure",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p02_leaf_failure.webp?v=9edfac7aa055",
        "audioUrl": "/audio/production/en-US/story_page/the-leaf-tips-under-the-snail-back-it-slides-onto-the-sand-f6fe4f1ab8.mp3",
        "text": [
          "The leaf tips under the snail.",
          "Back it slides onto the sand."
        ],
        "choices": [
          {
            "label": "Lay flat bark",
            "nextPageId": "p03_bark"
          },
          {
            "label": "Lay damp moss",
            "nextPageId": "p03_moss"
          }
        ],
        "choicePrompt": "The leaf tips. What can stay flat?",
        "imageAlt": "Shy’s leaf tips and the snail slides gently back onto the sand.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "sand",
          "leaf"
        ]
      },
      {
        "id": "p02_twig_failure",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p02_twig_failure.webp?v=c920ab44392f",
        "audioUrl": "/audio/production/en-US/story_page/the-twig-rolls-under-the-snail-the-snail-pulls-in-its-feelers-58f859e46a.mp3",
        "text": [
          "The twig rolls under the snail.",
          "The snail pulls in its feelers."
        ],
        "choices": [
          {
            "label": "Lay flat bark",
            "nextPageId": "p03_bark"
          },
          {
            "label": "Lay damp moss",
            "nextPageId": "p03_moss"
          }
        ],
        "choicePrompt": "The twig rolls. What can stay still?",
        "imageAlt": "A rounded twig rolls and the snail withdraws into its shell; Shy pauses to give it space.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "twig",
          "feelers"
        ]
      },
      {
        "id": "p03_bark",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p03_bark.webp?v=db5bfc477bf4",
        "audioUrl": "/audio/production/en-US/story_page/shy-lays-rough-bark-flat-on-the-sand-the-snail-crawls-onto-it-b7cae94742.mp3",
        "text": [
          "Shy lays rough bark flat on the sand.",
          "The snail crawls onto it."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_bark_steps"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "The snail crawls onto flat bark beside Shy.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "shy",
          "snail",
          "sand",
          "bark"
        ]
      },
      {
        "id": "p04_bark_steps",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p04_bark_steps.webp?v=c3cb9c2e0309",
        "audioUrl": "/audio/production/en-US/story_page/shy-moves-the-back-piece-ahead-the-snail-crawls-onto-the-next-piece-315550de09.mp3",
        "text": [
          "Shy moves the back piece ahead.",
          "The snail crawls onto the next piece."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_bark"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Shy moves an empty bark piece from behind the snail to the front of a three-piece path.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "shy",
          "snail"
        ],
        "play": {
          "prompt": "Keep the bark path going.",
          "actions": [
            {
              "label": "Find the empty piece",
              "reveal": "The snail is off the back piece. Shy can move it now.",
              "icon": "look",
              "target": [
                55,
                71
              ]
            },
            {
              "label": "Point to the front",
              "reveal": "Right here! Put a piece ahead so the snail can go on.",
              "icon": "help",
              "target": [
                83,
                71
              ]
            }
          ]
        }
      },
      {
        "id": "p05_bark",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p05_bark.webp?v=a2fedf2dec55",
        "audioUrl": "/audio/production/en-US/story_page/piece-by-piece-they-reach-the-shade-a-hollow-log-lies-ahead-122ca5f471.mp3",
        "text": [
          "Piece by piece, they reach the shade.",
          "A hollow log lies ahead."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_log_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Three reused bark pieces reach the shaded entrance of a hollow log; Shy and the snail arrive there.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "shade",
          "log"
        ]
      },
      {
        "id": "p06_log_ending",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p06_log_ending.webp?v=46e531149d97",
        "audioUrl": "/audio/production/en-US/story_page/the-snail-rests-in-the-log-its-silver-trail-curls-behind-it-58ca1a51d8.mp3",
        "text": [
          "The snail rests in the log.",
          "Its silver trail curls behind it."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "The snail rests inside the shaded hollow log; a silver trail curls nearby as Shy watches.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "log",
          "trail"
        ],
        "replayPrompt": "Where would a moss path take the snail?",
        "endingTitle": "The Silver Trail"
      },
      {
        "id": "p03_moss",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p03_moss.webp?v=45ee8091818d",
        "audioUrl": "/audio/production/en-US/story_page/shy-lays-damp-moss-on-the-sand-the-snail-reaches-the-cool-patch-5cbfe6e630.mp3",
        "text": [
          "Shy lays damp moss on the sand.",
          "The snail reaches the cool patch."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_moss_dots"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "The snail crawls onto a damp moss patch beside Shy.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "shy",
          "snail",
          "sand",
          "moss",
          "damp"
        ]
      },
      {
        "id": "p04_moss_dots",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p04_moss_dots.webp?v=9f5460736eab",
        "audioUrl": "/audio/production/en-US/story_page/the-snail-reaches-a-bare-gap-it-pulls-in-its-feelers-457d3724ca.mp3",
        "text": [
          "The snail reaches a bare gap.",
          "It pulls in its feelers."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_moss_strip"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "The snail pauses at a gap between moss patches and draws in its feelers; Shy notices.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "gap",
          "feelers"
        ],
        "play": {
          "prompt": "Why does the snail stop?",
          "actions": [
            {
              "label": "Check the gap",
              "reveal": "Hot sand shows here. The moss does not reach.",
              "icon": "look",
              "target": [
                67,
                76
              ]
            },
            {
              "label": "Watch the feelers",
              "reveal": "In they go! The snail stops at the edge of the moss.",
              "icon": "wait",
              "target": [
                62,
                71
              ]
            }
          ]
        }
      },
      {
        "id": "p04_moss_strip",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p04_moss_strip.webp?v=28c4797c828c",
        "audioUrl": "/audio/production/en-US/story_page/shy-fills-the-gap-with-damp-moss-out-come-the-feelers-b66b22bbd3.mp3",
        "text": [
          "Shy fills the gap with damp moss.",
          "Out come the feelers!"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_moss"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Shy gently fills the gap with damp moss; the snail extends its feelers and starts forward.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "shy",
          "moss",
          "gap",
          "feelers",
          "damp"
        ]
      },
      {
        "id": "p05_moss",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p05_moss.webp?v=a9559545fe1c",
        "audioUrl": "/audio/production/en-US/story_page/the-moss-path-reaches-the-cool-shade-the-snail-heads-under-a-fern-ce5e01672a.mp3",
        "text": [
          "The moss path reaches the cool shade.",
          "The snail heads under a fern."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_fern_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "The snail follows the damp moss into fern shade with Shy beside it.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "shade",
          "moss",
          "path",
          "fern"
        ]
      },
      {
        "id": "p06_fern_ending",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p06_fern_ending.webp?v=8fca6c548026",
        "audioUrl": "/audio/production/en-US/story_page/the-snail-rests-under-the-fern-one-feeler-peeks-past-shy-s-foot-a65be40e06.mp3",
        "text": [
          "The snail rests under the fern.",
          "One feeler peeks past Shy’s foot."
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "choicePrompt": "Read again or finish?",
        "imageAlt": "The snail shelters under the fern beside Shy’s foot; one feeler peeks out.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "fern"
        ],
        "replayPrompt": "What shelter can you find with bark?",
        "endingTitle": "One Little Feeler"
      }
    ],
    "shortTitle": "Shy’s Snail Trail",
    "childSynopsis": "Help one tiny snail reach the cool shade.",
    "hook": "Help one tiny snail reach the cool shade.",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "story_quest_short_a_sam_pam_01",
    "title": "Sam and Pam and the Cat",
    "level": "Early",
    "ageRange": "Ages 4-5",
    "adventureType": "Decodable Story",
    "skillFocus": "Read short-a CVC words in a connected story; track how a problem is solved.",
    "cycleFocus": "short a CVC + HFW 1-25",
    "characters": [
      "Sam",
      "Pam",
      "Dad",
      "Cat"
    ],
    "location": "Home lawn and the van",
    "targetWords": [
      "Sam",
      "Pam",
      "Dad",
      "cat",
      "mat",
      "bag",
      "map",
      "van",
      "jam",
      "can",
      "pat",
      "tap",
      "nap"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "is",
      "in",
      "on",
      "has"
    ],
    "hfw": [
      "a",
      "the",
      "is",
      "in",
      "on",
      "has"
    ],
    "mediaFolder": "sam-pam",
    "sentenceFrame": "___ has the ___.",
    "genuineFailurePageId": "page-05",
    "coverImageUrl": "/images/story-quests/covers/sam-pam.webp?v=0eeb3b3aac93",
    "wordCards": [
      {
        "word": "bag",
        "imageUrl": "/images/story-quests/sam-pam/words/word-bag.webp?v=4914a3dd9278"
      },
      {
        "word": "cat",
        "imageUrl": "/images/story-quests/sam-pam/words/word-cat.webp?v=383808919e3c"
      },
      {
        "word": "jam",
        "imageUrl": "/images/story-quests/sam-pam/words/word-jam.webp?v=3181569ca2a4"
      },
      {
        "word": "map",
        "imageUrl": "/images/story-quests/sam-pam/words/word-map.webp?v=9de48ddc0350"
      },
      {
        "word": "mat",
        "imageUrl": "/images/story-quests/sam-pam/words/word-mat.webp?v=6fc73493211d"
      },
      {
        "word": "van",
        "imageUrl": "/images/story-quests/sam-pam/words/word-van.webp?v=86bef5103fe0"
      }
    ],
    "startPageId": "page-01",
    "pages": [
      {
        "id": "page-01",
        "text": [
          "Dad is in the van."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-01.webp?v=af7c37a18cd6",
        "audioUrl": "/audio/production/en-US/story_page/dad-is-in-the-van-0fcb108520.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "dad",
          "van"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-02"
          }
        ],
        "imageAlt": "Dad waits inside the teal van while Sam and Pam stand at the table with their map, yellow bag and rolled red mat."
      },
      {
        "id": "page-02",
        "text": [
          "Pam has a bag.",
          "Sam has a map."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-02.webp?v=d75a9266a237",
        "audioUrl": "/audio/production/en-US/story_page/pam-has-a-bag-sam-has-a-map-a46b10ad10.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pam",
          "bag",
          "sam",
          "map"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-04"
          }
        ],
        "imageAlt": "Pam holds the yellow bag beside Sam, who holds the open map near the van.",
        "play": {
          "prompt": "Help Sam and Pam pack.",
          "actions": [
            {
              "label": "Check the map",
              "reveal": "Sam can use the map to find the way.",
              "icon": "look",
              "target": [
                45,
                60
              ]
            },
            {
              "label": "Check the bag",
              "reveal": "Pam has room in the bag for a snack.",
              "icon": "help",
              "target": [
                61,
                67
              ]
            }
          ]
        }
      },
      {
        "id": "page-04",
        "text": [
          "The jam is in the bag."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-04.webp?v=e50662278bb4",
        "audioUrl": "/audio/production/en-US/story_page/the-jam-is-in-the-bag-49de371781.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "jam",
          "bag"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-05"
          }
        ],
        "imageAlt": "Sam and Pam look into the open yellow bag, where the jam jar is packed."
      },
      {
        "id": "page-05",
        "text": [
          "The cat is on the map."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-05.webp?v=481929926ad2",
        "audioUrl": "/audio/production/en-US/story_page/the-cat-is-on-the-map-2cc34d3474.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they get the map?",
        "skillTags": [
          "cat",
          "map"
        ],
        "choices": [
          {
            "label": "Pat the cat",
            "nextPageId": "page-03"
          },
          {
            "label": "Tap the mat",
            "nextPageId": "page-06"
          }
        ],
        "imageAlt": "The ginger cat sits across the open map on the red mat while Sam and Pam look at the covered route.",
        "play": {
          "prompt": "That cat is in the way!",
          "actions": [
            {
              "label": "Peek at the map",
              "reveal": "The cat covers the middle of the map!",
              "icon": "look",
              "target": [
                48,
                72
              ]
            },
            {
              "label": "Find a clear spot",
              "reveal": "There is room for the cat on the red mat.",
              "icon": "touch",
              "target": [
                65,
                77
              ]
            }
          ]
        }
      },
      {
        "id": "page-03",
        "text": [
          "Pam can pat the cat."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-03.webp?v=7a4b0e3cd006",
        "audioUrl": "/audio/production/en-US/story_page/pam-can-pat-the-cat-d2ec1ea06e.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pam",
          "can",
          "pat",
          "cat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-07"
          }
        ],
        "imageAlt": "Pam pats the cat on the red mat beside the uncovered map; Sam reaches toward the map."
      },
      {
        "id": "page-06",
        "text": [
          "Sam can tap the mat."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-06.webp?v=496646e3af94",
        "audioUrl": "/audio/production/en-US/story_page/sam-can-tap-the-mat-84a24d580a.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "sam",
          "can",
          "tap",
          "mat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-07"
          }
        ],
        "imageAlt": "Sam taps a clear place on the red mat; the cat stands there beside the uncovered map."
      },
      {
        "id": "page-07",
        "text": [
          "Sam has the map.",
          "Pam has the bag."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-07.webp?v=24201ab9a4d5",
        "audioUrl": "/audio/production/en-US/story_page/sam-has-the-map-pam-has-the-bag-eaea179bdf.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Will they go or stay?",
        "skillTags": [
          "sam",
          "map",
          "pam",
          "bag"
        ],
        "choices": [
          {
            "label": "Go by van",
            "nextPageId": "page-10"
          },
          {
            "label": "Stay for a nap",
            "nextPageId": "page-09"
          }
        ],
        "imageAlt": "Sam lifts the uncovered map while Pam takes the yellow bag beside the van; the cat is on the mat away from the paper.",
        "play": {
          "prompt": "Look at the two nap spots.",
          "actions": [
            {
              "label": "Point to the van",
              "reveal": "Dad is ready. The cat can nap on the way.",
              "icon": "look",
              "target": [
                24,
                44
              ]
            },
            {
              "label": "Point to the mat",
              "reveal": "The cat has a soft spot right here.",
              "icon": "touch",
              "target": [
                61,
                79
              ]
            }
          ]
        }
      },
      {
        "id": "page-10",
        "text": [
          "The cat can nap in the van."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-10.webp?v=39534a748314",
        "audioUrl": "/audio/production/en-US/story_page/the-cat-can-nap-in-the-van-ae0877ef0f.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Could the cat nap at home?",
        "skillTags": [
          "cat",
          "can",
          "nap",
          "van"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "page-01"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "The ginger cat rests in its carrier between the belted children in the van, with the yellow bag secured below and Dad driving.",
        "replayPrompt": "Could the cat nap at home?",
        "endingTitle": "A nap on wheels"
      },
      {
        "id": "page-09",
        "text": [
          "The cat can nap on the mat."
        ],
        "imageUrl": "/images/story-quests/sam-pam/page-09.webp?v=29e32d4963f4",
        "audioUrl": "/audio/production/en-US/story_page/the-cat-can-nap-on-the-mat-6b0ffa3ccc.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Can the cat nap in the van?",
        "skillTags": [
          "cat",
          "can",
          "nap",
          "mat"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "page-01"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "The cat curls up on the red mat in the home garden while Sam and Pam sit beside the packed yellow bag and their recovered map.",
        "replayPrompt": "Can the cat nap in the van?",
        "endingTitle": "A nap on the mat"
      }
    ],
    "shortTitle": "Sam and Pam",
    "childSynopsis": "The cat sits on Sam and Pam’s map.",
    "hook": "The cat sits on their map just when it is time to go.",
    "phonicsScope": {
      "vowel": "short a",
      "wordShapes": [
        "single-letter CVC"
      ],
      "graphemes": [
        "a",
        "b",
        "c",
        "d",
        "g",
        "j",
        "m",
        "n",
        "p",
        "s",
        "t",
        "v"
      ],
      "properNames": [
        "Sam",
        "Pam",
        "Dad"
      ],
      "commonExceptionWords": [
        "a",
        "the",
        "is",
        "in",
        "on",
        "and",
        "has"
      ],
      "excludedPatterns": [
        "consonant digraphs",
        "consonant clusters",
        "inflected -s endings",
        "possessive -s"
      ],
      "note": "Only story-body print is an independent decoding target. Common words outside the declared short-a code are explicitly taught as the listed HFW. Capitalization does not change the code."
    },
    "supportedLanguage": {
      "mode": "spoken support",
      "fields": [
        "hook",
        "imageAlt",
        "choicePrompt",
        "choices.label"
      ],
      "interfaceExceptions": [
        "next",
        "read",
        "again",
        "finish",
        "go",
        "by",
        "stay",
        "for"
      ],
      "note": "Hear controls speak prompts and interface labels; these labels and the hook are not claimed as decodable story text. Pat the cat and Tap the mat are themselves within the story code.",
      "spokenSupportWordsOutsideStoryCode": [
        "again",
        "by",
        "finish",
        "for",
        "get",
        "go",
        "how",
        "it",
        "just",
        "next",
        "or",
        "read",
        "sits",
        "stay",
        "their",
        "they",
        "time",
        "to",
        "when",
        "will"
      ]
    },
    "contentRevision": "2026-09-29-story-quests-v2"
  },
  {
    "id": "mp_ra_a_01_muddy_splashy_missing_hat",
    "title": "Muddy and Splashy: The Missing Hat",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Read a repeated search sentence; connect a find with cleaning and returning an object.",
    "cycleFocus": "guided_reading_level_a_story_choice",
    "characters": [
      "Muddy",
      "Splashy",
      "Clucky"
    ],
    "location": "Sunny Meadow Farm - mud wallow, duck pond, farmyard, big red barn",
    "targetWords": [
      "hat",
      "mud",
      "muddy",
      "pond",
      "wet",
      "stick",
      "leaf",
      "washes",
      "fans",
      "wears",
      "splashes"
    ],
    "highFrequencyWords": [
      "a",
      "the",
      "is",
      "not",
      "in",
      "it",
      "off"
    ],
    "hfw": [
      "a",
      "the",
      "is",
      "not",
      "in",
      "it",
      "off"
    ],
    "mediaFolder": "muddy-splashy-hat",
    "sentenceFrame": "A ___ is not the hat.",
    "genuineFailurePageId": "p04_stick",
    "coverImageUrl": "/images/story-quests/covers/missing-hat.webp?v=d7db59a5b283",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "The hat blows off Clucky."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p01_start.webp?v=44ead07e9090",
        "audioUrl": "/audio/production/en-US/story_page/the-hat-blows-off-clucky-fd879cf512.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Where will they look?",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Search the mud",
            "nextPageId": "p02_muddy"
          },
          {
            "label": "Search the pond",
            "nextPageId": "p02_splashy"
          }
        ],
        "imageAlt": "Clucky reaches after her red hat as the wind blows it between Muddy's mud patch and Splashy's pond.",
        "play": {
          "prompt": "Where can a red hat hide?",
          "actions": [
            {
              "label": "Look at the mud",
              "reveal": "Soft mud could hide a hat all the way to the brim.",
              "icon": "look",
              "target": [
                21,
                78
              ]
            },
            {
              "label": "Look at the pond",
              "reveal": "A hat could float into those tall reeds.",
              "icon": "look",
              "target": [
                89,
                74
              ]
            }
          ]
        }
      },
      {
        "id": "p02_muddy",
        "text": [
          "Muddy looks in the mud."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p02_muddy.webp?v=22a4c9f44cbe",
        "audioUrl": "/audio/production/en-US/story_page/muddy-looks-in-the-mud-88378848b9.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "muddy",
          "mud"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_stick"
          }
        ],
        "imageAlt": "Muddy studies a small red shape sticking out of the mud beside the barn."
      },
      {
        "id": "p04_stick",
        "text": [
          "Not a hat. A stick!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p04_stick.webp?v=4ef811a6999b",
        "audioUrl": "/audio/production/en-US/story_page/not-a-hat-a-stick-27a57de7d7.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "stick",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_hat_muddy"
          }
        ],
        "imageAlt": "Muddy uncovers a red-brown stick in the mud and looks puzzled."
      },
      {
        "id": "p06_hat_muddy",
        "text": [
          "Muddy finds the muddy hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p06_hat_muddy.webp?v=76e477c02a6a",
        "audioUrl": "/audio/production/en-US/story_page/muddy-finds-the-muddy-hat-0a8dad2d6e.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "muddy",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_wash_hat"
          }
        ],
        "imageAlt": "Muddy and Splashy look at Clucky's red hat, now uncovered and coated with mud."
      },
      {
        "id": "p07_wash_hat",
        "text": [
          "Splashy washes mud off the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p07_wash_hat.webp?v=cf340765447f",
        "audioUrl": "/audio/production/en-US/story_page/splashy-washes-mud-off-the-hat-7033b1775d.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "washes",
          "mud",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_dry_hat"
          }
        ],
        "imageAlt": "Splashy rinses Clucky's hat in the pond while Muddy holds it steady; the mud washes away."
      },
      {
        "id": "p02_splashy",
        "text": [
          "Splashy looks in the pond."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p02_splashy.webp?v=6d4b06ed7bb1",
        "audioUrl": "/audio/production/en-US/story_page/splashy-looks-in-the-pond-427dc69338.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pond"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_leaf"
          }
        ],
        "imageAlt": "Splashy searches beside the pond reeds for the red hat."
      },
      {
        "id": "p04_leaf",
        "text": [
          "A leaf is not the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p04_leaf.webp?v=95a0d9240ed1",
        "audioUrl": "/audio/production/en-US/story_page/a-leaf-is-not-the-hat-0f7cf8075f.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "leaf",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_hat_wet"
          }
        ],
        "imageAlt": "Splashy finds a floating red leaf rather than the red hat."
      },
      {
        "id": "p06_hat_wet",
        "text": [
          "Splashy lifts the wet hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p06_hat_wet.webp?v=d74c27ebc9ea",
        "audioUrl": "/audio/production/en-US/story_page/splashy-lifts-the-wet-hat-ca96af2cd1.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "wet",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_dry_hat"
          }
        ],
        "imageAlt": "Splashy lifts Clucky's dripping red hat from the pond while Muddy watches from the bank."
      },
      {
        "id": "p07_dry_hat",
        "text": [
          "Splashy fans the wet hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p07_dry_hat.webp?v=eaaf46fc0db0",
        "audioUrl": "/audio/production/en-US/story_page/splashy-fans-the-wet-hat-826405499b.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "fans",
          "wet",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_clucky_muddy_hat"
          }
        ],
        "imageAlt": "Splashy fans the clean wet hat with spread wings while Muddy watches.",
        "play": {
          "prompt": "Help Splashy dry the hat.",
          "actions": [
            {
              "label": "Watch the brim",
              "reveal": "Drip, drop. The hat is still wet.",
              "icon": "look",
              "target": [
                54,
                70
              ]
            },
            {
              "label": "Flap with Splashy",
              "reveal": "Flap, flap! Two wings make a fine fan.",
              "icon": "move",
              "target": [
                78,
                72
              ]
            }
          ]
        }
      },
      {
        "id": "p07_clucky_muddy_hat",
        "text": [
          "Clucky takes the dry hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p07_clucky_muddy_hat.webp?v=f25cea556fcd",
        "audioUrl": "/audio/production/en-US/story_page/clucky-takes-the-dry-hat-00b9592674.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Who gets to wear the hat?",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Clucky wears the hat",
            "nextPageId": "p09_pond_ending"
          },
          {
            "label": "Muddy wears the hat",
            "nextPageId": "p09_fancy_muddy_ending"
          }
        ],
        "imageAlt": "Clucky receives the clean dry hat from Muddy and Splashy beside the barn.",
        "play": {
          "prompt": "Look at the hat now.",
          "actions": [
            {
              "label": "Check for drops",
              "reveal": "No more drops. The hat is ready to wear.",
              "icon": "look",
              "target": [
                40,
                57
              ]
            },
            {
              "label": "Check Muddy's ears",
              "reveal": "That big red brim might cover Muddy's ears!",
              "icon": "look",
              "target": [
                24,
                43
              ]
            }
          ]
        }
      },
      {
        "id": "p09_pond_ending",
        "text": [
          "Clucky wears it. Splashy splashes!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p09_pond_ending.webp?v=cec401ebdd46",
        "audioUrl": "/audio/production/en-US/story_page/clucky-wears-it-splashy-splashes-d0d413b886.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How would the hat look on Muddy?",
        "skillTags": [
          "wears",
          "splashes"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Clucky wears her clean red hat while Splashy splashes in the pond and Muddy watches.",
        "replayPrompt": "How would the hat look on Muddy?",
        "endingTitle": "A hat and a splash"
      },
      {
        "id": "p09_fancy_muddy_ending",
        "text": [
          "Clucky lets Muddy wear the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p09_fancy_muddy_ending.webp?v=6a0ee2431e1c",
        "audioUrl": "/audio/production/en-US/story_page/clucky-lets-muddy-wear-the-hat-cc5a8d1986.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What if Clucky wears it?",
        "skillTags": [
          "muddy",
          "hat"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Muddy wears the clean hat with Clucky's welcoming wing gesture while Splashy watches.",
        "replayPrompt": "What if Clucky wears it?",
        "endingTitle": "Muddy tries it on"
      }
    ],
    "shortTitle": "The Missing Hat",
    "childSynopsis": "Where did Clucky’s red hat go?",
    "hook": "Clucky's red hat blows away. Where should Muddy and Splashy look?",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "mp_ra_a_02_shy_cuddly_quiet_adventure",
    "title": "Shy and Cuddly: A Quiet Hello",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Read concrete actions and track how giving space changes a meeting.",
    "cycleFocus": "guided_reading_level_a_story_choice",
    "characters": [
      "Shy",
      "Cuddly"
    ],
    "location": "Sunny Meadow Farm - big red barn, big oak tree, flower meadow",
    "targetWords": [
      "comes",
      "calls",
      "jumps",
      "back",
      "tree",
      "sits",
      "hug",
      "rests",
      "nearby"
    ],
    "highFrequencyWords": [
      "the",
      "and",
      "to"
    ],
    "hfw": [
      "the",
      "and",
      "to"
    ],
    "mediaFolder": "shy-cuddly-quiet",
    "sentenceFrame": "Shy ___. Cuddly ___.",
    "genuineFailurePageId": "p04_call_shy",
    "coverImageUrl": "/images/story-quests/covers/quiet-hello.webp?v=e934f453818b",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "Cuddly comes to meet Shy."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p01_start.webp?v=0b1004c93bd5",
        "audioUrl": "/audio/production/en-US/story_page/cuddly-comes-to-meet-shy-9867c6ca86.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "comes"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_call_shy"
          }
        ],
        "imageAlt": "Cuddly approaches the barn, where Shy peeks around the door with room to step back."
      },
      {
        "id": "p04_call_shy",
        "text": [
          "Cuddly calls. Shy jumps up!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p04_call_shy.webp?v=68f55a305519",
        "audioUrl": "/audio/production/en-US/story_page/cuddly-calls-shy-jumps-up-d76db77a25.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "calls",
          "jumps"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_cuddly"
          }
        ],
        "imageAlt": "Cuddly cups paws around the mouth for a big greeting, and Shy jumps in surprise beside the barn door.",
        "play": {
          "prompt": "What did that big hello do?",
          "actions": [
            {
              "label": "Watch Shy jump",
              "reveal": "Both feet leave the ground!",
              "icon": "look",
              "target": [
                31,
                73
              ]
            },
            {
              "label": "Listen at the barn",
              "reveal": "That hello could fill the whole barn!",
              "icon": "listen",
              "target": [
                58,
                37
              ]
            }
          ]
        }
      },
      {
        "id": "p02_cuddly",
        "text": [
          "Cuddly steps back."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p02_cuddly.webp?v=7e323b6b40b7",
        "audioUrl": "/audio/production/en-US/story_page/cuddly-steps-back-b5d97acf52.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "back"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_go_to_tree"
          }
        ],
        "imageAlt": "Cuddly lowers both paws and steps away from the barn door, leaving Shy a clear open space.",
        "play": {
          "prompt": "Give Shy a moment.",
          "actions": [
            {
              "label": "Hold still",
              "reveal": "Now Shy has room to peek out.",
              "icon": "wait",
              "target": [
                21,
                61
              ]
            },
            {
              "label": "Look past Cuddly",
              "reveal": "The way to the tree is clear. Shy can lead.",
              "icon": "look",
              "target": [
                87,
                81
              ]
            }
          ]
        }
      },
      {
        "id": "p06_go_to_tree",
        "text": [
          "Shy leads Cuddly to the tree."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p06_go_to_tree.webp?v=7dc469d042d8",
        "audioUrl": "/audio/production/en-US/story_page/shy-leads-cuddly-to-the-tree-5947acab95.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "tree"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_tree_under"
          }
        ],
        "imageAlt": "Shy walks ahead toward the oak tree while Cuddly follows at a comfortable distance."
      },
      {
        "id": "p07_tree_under",
        "text": [
          "Shy sits and Cuddly waits nearby."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p07_tree_under.webp?v=8c7e7b498a4b",
        "audioUrl": "/audio/production/en-US/story_page/shy-sits-and-cuddly-waits-nearby-e1b2440aad.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How does Shy say hello?",
        "skillTags": [
          "sits",
          "nearby"
        ],
        "choices": [
          {
            "label": "Lean in and hug",
            "nextPageId": "p08_tree_hug"
          },
          {
            "label": "Sit a little apart",
            "nextPageId": "p08_tree_purr"
          }
        ],
        "imageAlt": "Shy and Cuddly sit on the grass with a clear gap between them.",
        "play": {
          "prompt": "Let Shy pick a hello.",
          "actions": [
            {
              "label": "Look at Shy",
              "reveal": "Shy can lean in when a hug feels right.",
              "icon": "look",
              "target": [
                34,
                65
              ]
            },
            {
              "label": "Find a spot",
              "reveal": "They can sit under one tree and still have room.",
              "icon": "touch",
              "target": [
                43,
                80
              ]
            }
          ]
        }
      },
      {
        "id": "p08_tree_hug",
        "text": [
          "Shy leans in for a hug."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p08_tree_hug.webp?v=dd7b6ff81f27",
        "audioUrl": "/audio/production/en-US/story_page/shy-leans-in-for-a-hug-501e09770a.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Could they sit a little apart?",
        "skillTags": [
          "hug"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Shy leans willingly into a gentle hug with Cuddly beneath the tree.",
        "replayPrompt": "Could they sit a little apart?",
        "endingTitle": "A hug from Shy"
      },
      {
        "id": "p08_tree_purr",
        "text": [
          "Shy rests. Cuddly rests nearby."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p08_tree_purr.webp?v=016e6ab615b8",
        "audioUrl": "/audio/production/en-US/story_page/shy-rests-cuddly-rests-nearby-4f91372ee9.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Could Shy lean in for a hug?",
        "skillTags": [
          "rests",
          "nearby"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Shy sits comfortably apart from the curled-up Cuddly on the grass, with open space between them.",
        "replayPrompt": "Could Shy lean in for a hug?",
        "endingTitle": "Room under the tree"
      }
    ],
    "shortTitle": "A Quiet Hello",
    "childSynopsis": "Help Shy find a quiet way to meet.",
    "hook": "Cuddly's big hello is too loud, so Shy chooses a quieter way to meet.",
    "contentRevision": "2026-09-29-story-quests-v2"
  },
  {
    "id": "mp_ra_a_03_bouncy_speedy_fast_map",
    "title": "Bouncy and Speedy: The Flying Map",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Connect a map with visible landmarks; compare two ways to solve one problem.",
    "cycleFocus": "guided_reading_level_a_story_choice",
    "characters": [
      "Bouncy",
      "Speedy",
      "Tiny"
    ],
    "location": "Sunny Meadow Farm - farmyard, barn, duck pond, big hill, big oak tree",
    "targetWords": [
      "map",
      "tree",
      "runs",
      "wind",
      "jumps",
      "higher",
      "springs",
      "catches",
      "barn",
      "home",
      "berries",
      "find"
    ],
    "highFrequencyWords": [
      "the",
      "and",
      "to",
      "with",
      "it",
      "them",
      "up"
    ],
    "hfw": [
      "the",
      "and",
      "to",
      "with",
      "it",
      "them",
      "up"
    ],
    "mediaFolder": "bouncy-speedy-map",
    "sentenceFrame": "___ the map.",
    "genuineFailurePageId": "p04_too_fast",
    "coverImageUrl": "/images/story-quests/covers/flying-map.webp?v=e41007994e85",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "Bouncy wants to find Tiny."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p01_start.webp?v=918b04ccf603",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-wants-to-find-tiny-f5dd48c123.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "find"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_speedy"
          }
        ],
        "imageAlt": "Bouncy and Speedy study their map beside the barn, with the distant oak beyond the pond."
      },
      {
        "id": "p02_speedy",
        "text": [
          "Speedy runs off with the map."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p02_speedy.webp?v=1c8dbf3c5ecc",
        "audioUrl": "/audio/production/en-US/story_page/speedy-runs-off-with-the-map-037191d722.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "runs",
          "map"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_barn_fast"
          }
        ],
        "imageAlt": "Speedy runs along the path holding the map in his mouth while Bouncy follows behind."
      },
      {
        "id": "p03_barn_fast",
        "text": [
          "The wind takes the map."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p03_barn_fast.webp?v=b1e1cfe58c59",
        "audioUrl": "/audio/production/en-US/story_page/the-wind-takes-the-map-fe6691fc35.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "wind",
          "map"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_too_fast"
          }
        ],
        "imageAlt": "A gust lifts the map out of Speedy's mouth while Bouncy follows and watches it rise."
      },
      {
        "id": "p04_too_fast",
        "text": [
          "Speedy jumps. The map sails higher."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p04_too_fast.webp?v=4739df6c7a22",
        "audioUrl": "/audio/production/en-US/story_page/speedy-jumps-the-map-sails-higher-5750c8146e.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they catch it?",
        "skillTags": [
          "jumps",
          "map",
          "higher"
        ],
        "choices": [
          {
            "label": "Jump with Bouncy",
            "nextPageId": "p02_bouncy"
          },
          {
            "label": "Run ahead with Speedy",
            "nextPageId": "p04_map_caught"
          }
        ],
        "imageAlt": "Speedy jumps toward the map but misses as it floats above his nose; Bouncy watches from below.",
        "play": {
          "prompt": "Help them track the flying map.",
          "actions": [
            {
              "label": "Look up",
              "reveal": "It's getting high. Bouncy has a big spring jump.",
              "icon": "look",
              "target": [
                68,
                29
              ]
            },
            {
              "label": "Follow the wind",
              "reveal": "The map blows along the path. Speedy can run ahead.",
              "icon": "move",
              "target": [
                82,
                72
              ]
            }
          ]
        }
      },
      {
        "id": "p02_bouncy",
        "text": [
          "Bouncy springs up and catches it!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p02_bouncy.webp?v=53f971841ac9",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-springs-up-and-catches-it-381df69ae9.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "springs",
          "catches"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_speedy_waits"
          }
        ],
        "imageAlt": "Bouncy stretches both spring legs in a high jump and catches the map while Speedy waits below."
      },
      {
        "id": "p04_map_caught",
        "text": [
          "Speedy runs. Snap! He catches it!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p04_map_caught.webp?v=d33b135395e0",
        "audioUrl": "/audio/production/en-US/story_page/speedy-runs-snap-he-catches-it-8caeecf1ff.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "runs",
          "catches"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_speedy_waits"
          }
        ],
        "imageAlt": "Speedy catches the falling map in his mouth farther along the path as Bouncy arrives behind."
      },
      {
        "id": "p05_speedy_waits",
        "text": [
          "They spread out the map."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p05_speedy_waits.webp?v=a1e000883c6c",
        "audioUrl": "/audio/production/en-US/story_page/they-spread-out-the-map-c22edd7ec7.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "map"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_barn"
          }
        ],
        "imageAlt": "Bouncy and Speedy spread the recovered map flat on the path and examine the dotted route together.",
        "play": {
          "prompt": "Read the map together.",
          "actions": [
            {
              "label": "Hold a corner",
              "reveal": "Two friends can keep one map flat.",
              "icon": "touch",
              "target": [
                33,
                83
              ]
            },
            {
              "label": "Trace the dots",
              "reveal": "The dots go from the red barn to the tree.",
              "icon": "move",
              "target": [
                46,
                76
              ]
            }
          ]
        }
      },
      {
        "id": "p03_barn",
        "text": [
          "They walk past the barn."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p03_barn.webp?v=72568f4cb649",
        "audioUrl": "/audio/production/en-US/story_page/they-walk-past-the-barn-d978cf5df1.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "barn"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_big_tree"
          }
        ],
        "imageAlt": "Bouncy and Speedy walk together past the red barn, with the map held steadily between them and the pond ahead."
      },
      {
        "id": "p05_big_tree",
        "text": [
          "Tiny waves from the big tree."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p05_big_tree.webp?v=88d557ba422d",
        "audioUrl": "/audio/production/en-US/story_page/tiny-waves-from-the-big-tree-60041fdaa3.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Stay with Tiny or head home?",
        "skillTags": [
          "tree"
        ],
        "choices": [
          {
            "label": "Stop for berries",
            "nextPageId": "p09_tiny_snack_ending"
          },
          {
            "label": "Follow the map home",
            "nextPageId": "p09_home_ending"
          }
        ],
        "imageAlt": "Tiny waves beneath the oak beside a small bowl of red berries as Bouncy and Speedy arrive with the map.",
        "play": {
          "prompt": "Tiny is here at last!",
          "actions": [
            {
              "label": "Wave to Tiny",
              "reveal": "Tiny waves back. There's a bowl of red berries!",
              "icon": "move",
              "target": [
                75,
                81
              ]
            },
            {
              "label": "Trace the way back",
              "reveal": "The map can show the way back to the barn.",
              "icon": "touch",
              "target": [
                29,
                64
              ]
            }
          ]
        }
      },
      {
        "id": "p09_tiny_snack_ending",
        "text": [
          "Tiny shares red berries with them."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p09_tiny_snack_ending.webp?v=c05def4849c0",
        "audioUrl": "/audio/production/en-US/story_page/tiny-shares-red-berries-with-them-3e267ba477.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What if they take the map home?",
        "skillTags": [
          "berries"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Tiny offers the red berries to Bouncy and Speedy under the oak, with the recovered map open beside them.",
        "replayPrompt": "What if they take the map home?",
        "endingTitle": "Berries at the big tree"
      },
      {
        "id": "p09_home_ending",
        "text": [
          "The map leads them home."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/bouncy-speedy-map/p09_home_ending.webp?v=b64dd25db26d",
        "audioUrl": "/audio/production/en-US/story_page/the-map-leads-them-home-e4bc0ba3c3.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What if they stop for berries?",
        "skillTags": [
          "map",
          "home"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Bouncy and Speedy arrive back at the same barn gate using their recovered map.",
        "replayPrompt": "What if they stop for berries?",
        "endingTitle": "Home with the map"
      }
    ],
    "shortTitle": "The Flying Map",
    "childSynopsis": "Their map blows away. Where is Tiny?",
    "hook": "Their map blows away before they can find Tiny at the big tree.",
    "contentRevision": "2026-12-12-story-choices"
  },
  {
    "id": "mp_ra_a_04_brave_tiny_big_little_rescue",
    "title": "Brave and Tiny: The Little Rescue",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Follow a goal, a failed attempt and a practical rescue using in, out and up.",
    "cycleFocus": "guided_reading_level_a_story_choice",
    "characters": [
      "Brave",
      "Tiny",
      "Woolly",
      "Clucky"
    ],
    "location": "Sunny Meadow Farm - big barn, stone wall, flower pot, hay bale, little stream",
    "targetWords": [
      "hat",
      "thread",
      "pot",
      "slips",
      "stuck",
      "rope",
      "climbs",
      "tips",
      "feathers"
    ],
    "highFrequencyWords": [
      "the",
      "a",
      "and",
      "in",
      "up",
      "with",
      "to"
    ],
    "hfw": [
      "the",
      "a",
      "and",
      "in",
      "up",
      "with",
      "to"
    ],
    "mediaFolder": "brave-tiny-rescue",
    "sentenceFrame": "___ the hat.",
    "genuineFailurePageId": "p05_brave_stuck",
    "coverImageUrl": "/images/story-quests/covers/little-rescue.webp?v=eb8b8c1cb730",
    "startPageId": "p01_start",
    "pages": [
      {
        "id": "p01_start",
        "text": [
          "Off goes the red hat!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p01_start.webp?v=495798c052c4",
        "audioUrl": "/audio/production/en-US/story_page/off-goes-the-red-hat-8611e0f738.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_brave"
          }
        ],
        "imageAlt": "Clucky's red hat blows toward a large flowerpot as Brave, Tiny and Woolly turn to follow."
      },
      {
        "id": "p02_brave",
        "text": [
          "Brave spots a red thread."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p02_brave.webp?v=2ad63d8454ec",
        "audioUrl": "/audio/production/en-US/story_page/brave-spots-a-red-thread-703306e4a4.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "thread"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_pot"
          }
        ],
        "imageAlt": "Brave and Tiny follow the red thread from the path toward the flowerpot."
      },
      {
        "id": "p03_pot",
        "text": [
          "The thread leads into the pot."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p03_pot.webp?v=5a3041675663",
        "audioUrl": "/audio/production/en-US/story_page/the-thread-leads-into-the-pot-b7e82cd289.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "thread",
          "pot"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_hat_in_pot"
          }
        ],
        "imageAlt": "A red thread runs over the flowerpot rim to the red hat inside; Brave and Tiny inspect it.",
        "play": {
          "prompt": "Follow that red thread.",
          "actions": [
            {
              "label": "Trace the thread",
              "reveal": "It runs right over the rim of the pot.",
              "icon": "touch",
              "target": [
                37,
                77
              ]
            },
            {
              "label": "Peek into the pot",
              "reveal": "There's the hat. It's all the way down!",
              "icon": "look",
              "target": [
                53,
                65
              ]
            }
          ]
        }
      },
      {
        "id": "p04_hat_in_pot",
        "text": [
          "Brave leans in for the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p04_hat_in_pot.webp?v=6f24cd89416f",
        "audioUrl": "/audio/production/en-US/story_page/brave-leans-in-for-the-hat-aaa6188af8.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_brave_stuck"
          }
        ],
        "imageAlt": "Brave leans over the pot from a low crate toward the hat, while Tiny waits with the rope."
      },
      {
        "id": "p05_brave_stuck",
        "text": [
          "Brave slips in and gets stuck."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p05_brave_stuck.webp?v=f59bd9d8d75d",
        "audioUrl": "/audio/production/en-US/story_page/brave-slips-in-and-gets-stuck-2e2f75fb78.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can Brave get out?",
        "skillTags": [
          "slips",
          "stuck"
        ],
        "choices": [
          {
            "label": "Tip the pot",
            "nextPageId": "p06_woolly_helps"
          },
          {
            "label": "Use Tiny's rope",
            "nextPageId": "p06_tiny_helps"
          }
        ],
        "imageAlt": "Brave is inside the upright flowerpot with the hat at the bottom; Tiny and Woolly look over the rim.",
        "play": {
          "prompt": "Find a way out for Brave.",
          "actions": [
            {
              "label": "Check the pot",
              "reveal": "Woolly is big enough to tip the pot.",
              "icon": "look",
              "target": [
                58,
                71
              ]
            },
            {
              "label": "Check the rope",
              "reveal": "Tiny can lower the rope right down to Brave.",
              "icon": "help"
            }
          ]
        }
      },
      {
        "id": "p06_woolly_helps",
        "text": [
          "Woolly tips it. Brave walks out."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p06_woolly_helps.webp?v=0419409f809d",
        "audioUrl": "/audio/production/en-US/story_page/woolly-tips-it-brave-walks-out-2111cc0959.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "tips",
          "pot"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_hat_found"
          }
        ],
        "imageAlt": "Woolly gently tips the pot onto the hay while Brave walks out carrying the red hat, with Tiny beside them."
      },
      {
        "id": "p06_tiny_helps",
        "text": [
          "Tiny drops a rope to Brave."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p06_tiny_helps.webp?v=ce5500d7ba79",
        "audioUrl": "/audio/production/en-US/story_page/tiny-drops-a-rope-to-brave-d9b4ae15e6.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "rope"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_tiny_in_pot"
          }
        ],
        "imageAlt": "Tiny lowers a tan rope into the pot to Brave; the other end is securely tied around the nearby fence post."
      },
      {
        "id": "p04_tiny_in_pot",
        "text": [
          "Brave climbs up with the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p04_tiny_in_pot.webp?v=6ded594a9e5f",
        "audioUrl": "/audio/production/en-US/story_page/brave-climbs-up-with-the-hat-4e1889791c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "climbs",
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_hat_found"
          }
        ],
        "imageAlt": "Brave climbs the anchored rope out of the pot while holding the red hat, and Tiny guides the rope from outside."
      },
      {
        "id": "p05_hat_found",
        "text": [
          "Brave gives Tiny the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p05_hat_found.webp?v=cc4495c75a9d",
        "audioUrl": "/audio/production/en-US/story_page/brave-gives-tiny-the-hat-307ba91b4f.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_clucky_happy"
          }
        ],
        "imageAlt": "Brave passes the recovered red hat to Tiny in the open grass beside Clucky."
      },
      {
        "id": "p07_clucky_happy",
        "text": [
          "Tiny gives Clucky the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p07_clucky_happy.webp?v=0dfd1623f3b5",
        "audioUrl": "/audio/production/en-US/story_page/tiny-gives-clucky-the-hat-e2206d123c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Two feathers or a turn in the hat?",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Share two feathers",
            "nextPageId": "p09_fancy_brave_ending"
          },
          {
            "label": "Let Brave try it",
            "nextPageId": "p06_hat_on_brave"
          }
        ],
        "imageAlt": "Tiny gives the red hat back to Clucky, who lowers a wing to receive it while Brave watches.",
        "play": {
          "prompt": "The hat is back with Clucky.",
          "actions": [
            {
              "label": "Think of a gift",
              "reveal": "Two red feathers would make two little gifts.",
              "icon": "help"
            },
            {
              "label": "Look at Brave",
              "reveal": "One big hat. One very small chick.",
              "icon": "look",
              "target": [
                28,
                65
              ]
            }
          ]
        }
      },
      {
        "id": "p09_fancy_brave_ending",
        "text": [
          "Two red feathers for two friends."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p09_fancy_brave_ending.webp?v=79a54a24a6ef",
        "audioUrl": "/audio/production/en-US/story_page/two-red-feathers-for-two-friends-abd866235f.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What if Brave tries on the hat?",
        "skillTags": [
          "feathers"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Clucky wears her returned hat and offers one red feather to Brave and one to Tiny.",
        "replayPrompt": "What if Brave tries on the hat?",
        "endingTitle": "A pair of feathers"
      },
      {
        "id": "p06_hat_on_brave",
        "text": [
          "Clucky lets Brave try the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/brave-tiny-rescue/p06_hat_on_brave.webp?v=d627fa12dfeb",
        "audioUrl": "/audio/production/en-US/story_page/clucky-lets-brave-try-the-hat-76a7bf1e74.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What if Clucky shares two feathers?",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "imageAlt": "Brave wears Clucky's oversized hat with permission while Clucky and Tiny enjoy the playful try-on.",
        "replayPrompt": "What if Clucky shares two feathers?",
        "endingTitle": "Brave in a big hat"
      }
    ],
    "shortTitle": "The Little Rescue",
    "childSynopsis": "Brave falls into a flowerpot. Who can help?",
    "hook": "Brave falls into a flowerpot while helping Clucky find her hat.",
    "contentRevision": "2026-12-12-story-choices"
  }
];

export const dinoPalsStoryQuestMetadata = storyQuests
  .filter(quest => quest.series === "Dino Pals")
  .map(({ id, title, level, ageRange, adventureType, skillFocus, cycleFocus, series, mediaFolder }) =>
    ({ id, title, level, ageRange, adventureType, skillFocus, cycleFocus, series, mediaFolder }));

export const dinoPalsV2MediaPendingStoryQuestDrafts = [];

export function getStoryQuestById(id) {
  return storyQuests.find(quest => quest.id === id) || null;
}
