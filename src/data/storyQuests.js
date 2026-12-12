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
          "Pip",
          "Stone",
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
        "choicePrompt": "Where is that croak coming from?",
        "skillTags": [
          "Pip",
          "Stone",
          "marsh",
          "tracks",
          "reeds",
          "rock"
        ],
        "choices": [
          {
            "label": "Follow wet tracks",
            "nextPageId": "wet_edge"
          },
          {
            "label": "Part the reeds",
            "nextPageId": "rush"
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
        "id": "wet_edge",
        "skillTags": [
          "Pip",
          "tracks",
          "water"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/wet_edge.webp?v=cec8e52a21ba",
        "imageAlt": "Pip kneels beside wet prints at the water’s edge. Stone peers over his shoulder.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_tiny_tracks"
          }
        ],
        "text": [
          "Pip kneels by the tracks.",
          "Water barely covers the stones here.",
          "“Even I can wade across.”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/pip-kneels-by-the-tracks-water-barely-covers-the-stones-here-even-i-can-f8b6cb12d1.mp3",
        "narrationNeedsRebuild": false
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
          "Pip",
          "Stone",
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
          "Pip",
          "Stone",
          "frog"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_pip_speaks"
          }
        ],
        "motion": "frog"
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
          "Stone",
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
          "Pip",
          "Stone",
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
        },
        "retellRole": "setback"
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
        "choicePrompt": "How can Pip find the family?",
        "skillTags": [
          "Stone",
          "frog",
          "root",
          "hand"
        ],
        "choices": [
          {
            "label": "Look for rings",
            "nextPageId": "follow_rings"
          },
          {
            "label": "Close his eyes",
            "nextPageId": "ears"
          }
        ]
      },
      {
        "id": "follow_rings",
        "skillTags": [
          "Pip",
          "water"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/follow_rings.webp?v=acb36b730d47",
        "imageAlt": "Pip points to rings on the far side of the moonlit marsh.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_pip_listens"
          }
        ],
        "text": [
          "Pip points to ripples in the water.",
          "Ring after ring rolls toward the bank.",
          "A small croak follows."
        ],
        "audioUrl": "/audio/production/en-US/story_page/pip-points-to-ripples-in-the-water-ring-after-ring-rolls-toward-the-bank-29683f17c6.mp3",
        "narrationNeedsRebuild": false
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
        "choicePrompt": "How can the frog cross?",
        "skillTags": [
          "Pip",
          "frog",
          "water"
        ],
        "choices": [
          {
            "label": "Ride with Stone",
            "nextPageId": "feet"
          },
          {
            "label": "Make a bridge",
            "nextPageId": "palm"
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
        "id": "ears",
        "skillTags": [
          "Pip",
          "reeds",
          "water"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/ears.webp?v=c24e416a488b",
        "imageAlt": "Pip listens with his eyes shut. Stone and the frog sit quietly beside him.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_pip_listens"
          }
        ],
        "text": [
          "Pip closes his eyes.",
          "The reeds rustle. Water laps.",
          "Then he hears a little croak across the water."
        ],
        "audioUrl": "/audio/production/en-US/story_page/pip-closes-his-eyes-the-reeds-rustle-water-laps-then-he-hears-a-little-c-64f9cd7fa3.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "feet",
        "skillTags": [
          "Pip",
          "Stone",
          "frog",
          "tracks"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/feet.webp?v=82618401c1cc",
        "imageAlt": "Pip points to the prints on the bank. Stone wades in with the little frog on his palm.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_search_family"
          }
        ],
        "text": [
          "“Here!” Pip points to the wet tracks.",
          "Stone steps into the shallows.",
          "The frog sits on his palm."
        ],
        "audioUrl": "/audio/production/en-US/story_page/here-pip-points-to-the-wet-tracks-stone-steps-into-the-shallows-the-frog-d9211dce8e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "p08_search_family",
        "text": [
          "Stone holds the frog in one palm.",
          "He steps across the shallow water.",
          "Pip walks along the bank."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p08_search_family.webp?v=027d783ea223",
        "imageAlt": "Stone stands in ankle-deep water with the tiny frog resting in one open palm, taking a long step toward the far bank. Pip follows on the firm bank.",
        "audioUrl": "/audio/production/en-US/story_page/stone-holds-the-frog-in-one-palm-he-steps-across-the-shallow-water-pip-w-4c86ea2c1e.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Pip",
          "Stone",
          "frog",
          "water"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p10_family_found"
          }
        ],
        "retellRole": "action"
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
        "choicePrompt": "What makes the reeds shake?",
        "skillTags": [
          "Stone",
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
        "endingTitle": "Stone’s tiny wave",
        "replayPrompt": "What makes the reeds shake?"
      },
      {
        "id": "palm",
        "skillTags": [
          "Pip",
          "Stone",
          "frog",
          "water",
          "hand"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/palm.webp?v=6f787dedb90a",
        "imageAlt": "The little frog leaps onto Stone’s flat hand in the shallow water.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "bridge"
          }
        ],
        "text": [
          "Pip shows Stone the shallow spot.",
          "Stone lays one hand flat in the water.",
          "The frog hops on."
        ],
        "audioUrl": "/audio/production/en-US/story_page/pip-shows-stone-the-shallow-spot-stone-lays-one-hand-flat-in-the-water-t-40dd1554c7.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "bridge",
        "skillTags": [
          "Stone",
          "frog",
          "rock",
          "hand"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/bridge.webp?v=d73839a8c4fa",
        "imageAlt": "The frog jumps from Stone’s hand to the rock just beyond it.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rock_end"
          }
        ],
        "text": [
          "Stone reaches toward a flat rock.",
          "His hand makes a short bridge.",
          "The frog hops from thumb to rock."
        ],
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/stone-reaches-toward-a-flat-rock-his-hand-makes-a-short-bridge-the-frog-bd81efe29f.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "rock_end",
        "skillTags": [
          "Stone",
          "frog",
          "rock",
          "family"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/rock_end.webp?v=278a3977894d",
        "imageAlt": "Two frogs perch on Stone’s thumb. He covers his mouth with his other hand.",
        "choicePrompt": "What makes the reeds shake?",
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
        "text": [
          "The frog’s family leaps onto the rock.",
          "Four wet feet tickle Stone’s thumb.",
          "He holds very still."
        ],
        "endingTitle": "A very tickly bridge",
        "replayPrompt": "What makes the reeds shake?",
        "audioUrl": "/audio/production/en-US/story_page/the-frog-s-family-leaps-onto-the-rock-four-wet-feet-tickle-stone-s-thumb-d086162c9e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "rush",
        "skillTags": [
          "Pip",
          "reeds"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/rush.webp?v=0f9bd116d93a",
        "imageAlt": "Pip reaches across the reeds and touches a log that crosses the water.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_reeds_shake"
          }
        ],
        "text": [
          "The reeds part around a fallen log.",
          "Pip pats the wood.",
          "“A bridge!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-reeds-part-around-a-fallen-log-pip-pats-the-wood-a-bridge-d211bcd86a.mp3",
        "narrationNeedsRebuild": false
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
          "Pip",
          "Stone",
          "reeds",
          "rock"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_cave"
          }
        ]
      },
      {
        "id": "log_cave",
        "skillTags": [
          "Pip",
          "Stone",
          "frog"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_cave.webp?v=0e450d67810d",
        "imageAlt": "Stone sits down hard next to a tiny frog by the log.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_lost"
          }
        ],
        "text": [
          "A tiny frog croaks beside the log.",
          "Stone sits down with a thump.",
          "“That big sound?” says Pip. “You?”"
        ],
        "motion": "frog",
        "audioUrl": "/audio/production/en-US/story_page/a-tiny-frog-croaks-beside-the-log-stone-sits-down-with-a-thump-that-big-09af0241af.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_lost",
        "skillTags": [
          "Stone",
          "frog",
          "call",
          "family"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_lost.webp?v=3b9e713d20a9",
        "imageAlt": "The frog faces Stone. Stone leans back, taking a deep breath.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_loud"
          }
        ],
        "text": [
          "“I can’t find my family,” says the frog.",
          "Stone takes a deep breath.",
          "“I’ll call them.”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/i-can-t-find-my-family-says-the-frog-stone-takes-a-deep-breath-i-ll-call-6ff571cf55.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_loud",
        "skillTags": [
          "Pip",
          "Stone",
          "frog",
          "root"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_loud.webp?v=645efe170def",
        "imageAlt": "Stone opens his mouth wide. Pip covers his ears and the frog leaps away.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_hush"
          }
        ],
        "text": [
          "“CROAK!” bellows Stone.",
          "The frog dives under a root.",
          "Pip covers both ears."
        ],
        "retellRole": "setback",
        "audioUrl": "/audio/production/en-US/story_page/croak-bellows-stone-the-frog-dives-under-a-root-pip-covers-both-ears-8265521647.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_hush",
        "skillTags": [
          "Stone",
          "root"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_hush.webp?v=106c357e0a4f",
        "imageAlt": "Stone steps back while a tiny frog peeps from the roots.",
        "choicePrompt": "Where should Pip look for the family?",
        "choices": [
          {
            "label": "Watch the reeds",
            "nextPageId": "log_watch"
          },
          {
            "label": "Listen on the log",
            "nextPageId": "log_listen"
          }
        ],
        "text": [
          "Stone shuts his mouth.",
          "He scoots back from the root.",
          "One green nose pokes out."
        ],
        "play": {
          "prompt": "Who is ready to come out?",
          "actions": [
            {
              "label": "Look under the root",
              "reveal": "A tiny nose. The frog is listening.",
              "icon": "look",
              "target": [
                90,
                77
              ]
            },
            {
              "label": "Give it room",
              "reveal": "Stone slides back. Now there is space.",
              "icon": "touch",
              "target": [
                50,
                54
              ]
            }
          ]
        },
        "audioUrl": "/audio/production/en-US/story_page/stone-shuts-his-mouth-he-scoots-back-from-the-root-one-green-nose-pokes-93f9130467.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_watch",
        "skillTags": [
          "Pip"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_watch.webp?v=03cc76a55ab5",
        "imageAlt": "Pip kneels on the log to look across the water. Reeds bend on the far bank.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_plan"
          }
        ],
        "text": [
          "A reed bends low. Another one bends.",
          "Something tiny moves on the far bank.",
          "Pip holds still."
        ],
        "audioUrl": "/audio/production/en-US/story_page/a-reed-bends-low-another-one-bends-something-tiny-moves-on-the-far-bank-e72ca54d1e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_plan",
        "skillTags": [
          "Pip",
          "Stone",
          "frog",
          "reeds"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_plan.webp?v=d2506dc153fb",
        "imageAlt": "Pip reaches toward the little frog on the log. Stone holds a finger to his lips.",
        "choicePrompt": "How can they meet?",
        "choices": [
          {
            "label": "Let Frog call",
            "nextPageId": "p09_toadling_calls"
          },
          {
            "label": "Try the log",
            "nextPageId": "log_roll"
          }
        ],
        "text": [
          "Pip helps the frog onto the log.",
          "A little croak comes from the reeds.",
          "“Your turn,” whispers Stone."
        ],
        "audioUrl": "/audio/production/en-US/story_page/pip-helps-the-frog-onto-the-log-a-little-croak-comes-from-the-reeds-your-27319d328b.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_listen",
        "skillTags": [
          "Pip",
          "frog"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_listen.webp?v=3b3256dc4508",
        "imageAlt": "Pip rests an ear against the log beside a listening frog.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_plan"
          }
        ],
        "text": [
          "Pip puts an ear to the log.",
          "“Plop. Plop. Do you hear that?”",
          "The frog tilts its head."
        ],
        "audioUrl": "/audio/production/en-US/story_page/pip-puts-an-ear-to-the-log-plop-plop-do-you-hear-that-the-frog-tilts-its-789841eabc.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "p09_toadling_calls",
        "text": [
          "The frog stands tall on the log.",
          "“CROAK!”",
          "Small croaks answer from the reeds."
        ],
        "imageUrl": "/images/story-quests/moonwood/pip-stone-loud-thing/p09_toadling_calls.webp?v=86fdbbe569b1",
        "imageAlt": "The frog calls from a log on the near bank. Several small green frog faces peer from reeds on the opposite bank. Pip and Stone listen quietly.",
        "audioUrl": "/audio/production/en-US/story_page/the-frog-stands-tall-on-the-log-croak-small-croaks-answer-from-the-reeds-8796d237c0.mp3",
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
        ],
        "retellRole": "action"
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
        "choicePrompt": "Where do the wet tracks lead?",
        "skillTags": [
          "Pip",
          "Stone",
          "frog",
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
        "endingTitle": "The log reunion",
        "replayPrompt": "Where do the wet tracks lead?"
      },
      {
        "id": "log_roll",
        "skillTags": [
          "Stone",
          "frog"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_roll.webp?v=c0f7e0d78480",
        "imageAlt": "The frog slips on the rolling log. Stone reaches out a single finger.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_rest"
          }
        ],
        "text": [
          "A gust rocks the log.",
          "The frog slides sideways.",
          "Stone puts one finger against the bark."
        ],
        "audioUrl": "/audio/production/en-US/story_page/a-gust-rocks-the-log-the-frog-slides-sideways-stone-puts-one-finger-agai-bc98f5ffc6.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_rest",
        "skillTags": [
          "Stone",
          "frog",
          "reeds"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_rest.webp?v=f22775de7fd9",
        "imageAlt": "Stone holds the log steady. The frog heads for the reeds.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_end"
          }
        ],
        "text": [
          "Stone holds the log with one finger.",
          "The frog hops across.",
          "A green nose peeks through the reeds."
        ],
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/stone-holds-the-log-with-one-finger-the-frog-hops-across-a-green-nose-pe-4a8a902ffd.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "log_end",
        "skillTags": [
          "Stone",
          "frog",
          "family"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/log_end.webp?v=f208514eeafb",
        "imageAlt": "Four small frogs ride the log as Stone lifts his finger away.",
        "choicePrompt": "Where do the wet tracks lead?",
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
        "text": [
          "The frog lands beside its family.",
          "Stone lifts his finger.",
          "Now four frogs ride the rolling log!"
        ],
        "endingTitle": "Four on a log",
        "replayPrompt": "Where do the wet tracks lead?",
        "audioUrl": "/audio/production/en-US/story_page/the-frog-lands-beside-its-family-stone-lifts-his-finger-now-four-frogs-r-b68fdc75fa.mp3",
        "narrationNeedsRebuild": false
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
          "Two leaves droop in Fern’s garden.",
          "“Quick, Wren! They’re touching the dirt!”",
          "Wren brings two bottles."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p01_start.webp?v=972ad262989a",
        "imageAlt": "Fern points to a drooping two-leaf seedling in a small terracotta pot. Wren arrives carrying one green potion bottle and one purple bottle; an empty cauldron and closed book sit nearby.",
        "audioUrl": "/audio/production/en-US/story_page/two-leaves-droop-in-fern-s-garden-quick-wren-they-re-touching-the-dirt-w-1ae0e4721c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Fern",
          "Wren"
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
          "Fern reads the recipe. “Green helps leaves.",
          "Purple drops grow feet.",
          "Water washes them away.”"
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p02_recipe.webp?v=7fc48496199d",
        "imageAlt": "Fern reads an open recipe book showing purple drops making feet beneath a pot and blue water washing those feet away. Wren reaches toward the green bottle; the purple bottle stands beside her sleeve.",
        "audioUrl": "/audio/production/en-US/story_page/fern-reads-the-recipe-green-helps-leaves-purple-drops-grow-feet-water-wa-13b0963619.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Fern",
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
          ],
          "experiment": "recipe"
        }
      },
      {
        "id": "p03_pour_potion",
        "text": [
          "Wren reaches for the green bottle.",
          "Her sleeve tips the purple one.",
          "One splash hits all three pots."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p03_pour_potion.webp?v=42dfeafae182",
        "imageAlt": "Wren’s loose sleeve knocks over the purple bottle as she reaches toward the green one. A connected purple splash runs into the row of terracotta pots, including the small drooping seedling.",
        "audioUrl": "/audio/production/en-US/story_page/wren-reaches-for-the-green-bottle-her-sleeve-tips-the-purple-one-one-spl-9e0b67028c.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Wren",
          "pots",
          "purple",
          "green"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_all_walk"
          }
        ],
        "motion": "spill"
      },
      {
        "id": "p04_all_walk",
        "text": [
          "Six purple feet pop out.",
          "Pit-pat, pit-pat, pit-pat!",
          "The pots march through the garden gate."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p04_all_walk.webp?v=7295717a62ff",
        "imageAlt": "The same three terracotta pots march through the open garden gate on pairs of little root-feet. Wren looks from the spilled purple bottle to the departing pots; Fern turns toward the gate.",
        "audioUrl": "/audio/production/en-US/story_page/six-purple-feet-pop-out-pit-pat-pit-pat-pit-pat-the-pots-march-through-t-48ea0d2cc1.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "pots",
          "purple",
          "feet",
          "gate"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_too_late"
          }
        ],
        "motion": "march"
      },
      {
        "id": "p05_too_late",
        "text": [
          "Wren tries to catch the little pot.",
          "It steps right over her hands.",
          "Fern hums. Two pots turn."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p05_too_late.webp?v=7f57e223b8b6",
        "imageAlt": "Wren kneels reaching for the smallest walking pot, which steps over her open hands. Fern hums beside her; the other two pots turn toward Fern, responding to the sound.",
        "audioUrl": "/audio/production/en-US/story_page/wren-tries-to-catch-the-little-pot-it-steps-right-over-her-hands-fern-hu-2bcfbc0465.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can they get the pots back?",
        "skillTags": [
          "Fern",
          "Wren",
          "pot",
          "pots"
        ],
        "choices": [
          {
            "label": "Follow the little pot",
            "nextPageId": "p04_small_plant"
          },
          {
            "label": "Hum with Fern",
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
              "label": "Watch Fern",
              "reveal": "Fern hums. Two pots turn to listen.",
              "icon": "listen",
              "target": [
                38,
                32
              ]
            }
          ]
        },
        "retellRole": "setback"
      },
      {
        "id": "p04_small_plant",
        "text": [
          "Wren grabs her empty cauldron.",
          "She follows the little pot to a round door.",
          "Fern and the big pots hurry after them."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p04_small_plant.webp?v=2a80f301a437",
        "imageAlt": "The small terracotta sprout pot trots toward a low round woodland door. The other two pots follow it in a line, with Fern and Wren behind; Wren carries the empty cauldron.",
        "audioUrl": "/audio/production/en-US/story_page/wren-grabs-her-empty-cauldron-she-follows-the-little-pot-to-a-round-door-26ffec36ff.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Fern",
          "Wren",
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
          "The little pot knocks with one foot.",
          "Tap, tap. Nobody answers.",
          "Wren holds out the empty cauldron."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p05_tiny_escape.webp?v=5a65e48fa87f",
        "imageAlt": "The little pot taps the closed round door with a root-foot. The door stays closed. Wren crouches holding the empty cauldron open at ground level while the other pots queue behind.",
        "audioUrl": "/audio/production/en-US/story_page/the-little-pot-knocks-with-one-foot-tap-tap-nobody-answers-wren-holds-ou-6f84d87ef0.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "How can Wren lead them home?",
        "skillTags": [
          "Wren",
          "pot"
        ],
        "choices": [
          {
            "label": "Tap the cauldron",
            "nextPageId": "M0-8"
          },
          {
            "label": "Offer a ride",
            "nextPageId": "M1-8"
          }
        ]
      },
      {
        "id": "M0-8",
        "skillTags": [
          "Wren",
          "pots"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M0-8.webp?v=6f1e358262a3",
        "imageAlt": "Wren taps the black cauldron. Three little feet knock on the round door.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M0-9"
          }
        ],
        "text": [
          "Wren taps the cauldron twice.",
          "Tink, tink!",
          "Three pots knock on the door at once."
        ],
        "play": {
          "prompt": "Try Wren’s rhythm.",
          "actions": [
            {
              "label": "Tap the rim",
              "reveal": "Tink, tink! Three pots knock back.",
              "icon": "touch",
              "target": [
                36,
                71
              ]
            },
            {
              "label": "Play both taps",
              "reveal": "Tink, tink! All three pots answer together.",
              "icon": "listen",
              "target": [
                83,
                54
              ]
            }
          ],
          "experiment": "rhythm"
        },
        "retellRole": "action",
        "motion": "drum",
        "audioUrl": "/audio/production/en-US/story_page/wren-taps-the-cauldron-twice-tink-tink-three-pots-knock-on-the-door-at-o-7b8b646aad.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M0-9",
        "skillTags": [
          "Wren",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M0-9.webp?v=1ac416e85ef0",
        "imageAlt": "Fern runs behind the three marching pots. Wren carries her drum in front.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M0-10"
          }
        ],
        "text": [
          "Wren backs down the path with her drum.",
          "Tink, tink!",
          "Six feet patter after her."
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-backs-down-the-path-with-her-drum-tink-tink-six-feet-patter-after-h-d3b3081f09.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M0-10",
        "skillTags": [
          "Fern",
          "Wren",
          "pots",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M0-10.webp?v=2d540b46172a",
        "imageAlt": "The pots are inside the garden. Fern is at the gate and Wren sets the drum down.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M0-11"
          }
        ],
        "text": [
          "All three pots follow Wren into the garden.",
          "Fern shuts the gate.",
          "Wren puts the cauldron down."
        ],
        "audioUrl": "/audio/production/en-US/story_page/all-three-pots-follow-wren-into-the-garden-fern-shuts-the-gate-wren-puts-46a544d36b.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M0-11",
        "skillTags": [
          "Fern",
          "plant",
          "water"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M0-11.webp?v=287e90b61997",
        "imageAlt": "Fern brings water. A purple toe reaches from the little pot to the drum.",
        "choicePrompt": "Which feet should Fern wash?",
        "choices": [
          {
            "label": "Wash all six feet",
            "nextPageId": "E0-12"
          },
          {
            "label": "Keep the little drummer",
            "nextPageId": "E1-12"
          }
        ],
        "text": [
          "Fern brings a bowl of water.",
          "The little plant still droops.",
          "One foot taps the drum. Tink?"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-brings-a-bowl-of-water-the-little-plant-still-droops-one-foot-taps-8242e76b7a.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E0-12",
        "skillTags": [
          "Fern",
          "Wren",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E0-12.webp?v=044bac5e13c7",
        "imageAlt": "Fern tips water from the bowl. Wren waits at her drum.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E0-13"
          }
        ],
        "text": [
          "Fern washes all six feet away.",
          "Wren taps the cauldron.",
          "Nobody taps back."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-all-six-feet-away-wren-taps-the-cauldron-nobody-taps-back-46f0815458.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E0-13",
        "skillTags": [
          "Fern",
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E0-13.webp?v=8756cfcd7b19",
        "imageAlt": "Fern taps on the gate from outside. Wren answers on the cauldron.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E0-14"
          }
        ],
        "text": [
          "Fern slips outside and shuts the gate.",
          "Tap, tap!",
          "Wren taps back. Tink, tink!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-slips-outside-and-shuts-the-gate-tap-tap-wren-taps-back-tink-tink-cb54ed96f1.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E0-14",
        "skillTags": [
          "Fern",
          "Wren",
          "green",
          "gate",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E0-14.webp?v=b4cb0d556c06",
        "imageAlt": "Wren opens the gate, green bottle in hand. The little plant stands tall.",
        "choicePrompt": "What if Fern hums to the pots?",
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
        "text": [
          "One green drop. Up go the leaves!",
          "Wren opens the gate for Fern.",
          "“That’s our secret knock.”"
        ],
        "endingTitle": "A knock at the gate",
        "replayPrompt": "What if Fern hums to the pots?",
        "keptFeet": false,
        "audioUrl": "/audio/production/en-US/story_page/one-green-drop-up-go-the-leaves-wren-opens-the-gate-for-fern-that-s-our-2928413f65.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E1-12",
        "skillTags": [
          "Fern",
          "Wren",
          "pot",
          "pots",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E1-12.webp?v=bcd000d74739",
        "imageAlt": "Only the little pot still has feet. It and Wren take turns tapping.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E1-13"
          }
        ],
        "text": [
          "Fern washes the big pots’ feet away.",
          "The little pot taps twice.",
          "Wren taps twice."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-the-big-pots-feet-away-the-little-pot-taps-twice-wren-taps-t-301bbfb7c0.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E1-13",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E1-13.webp?v=776c9175777a",
        "imageAlt": "A little foot reaches for the drum. Wren holds up one finger.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E1-14"
          }
        ],
        "text": [
          "One small foot hangs in the air.",
          "Wren waits.",
          "TINK! “Oh! There’s a third one!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/one-small-foot-hangs-in-the-air-wren-waits-tink-oh-there-s-a-third-one-0108270f0b.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E1-14",
        "skillTags": [
          "Wren",
          "green",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E1-14.webp?v=eeb004f035f1",
        "imageAlt": "Wren and the little plant tap together. Its two leaves stand up.",
        "choicePrompt": "What if Fern hums to the pots?",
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
        "text": [
          "Wren adds a green drop. Both leaves lift.",
          "Tap, tap … TINK!",
          "This time they finish together."
        ],
        "endingTitle": "The drum lesson",
        "replayPrompt": "What if Fern hums to the pots?",
        "keptFeet": true,
        "audioUrl": "/audio/production/en-US/story_page/wren-adds-a-green-drop-both-leaves-lift-tap-tap-tink-this-time-they-fini-65f2796688.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M1-8",
        "skillTags": [
          "Wren",
          "pots"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M1-8.webp?v=d4d76f32148b",
        "imageAlt": "Wren tips the cauldron toward the three pots. An acorn lies by the step.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M1-9"
          }
        ],
        "text": [
          "Wren tips the cauldron on its side.",
          "Three pots clamber in.",
          "An acorn rolls in after them."
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-tips-the-cauldron-on-its-side-three-pots-clamber-in-an-acorn-rolls-d195ce0450.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M1-9",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M1-9.webp?v=de6230123d06",
        "imageAlt": "One purple foot curls around an acorn at the mouth of the cauldron.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M1-10"
          }
        ],
        "text": [
          "The acorn rolls out.",
          "One little foot hooks it back in.",
          "“Four passengers!” says Wren."
        ],
        "play": {
          "prompt": "Who else wants a ride?",
          "actions": [
            {
              "label": "Spot the acorn",
              "reveal": "A fourth passenger rolls away!",
              "icon": "look",
              "target": [
                61,
                85
              ]
            },
            {
              "label": "Watch the foot",
              "reveal": "It curls like a hook and catches the acorn.",
              "icon": "touch",
              "target": [
                51,
                81
              ]
            }
          ]
        },
        "retellRole": "action",
        "motion": "hook",
        "audioUrl": "/audio/production/en-US/story_page/the-acorn-rolls-out-one-little-foot-hooks-it-back-in-four-passengers-say-3f3b28c056.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M1-10",
        "skillTags": [
          "Fern",
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M1-10.webp?v=83e54a3b695e",
        "imageAlt": "Fern helps the passengers out. An acorn lies at their feet.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M1-11"
          }
        ],
        "text": [
          "Wren carries them into the garden.",
          "Fern shuts the gate and helps them out.",
          "The acorn rolls onto the path."
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-carries-them-into-the-garden-fern-shuts-the-gate-and-helps-them-out-59adf94b8e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M1-11",
        "skillTags": [
          "Fern",
          "plant",
          "purple",
          "water",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M1-11.webp?v=59cff580a2ee",
        "imageAlt": "The little pot nudges the acorn with one foot. Fern carries a blue bowl.",
        "choicePrompt": "Who will plant the acorn?",
        "choices": [
          {
            "label": "Let Wren plant it",
            "nextPageId": "E2-12"
          },
          {
            "label": "Keep two digging feet",
            "nextPageId": "E3-12"
          }
        ],
        "text": [
          "Fern brings water for six feet.",
          "The little plant droops.",
          "One purple foot nudges the acorn."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-brings-water-for-six-feet-the-little-plant-droops-one-purple-foot-n-71a313ad38.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E2-12",
        "skillTags": [
          "Fern",
          "Wren",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E2-12.webp?v=89ca3da58742",
        "imageAlt": "Fern rinses the last pot as Wren looks into her empty cauldron.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E2-13"
          }
        ],
        "text": [
          "Fern washes all six feet away.",
          "Wren looks into the empty cauldron.",
          "“One more trip?”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-all-six-feet-away-wren-looks-into-the-empty-cauldron-one-mor-80b36fe9d9.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E2-13",
        "skillTags": [
          "Fern",
          "Wren",
          "pots"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E2-13.webp?v=519baeb7c8bc",
        "imageAlt": "Wren plants an acorn in the big cauldron. Fern brings over a pot.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E2-14"
          }
        ],
        "text": [
          "Wren scoops soil into the cauldron.",
          "She tucks the acorn in.",
          "Fern sets the three pots around it."
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-scoops-soil-into-the-cauldron-she-tucks-the-acorn-in-fern-sets-the-d631f55098.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E2-14",
        "skillTags": [
          "Wren",
          "green",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E2-14.webp?v=0d19912fb879",
        "imageAlt": "Fern holds the green bottle. Wren pats the new bed of soil beside the three pots.",
        "choicePrompt": "What if Fern hums to the pots?",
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
        "text": [
          "One green drop lifts the little leaves.",
          "Wren pats the soil.",
          "“Good night, number four.”"
        ],
        "endingTitle": "A bed for four",
        "replayPrompt": "What if Fern hums to the pots?",
        "keptFeet": false,
        "audioUrl": "/audio/production/en-US/story_page/one-green-drop-lifts-the-little-leaves-wren-pats-the-soil-good-night-num-2e18470ec2.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E3-12",
        "skillTags": [
          "Fern",
          "Wren",
          "pot",
          "pots",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E3-12.webp?v=b0730efb03ac",
        "imageAlt": "Soil flies onto Wren’s shoes as the tiny pot digs with purple feet.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E3-13"
          }
        ],
        "text": [
          "Fern washes the two big pots’ feet away.",
          "The little pot digs a hole.",
          "Dirt flies over Wren’s shoes."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-the-two-big-pots-feet-away-the-little-pot-digs-a-hole-dirt-f-7a9491106c.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E3-13",
        "skillTags": [
          "Wren",
          "purple"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E3-13.webp?v=d8b503f333a6",
        "imageAlt": "Wren and the little pot press the soil over the acorn.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E3-14"
          }
        ],
        "text": [
          "Wren rolls the acorn into the hole.",
          "Two purple heels pat the dirt flat.",
          "Pit-pat!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-rolls-the-acorn-into-the-hole-two-purple-heels-pat-the-dirt-flat-pi-15a211796d.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E3-14",
        "skillTags": [
          "Wren",
          "green",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E3-14.webp?v=c9f37f130c93",
        "imageAlt": "The plant steps on Wren’s shoes with muddy feet. Its leaves stand tall.",
        "choicePrompt": "What if Fern hums to the pots?",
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
        "text": [
          "A green drop lifts both leaves.",
          "The little gardener marches over Wren’s shoes.",
          "Two muddy prints stay behind."
        ],
        "endingTitle": "The traveling gardener",
        "replayPrompt": "What if Fern hums to the pots?",
        "keptFeet": true,
        "audioUrl": "/audio/production/en-US/story_page/a-green-drop-lifts-both-leaves-the-little-gardener-marches-over-wren-s-s-7eec7ff3fd.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "p07_sing_softly",
        "text": [
          "Fern hums again.",
          "The big pots march back to her.",
          "Even the little pot turns."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p07_sing_softly.webp?v=f847bb8c6bef",
        "imageAlt": "Fern stands at her established full height and hums. The smallest pot taps one root-foot in rhythm; the other two pots turn to face her while Wren watches.",
        "audioUrl": "/audio/production/en-US/story_page/fern-hums-again-the-big-pots-march-back-to-her-even-the-little-pot-turns-7a48b57137.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Fern",
          "pot",
          "pots"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "T1-7"
          }
        ]
      },
      {
        "id": "T1-7",
        "skillTags": [
          "Fern",
          "pots"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/T1-7.webp?v=31b2c619fee3",
        "imageAlt": "Fern leads the three pots along the path. Wren watches from the open gate.",
        "choicePrompt": "How can Fern get them through the gate?",
        "choices": [
          {
            "label": "March backward",
            "nextPageId": "p08_tiny_dance"
          },
          {
            "label": "Sing a lullaby",
            "nextPageId": "M3-8"
          }
        ],
        "text": [
          "Fern takes one step toward home.",
          "The pots copy her.",
          "She turns around. So do the pots!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-takes-one-step-toward-home-the-pots-copy-her-she-turns-around-so-do-82920cef37.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "p08_tiny_dance",
        "text": [
          "Fern faces the pots and steps backward.",
          "They step toward her.",
          "“It works!” says Wren."
        ],
        "imageUrl": "/images/story-quests/moonwood/fern-wren-walking-garden/p08_tiny_dance.webp?v=4d875b7f417c",
        "imageAlt": "Fern walks backward through the garden gate, leading the same three pots in a dancing line. Wren holds the gate open; the empty cauldron remains beside the garden path.",
        "audioUrl": "/audio/production/en-US/story_page/fern-faces-the-pots-and-steps-backward-they-step-toward-her-it-works-say-dd50573913.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "Fern",
          "Wren",
          "pots"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M2-9"
          }
        ]
      },
      {
        "id": "M2-9",
        "skillTags": [
          "Fern",
          "pot",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M2-9.webp?v=7854a56f45e7",
        "imageAlt": "Fern’s heel bumps the gatepost. One tiny pot turns its feet to the side.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M2-10"
          }
        ],
        "text": [
          "Fern backs toward the gate.",
          "Her heel bumps the post.",
          "The little pot steps sideways."
        ],
        "play": {
          "prompt": "Can you see a way through?",
          "actions": [
            {
              "label": "Check the gate",
              "reveal": "The post is right behind Fern’s heel.",
              "icon": "look",
              "target": [
                26,
                60
              ]
            },
            {
              "label": "Copy one step",
              "reveal": "A step to the side takes her past it.",
              "icon": "touch",
              "target": [
                52,
                77
              ]
            }
          ]
        },
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/fern-backs-toward-the-gate-her-heel-bumps-the-post-the-little-pot-steps-a53e99999c.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M2-10",
        "skillTags": [
          "Fern",
          "Wren",
          "pot",
          "pots",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M2-10.webp?v=68baf85d57f7",
        "imageAlt": "The three pots stand in a row behind Fern as Wren closes the gate.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M2-11"
          }
        ],
        "text": [
          "Fern copies the little pot. Sideways!",
          "All three pots slip into the garden.",
          "Wren shuts the gate."
        ],
        "motion": "sidestep",
        "audioUrl": "/audio/production/en-US/story_page/fern-copies-the-little-pot-sideways-all-three-pots-slip-into-the-garden-6f952f4847.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M2-11",
        "skillTags": [
          "Fern",
          "Wren",
          "plant",
          "water"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M2-11.webp?v=a85243eb89f5",
        "imageAlt": "Fern points her foot to the left just like the smallest pot. Wren holds a bowl.",
        "choicePrompt": "Who leads the next dance?",
        "choices": [
          {
            "label": "Wash all six feet",
            "nextPageId": "E4-12"
          },
          {
            "label": "Let the pot lead",
            "nextPageId": "E5-12"
          }
        ],
        "text": [
          "Wren brings water. The little plant droops.",
          "One foot points left.",
          "Fern takes a little step left."
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-brings-water-the-little-plant-droops-one-foot-points-left-fern-take-b4a6c4ed91.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E4-12",
        "skillTags": [
          "Fern",
          "Wren",
          "pots",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E4-12.webp?v=7d437a403b09",
        "imageAlt": "Wren invites the row of three pots to watch. Fern holds the water bowl.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E4-13"
          }
        ],
        "text": [
          "Fern washes all six feet away.",
          "Wren lines up the pots.",
          "“Watch us!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-all-six-feet-away-wren-lines-up-the-pots-watch-us-b0f1024b38.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E4-13",
        "skillTags": [
          "Fern",
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E4-13.webp?v=6f5d429c62ff",
        "imageAlt": "Wren and Fern sit nose to nose in front of their audience of pots.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E4-14"
          }
        ],
        "text": [
          "Fern steps left. Wren steps right.",
          "Bump!",
          "They sit down nose to nose."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-steps-left-wren-steps-right-bump-they-sit-down-nose-to-nose-532c21ccab.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E4-14",
        "skillTags": [
          "Wren",
          "green",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E4-14.webp?v=5ea53140bc78",
        "imageAlt": "The two dancers bow from the grass. The small plant lifts its leaves.",
        "choicePrompt": "What happens at the round door?",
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
        "text": [
          "Wren adds one green drop. The leaves rise.",
          "“Can we bow from down here?”",
          "They do."
        ],
        "endingTitle": "Two left feet",
        "replayPrompt": "What happens at the round door?",
        "keptFeet": false,
        "audioUrl": "/audio/production/en-US/story_page/wren-adds-one-green-drop-the-leaves-rise-can-we-bow-from-down-here-they-20d076fa2d.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E5-12",
        "skillTags": [
          "Fern",
          "pot",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E5-12.webp?v=bf7cdb76d38c",
        "imageAlt": "Fern bends low to follow the little pot under a branch. Wren follows.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E5-13"
          }
        ],
        "text": [
          "Fern washes four feet away.",
          "The little pot steps sideways under a low branch.",
          "Fern follows."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-four-feet-away-the-little-pot-steps-sideways-under-a-low-bra-fcd65a1dd8.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E5-13",
        "skillTags": [
          "Wren",
          "pot"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E5-13.webp?v=0a4876a83bef",
        "imageAlt": "Wren reaches up to free her pointed hat from the low branch.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E5-14"
          }
        ],
        "text": [
          "Wren’s hat catches on the branch.",
          "The pot ducks.",
          "Wren ducks and pulls her hat free."
        ],
        "audioUrl": "/audio/production/en-US/story_page/wren-s-hat-catches-on-the-branch-the-pot-ducks-wren-ducks-and-pulls-her-649aec9d3c.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E5-14",
        "skillTags": [
          "Wren",
          "pot",
          "green",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E5-14.webp?v=d1f874badb9f",
        "imageAlt": "Wren carries her hat and follows the little pot with Fern.",
        "choicePrompt": "What happens at the round door?",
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
        "text": [
          "A green drop lifts the leaves.",
          "The little pot leads another lap.",
          "Wren carries her hat."
        ],
        "endingTitle": "The smallest leader",
        "replayPrompt": "What happens at the round door?",
        "keptFeet": true,
        "audioUrl": "/audio/production/en-US/story_page/a-green-drop-lifts-the-leaves-the-little-pot-leads-another-lap-wren-carr-76d60fb84b.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M3-8",
        "skillTags": [
          "Fern",
          "pots"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M3-8.webp?v=babcc4ce7b78",
        "imageAlt": "Fern sings. Three pots rest on the grass. One little purple foot points up.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M3-9"
          }
        ],
        "text": [
          "Fern sings a slow song.",
          "The pots sink down on the grass.",
          "One foot sticks straight up."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-sings-a-slow-song-the-pots-sink-down-on-the-grass-one-foot-sticks-s-dbeba396c8.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M3-9",
        "skillTags": [
          "Wren",
          "pot"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M3-9.webp?v=b7999880d34b",
        "imageAlt": "Wren puts a finger to her lips. One foot kicks up from the sleeping pot.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M3-10"
          }
        ],
        "text": [
          "The little pot snores.",
          "Its foot kicks with each snore.",
          "“I can carry that one,” whispers Wren."
        ],
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/the-little-pot-snores-its-foot-kicks-with-each-snore-i-can-carry-that-on-f937df11cb.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M3-10",
        "skillTags": [
          "Fern",
          "Wren",
          "pots",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M3-10.webp?v=3bbafe76deaf",
        "imageAlt": "Fern carries two big pots and Wren cradles the little one through the gate.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "M3-11"
          }
        ],
        "text": [
          "Fern carries two pots home. Wren carries one.",
          "They set them inside the garden.",
          "Wren shuts the gate."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-carries-two-pots-home-wren-carries-one-they-set-them-inside-the-gar-fd06e8cf09.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "M3-11",
        "skillTags": [
          "Fern",
          "plant",
          "water",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/M3-11.webp?v=ad37bb63b598",
        "imageAlt": "A purple foot sticks out from the last pot as Wren points and Fern brings water.",
        "choicePrompt": "How should the garden sleep?",
        "choices": [
          {
            "label": "Wash all six feet",
            "nextPageId": "E6-12"
          },
          {
            "label": "Keep two rocking feet",
            "nextPageId": "E7-12"
          }
        ],
        "text": [
          "Fern brings water. The little plant droops.",
          "Five feet rest.",
          "The sixth rocks back and forth."
        ],
        "play": {
          "prompt": "Which foot is awake?",
          "actions": [
            {
              "label": "Count the still feet",
              "reveal": "One, two, three, four, five.",
              "icon": "look",
              "target": [
                47,
                82
              ]
            },
            {
              "label": "Rock with it",
              "reveal": "Back and forth. One foot keeps time.",
              "icon": "touch",
              "target": [
                79,
                80
              ]
            }
          ]
        },
        "motion": "sway",
        "audioUrl": "/audio/production/en-US/story_page/fern-brings-water-the-little-plant-droops-five-feet-rest-the-sixth-rocks-99bd7635b2.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E6-12",
        "skillTags": [
          "Fern",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E6-12.webp?v=7c2abaf15a8e",
        "imageAlt": "Fern tips the last drops of water over the little pot as Wren watches.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E6-13"
          }
        ],
        "text": [
          "Fern washes the feet one by one.",
          "The last foot curls up and slips away.",
          "The garden goes still."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-the-feet-one-by-one-the-last-foot-curls-up-and-slips-away-th-9a6526921c.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E6-13",
        "skillTags": [
          "Wren",
          "pot",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E6-13.webp?v=bea62fff1833",
        "imageAlt": "Wren lifts the smallest pot and peers underneath. There are no feet.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E6-14"
          }
        ],
        "text": [
          "Snrrrr!",
          "Wren peers under the little pot.",
          "No feet. Snrrrr!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/snrrrr-wren-peers-under-the-little-pot-no-feet-snrrrr-6ddd885b21.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E6-14",
        "skillTags": [
          "Fern",
          "green",
          "gate",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E6-14.webp?v=857182a4d4b3",
        "imageAlt": "Wren tips the green bottle. Fern is asleep against the gate behind her.",
        "choicePrompt": "What happens at the round door?",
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
        "text": [
          "One green drop. The leaves lift.",
          "Behind them, Fern sleeps against the gate.",
          "Snrrrr!"
        ],
        "endingTitle": "The last snore",
        "replayPrompt": "What happens at the round door?",
        "keptFeet": false,
        "audioUrl": "/audio/production/en-US/story_page/one-green-drop-the-leaves-lift-behind-them-fern-sleeps-against-the-gate-adde3a018d.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E7-12",
        "skillTags": [
          "Fern",
          "Wren",
          "pots",
          "feet"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E7-12.webp?v=83707db53120",
        "imageAlt": "Fern dries the big pot while Wren sits on the grass with her hat off.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E7-13"
          }
        ],
        "text": [
          "Fern washes the big pots’ feet away.",
          "Wren sits down. Her hat slips off.",
          "Two little feet rock the brim."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-washes-the-big-pots-feet-away-wren-sits-down-her-hat-slips-off-two-547fbb95ea.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E7-13",
        "skillTags": [
          "Fern",
          "Wren",
          "green"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E7-13.webp?v=38251b9e5ed2",
        "imageAlt": "Wren lies on the grass beside her rocking hat and reaches for the green bottle.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "E7-14"
          }
        ],
        "text": [
          "Fern sings again. The hat sways.",
          "Wren yawns and lies beside it.",
          "She picks up the green bottle."
        ],
        "audioUrl": "/audio/production/en-US/story_page/fern-sings-again-the-hat-sways-wren-yawns-and-lies-beside-it-she-picks-u-ddf8710922.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "E7-14",
        "skillTags": [
          "Wren",
          "green",
          "feet",
          "drop"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/E7-14.webp?v=8a2d62110ca0",
        "imageAlt": "The leaves stand tall. Purple feet rock the hat next to sleeping Wren.",
        "choicePrompt": "What happens at the round door?",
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
        "text": [
          "Wren adds one green drop. The leaves rise.",
          "Down go Wren’s eyelids.",
          "Two feet rock her hat."
        ],
        "endingTitle": "Wren’s rocking hat",
        "replayPrompt": "What happens at the round door?",
        "keptFeet": true,
        "motion": "rock",
        "audioUrl": "/audio/production/en-US/story_page/wren-adds-one-green-drop-the-leaves-rise-down-go-wren-s-eyelids-two-feet-93f6c54712.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "knock_start",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/knock_start.webp?v=7745c8280dc4",
        "imageAlt": "Wren taps a flat stone with one finger. Fern looks toward the gate.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "moth"
          }
        ],
        "text": [
          "Tap, tap. Wren sits up.",
          "She taps back with one finger.",
          "“Who’s there?”"
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/tap-tap-wren-sits-up-she-taps-back-with-one-finger-who-s-there-227cd5457d.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "moth",
        "skillTags": [],
        "imageUrl": "/images/story-quests/expanded/moonwood/moth.webp?v=6ddbcc87cb20",
        "imageAlt": "Wren points to a tiny pale moth under a curled leaf on top of the post.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rattle"
          }
        ],
        "text": [
          "A moth sleeps under a folded leaf.",
          "Tap! The gatepost shakes.",
          "The moth opens one eye."
        ],
        "episode": 2,
        "play": {
          "prompt": "Find the light sleeper.",
          "actions": [
            {
              "label": "Check the leaf",
              "reveal": "It bends into a tiny roof.",
              "icon": "look",
              "target": [
                78,
                36
              ]
            },
            {
              "label": "Listen for a tap",
              "reveal": "The whole post shakes with each tap.",
              "icon": "touch",
              "target": [
                70,
                63
              ]
            }
          ]
        },
        "audioUrl": "/audio/production/en-US/story_page/a-moth-sleeps-under-a-folded-leaf-tap-the-gatepost-shakes-the-moth-opens-8737840fc0.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "rattle",
        "skillTags": [
          "Fern",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/rattle.webp?v=ea3d98cba50c",
        "imageAlt": "Fern holds the gate. A long shadow falls across the path by Wren.",
        "choicePrompt": "Which clue comes first?",
        "choices": [
          {
            "label": "Follow the sound",
            "nextPageId": "sound"
          },
          {
            "label": "Watch the shadow",
            "nextPageId": "shade"
          }
        ],
        "text": [
          "Fern holds the gate still. Silence.",
          "She lets go. Tap, tap!",
          "A long shadow jumps across the path."
        ],
        "episode": 2,
        "play": {
          "prompt": "Try holding the gate.",
          "actions": [
            {
              "label": "Hold it still",
              "reveal": "The tapping stops. The shadow rests.",
              "icon": "touch",
              "target": [
                50,
                55
              ]
            },
            {
              "label": "Let go",
              "reveal": "Something jumps with every tap!",
              "icon": "look",
              "target": [
                62,
                85
              ]
            }
          ]
        },
        "retellRole": "setback",
        "motion": "latch",
        "audioUrl": "/audio/production/en-US/story_page/fern-holds-the-gate-still-silence-she-lets-go-tap-tap-a-long-shadow-jump-966fd3a3ad.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "knock_feet",
        "skillTags": [
          "Wren",
          "purple"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/knock_feet.webp?v=a1a1ca54d436",
        "imageAlt": "A little pot raises its purple foot beside Wren. She sits up to listen.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "moth"
          }
        ],
        "text": [
          "Tap, tap. One purple foot taps back.",
          "Wren sits up.",
          "“Who’s there?”"
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/tap-tap-one-purple-foot-taps-back-wren-sits-up-who-s-there-25e3dc624c.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "sound",
        "skillTags": [
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/sound.webp?v=e7c9055d6b3b",
        "imageAlt": "Wren cups her ear by the gate. The moth is under its leaf.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "buzz"
          }
        ],
        "text": [
          "Wren puts one ear near the gate.",
          "Tap, tap. Then a buzz!",
          "“There are two sounds!”"
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/wren-puts-one-ear-near-the-gate-tap-tap-then-a-buzz-there-are-two-sounds-a30dc5e197.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "buzz",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/buzz.webp?v=dcfa6aba91c8",
        "imageAlt": "Wren presses a strip of bark against the wooden post.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "clang"
          }
        ],
        "text": [
          "A strip of bark buzzes on the post.",
          "Wren holds it down.",
          "The buzz stops."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/a-strip-of-bark-buzzes-on-the-post-wren-holds-it-down-the-buzz-stops-2393f02759.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "clang",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/clang.webp?v=fd8db00217c5",
        "imageAlt": "Wren points as the latch hits the post right under the moth’s leaf.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "gust"
          }
        ],
        "text": [
          "Tap! The latch hits the post again.",
          "The moth opens both eyes.",
          "“That’s the knock!” says Wren."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/tap-the-latch-hits-the-post-again-the-moth-opens-both-eyes-that-s-the-kn-55432325ea.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "gust",
        "skillTags": [
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/gust.webp?v=fa28edbb8740",
        "imageAlt": "Wind sweeps through the gate and lifts the latch. Loose leaves fly past.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "moss"
          }
        ],
        "text": [
          "A gust pushes the gate.",
          "The latch lifts and drops.",
          "The leaf shakes under the moth."
        ],
        "episode": 2,
        "play": {
          "prompt": "What makes the noise?",
          "actions": [
            {
              "label": "Check the wind",
              "reveal": "A gust shifts the gate.",
              "icon": "look",
              "target": [
                46,
                67
              ]
            },
            {
              "label": "Try the latch",
              "reveal": "It knocks against the post.",
              "icon": "touch",
              "target": [
                70,
                54
              ]
            }
          ]
        },
        "audioUrl": "/audio/production/en-US/story_page/a-gust-pushes-the-gate-the-latch-lifts-and-drops-the-leaf-shakes-under-t-64de1a97b3.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "moss",
        "skillTags": [
          "Fern",
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/moss.webp?v=a8e1e8ea617e",
        "imageAlt": "The moth balances on Wren’s finger. Fern brings a tuft of green moss.",
        "choicePrompt": "How can the moth get some sleep?",
        "choices": [
          {
            "label": "Pad the latch",
            "nextPageId": "pad"
          },
          {
            "label": "Move the shelter",
            "nextPageId": "seat"
          }
        ],
        "text": [
          "Fern finds soft moss by the wall.",
          "Wren holds out her hand.",
          "The moth climbs onto her finger."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/fern-finds-soft-moss-by-the-wall-wren-holds-out-her-hand-the-moth-climbs-ceece106cc.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "pad",
        "skillTags": [
          "Fern",
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/pad.webp?v=47f22b2bf99f",
        "imageAlt": "Wren puts the moth back under its roof. Fern tucks moss into the latch.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "soft"
          }
        ],
        "text": [
          "Wren sets the moth under its leaf.",
          "Fern tucks moss under the latch."
        ],
        "episode": 2,
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/wren-sets-the-moth-under-its-leaf-fern-tucks-moss-under-the-latch-e6b892e553.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "soft",
        "skillTags": [
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/soft.webp?v=25ef5d7a867b",
        "imageAlt": "With the gate shut, Wren leans close to the moss under the latch.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "soft_end"
          }
        ],
        "text": [
          "The gate swings shut.",
          "The latch lands on soft moss.",
          "Wren leans in. “Did it shut?”"
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/the-gate-swings-shut-the-latch-lands-on-soft-moss-wren-leans-in-did-it-s-59e51632dc.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "soft_end",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/soft_end.webp?v=dca71ea4391a",
        "imageAlt": "Wren tiptoes away from the little moth asleep above the padded latch.",
        "choicePrompt": "What makes that long shadow jump?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "knock_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "text": [
          "One soft tap. An antenna brushes the leaf.",
          "The moth sleeps on the post.",
          "Wren tiptoes away."
        ],
        "episode": 2,
        "endingTitle": "A whisper of moss",
        "replayPrompt": "What makes that long shadow jump?",
        "audioUrl": "/audio/production/en-US/story_page/one-soft-tap-an-antenna-brushes-the-leaf-the-moth-sleeps-on-the-post-wre-2f2d3b865e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "seat",
        "skillTags": [
          "Fern",
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/seat.webp?v=9b3e969e1384",
        "imageAlt": "The tiny moth steps onto a leaf in Wren’s hand.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "carry"
          }
        ],
        "text": [
          "Wren offers the folded leaf.",
          "The moth steps off her finger.",
          "Fern holds the gate still."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/wren-offers-the-folded-leaf-the-moth-steps-off-her-finger-fern-holds-the-5197493347.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "carry",
        "skillTags": [
          "Fern",
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/carry.webp?v=9c6ec7c90b7a",
        "imageAlt": "Fern carries the moth on a leaf. Wren watches over the gate.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "fronds"
          }
        ],
        "text": [
          "Fern takes the leaf in both hands.",
          "“Easy,” says Wren.",
          "One antenna peeps over the edge."
        ],
        "episode": 2,
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/fern-takes-the-leaf-in-both-hands-easy-says-wren-one-antenna-peeps-over-6d74b05c09.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "fronds",
        "skillTags": [
          "Fern"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/fronds.webp?v=eac998dee0ca",
        "imageAlt": "Wren and Fern tuck the moth into a sheltered spot among the ferns.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "fronds_end"
          }
        ],
        "text": [
          "Under the tall ferns, the air is still.",
          "Fern sets the leaf on the moss.",
          "Far away, the latch taps again."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/under-the-tall-ferns-the-air-is-still-fern-sets-the-leaf-on-the-moss-far-01194a9224.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "fronds_end",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/fronds_end.webp?v=a6cc2c575415",
        "imageAlt": "The moth is asleep under its leaf in the ferns. Wren leans close.",
        "choicePrompt": "What makes that long shadow jump?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "knock_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "text": [
          "An antenna taps the roof of the leaf.",
          "The moth curls up on the moss.",
          "Wren folds her hands."
        ],
        "episode": 2,
        "endingTitle": "A bed under ferns",
        "replayPrompt": "What makes that long shadow jump?",
        "audioUrl": "/audio/production/en-US/story_page/an-antenna-taps-the-roof-of-the-leaf-the-moth-curls-up-on-the-moss-wren-65db977d0e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "shade",
        "skillTags": [
          "Fern",
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/shade.webp?v=6dba836ff19b",
        "imageAlt": "Wren points to the narrow shadow stretching across the garden wall.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "leaf"
          }
        ],
        "text": [
          "Wren points to a long, thin shadow.",
          "It flicks up the wall.",
          "Fern follows it back to the gate."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/wren-points-to-a-long-thin-shadow-it-flicks-up-the-wall-fern-follows-it-9c9868af35.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "leaf",
        "skillTags": [],
        "imageUrl": "/images/story-quests/expanded/moonwood/leaf.webp?v=ca95622dd4dc",
        "imageAlt": "A broad leaf pokes out under the raised latch.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "loose"
          }
        ],
        "text": [
          "A big leaf sticks under the latch.",
          "The wind lifts the leaf.",
          "Up jumps the shadow!"
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/a-big-leaf-sticks-under-the-latch-the-wind-lifts-the-leaf-up-jumps-the-s-c7641c83f4.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "loose",
        "skillTags": [
          "Fern"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/loose.webp?v=3e413fe1a269",
        "imageAlt": "Fern holds the big leaf. The latch hangs down beneath the moth.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "crack"
          }
        ],
        "text": [
          "Fern pulls out the big leaf.",
          "Tap! The latch drops again.",
          "The little moth clings to its shelter."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/fern-pulls-out-the-big-leaf-tap-the-latch-drops-again-the-little-moth-cl-7bfe193f5f.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "crack",
        "skillTags": [
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/crack.webp?v=d2c99698809e",
        "imageAlt": "Wren points to the gap between the gate and the post.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "wedge"
          }
        ],
        "text": [
          "Wren crouches by the gate.",
          "A gap opens and shuts in the wind.",
          "“It still moves!”"
        ],
        "episode": 2,
        "play": {
          "prompt": "Why does the gate move?",
          "actions": [
            {
              "label": "Find the gap",
              "reveal": "The gate has room to swing.",
              "icon": "look",
              "target": [
                72,
                78
              ]
            },
            {
              "label": "Press the wood",
              "reveal": "The gap gets smaller. There it goes again!",
              "icon": "touch",
              "target": [
                63,
                51
              ]
            }
          ]
        },
        "audioUrl": "/audio/production/en-US/story_page/wren-crouches-by-the-gate-a-gap-opens-and-shuts-in-the-wind-it-still-mov-d1df24be98.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "wedge",
        "skillTags": [
          "Fern",
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/wedge.webp?v=002a4a2edac8",
        "imageAlt": "Fern holds the large leaf. Wren has a little wooden wedge ready.",
        "choicePrompt": "How can they help the moth?",
        "choices": [
          {
            "label": "Brace the gate",
            "nextPageId": "brace"
          },
          {
            "label": "Fold another shelter",
            "nextPageId": "tent"
          }
        ],
        "text": [
          "Wren finds a smooth wedge of wood.",
          "Fern bends the big leaf in half.",
          "“Just the right size!”"
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/wren-finds-a-smooth-wedge-of-wood-fern-bends-the-big-leaf-in-half-just-t-61afb9de29.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "brace",
        "skillTags": [
          "Fern",
          "Wren",
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/brace.webp?v=4949310f78c1",
        "imageAlt": "Wren slides the wedge under the gate. Fern presses against the boards.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "firm"
          }
        ],
        "text": [
          "Wren slides the wedge under the gate.",
          "Fern gives the gate a push."
        ],
        "episode": 2,
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/wren-slides-the-wedge-under-the-gate-fern-gives-the-gate-a-push-1ceebba3e6.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "firm",
        "skillTags": [
          "gate"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/firm.webp?v=c9d82b86ad9b",
        "imageAlt": "Leaves blow past. The gate stays still. The little moth peeps out.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "firm_end"
          }
        ],
        "text": [
          "The wind blows. The gate stays still.",
          "The shadow stays still, too.",
          "One tiny shadow wiggles."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/the-wind-blows-the-gate-stays-still-the-shadow-stays-still-too-one-tiny-20eacfa8f4.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "firm_end",
        "skillTags": [],
        "imageUrl": "/images/story-quests/expanded/moonwood/firm_end.webp?v=f7fd97efb30c",
        "imageAlt": "A tiny moth shadow rests on the wall above Wren and Fern.",
        "choicePrompt": "What can Wren hear at the gate?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "knock_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "text": [
          "The moth taps its leaf with one antenna.",
          "Its wings fold tight.",
          "Both shadows rest at last."
        ],
        "episode": 2,
        "endingTitle": "The last little shadow",
        "replayPrompt": "What can Wren hear at the gate?",
        "audioUrl": "/audio/production/en-US/story_page/the-moth-taps-its-leaf-with-one-antenna-its-wings-fold-tight-both-shadow-cbba056a53.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "tent",
        "skillTags": [
          "Fern",
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/tent.webp?v=2b8fc97a3242",
        "imageAlt": "Fern helps Wren set a folded leaf tent on the stone wall.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "two"
          }
        ],
        "text": [
          "Fern folds the big leaf into a tent.",
          "Wren carries it to the garden wall."
        ],
        "episode": 2,
        "retellRole": "action",
        "audioUrl": "/audio/production/en-US/story_page/fern-folds-the-big-leaf-into-a-tent-wren-carries-it-to-the-garden-wall-8055cd469f.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "two",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/two.webp?v=d4798e211296",
        "imageAlt": "One shelter rests on the gatepost and the new tent stands on the wall.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "fly"
          }
        ],
        "text": [
          "Wren sets the tent out of the wind.",
          "Two leaves. Two little homes.",
          "The moth turns toward the wall."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/wren-sets-the-tent-out-of-the-wind-two-leaves-two-little-homes-the-moth-2de5dce21b.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "fly",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/fly.webp?v=30d7b0ac3d7e",
        "imageAlt": "Wren and Fern watch the moth fly over to the leaf tent.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "tent_end"
          }
        ],
        "text": [
          "The moth flutters over to the tent.",
          "It slips under the big leaf.",
          "Wren waits."
        ],
        "episode": 2,
        "audioUrl": "/audio/production/en-US/story_page/the-moth-flutters-over-to-the-tent-it-slips-under-the-big-leaf-wren-wait-999bd91927.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "tent_end",
        "skillTags": [
          "Wren"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/tent_end.webp?v=fd0c7da8ad66",
        "imageAlt": "Wren lifts one finger toward the moth under its new leaf roof.",
        "choicePrompt": "What can Wren hear at the gate?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "knock_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ],
        "text": [
          "Tap! One antenna waves inside the tent.",
          "Wren waves one finger back.",
          "The moth tucks in its wings."
        ],
        "episode": 2,
        "endingTitle": "A tent for one",
        "replayPrompt": "What can Wren hear at the gate?",
        "audioUrl": "/audio/production/en-US/story_page/tap-one-antenna-waves-inside-the-tent-wren-waves-one-finger-back-the-mot-3d29419b76.mp3",
        "narrationNeedsRebuild": false
      }
    ],
    "shortTitle": "The Walking Garden",
    "childSynopsis": "Wren’s potion gives the flowerpots feet.",
    "hook": "Wren’s potion gives the flowerpots feet.",
    "readingSupport": "Listen together or read with an adult; independent reading depends on the child’s taught words and reading experience.",
    "coverImageAlt": "Wren’s potion gives the flowerpots feet.",
    "contentRevision": "2026-12-12-story-choices",
    "episode": {
      "title": "The Midnight Knock",
      "startPageId": "knock_start",
      "alternateStartPageId": "knock_feet"
    }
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
          "Luna",
          "Burrow",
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
          "Luna",
          "Burrow",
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
        "choicePrompt": "Which way to the star room?",
        "skillTags": [
          "stream",
          "roots",
          "path"
        ],
        "choices": [
          {
            "label": "Try the stones",
            "nextPageId": "mirror"
          },
          {
            "label": "Dig a tunnel",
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
        "id": "mirror",
        "skillTags": [
          "Burrow",
          "map",
          "stream"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/mirror.webp?v=ec9420c9b4cc",
        "imageAlt": "Burrow and Luna look down at their reflections and an upside-down star.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_upstream"
          }
        ],
        "text": [
          "Burrow looks down at the stream.",
          "A star shines upside down in the water.",
          "He turns his map around."
        ],
        "audioUrl": "/audio/production/en-US/story_page/burrow-looks-down-at-the-stream-a-star-shines-upside-down-in-the-water-h-c103e36f84.mp3",
        "narrationNeedsRebuild": false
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
        "choicePrompt": "",
        "skillTags": [
          "Luna",
          "Burrow",
          "stone",
          "wing"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_cross_stones"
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
          "Luna",
          "Burrow",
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
          "Luna",
          "Burrow",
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
          "Burrow",
          "shell",
          "door",
          "point"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_burrow_repairs"
          }
        ],
        "retellRole": "setback"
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
          "Luna",
          "Burrow",
          "map",
          "point"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "match"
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
        "id": "match",
        "skillTags": [
          "Burrow",
          "map",
          "stream",
          "point"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/match.webp?v=c7b1631c765c",
        "imageAlt": "Burrow holds up the map. The star on the map matches the shape in the door.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_door_opens"
          }
        ],
        "text": [
          "Burrow remembers the star in the stream.",
          "“Upside down!”",
          "He turns the map. One point faces up."
        ],
        "audioUrl": "/audio/production/en-US/story_page/burrow-remembers-the-star-in-the-stream-upside-down-he-turns-the-map-one-796f9f6ed4.mp3",
        "narrationNeedsRebuild": false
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
          "Burrow",
          "door"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_map_inside"
          }
        ],
        "retellRole": "action",
        "motion": "shell"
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
        "choicePrompt": "What should they trace?",
        "skillTags": [
          "Burrow",
          "map",
          "stars",
          "stone"
        ],
        "choices": [
          {
            "label": "Follow the gold",
            "nextPageId": "trails"
          },
          {
            "label": "Find the wings",
            "nextPageId": "orbit"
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
        "id": "trails",
        "skillTags": [
          "Burrow",
          "map"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/trails.webp?v=2f421ce6fe8a",
        "imageAlt": "Burrow traces the gold line on the map as it curves across the stone floor.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_gold_path"
          }
        ],
        "text": [
          "A golden trail loops across the floor.",
          "Burrow traces the bends on his map.",
          "“The river has that shape!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/a-golden-trail-loops-across-the-floor-burrow-traces-the-bends-on-his-map-c85e53aa96.mp3",
        "narrationNeedsRebuild": false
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
        "choicePrompt": "What is hiding in the tunnel?",
        "skillTags": [
          "Burrow",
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
        "endingTitle": "Moonwood from above",
        "replayPrompt": "What is hiding in the tunnel?"
      },
      {
        "id": "orbit",
        "skillTags": [
          "Luna",
          "Burrow"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/orbit.webp?v=3bafb58096c8",
        "imageAlt": "Burrow holds a pencil. Blue stars form a pair of wings in the pool.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p10_door_open_ending"
          }
        ],
        "text": [
          "Luna looks into a pool by the table.",
          "Two blue wings shine in the water.",
          "Burrow takes out his pencil."
        ],
        "audioUrl": "/audio/production/en-US/story_page/luna-looks-into-a-pool-by-the-table-two-blue-wings-shine-in-the-water-bu-14a24fc824.mp3",
        "narrationNeedsRebuild": false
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
        "choicePrompt": "What is hiding in the tunnel?",
        "skillTags": [
          "Luna",
          "Burrow",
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
        "endingTitle": "An owl made of stars",
        "replayPrompt": "What is hiding in the tunnel?"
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
          "Luna",
          "Burrow",
          "door",
          "roots",
          "stone"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "notch"
          }
        ]
      },
      {
        "id": "notch",
        "skillTags": [
          "Luna",
          "Burrow",
          "point"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/notch.webp?v=c47c2042c265",
        "imageAlt": "Burrow feels along a star-shaped carving under the roots.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "dust"
          }
        ],
        "text": [
          "One root curls around a star in the rock.",
          "“A point goes up,” says Luna.",
          "Burrow traces it with a claw."
        ],
        "audioUrl": "/audio/production/en-US/story_page/one-root-curls-around-a-star-in-the-rock-a-point-goes-up-says-luna-burro-a3f0cf456e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "dust",
        "skillTags": [
          "Luna",
          "Burrow",
          "shell",
          "door"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/dust.webp?v=edb18c0846c8",
        "imageAlt": "Burrow holds the star shell point down near the stone door.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "snap"
          }
        ],
        "text": [
          "Burrow blows dust off the door.",
          "Luna hands him the shell.",
          "He holds it upside down."
        ],
        "audioUrl": "/audio/production/en-US/story_page/burrow-blows-dust-off-the-door-luna-hands-him-the-shell-he-holds-it-upsi-47358f6279.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "snap",
        "skillTags": [
          "Burrow",
          "roots",
          "point"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/snap.webp?v=2486d7cd1474",
        "imageAlt": "A broken point falls to the ground. Burrow and Luna stare.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "collect"
          }
        ],
        "text": [
          "Burrow pushes hard. Snap!",
          "One point breaks off.",
          "Even the roots shake."
        ],
        "retellRole": "setback",
        "audioUrl": "/audio/production/en-US/story_page/burrow-pushes-hard-snap-one-point-breaks-off-even-the-roots-shake-db7cd542bc.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "collect",
        "skillTags": [
          "Burrow",
          "map",
          "point"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/collect.webp?v=7f63547e0ad6",
        "imageAlt": "Burrow brings the broken point to the map beside the rest of the shell.",
        "choicePrompt": "How can they check the shape?",
        "choices": [
          {
            "label": "Trace the print",
            "nextPageId": "turn_claw"
          },
          {
            "label": "Ask Luna",
            "nextPageId": "turn_owl"
          }
        ],
        "text": [
          "Burrow picks up the point.",
          "He sets both pieces on the map.",
          "A star shows through the dust."
        ],
        "play": {
          "prompt": "Look for a match.",
          "actions": [
            {
              "label": "Touch the break",
              "reveal": "The point fits against the larger piece.",
              "icon": "touch",
              "target": [
                48,
                72
              ]
            },
            {
              "label": "Find a print",
              "reveal": "Dust leaves a star on the map.",
              "icon": "look",
              "target": [
                58,
                82
              ]
            }
          ]
        },
        "audioUrl": "/audio/production/en-US/story_page/burrow-picks-up-the-point-he-sets-both-pieces-on-the-map-a-star-shows-th-408b003082.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "turn_claw",
        "skillTags": [
          "Burrow",
          "point"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/turn_claw.webp?v=4f07dc3a06f2",
        "imageAlt": "Burrow traces the top of the star with his claw.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "fit"
          }
        ],
        "text": [
          "Burrow traces the top with a claw.",
          "“One point goes up!”",
          "He fits the pieces together."
        ],
        "audioUrl": "/audio/production/en-US/story_page/burrow-traces-the-top-with-a-claw-one-point-goes-up-he-fits-the-pieces-t-4a9a3c4371.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "fit",
        "skillTags": [
          "Luna",
          "Burrow",
          "door"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/fit.webp?v=24d0e38b8a1f",
        "imageAlt": "The whole shell fits in the door. A golden path shines through the opening.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "under"
          }
        ],
        "text": [
          "Burrow fits both pieces in the hole.",
          "One soft push. The door swings wide.",
          "“Much better,” says Luna."
        ],
        "retellRole": "action",
        "motion": "shell",
        "audioUrl": "/audio/production/en-US/story_page/burrow-fits-both-pieces-in-the-hole-one-soft-push-the-door-swings-wide-m-dd8447feec.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "under",
        "skillTags": [
          "Burrow",
          "stars"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/under.webp?v=1fe4425e225a",
        "imageAlt": "Burrow points up toward the roots above a stone table. A blue star shines below it.",
        "choicePrompt": "Which lights will they follow?",
        "choices": [
          {
            "label": "Crawl under",
            "nextPageId": "under_table"
          },
          {
            "label": "Fly up",
            "nextPageId": "sky"
          }
        ],
        "text": [
          "A star glows beneath the table.",
          "A trail of tiny stars climbs the wall.",
          "Burrow points at a root overhead."
        ],
        "audioUrl": "/audio/production/en-US/story_page/a-star-glows-beneath-the-table-a-trail-of-tiny-stars-climbs-the-wall-bur-ff19c784e4.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "turn_owl",
        "skillTags": [
          "Luna",
          "Burrow",
          "map",
          "wing"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/turn_owl.webp?v=235a968f4b98",
        "imageAlt": "Luna points to a star on the map. A matching shape sits in the door.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "fit"
          }
        ],
        "text": [
          "Luna nudges the map with her wing.",
          "The star lines up with the carving.",
          "Burrow fits the pieces together."
        ],
        "audioUrl": "/audio/production/en-US/story_page/luna-nudges-the-map-with-her-wing-the-star-lines-up-with-the-carving-bur-e1a7192c3b.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "under_table",
        "skillTags": [
          "Luna",
          "Burrow"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/under_table.webp?v=3cca01dd68a8",
        "imageAlt": "Burrow crawls under the table. Luna looks at a trail of blue points.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "under_end"
          }
        ],
        "text": [
          "Burrow crawls beneath the table.",
          "Little points of light link up.",
          "“Luna! Come under here!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/burrow-crawls-beneath-the-table-little-points-of-light-link-up-luna-come-b2684b467e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "under_end",
        "skillTags": [
          "stars",
          "roots"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/under_end.webp?v=6a929944c741",
        "imageAlt": "Two bright dots light the ends of the path on Burrow’s map.",
        "choicePrompt": "What shines in the stream?",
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
        "text": [
          "The stars draw their tunnel through the roots.",
          "A dot shines at each end.",
          "“Now we can find our way back!”"
        ],
        "endingTitle": "A way home",
        "replayPrompt": "What shines in the stream?",
        "audioUrl": "/audio/production/en-US/story_page/the-stars-draw-their-tunnel-through-the-roots-a-dot-shines-at-each-end-n-0a06984284.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "sky",
        "skillTags": [
          "Luna"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/sky.webp?v=75377bf353ce",
        "imageAlt": "Luna lifts the bark high above Burrow. A beam of light shines down.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "sky_end"
          }
        ],
        "text": [
          "Luna flies up to the highest root.",
          "She lifts a loose curl of bark.",
          "A line of moonlight slips through."
        ],
        "audioUrl": "/audio/production/en-US/story_page/luna-flies-up-to-the-highest-root-she-lifts-a-loose-curl-of-bark-a-line-09e8584cd8.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "sky_end",
        "skillTags": [
          "Burrow"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/sky_end.webp?v=95296bf1e874",
        "imageAlt": "Five shafts of moonlight meet on the floor. Burrow stands in the star.",
        "choicePrompt": "What shines in the stream?",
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
        "text": [
          "Moonlight pours through five little holes.",
          "A huge star lands on the floor.",
          "Burrow stands right in the middle."
        ],
        "endingTitle": "A star big enough",
        "replayPrompt": "What shines in the stream?",
        "audioUrl": "/audio/production/en-US/story_page/moonlight-pours-through-five-little-holes-a-huge-star-lands-on-the-floor-7a0e40c84d.mp3",
        "narrationNeedsRebuild": false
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
          "Flint",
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
          "Dewdrop",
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
        "choicePrompt": "Where will they search?",
        "skillTags": [
          "Flint",
          "roots",
          "moss",
          "lantern",
          "gold"
        ],
        "choices": [
          {
            "label": "Check the channel",
            "nextPageId": "channel"
          },
          {
            "label": "Try the bank",
            "nextPageId": "soft_bank"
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
        "id": "channel",
        "skillTags": [
          "Flint",
          "water",
          "gold"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/channel.webp?v=400d793240cd",
        "imageAlt": "Flint and Dewdrop look at two channels that fork in the rock.",
        "choicePrompt": "Which clue leads to the cave?",
        "choices": [
          {
            "label": "Trace the specks",
            "nextPageId": "p06_moth_path"
          },
          {
            "label": "Follow a snore",
            "nextPageId": "p06_quiet_tree"
          }
        ],
        "text": [
          "The gold specks mark two little channels.",
          "Flint points to a fork in the rock.",
          "“Water once ran both ways.”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-gold-specks-mark-two-little-channels-flint-points-to-a-fork-in-the-r-93536fa52a.mp3",
        "narrationNeedsRebuild": false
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
          "Flint",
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
          "Dewdrop",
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
          "Flint",
          "Dewdrop",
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
          "Flint",
          "water",
          "slab",
          "lantern"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_heavy_crystal"
          }
        ],
        "retellRole": "setback"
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
          "Flint",
          "Dewdrop",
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
          "Flint",
          "Dewdrop",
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
          "Flint",
          "Dewdrop",
          "water",
          "slab"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_glow_wakes"
          }
        ],
        "retellRole": "action",
        "motion": "stream"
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
        "choicePrompt": "How can they quiet the splash?",
        "skillTags": [
          "Dewdrop",
          "glow"
        ],
        "choices": [
          {
            "label": "Cushion the fall",
            "nextPageId": "p10_gentle_ending"
          },
          {
            "label": "Split the stream",
            "nextPageId": "fork_end"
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
          "Flint",
          "Dewdrop",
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
        "choicePrompt": "Who is snoring under the bank?",
        "skillTags": [
          "Flint",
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
        "endingTitle": "The soft splash",
        "replayPrompt": "Who is snoring under the bank?"
      },
      {
        "id": "fork_end",
        "skillTags": [
          "glow",
          "stream",
          "path",
          "roots",
          "gold"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/fork_end.webp?v=37d27c2193b2",
        "imageAlt": "Glowing streams split around a tree. The little glow swims under the roots.",
        "choicePrompt": "Who is snoring under the bank?",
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
        "text": [
          "A second stream winds between the roots.",
          "The glow follows it under an arch.",
          "Gold light fills the path."
        ],
        "endingTitle": "Two golden paths",
        "replayPrompt": "Who is snoring under the bank?",
        "audioUrl": "/audio/production/en-US/story_page/a-second-stream-winds-between-the-roots-the-glow-follows-it-under-an-arc-0ff62b0340.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "soft_bank",
        "skillTags": [
          "Dewdrop",
          "roots",
          "moss"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/soft_bank.webp?v=4cdcbacf220c",
        "imageAlt": "Dewdrop bends toward a mossy hollow. Flint holds the lantern above her.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "nest"
          }
        ],
        "text": [
          "A tiny snore comes from under the roots.",
          "Dewdrop touches a deep pad of moss.",
          "“It’s quieter here.”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/a-tiny-snore-comes-from-under-the-roots-dewdrop-touches-a-deep-pad-of-mo-9b8c6073ea.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "nest",
        "skillTags": [
          "Flint",
          "glow",
          "moss"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/nest.webp?v=a6517c926faa",
        "imageAlt": "A small gold creature sleeps in the hollow under a tree root.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "startle"
          }
        ],
        "text": [
          "Under a root, the glow snores on moss.",
          "Its tail curls over its ears.",
          "Flint leans closer."
        ],
        "audioUrl": "/audio/production/en-US/story_page/under-a-root-the-glow-snores-on-moss-its-tail-curls-over-its-ears-flint-a9e69d06c2.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "startle",
        "skillTags": [
          "Flint",
          "Dewdrop",
          "glow"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/startle.webp?v=9de8ab993df5",
        "imageAlt": "Flint cups a hand to his mouth. The glow presses its paws to its ears.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "splash"
          }
        ],
        "text": [
          "“Up you get!” calls Flint.",
          "The glow covers its ears.",
          "“Shh,” says Dewdrop. “Listen.”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/up-you-get-calls-flint-the-glow-covers-its-ears-shh-says-dewdrop-listen-5d282749b8.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "splash",
        "skillTags": [
          "Flint",
          "slab",
          "lantern"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/splash.webp?v=24910d638add",
        "imageAlt": "Flint falls back into the stream and his lantern splashes into the water.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "push"
          }
        ],
        "text": [
          "Flint races back to the slab.",
          "His foot slips. In goes his lantern!",
          "The light goes out."
        ],
        "retellRole": "setback",
        "audioUrl": "/audio/production/en-US/story_page/flint-races-back-to-the-slab-his-foot-slips-in-goes-his-lantern-the-ligh-1d933ca0d6.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "push",
        "skillTags": [
          "Flint",
          "Dewdrop",
          "slab",
          "lantern"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/push.webp?v=a131832b924a",
        "imageAlt": "Flint presses both hands against the huge slab. The lantern is dark.",
        "choicePrompt": "Where can water get through?",
        "choices": [
          {
            "label": "Feel the edge",
            "nextPageId": "pry"
          },
          {
            "label": "Look for drips",
            "nextPageId": "find_gap"
          }
        ],
        "text": [
          "Dewdrop sets the dark lantern on the bank.",
          "Flint pushes the slab.",
          "It will not budge."
        ],
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-sets-the-dark-lantern-on-the-bank-flint-pushes-the-slab-it-will-b13b443c03.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "pry",
        "skillTags": [
          "Flint",
          "water"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/pry.webp?v=bc3dbe48ed06",
        "imageAlt": "Flint pulls a stone from the gap as a little water trickles out.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "lever"
          }
        ],
        "text": [
          "Flint feels along the bottom edge.",
          "One stone wiggles.",
          "He pulls it out. Water seeps through."
        ],
        "audioUrl": "/audio/production/en-US/story_page/flint-feels-along-the-bottom-edge-one-stone-wiggles-he-pulls-it-out-wate-464d71f57e.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "lever",
        "skillTags": [
          "Flint",
          "Dewdrop",
          "water",
          "slab"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/lever.webp?v=5d8a5dfd0fa9",
        "imageAlt": "Flint uses a branch to lift the slab. Dewdrop guides the freed water.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "awake"
          }
        ],
        "text": [
          "Flint slides a branch under the slab.",
          "He leans on it. The slab lifts.",
          "Dewdrop guides the water back."
        ],
        "retellRole": "action",
        "motion": "stream",
        "audioUrl": "/audio/production/en-US/story_page/flint-slides-a-branch-under-the-slab-he-leans-on-it-the-slab-lifts-dewdr-c00eabd101.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "awake",
        "skillTags": [
          "glow",
          "water",
          "stream"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/awake.webp?v=6fa1a3bc8980",
        "imageAlt": "The glow reaches down from the green bank toward the trickle.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "cover"
          }
        ],
        "text": [
          "Water trickles onto the soft bank.",
          "One golden ear pops up.",
          "The glow dips a paw in the stream."
        ],
        "audioUrl": "/audio/production/en-US/story_page/water-trickles-onto-the-soft-bank-one-golden-ear-pops-up-the-glow-dips-a-a37bb578e7.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "cover",
        "skillTags": [
          "Dewdrop",
          "glow",
          "moss"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/cover.webp?v=2ac57eaa872a",
        "imageAlt": "Dewdrop lifts a leaf near a splashing waterfall. A gold tail peeks out.",
        "choicePrompt": "What can they build for the glow?",
        "choices": [
          {
            "label": "Float a raft",
            "nextPageId": "raft"
          },
          {
            "label": "Make a den",
            "nextPageId": "den"
          }
        ],
        "text": [
          "A splash sends the glow behind a leaf.",
          "Dewdrop remembers the quiet moss.",
          "“Where can we make a quiet spot?”"
        ],
        "play": {
          "prompt": "What makes the glow hide?",
          "actions": [
            {
              "label": "Watch the splash",
              "reveal": "Each splash makes the glow duck.",
              "icon": "look",
              "target": [
                84,
                73
              ]
            },
            {
              "label": "Touch the moss",
              "reveal": "It is thick and soft. It soaks up drops.",
              "icon": "touch",
              "target": [
                63,
                78
              ]
            }
          ]
        },
        "audioUrl": "/audio/production/en-US/story_page/a-splash-sends-the-glow-behind-a-leaf-dewdrop-remembers-the-quiet-moss-w-068360d8ae.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "find_gap",
        "skillTags": [
          "Flint",
          "Dewdrop",
          "stream",
          "slab"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/find_gap.webp?v=1edfb9ae4493",
        "imageAlt": "Dewdrop points to a tiny drip. Flint lifts a loose stone.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "lever"
          }
        ],
        "text": [
          "Dewdrop spots a drip below the slab.",
          "“There!” Flint tugs a loose stone free.",
          "A thin stream slips through."
        ],
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-spots-a-drip-below-the-slab-there-flint-tugs-a-loose-stone-free-e1e908a5b6.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "raft",
        "skillTags": [
          "Flint",
          "glow",
          "path",
          "moss",
          "gold"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/raft.webp?v=c9da44be1be9",
        "imageAlt": "The glow curls up on a mossy leaf and floats along a golden path.",
        "choicePrompt": "What do the gold specks show?",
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
        "text": [
          "Flint lays soft moss on a leaf.",
          "The glow climbs aboard.",
          "Gold light fills the path."
        ],
        "endingTitle": "A leaf boat",
        "replayPrompt": "What do the gold specks show?",
        "audioUrl": "/audio/production/en-US/story_page/flint-lays-soft-moss-on-a-leaf-the-glow-climbs-aboard-gold-light-fills-t-dd72e94ab3.mp3",
        "narrationNeedsRebuild": false
      },
      {
        "id": "den",
        "skillTags": [
          "Dewdrop",
          "glow",
          "water",
          "path",
          "gold"
        ],
        "imageUrl": "/images/story-quests/expanded/moonwood/den.webp?v=1212d583df30",
        "imageAlt": "Dewdrop guides the golden stream toward the glow in a mossy nook.",
        "choicePrompt": "What do the gold specks show?",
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
        "text": [
          "Dewdrop guides water under the mossy bank.",
          "The glow curls up in a nook.",
          "Gold light fills the path."
        ],
        "endingTitle": "A snug little nook",
        "replayPrompt": "What do the gold specks show?",
        "audioUrl": "/audio/production/en-US/story_page/dewdrop-guides-water-under-the-mossy-bank-the-glow-curls-up-in-a-nook-go-e1023ebef2.mp3",
        "narrationNeedsRebuild": false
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
          "Chompy",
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
          "Chompy",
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
          "Chompy",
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
          "Chompy",
          "Grumpy",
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
            "label": "Call for melon",
            "nextPageId": "p06_grumpy_full"
          },
          {
            "label": "Fetch a melon",
            "nextPageId": "melon_hunt"
          }
        ],
        "choicePrompt": "How can Chompy get melon?",
        "imageAlt": "Chompy holds up a purple berry. Grumpy turns his head toward a patch of broad green leaves.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "berries",
          "melon",
          "leaves"
        ]
      },
      {
        "id": "p06_grumpy_full",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p06_grumpy_full.webp?v=14b1e52a8db5",
        "audioUrl": "/audio/production/en-US/story_page/grumpy-picks-fresh-leaves-chompy-calls-sunny-for-some-melon-70827ac548.mp3",
        "text": [
          "Grumpy picks fresh leaves.",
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
          "Chompy",
          "Sunny",
          "Grumpy",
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
          "Chompy",
          "Sunny",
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
          "Sunny",
          "Grumpy",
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
          "Chompy",
          "Bouncy",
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
          "Chompy",
          "Grumpy",
          "berries",
          "melon"
        ],
        "replayPrompt": "What if you take the berries straight to Sunny?",
        "endingTitle": "Grumpy's Melon Slice"
      },
      {
        "id": "p04_sunny_shares",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p04_sunny_shares.webp?v=5137f6361d19",
        "audioUrl": "/audio/production/en-US/story_page/sunny-brings-melon-slices-to-the-rock-chompy-sets-down-his-berry-basket-767d8c53c8.mp3",
        "text": [
          "Sunny brings melon slices to the rock.",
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
          "Chompy",
          "Sunny",
          "berry",
          "basket",
          "melon",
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
          "Bouncy",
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
            "label": "Make a clean bowl",
            "nextPageId": "p08_berry_mess_ending"
          },
          {
            "label": "Start a rinsing line",
            "nextPageId": "rinsing_line"
          }
        ],
        "choicePrompt": "How can they serve the berries?",
        "imageAlt": "The same leaf basket tips off the picnic rock; berries spill and Bouncy plants both springs.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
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
        },
        "motion": "berries"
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
          "Chompy",
          "Sunny",
          "Bouncy",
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
          "Chompy",
          "Sunny",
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
          "Grumpy",
          "Bouncy",
          "leaf",
          "leaves",
          "picnic",
          "four"
        ]
      },
      {
        "id": "p08_leaf_hat_ending",
        "imageUrl": "/images/story-quests/dino-pals/chompy-lunch-hunt/p08_leaf_hat_ending.webp?v=045ab52a5e58",
        "audioUrl": "/audio/production/en-US/story_page/chompy-passes-the-bowl-around-the-rock-four-friends-tuck-into-lunch-eabc109943.mp3",
        "text": [
          "Chompy passes the bowl around the rock.",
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
          "Chompy",
          "bowl",
          "rock",
          "four"
        ],
        "replayPrompt": "Can you set the table with Grumpy?",
        "endingTitle": "The Berries Bounce Back"
      },
      {
        "id": "melon_hunt",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/melon_hunt.webp?v=c31d5aba99c8",
        "imageAlt": "Chompy carries the leaf basket to Sunny by a ripe striped melon on a vine.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "melon_roll"
          }
        ],
        "text": [
          "Chompy finds Sunny by a melon vine.",
          "“One for Grumpy, please!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/chompy-finds-sunny-by-a-melon-vine-one-for-grumpy-please-02e6771427.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Chompy",
          "Sunny",
          "Grumpy",
          "melon"
        ]
      },
      {
        "id": "melon_roll",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/melon_roll.webp?v=0dba3e4e5623",
        "imageAlt": "A striped melon rolls down the slope with Chompy chasing and Sunny behind. The basket stays by the vines.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "melon_stop"
          }
        ],
        "text": [
          "Sunny nudges the melon. It rolls away!",
          "Chompy races after it."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-nudges-the-melon-it-rolls-away-chompy-races-after-it-a4f76a7ac2.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Chompy",
          "Sunny",
          "melon"
        ],
        "play": {
          "prompt": "Help stop the melon.",
          "actions": [
            {
              "label": "Watch it roll",
              "reveal": "The round melon rolls down the hill.",
              "icon": "move",
              "target": [
                78,
                77
              ]
            },
            {
              "label": "Call for help",
              "reveal": "Chompy needs a friend at the bottom!",
              "icon": "help",
              "target": [
                43,
                48
              ]
            }
          ]
        },
        "motion": "melon"
      },
      {
        "id": "melon_stop",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/melon_stop.webp?v=4ff297813dea",
        "imageAlt": "Grumpy catches the rolling melon against his club tail on a bed of broad leaves. Chompy watches.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "melon_split"
          }
        ],
        "text": [
          "Grumpy blocks it with his tail.",
          "Plop! Right on his leaves."
        ],
        "audioUrl": "/audio/production/en-US/story_page/grumpy-blocks-it-with-his-tail-plop-right-on-his-leaves-a3294b2672.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "leaves"
        ]
      },
      {
        "id": "melon_split",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/melon_split.webp?v=e829c4946732",
        "imageAlt": "Bouncy brings a basket of berries to Chompy and Grumpy. Two red melon halves lie on the pile of leaves.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "melon_feast"
          }
        ],
        "text": [
          "The melon splits down the middle.",
          "Bouncy brings the berry basket."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-melon-splits-down-the-middle-bouncy-brings-the-berry-basket-5c10ffb9dc.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "berry",
          "basket",
          "melon"
        ]
      },
      {
        "id": "melon_feast",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/melon_feast.webp?v=1e416f6ded37",
        "imageAlt": "Grumpy eats melon from a split half resting on green leaves. Chompy, Sunny and Bouncy share the berries from their leaf basket.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "Grumpy munches melon and leaves.",
          "Three friends share the berries."
        ],
        "audioUrl": "/audio/production/en-US/story_page/grumpy-munches-melon-and-leaves-three-friends-share-the-berries-bfe82d5104.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "berries",
          "melon",
          "leaves"
        ],
        "endingTitle": "The melon catcher",
        "replayPrompt": "What fruit might Sunny bring to the picnic?"
      },
      {
        "id": "rinsing_line",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/rinsing_line.webp?v=e2e3a019ce70",
        "imageAlt": "Bouncy offers purple berries. Chompy dips red berries into the stream beside the picnic rock.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "pass_berries"
          }
        ],
        "text": [
          "Bouncy passes berries to Chompy.",
          "Chompy rinses them in the stream."
        ],
        "audioUrl": "/audio/production/en-US/story_page/bouncy-passes-berries-to-chompy-chompy-rinses-them-in-the-stream-e3e0e252a2.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Chompy",
          "Bouncy",
          "berries"
        ],
        "play": {
          "prompt": "Pass the berries.",
          "actions": [
            {
              "label": "Pick one up",
              "reveal": "Bouncy can hand it to Chompy.",
              "icon": "touch",
              "target": [
                42,
                58
              ]
            },
            {
              "label": "Rinse a berry",
              "reveal": "The stream washes off the dirt.",
              "icon": "move",
              "target": [
                69,
                79
              ]
            }
          ]
        }
      },
      {
        "id": "pass_berries",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/pass_berries.webp?v=eb3f33d299aa",
        "imageAlt": "Chompy hands berries to Sunny over the picnic rock. Grumpy carries four big leaves in his mouth. Melon slices rest on the rock.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "leaf_slide"
          }
        ],
        "text": [
          "Sunny takes the clean berries.",
          "Grumpy brings four big leaves."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-takes-the-clean-berries-grumpy-brings-four-big-leaves-457e544b56.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
          "Grumpy",
          "berries",
          "leaves",
          "four"
        ]
      },
      {
        "id": "berry_line_ending",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/berry_line_ending.webp?v=566eac9ef929",
        "imageAlt": "Bouncy holds up a leaf slide and Chompy reaches for the last red berry. Grumpy munches leaves and Sunny sits beside the melon.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "Bouncy slides fruit down the leaf.",
          "Four friends munch. One berry to go!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/bouncy-slides-fruit-down-the-leaf-four-friends-munch-one-berry-to-go-b74fd46052.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "berry",
          "leaf",
          "fruit",
          "four"
        ],
        "endingTitle": "The berry slide",
        "replayPrompt": "What happens if Grumpy gets the first berry?"
      },
      {
        "id": "leaf_slide",
        "imageUrl": "/images/story-quests/expanded/dino/picnic/leaf_slide.webp?v=c9238fa45b71",
        "imageAlt": "Bouncy angles one big clean leaf from the rock toward a second clean leaf below. A single red berry rolls onto the slide.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "berry_line_ending"
          }
        ],
        "text": [
          "A berry rolls off the rock.",
          "Bouncy makes a slide with a leaf."
        ],
        "audioUrl": "/audio/production/en-US/story_page/a-berry-rolls-off-the-rock-bouncy-makes-a-slide-with-a-leaf-92ac5eec23.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "berry",
          "leaf",
          "rock"
        ]
      }
    ],
    "shortTitle": "Chompy’s Picnic",
    "childSynopsis": "Will everyone find a favorite picnic food?",
    "hook": "Will everyone find a favorite picnic food?",
    "contentRevision": "2026-12-12-branching-1"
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
          "Sunny",
          "Grumpy",
          "Dozy",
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
          "Grumpy",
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
          "Sunny",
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
            "label": "Next",
            "nextPageId": "rock_leak"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny, Grumpy and Dozy look at a broad leaf on the wet ground; it is too small to cover all three.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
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
          "Dozy",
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
          "Sunny",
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
            "nextPageId": "catch_drip"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny, Grumpy and Dozy shelter in the cave; a roof crack drips onto their resting spot.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Dozy",
          "pillow",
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
          "Sunny",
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
        "imageAlt": "Grumpy presses a leaf into place on the cave roof. Inside, Sunny and Dozy smile beside the damp pillow.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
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
          "Sunny",
          "Dozy",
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
          "Dozy",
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
          "Sunny",
          "Grumpy",
          "Dozy",
          "dry",
          "pillow"
        ],
        "replayPrompt": "What if Sunny tries the big rock first?",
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
          "Sunny",
          "Grumpy",
          "Dozy",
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
          "Grumpy",
          "boat"
        ],
        "replayPrompt": "Can a rock keep the rain off Dozy?",
        "endingTitle": "A Boat for Grumpy"
      },
      {
        "id": "catch_drip",
        "imageUrl": "/images/story-quests/expanded/dino/rain/catch_drip.webp?v=a1c414bee6b0",
        "imageAlt": "Sunny holds up a curled leaf just below a big drip. Grumpy watches. Dozy clutches his wet blue pillow.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "full_cup"
          }
        ],
        "text": [
          "Sunny curls a leaf into a cup.",
          "Plip! One drop lands inside."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-curls-a-leaf-into-a-cup-plip-one-drop-lands-inside-69e385cde9.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
          "leaf"
        ],
        "play": {
          "prompt": "Watch the leaf cup.",
          "actions": [
            {
              "label": "Catch a drop",
              "reveal": "Plip! The leaf can hold a little water.",
              "icon": "touch",
              "target": [
                43,
                57
              ]
            },
            {
              "label": "Look up",
              "reveal": "More drops are on the way.",
              "icon": "look",
              "target": [
                42,
                22
              ]
            }
          ]
        },
        "motion": "rain"
      },
      {
        "id": "full_cup",
        "imageUrl": "/images/story-quests/expanded/dino/rain/full_cup.webp?v=cfef9bd844ee",
        "imageAlt": "Drops splash into the leaf cup and water spills over its sides. Grumpy looks up at the leak. Dozy hugs his blue pillow.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_leaf_roof"
          }
        ],
        "text": [
          "Plip! Plip! The cup spills over.",
          "“Try the roof!” says Grumpy."
        ],
        "audioUrl": "/audio/production/en-US/story_page/plip-plip-the-cup-spills-over-try-the-roof-says-grumpy-6ce9ca4f67.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy"
        ]
      },
      {
        "id": "rock_leak",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_leak.webp?v=b4e908b0144f",
        "imageAlt": "Sunny holds up a long green leaf in her mouth. Water drips onto it. Grumpy looks up and Dozy sits with his wet pillow.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rock_slide"
          }
        ],
        "text": [
          "They take the leaf to Cozy Cave.",
          "Drip! The roof leaks here, too."
        ],
        "audioUrl": "/audio/production/en-US/story_page/they-take-the-leaf-to-cozy-cave-drip-the-roof-leaks-here-too-cc1137a960.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "leaf",
          "cave",
          "drip"
        ],
        "play": {
          "prompt": "Try the leaf.",
          "actions": [
            {
              "label": "Tilt the leaf",
              "reveal": "Water runs off the low end.",
              "icon": "move",
              "target": [
                48,
                34
              ]
            },
            {
              "label": "Trace the crack",
              "reveal": "The drops come through the roof.",
              "icon": "look",
              "target": [
                50,
                13
              ]
            }
          ]
        }
      },
      {
        "id": "rock_slide",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_slide.webp?v=fe3ac11c6dae",
        "imageAlt": "Sunny angles the broad leaf like a slide under the leak. Water runs off its tip toward the cave entrance.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rock_patch"
          }
        ],
        "text": [
          "Sunny tilts the leaf under the drip.",
          "Water runs down to the door."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-tilts-the-leaf-under-the-drip-water-runs-down-to-the-door-16126f345e.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
          "leaf",
          "drip"
        ]
      },
      {
        "id": "rock_patch",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_patch.webp?v=124e29b21855",
        "imageAlt": "Sunny lays leaves over the cave roof. Below, Dozy holds the leaf slide under the drip. Grumpy watches beside the wet pillow.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rock_seal"
          }
        ],
        "text": [
          "Dozy holds the slide.",
          "Sunny lays leaves over the crack."
        ],
        "audioUrl": "/audio/production/en-US/story_page/dozy-holds-the-slide-sunny-lays-leaves-over-the-crack-3385db45cc.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
          "Dozy",
          "leaves"
        ]
      },
      {
        "id": "rock_seal",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_seal.webp?v=f5c93ec3497d",
        "imageAlt": "Grumpy plants his feet on the leaves covering the roof. Inside, Sunny smiles at Dozy. The pillow is still wet but no drops fall.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rock_dry"
          }
        ],
        "text": [
          "Grumpy stamps the last leaf flat.",
          "The drip stops."
        ],
        "audioUrl": "/audio/production/en-US/story_page/grumpy-stamps-the-last-leaf-flat-the-drip-stops-8941b20adf.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "leaf",
          "drip"
        ]
      },
      {
        "id": "rock_dry",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_dry.webp?v=2e4c4fd6d743",
        "imageAlt": "After the rain, sunlight reaches the pillow and broad leaf inside the cave. Sunny and Dozy spread them to dry.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "rock_sun"
          }
        ],
        "text": [
          "Sunny sets the pillow in the sun.",
          "Dozy spreads the wet leaf beside it."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-sets-the-pillow-in-the-sun-dozy-spreads-the-wet-leaf-beside-it-d29f9884fd.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
          "Dozy",
          "wet",
          "pillow",
          "leaf",
          "sun"
        ]
      },
      {
        "id": "rock_sun",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_sun.webp?v=c629183f2917",
        "imageAlt": "A sunbeam shines across Dozy’s face in the dry cave next to his dry blue pillow and large leaf. Sunny stands nearby.",
        "choicePrompt": "How can they block the sun?",
        "choices": [
          {
            "label": "Prop up the leaf",
            "nextPageId": "rock_shade"
          },
          {
            "label": "Cover his eyes",
            "nextPageId": "rock_mask"
          }
        ],
        "text": [
          "Dozy’s pillow dries. The leaf dries, too.",
          "Sun shines in his eyes."
        ],
        "audioUrl": "/audio/production/en-US/story_page/dozy-s-pillow-dries-the-leaf-dries-too-sun-shines-in-his-eyes-1bb8c8453d.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Dozy",
          "pillow",
          "leaf",
          "sun"
        ]
      },
      {
        "id": "rock_shade",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_shade.webp?v=df712ca7d2bb",
        "imageAlt": "Sunny stands a big leaf on end in a beam of sunlight. Dozy sleeps in its shadow with his head on the blue star pillow.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "Sunny props up the leaf.",
          "One cool shadow covers Dozy’s eyes."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-props-up-the-leaf-one-cool-shadow-covers-dozy-s-eyes-bd2d9a2b71.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny",
          "Dozy",
          "leaf"
        ],
        "endingTitle": "A roof for one",
        "replayPrompt": "Could Sunny start at the cave instead?"
      },
      {
        "id": "rock_mask",
        "imageUrl": "/images/story-quests/expanded/dino/rain/rock_mask.webp?v=e4c1e7799ca9",
        "imageAlt": "A green leaf covers Dozy’s eyes as he smiles on his star pillow. Grumpy winks beside Sunny in the sunny opening.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "Dozy tucks the leaf over his eyes.",
          "“Night,” he says at noon."
        ],
        "audioUrl": "/audio/production/en-US/story_page/dozy-tucks-the-leaf-over-his-eyes-night-he-says-at-noon-2c62834839.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Dozy",
          "leaf"
        ],
        "endingTitle": "Night at noon",
        "replayPrompt": "What if the friends go straight to the cave?"
      }
    ],
    "shortTitle": "Sunny’s Rainy Rescue",
    "childSynopsis": "Help Sunny find shelter from the rain.",
    "hook": "Dozy's pillow is getting soaked. Can Sunny find a dry place?",
    "contentRevision": "2026-12-12-branching-1"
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
            "nextPageId": "dry_patch"
          }
        ],
        "choicePrompt": "How can Grumpy get comfy?",
        "imageAlt": "A single twig pokes Grumpy’s side under a shady berry bush.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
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
        },
        "motion": "twig"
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
          "Grumpy",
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
          "Grumpy",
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
            "label": "Next",
            "nextPageId": "twig_test"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Sunny arrives by the path; Grumpy points his nose towards the stuck twig.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "Sunny",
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
          "Grumpy",
          "Sunny",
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
          "Grumpy",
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
          "Grumpy",
          "Sunny"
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
          "Grumpy",
          "Sunny",
          "path"
        ],
        "replayPrompt": "Is the stream a better place to nap?",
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
          "Grumpy",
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
          "Chompy",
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
          "Grumpy",
          "Chompy",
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
          "Chompy",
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
          "Grumpy",
          "Chompy",
          "fish"
        ],
        "replayPrompt": "Can Grumpy move the twig by the bush?",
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
          "Grumpy",
          "Chompy",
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
          "Wiggly",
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
          "Grumpy",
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
          "Grumpy"
        ],
        "replayPrompt": "Could Grumpy stay dry by moving the twig?",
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
          "Grumpy",
          "Fancy",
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
            "nextPageId": "base_stone"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy tells Fancy what happened beside the fallen tower.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "Fancy",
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
            "nextPageId": "test_stack"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Grumpy and Fancy rebuild the tower beside a shady tree on the stream bank.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "Fancy",
          "stones"
        ]
      },
      {
        "id": "p07_tower_rebuilt",
        "imageUrl": "/images/story-quests/dino-pals/grumpy-almost-good-day/p07_tower_rebuilt.webp?v=8c31d074d414",
        "audioUrl": "/audio/production/en-US/story_page/fancy-pats-the-top-stone-grumpy-naps-under-the-tree-d225b19425.mp3",
        "text": [
          "Fancy pats the top stone.",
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
          "Grumpy",
          "Fancy",
          "stone"
        ],
        "replayPrompt": "Where can Grumpy nap near the berry bush?",
        "endingTitle": "The Stone Tower Stands"
      },
      {
        "id": "twig_test",
        "imageUrl": "/images/story-quests/expanded/dino/nap/twig_test.webp?v=07ebd3d63815",
        "imageAlt": "Grumpy presses the twig flat with one front foot by the berry bush. Sunny watches from the path.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "twig_pop"
          }
        ],
        "text": [
          "Grumpy puts one foot on the twig.",
          "Down it goes."
        ],
        "audioUrl": "/audio/production/en-US/story_page/grumpy-puts-one-foot-on-the-twig-down-it-goes-f209e9afaa.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "twig"
        ]
      },
      {
        "id": "twig_pop",
        "imageUrl": "/images/story-quests/expanded/dino/nap/twig_pop.webp?v=bcc65c38788b",
        "imageAlt": "Grumpy lifts his foot. The twig springs up under his chin. Sunny looks surprised.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "twig_plan"
          }
        ],
        "text": [
          "Up comes his foot.",
          "Up comes the twig. Poke!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/up-comes-his-foot-up-comes-the-twig-poke-9202dc18be.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "twig"
        ]
      },
      {
        "id": "twig_plan",
        "imageUrl": "/images/story-quests/expanded/dino/nap/twig_plan.webp?v=19dea7a2a723",
        "imageAlt": "Sunny presses the twig beside the root with one front foot. She and Grumpy look at each other.",
        "choicePrompt": "What can Grumpy try now?",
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
        "text": [
          "Sunny puts her foot by the root.",
          "“Shall I help?”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/sunny-puts-her-foot-by-the-root-shall-i-help-f2112680d7.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Sunny"
        ]
      },
      {
        "id": "dry_patch",
        "imageUrl": "/images/story-quests/expanded/dino/nap/dry_patch.webp?v=e943efc4d769",
        "imageAlt": "Grumpy tests a patch of grass on the dry bank with one front foot beside the shallow stream.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "dry_chin"
          }
        ],
        "text": [
          "Grumpy pats a patch of grass.",
          "Dry on top."
        ],
        "audioUrl": "/audio/production/en-US/story_page/grumpy-pats-a-patch-of-grass-dry-on-top-d192008462.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy"
        ],
        "play": {
          "prompt": "Check the bank.",
          "actions": [
            {
              "label": "Pat the grass",
              "reveal": "Nothing splashes here. This grass is dry.",
              "icon": "touch",
              "target": [
                57,
                66
              ]
            },
            {
              "label": "Find the water",
              "reveal": "The stream runs right beside the grass.",
              "icon": "look",
              "target": [
                81,
                66
              ]
            }
          ]
        }
      },
      {
        "id": "dry_chin",
        "imageUrl": "/images/story-quests/expanded/dino/nap/dry_chin.webp?v=c76240c56e55",
        "imageAlt": "Grumpy rests his chin on the grass beside the stream. His tail curls up behind him.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "stream_foot"
          }
        ],
        "text": [
          "He tests it with his chin.",
          "Dry underneath, too."
        ],
        "audioUrl": "/audio/production/en-US/story_page/he-tests-it-with-his-chin-dry-underneath-too-bbf109781d.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": []
      },
      {
        "id": "stream_foot",
        "imageUrl": "/images/story-quests/expanded/dino/nap/stream_foot.webp?v=309c84777461",
        "imageAlt": "A low close view of Grumpy with one hind foot just in the shallow water and the grassy patch behind him.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p02_stream"
          }
        ],
        "text": [
          "One back foot slips into the stream.",
          "“Cold!”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/one-back-foot-slips-into-the-stream-cold-b2a486a040.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "stream"
        ]
      },
      {
        "id": "base_stone",
        "imageUrl": "/images/story-quests/expanded/dino/nap/base_stone.webp?v=ee333e6241c1",
        "imageAlt": "Fancy indicates the widest fallen stone with a front foot beside Grumpy. Loose flat stones lie on the bank.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_rebuild_stones"
          }
        ],
        "text": [
          "Fancy taps a wide, flat stone.",
          "“This one goes first.”"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fancy-taps-a-wide-flat-stone-this-one-goes-first-745648af07.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Fancy",
          "stone"
        ],
        "play": {
          "prompt": "Help Fancy start again.",
          "actions": [
            {
              "label": "Pick the wide stone",
              "reveal": "The wide stone has room for another stone.",
              "icon": "touch",
              "target": [
                52,
                83
              ]
            },
            {
              "label": "Check the tail",
              "reveal": "Grumpy keeps his club tail away from the stones.",
              "icon": "look",
              "target": [
                11,
                50
              ]
            }
          ]
        }
      },
      {
        "id": "test_stack",
        "imageUrl": "/images/story-quests/expanded/dino/nap/test_stack.webp?v=11217c95fc69",
        "imageAlt": "Fancy lifts her foot clear of the rebuilt tower. Grumpy holds still, his tail away from the stack.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_tower_rebuilt"
          }
        ],
        "text": [
          "Fancy takes her foot away.",
          "Grumpy holds his breath. It stands!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/fancy-takes-her-foot-away-grumpy-holds-his-breath-it-stands-42f80d0c85.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Grumpy",
          "Fancy"
        ]
      }
    ],
    "shortTitle": "Grumpy Needs a Nap",
    "childSynopsis": "Can Grumpy find one quiet, comfy spot?",
    "hook": "Can Grumpy find one quiet, comfy spot?",
    "contentRevision": "2026-12-12-branching-1"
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
          "Bouncy",
          "Chompy",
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
          "Chompy",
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
          "Bouncy",
          "Chompy",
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
          "Bouncy",
          "Chompy",
          "berries",
          "bounce"
        ],
        "motion": "berries"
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
            "label": "Roll into the basket",
            "nextPageId": "basket_sweep"
          },
          {
            "label": "Try a leaf ramp",
            "nextPageId": "leaf_ramp"
          }
        ],
        "choicePrompt": "How can they gather the berries?",
        "imageAlt": "Bouncy sprawls on soft ferns with slack folded springs; Chompy sits beside him; scattered berries remain on the ground.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Chompy"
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
        "audioUrl": "/audio/production/en-US/story_page/chompy-rinses-each-berry-in-the-stream-bouncy-finds-one-more-a78ffc9c87.mp3",
        "text": [
          "Chompy rinses each berry in the stream.",
          "Bouncy finds one more!"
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
          "Bouncy",
          "Chompy",
          "berry"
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
          "Bouncy",
          "Chompy",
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
          "Bouncy",
          "Chompy",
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
          "Grumpy",
          "basket",
          "berries",
          "leaf"
        ]
      },
      {
        "id": "p02_cozy_cave",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p02_cozy_cave.webp?v=0853e11d5648",
        "audioUrl": "/audio/production/en-US/story_page/bouncy-takes-the-basket-through-the-cave-his-friends-walk-around-the-hil-fd987a71e6.mp3",
        "text": [
          "Bouncy takes the basket through the cave.",
          "His friends walk around the hill."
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
          "Bouncy",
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
          "Dozy",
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
        "audioUrl": "/audio/production/en-US/story_page/bouncy-steps-around-the-pebble-dozy-sleeps-on-9c57ef9871.mp3",
        "text": [
          "Bouncy steps around the pebble.",
          "Dozy sleeps on."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "quiet_load"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy steps around the pebble towards the cave exit; Dozy remains asleep.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Dozy",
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
        "imageAlt": "At the picnic rock Bouncy and Chompy hold purple berries. Grumpy leans down to eat beside them.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "berries",
          "rock"
        ],
        "replayPrompt": "How many berries will one big bounce shake loose?",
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
          "Dozy",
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
        "imageAlt": "Bouncy sets the basket down beside Dozy. Dozy lifts his head from the blue pillow and smiles.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Dozy",
          "basket"
        ]
      },
      {
        "id": "p07_dozy_advice",
        "imageUrl": "/images/story-quests/dino-pals/bouncy-big-bounce/p07_dozy_advice.webp?v=2a6a09e74591",
        "audioUrl": "/audio/production/en-US/story_page/join-us-says-bouncy-dozy-follows-him-to-the-picnic-1c64329c88.mp3",
        "text": [
          "“Join us!” says Bouncy.",
          "Dozy follows him to the picnic."
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_rock_ending"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "Bouncy waves Dozy toward the picnic rock as they leave the cave. Bouncy has the basket and the blue pillow stays behind.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Dozy",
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
          "Chompy",
          "Grumpy",
          "Dozy",
          "berries"
        ],
        "replayPrompt": "What if Bouncy tries one big bounce?",
        "endingTitle": "Room for Dozy"
      },
      {
        "id": "basket_sweep",
        "imageUrl": "/images/story-quests/expanded/dino/berries/basket_sweep.webp?v=d0c4a884c08e",
        "imageAlt": "Chompy tips the woven basket on its side. Bouncy rolls fruit over the grass into the opening near the ferns.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_everyone_sticky"
          }
        ],
        "text": [
          "Chompy tips the basket on its side.",
          "Bouncy rolls the berries in."
        ],
        "audioUrl": "/audio/production/en-US/story_page/chompy-tips-the-basket-on-its-side-bouncy-rolls-the-berries-in-f661569eab.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Chompy",
          "basket",
          "berries"
        ]
      },
      {
        "id": "leaf_ramp",
        "imageUrl": "/images/story-quests/expanded/dino/berries/leaf_ramp.webp?v=a790d96c0240",
        "imageAlt": "A leaf leans against the basket. Two red berries roll back down it onto the grass. Chompy and Bouncy look surprised.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "ramp_rinse"
          }
        ],
        "text": [
          "Bouncy props a leaf against the basket.",
          "The berries roll right back down!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/bouncy-props-a-leaf-against-the-basket-the-berries-roll-right-back-down-bd187b0d57.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "basket",
          "berries",
          "leaf"
        ],
        "play": {
          "prompt": "Try the ramp.",
          "actions": [
            {
              "label": "Roll a berry",
              "reveal": "It rolls down, away from the basket.",
              "icon": "move",
              "target": [
                55,
                71
              ]
            },
            {
              "label": "Point to the stream",
              "reveal": "A leaf can carry the berries into the water.",
              "icon": "look",
              "target": [
                41,
                52
              ]
            }
          ]
        }
      },
      {
        "id": "ramp_rinse",
        "imageUrl": "/images/story-quests/expanded/dino/berries/ramp_rinse.webp?v=49340027bb3d",
        "imageAlt": "Chompy dips the end of a leaf in the stream. Bouncy splashes water over red and purple berries on the leaf.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "ramp_picnic"
          }
        ],
        "text": [
          "Chompy dips the leaf in the stream.",
          "Bouncy rinses the berries on it."
        ],
        "audioUrl": "/audio/production/en-US/story_page/chompy-dips-the-leaf-in-the-stream-bouncy-rinses-the-berries-on-it-ccb6c345a9.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Chompy",
          "berries",
          "leaf"
        ]
      },
      {
        "id": "ramp_picnic",
        "imageUrl": "/images/story-quests/expanded/dino/berries/ramp_picnic.webp?v=d418ce285109",
        "imageAlt": "Bouncy and Chompy tilt the leaf down onto the picnic rock. One clean red berry rolls near the edge. The basket is beside them.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "ramp_ending"
          }
        ],
        "text": [
          "They tip clean berries onto the rock.",
          "One rolls toward the edge."
        ],
        "audioUrl": "/audio/production/en-US/story_page/they-tip-clean-berries-onto-the-rock-one-rolls-toward-the-edge-ee732a296b.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "berries",
          "rock"
        ]
      },
      {
        "id": "ramp_ending",
        "imageUrl": "/images/story-quests/expanded/dino/berries/ramp_ending.webp?v=d2953212a707",
        "imageAlt": "A red berry bounces off the picnic rock toward Chompy’s open mouth. Bouncy watches from behind the rock.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "Chompy catches it in his mouth.",
          "Bouncy takes the next turn."
        ],
        "audioUrl": "/audio/production/en-US/story_page/chompy-catches-it-in-his-mouth-bouncy-takes-the-next-turn-212119a162.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Chompy"
        ],
        "endingTitle": "A rolling lunch",
        "replayPrompt": "Can three little bounces stop a spill?"
      },
      {
        "id": "quiet_load",
        "imageUrl": "/images/story-quests/expanded/dino/berries/quiet_load.webp?v=1794b4318354",
        "imageAlt": "A red berry wobbles on top of the basket handle. Bouncy holds still by the cave exit. Dozy sleeps behind him.",
        "choicePrompt": "How can Bouncy keep it still?",
        "choices": [
          {
            "label": "Tuck the berry in",
            "nextPageId": "quiet_save"
          },
          {
            "label": "Pass the basket",
            "nextPageId": "quiet_pass"
          }
        ],
        "text": [
          "One berry wobbles on top.",
          "Bouncy stands still at the cave mouth."
        ],
        "audioUrl": "/audio/production/en-US/story_page/one-berry-wobbles-on-top-bouncy-stands-still-at-the-cave-mouth-96f7dc3f17.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "berry",
          "cave"
        ],
        "play": {
          "prompt": "Balance the basket.",
          "actions": [
            {
              "label": "Spot the loose berry",
              "reveal": "The top berry can roll right off.",
              "icon": "look",
              "target": [
                71,
                43
              ]
            },
            {
              "label": "Find a safe spot",
              "reveal": "The handle can hold a berry in place.",
              "icon": "help",
              "target": [
                75,
                53
              ]
            }
          ]
        }
      },
      {
        "id": "quiet_save",
        "imageUrl": "/images/story-quests/expanded/dino/berries/quiet_save.webp?v=701af88811c7",
        "imageAlt": "Bouncy steadies the basket. The red berry sits snugly under the handle.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_quiet_rock_ending"
          }
        ],
        "text": [
          "Bouncy tucks it under the handle.",
          "The berry stays put."
        ],
        "audioUrl": "/audio/production/en-US/story_page/bouncy-tucks-it-under-the-handle-the-berry-stays-put-bbcfaa93c2.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "berry"
        ]
      },
      {
        "id": "quiet_pass",
        "imageUrl": "/images/story-quests/expanded/dino/berries/quiet_pass.webp?v=70cb97431e3e",
        "imageAlt": "At the entrance Bouncy hands the basket to Chompy. Grumpy stands behind Chompy. Dozy is out of view inside.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "quiet_pass_end"
          }
        ],
        "text": [
          "Chompy meets him at the cave mouth.",
          "Bouncy hands him the full basket."
        ],
        "audioUrl": "/audio/production/en-US/story_page/chompy-meets-him-at-the-cave-mouth-bouncy-hands-him-the-full-basket-6ed3adb1d3.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Bouncy",
          "Chompy",
          "basket",
          "cave"
        ]
      },
      {
        "id": "quiet_pass_end",
        "imageUrl": "/images/story-quests/expanded/dino/berries/quiet_pass_end.webp?v=fd4008509c64",
        "imageAlt": "Chompy and Bouncy eat quietly beside the basket. Grumpy nibbles a red berry on the grass. Dozy sleeps inside the cave.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "Three friends sit by the cave.",
          "They eat in whispers. Crunch!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/three-friends-sit-by-the-cave-they-eat-in-whispers-crunch-ab6fb7a1a9.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "cave"
        ],
        "endingTitle": "A whisper picnic",
        "replayPrompt": "Could one big bounce fill the basket?"
      }
    ],
    "shortTitle": "Bouncy and the Berries",
    "childSynopsis": "One big bounce—or three little ones?",
    "hook": "One big bounce—or three little ones?",
    "contentRevision": "2026-12-12-branching-1"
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
        "audioUrl": "/audio/production/en-US/story_page/a-snail-stops-on-the-hot-sand-shy-looks-toward-the-cool-shade-d90452a248.mp3",
        "text": [
          "A snail stops on the hot sand.",
          "Shy looks toward the cool shade."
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
          "Shy",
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
            "label": "Next",
            "nextPageId": "leaf_hide"
          }
        ],
        "choicePrompt": "",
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
            "label": "Next",
            "nextPageId": "p03_bark"
          }
        ],
        "choicePrompt": "",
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
            "nextPageId": "twig_edge"
          }
        ],
        "choicePrompt": "",
        "imageAlt": "The snail crawls onto flat bark beside Shy.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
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
        "imageAlt": "The snail crawls onto the middle piece of bark. One empty piece lies in front of it and one behind.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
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
        },
        "motion": "snail"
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
            "label": "Give it room",
            "nextPageId": "log_wait"
          },
          {
            "label": "Make a ramp",
            "nextPageId": "log_door"
          }
        ],
        "choicePrompt": "How can the snail reach the log?",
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
        "replayPrompt": "Can a leaf help the snail reach shade?",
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
          "Shy",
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
          "Shy",
          "moss",
          "gap",
          "feelers",
          "damp"
        ]
      },
      {
        "id": "p05_moss",
        "imageUrl": "/images/story-quests/dino-pals/shy-snail-shade/p05_moss.webp?v=a9559545fe1c",
        "audioUrl": "/audio/production/en-US/story_page/the-moss-path-reaches-the-cool-shade-the-snail-stops-beside-a-fern-b65e88a407.mp3",
        "text": [
          "The moss path reaches the cool shade.",
          "The snail stops beside a fern."
        ],
        "choices": [
          {
            "label": "Bend down low",
            "nextPageId": "fern_low"
          },
          {
            "label": "Lift a fern",
            "nextPageId": "fern_high"
          }
        ],
        "choicePrompt": "How can Shy greet the snail?",
        "imageAlt": "The snail follows the damp moss into fern shade with Shy beside it.",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "shade",
          "moss",
          "path",
          "fern"
        ],
        "motion": "snail"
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
          "Shy",
          "snail",
          "fern"
        ],
        "replayPrompt": "Where could a twig take the snail?",
        "endingTitle": "One Little Feeler"
      },
      {
        "id": "twig_edge",
        "imageUrl": "/images/story-quests/expanded/dino/snail/twig_edge.webp?v=b9a42dd06881",
        "imageAlt": "The middle piece of bark tilts up. Shy and the snail look at the gap. A round twig lies in the sand.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "twig_wedge"
          }
        ],
        "text": [
          "One piece of bark rocks.",
          "The snail stops short."
        ],
        "audioUrl": "/audio/production/en-US/story_page/one-piece-of-bark-rocks-the-snail-stops-short-9087a17d05.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "bark"
        ],
        "play": {
          "prompt": "Steady the path.",
          "actions": [
            {
              "label": "Test the edge",
              "reveal": "That end lifts off the sand.",
              "icon": "touch",
              "target": [
                66,
                66
              ]
            },
            {
              "label": "Find a prop",
              "reveal": "The round twig can fit under the bark.",
              "icon": "help",
              "target": [
                37,
                83
              ]
            }
          ]
        }
      },
      {
        "id": "twig_wedge",
        "imageUrl": "/images/story-quests/expanded/dino/snail/twig_wedge.webp?v=ae9a1777ed2e",
        "imageAlt": "Shy nudges the round twig against the edge of the tilted bark with her nose. The snail waits on the first piece.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "twig_wait"
          }
        ],
        "text": [
          "Shy nudges the twig under the edge.",
          "The bark stays still."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-nudges-the-twig-under-the-edge-the-bark-stays-still-ff8f15d28d.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "twig",
          "bark"
        ]
      },
      {
        "id": "twig_wait",
        "imageUrl": "/images/story-quests/expanded/dino/snail/twig_wait.webp?v=0946687181df",
        "imageAlt": "Both feelers stretch out as the snail moves onto the next piece of bark. Shy looks closely.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_bark_steps"
          }
        ],
        "text": [
          "The snail tests the bark.",
          "One feeler comes out. Then two!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-snail-tests-the-bark-one-feeler-comes-out-then-two-d4ffe59d10.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "bark"
        ]
      },
      {
        "id": "log_wait",
        "imageUrl": "/images/story-quests/expanded/dino/snail/log_wait.webp?v=dac078418064",
        "imageAlt": "Shy backs away as the snail eases into the hollow log from the last bark piece. The steady board stays behind.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_log_ending"
          }
        ],
        "text": [
          "Shy steps back from the log.",
          "The snail slips inside."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-steps-back-from-the-log-the-snail-slips-inside-7bfb2d68ca.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "snail",
          "log"
        ]
      },
      {
        "id": "log_door",
        "imageUrl": "/images/story-quests/expanded/dino/snail/log_door.webp?v=ef25944b024a",
        "imageAlt": "Shy lifts the last piece of bark. The snail is on the sloping bark just outside the hollow log.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_roof"
          }
        ],
        "text": [
          "Shy tilts the last piece of bark.",
          "It makes a little ramp."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-tilts-the-last-piece-of-bark-it-makes-a-little-ramp-e00b1dbb6b.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "bark"
        ]
      },
      {
        "id": "log_roof",
        "imageUrl": "/images/story-quests/expanded/dino/snail/log_roof.webp?v=1df6012533e4",
        "imageAlt": "The snail reaches the top of the bark ramp. A silver trail shines behind it.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "log_window_end"
          }
        ],
        "text": [
          "The snail climbs to the top.",
          "Its silver trail shines on the ramp."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-snail-climbs-to-the-top-its-silver-trail-shines-on-the-ramp-85eb265a95.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail",
          "trail"
        ]
      },
      {
        "id": "log_window_end",
        "imageUrl": "/images/story-quests/expanded/dino/snail/log_window_end.webp?v=e0a575b56779",
        "imageAlt": "From the mouth of the log the snail waves both feelers at Shy. Its silver trail shines down the ramp.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "The snail rests at the log door.",
          "Two feelers wave at Shy."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-snail-rests-at-the-log-door-two-feelers-wave-at-shy-a27c924ed7.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "snail",
          "log",
          "feelers"
        ],
        "endingTitle": "Two tiny waves",
        "replayPrompt": "What if Shy offers a leaf first?"
      },
      {
        "id": "leaf_hide",
        "imageUrl": "/images/story-quests/expanded/dino/snail/leaf_hide.webp?v=0c1a477df157",
        "imageAlt": "The snail hides its head in its shell on the sandy path. Shy looks down at the overturned green leaf.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "leaf_shadow"
          }
        ],
        "text": [
          "The snail tucks its head away.",
          "The hot sun beats down."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-snail-tucks-its-head-away-the-hot-sun-beats-down-593bfeaff3.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "snail"
        ]
      },
      {
        "id": "leaf_shadow",
        "imageUrl": "/images/story-quests/expanded/dino/snail/leaf_shadow.webp?v=798af4d18b0d",
        "imageAlt": "Shy holds a big leaf over the snail. Two feelers poke up in the leaf’s shadow.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p03_moss"
          }
        ],
        "text": [
          "Shy lifts the leaf over the snail.",
          "Two feelers reach into the shade."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-lifts-the-leaf-over-the-snail-two-feelers-reach-into-the-shade-f3f4bde4a7.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "snail",
          "shade",
          "leaf",
          "feelers"
        ],
        "play": {
          "prompt": "Watch the shadow.",
          "actions": [
            {
              "label": "Point to the leaf",
              "reveal": "The sun shines on the leaf.",
              "icon": "look",
              "target": [
                64,
                54
              ]
            },
            {
              "label": "Find the feelers",
              "reveal": "The snail peeks out in the shade.",
              "icon": "wait",
              "target": [
                64,
                73
              ]
            }
          ]
        }
      },
      {
        "id": "fern_low",
        "imageUrl": "/images/story-quests/expanded/dino/snail/fern_low.webp?v=2a217f6bab6a",
        "imageAlt": "Shy lowers her head beside the fern on the damp moss path. The snail inches toward her forefoot.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_fern_ending"
          }
        ],
        "text": [
          "Shy lowers her head beside the fern.",
          "The snail comes closer."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-lowers-her-head-beside-the-fern-the-snail-comes-closer-cf825a0a2b.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "snail",
          "fern"
        ]
      },
      {
        "id": "fern_high",
        "imageUrl": "/images/story-quests/expanded/dino/snail/fern_high.webp?v=c099b10c3c55",
        "imageAlt": "Shy lifts a low fern frond with her snout. The snail finds a green tunnel at the end of the moss path.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "fern_tunnel_end"
          }
        ],
        "text": [
          "Shy lifts a low fern frond.",
          "A little tunnel opens up."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-lifts-a-low-fern-frond-a-little-tunnel-opens-up-7601664eb4.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "fern"
        ]
      },
      {
        "id": "fern_tunnel_end",
        "imageUrl": "/images/story-quests/expanded/dino/snail/fern_tunnel_end.webp?v=3dd587937a93",
        "imageAlt": "A spiral shell rests on the damp moss under a tunnel of fern leaves. Shy peeks in at the other end.",
        "choicePrompt": "Read again or finish?",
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
        "text": [
          "The snail curls up under the fern.",
          "Shy peeks in from the other end."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-snail-curls-up-under-the-fern-shy-peeks-in-from-the-other-end-ab027c9b14.mp3",
        "narrationNeedsRebuild": false,
        "skillTags": [
          "Shy",
          "snail",
          "fern"
        ],
        "endingTitle": "The green tunnel",
        "replayPrompt": "Could a twig help the snail cross the sand?"
      }
    ],
    "shortTitle": "Shy’s Snail Trail",
    "childSynopsis": "Help one tiny snail reach the cool shade.",
    "hook": "Help one tiny snail reach the cool shade.",
    "contentRevision": "2026-12-12-branching-1"
  },
  {
    "id": "story_quest_short_a_sam_pam_01",
    "title": "Sam and Pam and the Cat",
    "level": "Early",
    "ageRange": "Ages 4-5",
    "adventureType": "Decodable Story",
    "skillFocus": "Read short-a CVC words in the map and mat contrast. Track which action helps the cat move.",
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
    "genuineFailurePageId": "page-nap",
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
          "Dad",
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
          "Sam",
          "Pam",
          "bag",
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
          "bag",
          "jam"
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
        "choicePrompt": "",
        "skillTags": [
          "cat",
          "map"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-nap"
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
        },
        "motion": "paws"
      },
      {
        "id": "page-nap",
        "skillTags": [
          "Sam",
          "cat",
          "can",
          "tap",
          "nap"
        ],
        "text": [
          "Sam can tap. The cat can nap!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/sam-can-tap-the-cat-can-nap-fd9fdec1fd.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/sam-pam/page-nap.webp?v=782fd32408ba",
        "imageAlt": "Sam taps the edge of the map. The ginger cat curls up on the map and shuts its eyes as Pam watches.",
        "choicePrompt": "How can they get the map?",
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
        "play": {
          "prompt": "Did Sam wake the cat?",
          "actions": [
            {
              "label": "Look at the cat",
              "reveal": "Its eyes are shut. Tap, tap, snore!",
              "icon": "look",
              "target": [
                47,
                76
              ]
            },
            {
              "label": "Trace the river",
              "reveal": "Can you see the blue river by the cat?",
              "icon": "touch",
              "target": [
                53,
                85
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
          "Pam",
          "cat",
          "can",
          "pat"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-07-bag"
          }
        ],
        "imageAlt": "Pam pats the cat on the red mat beside the uncovered map; Sam reaches toward the map."
      },
      {
        "id": "page-07-bag",
        "skillTags": [
          "Sam",
          "Pam",
          "bag",
          "map"
        ],
        "text": [
          "Sam has the map. Pam has the bag."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sam-has-the-map-pam-has-the-bag-eaea179bdf.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/sam-pam/page-07-bag.webp?v=02fa754cb105",
        "imageAlt": "Sam holds up the recovered map. The ginger cat rubs against the outside of the closed yellow bag in Pam’s hand.",
        "choicePrompt": "Will they go or stay?",
        "choices": [
          {
            "label": "Go by van",
            "nextPageId": "page-10"
          },
          {
            "label": "Stay for jam",
            "nextPageId": "page-jam"
          }
        ]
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
          "Sam",
          "mat",
          "can",
          "tap"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-mat"
          }
        ],
        "imageAlt": "Sam taps a clear place on the red mat; the cat stands there beside the uncovered map."
      },
      {
        "id": "page-mat",
        "skillTags": [
          "cat",
          "mat"
        ],
        "text": [
          "The cat is on the mat."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-cat-is-on-the-mat-714b29f39b.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/sam-pam/page-mat.webp?v=ddef7e4f8edc",
        "imageAlt": "The ginger cat settles on the red mat, leaving the paper clear. Sam lifts one corner of the map.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "page-07"
          }
        ]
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
          "Sam",
          "Pam",
          "bag",
          "map"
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
        "choicePrompt": "How else can the cat get off the map?",
        "skillTags": [
          "cat",
          "van",
          "can",
          "nap"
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
        "replayPrompt": "How else can the cat get off the map?",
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
        "choicePrompt": "What if Pam pats the cat?",
        "skillTags": [
          "cat",
          "mat",
          "can",
          "nap"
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
        "replayPrompt": "What if Pam pats the cat?",
        "endingTitle": "A nap on the mat"
      },
      {
        "id": "page-jam",
        "skillTags": [
          "Sam",
          "Pam",
          "jam"
        ],
        "text": [
          "Sam has jam. Pam has jam."
        ],
        "audioUrl": "/audio/production/en-US/story_page/sam-has-jam-pam-has-jam-2f276e5e6e.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/sam-pam/page-jam.webp?v=2aef36b47b4f",
        "imageAlt": "Dad, Sam and Pam share jam on bread at the picnic table. The cat naps on the red mat beside them.",
        "endingTitle": "Jam for two",
        "replayPrompt": "What if Sam taps the mat?",
        "choicePrompt": "What if Sam taps the mat?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "page-01"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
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
        "else",
        "finish",
        "for",
        "get",
        "go",
        "how",
        "if",
        "it",
        "just",
        "next",
        "off",
        "or",
        "pats",
        "read",
        "sits",
        "stay",
        "taps",
        "their",
        "they",
        "time",
        "to",
        "what",
        "when",
        "will"
      ]
    },
    "contentRevision": "2026-12-12-branching-1"
  },
  {
    "id": "mp_ra_a_01_muddy_splashy_missing_hat",
    "title": "Muddy and Splashy: The Missing Hat",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Use a false find to solve the next problem. Track a wet hat through drying and return.",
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
        },
        "motion": "hat"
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
          "mud",
          "muddy"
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
          "hat",
          "stick"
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
          "hat",
          "muddy"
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
          "hat",
          "mud",
          "washes"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_clean_stick"
          }
        ],
        "imageAlt": "Splashy rinses Clucky's hat in the pond while Muddy holds it steady; the mud washes away."
      },
      {
        "id": "p06_clean_stick",
        "skillTags": [
          "muddy",
          "stick"
        ],
        "text": [
          "Muddy rinses the stick."
        ],
        "audioUrl": "/audio/production/en-US/story_page/muddy-rinses-the-stick-c6871cc35c.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p06_clean_stick.webp?v=646c5e274f17",
        "imageAlt": "Muddy dips the forked red-brown stick into the clear pond. Splashy holds the clean wet hat on the grassy bank.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_stick_hat"
          }
        ]
      },
      {
        "id": "p07_stick_hat",
        "skillTags": [
          "hat",
          "wet",
          "stick"
        ],
        "text": [
          "The stick holds the wet hat."
        ],
        "audioUrl": "/audio/production/en-US/story_page/the-stick-holds-the-wet-hat-8ed79946c2.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p07_stick_hat.webp?v=baade07b6c60",
        "imageAlt": "The clean red hat drips on the upright forked stick beside the pond. Muddy and Splashy watch a falling drop.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_clucky_muddy_hat"
          }
        ]
      },
      {
        "id": "p07_clucky_muddy_hat",
        "text": [
          "Clucky takes the dry hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p07_clucky_muddy_hat.webp?v=f25cea556fcd",
        "audioUrl": "/audio/production/en-US/story_page/clucky-takes-the-dry-hat-00b9592674.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What can Clucky do?",
        "skillTags": [
          "hat"
        ],
        "choices": [
          {
            "label": "Hang up the hat",
            "nextPageId": "p09_hat_stand"
          },
          {
            "label": "Let Muddy try",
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
        "id": "p09_hat_stand",
        "skillTags": [
          "hat"
        ],
        "text": [
          "Clucky has a hat stand!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/clucky-has-a-hat-stand-a875db3920.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p09_hat_stand.webp?v=4dae488e4918",
        "imageAlt": "Clucky hangs the dry red hat on the clean forked stick in the grass beside the barn as Muddy and Splashy watch.",
        "endingTitle": "A stand for the hat",
        "replayPrompt": "What is floating in the pond?",
        "choicePrompt": "What is floating in the pond?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      },
      {
        "id": "p09_fancy_muddy_ending",
        "text": [
          "Clucky lets Muddy wear the hat."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p09_fancy_muddy_ending.webp?v=6a0ee2431e1c",
        "audioUrl": "/audio/production/en-US/story_page/clucky-lets-muddy-wear-the-hat-cc5a8d1986.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What could Splashy find in the pond?",
        "skillTags": [
          "hat",
          "muddy"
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
        "replayPrompt": "What could Splashy find in the pond?",
        "endingTitle": "Muddy tries it on"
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
          "hat",
          "leaf"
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
          "hat",
          "wet"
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
          "hat",
          "wet",
          "fans"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p06_brim"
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
        "id": "p06_brim",
        "skillTags": [
          "brim",
          "drips"
        ],
        "text": [
          "Drip! Drip! The brim still drips."
        ],
        "audioUrl": "/audio/production/en-US/story_page/drip-drip-the-brim-still-drips-ccf50a22e5.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p06_brim.webp?v=c936d25bf46e",
        "imageAlt": "Water drips from each side of the red hat on the stool. Splashy spots the red leaf floating by the bank.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_fan_leaf"
          }
        ],
        "play": {
          "prompt": "What could help the hat dry?",
          "actions": [
            {
              "label": "Count the drips",
              "reveal": "Both sides of the brim are dripping.",
              "icon": "look",
              "target": [
                60,
                72
              ]
            },
            {
              "label": "Find the leaf",
              "reveal": "That wide leaf could make a fan!",
              "icon": "help",
              "target": [
                74,
                84
              ]
            }
          ]
        }
      },
      {
        "id": "p07_fan_leaf",
        "skillTags": [
          "leaf",
          "fans"
        ],
        "text": [
          "Splashy fans it with the leaf."
        ],
        "audioUrl": "/audio/production/en-US/story_page/splashy-fans-it-with-the-leaf-9ed12f0877.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p07_fan_leaf.webp?v=f660ccc3a7f6",
        "imageAlt": "Splashy sweeps the red leaf like a fan beside the hat on its stool as the last droplets fly away.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_clucky_leaf"
          }
        ]
      },
      {
        "id": "p08_clucky_leaf",
        "skillTags": [
          "hat"
        ],
        "text": [
          "Clucky takes the dry hat."
        ],
        "audioUrl": "/audio/production/en-US/story_page/clucky-takes-the-dry-hat-00b9592674.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p08_clucky_leaf.webp?v=7b2c0dfb0598",
        "imageAlt": "Clucky takes the dry hat from the stool beside the pond. Splashy holds the red leaf as Muddy looks on.",
        "choicePrompt": "What can Splashy do?",
        "choices": [
          {
            "label": "Jump in the pond",
            "nextPageId": "p09_pond_ending"
          },
          {
            "label": "Wear the leaf",
            "nextPageId": "p09_leaf_hat"
          }
        ]
      },
      {
        "id": "p09_pond_ending",
        "text": [
          "Clucky wears it. Splashy splashes!"
        ],
        "imageUrl": "/images/story-quests/meadow-pals/muddy-splashy-hat/p09_pond_ending.webp?v=cec401ebdd46",
        "audioUrl": "/audio/production/en-US/story_page/clucky-wears-it-splashy-splashes-d0d413b886.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "What is hiding in the mud?",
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
        "replayPrompt": "What is hiding in the mud?",
        "endingTitle": "A hat and a splash"
      },
      {
        "id": "p09_leaf_hat",
        "skillTags": [
          "leaf",
          "wears"
        ],
        "text": [
          "Splashy wears the leaf!"
        ],
        "audioUrl": "/audio/production/en-US/story_page/splashy-wears-the-leaf-fd439d4ee0.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/hat/p09_leaf_hat.webp?v=8617b54e598d",
        "imageAlt": "Splashy balances the broad red leaf like a hat. Clucky wears the real dry red hat beside the pond. Muddy watches.",
        "endingTitle": "A hat for Splashy",
        "replayPrompt": "What could Muddy make with a stick?",
        "choicePrompt": "What could Muddy make with a stick?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      }
    ],
    "shortTitle": "The Missing Hat",
    "childSynopsis": "Where did Clucky’s red hat go?",
    "hook": "Clucky's red hat blows away. Where should Muddy and Splashy look?",
    "contentRevision": "2026-12-12-branching-1"
  },
  {
    "id": "mp_ra_a_02_shy_cuddly_quiet_adventure",
    "title": "Shy and Cuddly: A Quiet Hello",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Follow Shy’s lead. Notice matched gestures and how Cuddly leaves room.",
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
                66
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
        "choicePrompt": "How will Shy say hello?",
        "skillTags": [
          "sits",
          "nearby"
        ],
        "choices": [
          {
            "label": "Take one step",
            "nextPageId": "p06_step"
          },
          {
            "label": "Wave from here",
            "nextPageId": "p06_wave"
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
        "id": "p06_step",
        "skillTags": [
          "one",
          "step"
        ],
        "text": [
          "Shy takes one small step."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-takes-one-small-step-166933f23a.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/quiet/p06_step.webp?v=5f976f3e998a",
        "imageAlt": "Shy takes one small step toward Cuddly under the tree. Cuddly stays seated with paws down.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_wait"
          }
        ]
      },
      {
        "id": "p07_wait",
        "skillTags": [
          "stops",
          "waits"
        ],
        "text": [
          "Shy stops. Cuddly waits."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-stops-cuddly-waits-3ff980ccf6.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/quiet/p07_wait.webp?v=331b42fb292e",
        "imageAlt": "Shy pauses with a little space still between them. Cuddly waits with both front paws on the grass.",
        "choicePrompt": "What would Shy like?",
        "choices": [
          {
            "label": "Lean in and hug",
            "nextPageId": "p08_tree_hug"
          },
          {
            "label": "Sit a little apart",
            "nextPageId": "p08_tree_purr"
          }
        ]
      },
      {
        "id": "p08_tree_hug",
        "text": [
          "Shy leans in for a hug."
        ],
        "imageUrl": "/images/story-quests/meadow-pals/shy-cuddly-quiet/p08_tree_hug.webp?v=dd7b6ff81f27",
        "audioUrl": "/audio/production/en-US/story_page/shy-leans-in-for-a-hug-501e09770a.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "Could Shy wave instead?",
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
        "replayPrompt": "Could Shy wave instead?",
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
        "choicePrompt": "Could Shy wave instead?",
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
        "replayPrompt": "Could Shy wave instead?",
        "endingTitle": "Room under the tree"
      },
      {
        "id": "p06_wave",
        "skillTags": [
          "lifts",
          "paw"
        ],
        "text": [
          "Shy lifts one paw."
        ],
        "audioUrl": "/audio/production/en-US/story_page/shy-lifts-one-paw-9dedadd134.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/quiet/p06_wave.webp?v=941f2d04e007",
        "imageAlt": "Shy lifts one pink paw toward Cuddly from across a patch of yellow sunlight. Cuddly sits still.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_wave"
          }
        ],
        "play": {
          "prompt": "Whose turn is it now?",
          "actions": [
            {
              "label": "Wave with Shy",
              "reveal": "One small wave can say hello.",
              "icon": "move",
              "target": [
                28,
                63
              ]
            },
            {
              "label": "Wait for Cuddly",
              "reveal": "Shy has waved. Will Cuddly wave back?",
              "icon": "wait",
              "target": [
                70,
                75
              ]
            }
          ]
        }
      },
      {
        "id": "p07_wave",
        "skillTags": [
          "paw",
          "too"
        ],
        "text": [
          "Cuddly lifts one paw too."
        ],
        "audioUrl": "/audio/production/en-US/story_page/cuddly-lifts-one-paw-too-6048c21b19.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/quiet/p07_wave.webp?v=d86459a6a233",
        "imageAlt": "From the far side of the patch of sunlight, Cuddly raises a paw to match Shy. Both stay in place.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_wave"
          }
        ],
        "motion": "wave"
      },
      {
        "id": "p08_wave",
        "skillTags": [
          "two",
          "waves"
        ],
        "text": [
          "Two waves. Not a sound."
        ],
        "audioUrl": "/audio/production/en-US/story_page/two-waves-not-a-sound-a75d251eed.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/quiet/p08_wave.webp?v=973fb58dcbe3",
        "imageAlt": "Shy and Cuddly wave at one another across a sunlit patch of grass under the oak, a wide space between them.",
        "endingTitle": "A quiet wave",
        "replayPrompt": "What if Shy takes one small step?",
        "choicePrompt": "What if Shy takes one small step?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      }
    ],
    "shortTitle": "A Quiet Hello",
    "childSynopsis": "Help Shy find a quiet way to meet.",
    "hook": "Cuddly's big hello is too loud, so Shy chooses a quieter way to meet.",
    "contentRevision": "2026-12-12-branching-1"
  },
  {
    "id": "mp_ra_a_03_bouncy_speedy_fast_map",
    "title": "Bouncy and Speedy: The Flying Map",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Compare landmarks from above and below. Connect a clue to an action on the map.",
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
          "map",
          "runs"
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
          "map",
          "wind"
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
          "map",
          "jumps",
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
        },
        "motion": "map"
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
            "nextPageId": "p06_treetop"
          }
        ],
        "imageAlt": "Bouncy stretches both spring legs in a high jump and catches the map while Speedy waits below."
      },
      {
        "id": "p06_treetop",
        "skillTags": [
          "tree"
        ],
        "text": [
          "Bouncy spots the big tree."
        ],
        "audioUrl": "/audio/production/en-US/story_page/bouncy-spots-the-big-tree-e51ef7e5d1.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p06_treetop.webp?v=9d4a0b5ab6f0",
        "imageAlt": "Holding the recovered map high above the path, Bouncy looks across the pond toward the tall oak. Speedy looks up from below.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p05_speedy_waits"
          }
        ]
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
        "choicePrompt": "Can Speedy run faster than the wind?",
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
        "replayPrompt": "Can Speedy run faster than the wind?",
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
        "choicePrompt": "What if Speedy runs ahead?",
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
        "replayPrompt": "What if Speedy runs ahead?",
        "endingTitle": "Home with the map"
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
            "nextPageId": "p06_gap"
          }
        ],
        "imageAlt": "Speedy catches the falling map in his mouth farther along the path as Bouncy arrives behind."
      },
      {
        "id": "p06_gap",
        "skillTags": [
          "gap"
        ],
        "text": [
          "Speedy spots a gap."
        ],
        "audioUrl": "/audio/production/en-US/story_page/speedy-spots-a-gap-77a0578869.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p06_gap.webp?v=6fab9c33239a",
        "imageAlt": "Speedy holds the recovered map in his mouth beside an opening in the fence by the red barn. The oak is visible through the gap.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p07_gap_map"
          }
        ]
      },
      {
        "id": "p07_gap_map",
        "skillTags": [
          "map"
        ],
        "text": [
          "They spread out the map."
        ],
        "audioUrl": "/audio/production/en-US/story_page/they-spread-out-the-map-c22edd7ec7.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p07_gap_map.webp?v=ebda63777f55",
        "imageAlt": "Speedy and Bouncy spread the recovered map on the path beside the gap in the fence. The barn, pond and oak appear on the map.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p08_gap_barn"
          }
        ],
        "play": {
          "prompt": "What is missing from the map?",
          "actions": [
            {
              "label": "Find the barn",
              "reveal": "There is the barn. Where is the gap?",
              "icon": "look",
              "target": [
                37,
                80
              ]
            },
            {
              "label": "Trace a shortcut",
              "reveal": "The gap could save them a long walk.",
              "icon": "move",
              "target": [
                52,
                43
              ]
            }
          ]
        }
      },
      {
        "id": "p08_gap_barn",
        "skillTags": [
          "gap"
        ],
        "text": [
          "They slip through the gap."
        ],
        "audioUrl": "/audio/production/en-US/story_page/they-slip-through-the-gap-f1cf3441a4.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p08_gap_barn.webp?v=485ec07eb89b",
        "imageAlt": "Speedy trots through the gap in the fence. Bouncy follows with the map. The red barn is behind them.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_gap_tree"
          }
        ]
      },
      {
        "id": "p09_gap_tree",
        "skillTags": [
          "tree"
        ],
        "text": [
          "Tiny waves from the tree."
        ],
        "audioUrl": "/audio/production/en-US/story_page/tiny-waves-from-the-tree-1663dd58c3.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p09_gap_tree.webp?v=2a0678c3e867",
        "imageAlt": "Tiny waves at Speedy and Bouncy beside the oak. They have the map, and the opening in the fence is visible behind them.",
        "choicePrompt": "How can Tiny help?",
        "choices": [
          {
            "label": "Mark the gap",
            "nextPageId": "p10_mark"
          },
          {
            "label": "Lead them home",
            "nextPageId": "p10_tiny_ride"
          }
        ]
      },
      {
        "id": "p10_mark",
        "skillTags": [
          "marks",
          "gap"
        ],
        "text": [
          "Tiny marks the gap."
        ],
        "audioUrl": "/audio/production/en-US/story_page/tiny-marks-the-gap-ba3e13d186.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p10_mark.webp?v=920c86d250f1",
        "imageAlt": "Tiny draws a small route mark beside the barn on the spread map. Bouncy and Speedy look down at the new shortcut.",
        "endingTitle": "A new shortcut",
        "replayPrompt": "What could Bouncy see from up high?",
        "choicePrompt": "What could Bouncy see from up high?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      },
      {
        "id": "p10_tiny_ride",
        "skillTags": [
          "home"
        ],
        "text": [
          "Tiny rides home on Speedy."
        ],
        "audioUrl": "/audio/production/en-US/story_page/tiny-rides-home-on-speedy-c619e080f4.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/map/p10_tiny_ride.webp?v=b7e69aef6c87",
        "imageAlt": "Tiny rides on Speedy’s back and points through the gap toward the red barn. Bouncy follows with the map.",
        "endingTitle": "A ride home",
        "replayPrompt": "How high can Bouncy jump?",
        "choicePrompt": "How high can Bouncy jump?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      }
    ],
    "shortTitle": "The Flying Map",
    "childSynopsis": "Their map blows away. Where is Tiny?",
    "hook": "Their map blows away before they can find Tiny at the big tree.",
    "contentRevision": "2026-12-12-branching-1"
  },
  {
    "id": "mp_ra_a_04_brave_tiny_big_little_rescue",
    "title": "Brave and Tiny: The Little Rescue",
    "level": "A",
    "ageRange": "Ages 4-5",
    "adventureType": "Reading Adventure",
    "skillFocus": "Follow the hat and its owner. Use the thread again to lift the hat or roll it to a friend.",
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
      "to"
    ],
    "hfw": [
      "the",
      "a",
      "and",
      "in",
      "up",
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
              "icon": "help",
              "target": [
                69,
                53
              ]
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
          "tips"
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
        "id": "p05_hat_found",
        "text": [
          "Brave rolls the hat to Tiny."
        ],
        "imageUrl": "/images/story-quests/expanded/meadow/rescue/p05_hat_found.webp?v=9d31fa63dccf",
        "audioUrl": "/audio/production/en-US/story_page/brave-rolls-the-hat-to-tiny-031151186d.mp3",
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
        "imageAlt": "Brave rolls the recovered red hat on its brim across the hay. Tiny catches it beside the tipped pot."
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
        "choicePrompt": "Could Brave climb out on a rope?",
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
        "replayPrompt": "Could Brave climb out on a rope?",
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
        "choicePrompt": "What could Tiny do with the rope?",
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
        "replayPrompt": "What could Tiny do with the rope?",
        "endingTitle": "Brave in a big hat"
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
            "nextPageId": "p07_hat_up"
          }
        ],
        "imageAlt": "Tiny lowers a tan rope into the pot to Brave; the other end is securely tied around the nearby fence post.",
        "motion": "rope"
      },
      {
        "id": "p07_hat_up",
        "skillTags": [
          "hat"
        ],
        "text": [
          "Tiny pulls up the hat."
        ],
        "audioUrl": "/audio/production/en-US/story_page/tiny-pulls-up-the-hat-d156022057.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/rescue/p07_hat_up.webp?v=8e0419d5ddad",
        "imageAlt": "From the crate Tiny pulls on the thin red thread tied to the hat. Brave is still in the pot beside the thick rope tied to the fence.",
        "choicePrompt": "",
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p04_tiny_in_pot"
          }
        ],
        "play": {
          "prompt": "Which line is for Brave?",
          "actions": [
            {
              "label": "Follow the thread",
              "reveal": "The red thread lifts the hat.",
              "icon": "touch",
              "target": [
                62,
                39
              ]
            },
            {
              "label": "Follow the rope",
              "reveal": "The thick rope goes to the fence.",
              "icon": "look",
              "target": [
                83,
                35
              ]
            }
          ]
        }
      },
      {
        "id": "p04_tiny_in_pot",
        "text": [
          "Brave climbs up the rope."
        ],
        "imageUrl": "/images/story-quests/expanded/meadow/rescue/p04_tiny_in_pot.webp?v=198f92185a95",
        "audioUrl": "/audio/production/en-US/story_page/brave-climbs-up-the-rope-2501cd801b.mp3",
        "narrationNeedsRebuild": false,
        "choicePrompt": "",
        "skillTags": [
          "rope",
          "climbs"
        ],
        "choices": [
          {
            "label": "Next",
            "nextPageId": "p09_rope_return"
          }
        ],
        "imageAlt": "Brave grips the thick tan rope partway up the side of the pot. Tiny watches from the crate beside the red hat."
      },
      {
        "id": "p09_rope_return",
        "skillTags": [
          "hat"
        ],
        "text": [
          "Tiny gives Clucky the hat."
        ],
        "audioUrl": "/audio/production/en-US/story_page/tiny-gives-clucky-the-hat-e2206d123c.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/rescue/p09_rope_return.webp?v=c05b631c855f",
        "imageAlt": "Tiny hands the red hat to Clucky from the crate. Brave stands free beside the upright pot and its rope.",
        "choicePrompt": "What can Clucky share?",
        "choices": [
          {
            "label": "Give two feathers",
            "nextPageId": "p10_rope_feathers"
          },
          {
            "label": "Lend the hat",
            "nextPageId": "p10_share"
          }
        ]
      },
      {
        "id": "p10_rope_feathers",
        "skillTags": [
          "pot",
          "feathers"
        ],
        "text": [
          "Two feathers mark the pot."
        ],
        "audioUrl": "/audio/production/en-US/story_page/two-feathers-mark-the-pot-a46842c08d.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/rescue/p10_rope_feathers.webp?v=a6a308037c2d",
        "imageAlt": "Clucky wears her hat. Brave and Tiny tuck two red feathers into the rope at the rim of the upright pot.",
        "endingTitle": "A feathery flag",
        "replayPrompt": "What if Woolly tips the pot?",
        "choicePrompt": "What if Woolly tips the pot?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      },
      {
        "id": "p10_share",
        "skillTags": [
          "hat"
        ],
        "text": [
          "Brave and Tiny share the hat."
        ],
        "audioUrl": "/audio/production/en-US/story_page/brave-and-tiny-share-the-hat-ba5493a18c.mp3",
        "narrationNeedsRebuild": false,
        "imageUrl": "/images/story-quests/expanded/meadow/rescue/p10_share.webp?v=07374dc389d7",
        "imageAlt": "Brave and Tiny peek out together beneath the oversized red hat beside the upright pot. Clucky looks down at them.",
        "endingTitle": "Two under one hat",
        "replayPrompt": "What if Woolly tips the pot?",
        "choicePrompt": "What if Woolly tips the pot?",
        "choices": [
          {
            "label": "Read again",
            "nextPageId": "p01_start"
          },
          {
            "label": "Finish",
            "nextPageId": "end"
          }
        ]
      }
    ],
    "shortTitle": "The Little Rescue",
    "childSynopsis": "Brave falls into a flowerpot. Who can help?",
    "hook": "Brave falls into a flowerpot while helping Clucky find her hat.",
    "contentRevision": "2026-12-12-branching-1"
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
