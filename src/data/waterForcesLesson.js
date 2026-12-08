// The shared manuscript and teacher directions for the Water and Forces pilot.
// The three readings and demonstrations are in matching order.
export const WATER_FORCES_LESSON = {
  journeyId: "water-and-forces",
  title: "Water and Forces",
  guidingQuestion: "How can the same clay sink as a ball and float as a boat?",
  audience: "Kindergarten–Grade 1 · Read together",
  teachingDuration: "30–35 minutes",
  cooperativeTalk: "Before children draw, pair them up. One points to what they saw and starts with “I saw …”. The other says “I noticed …”. Then swap. Children can point, gesture, or rehearse in a home language. Restate their ideas using the English words float and sink.",
  vocabulary: [
    { word: "float", meaning: "Stay at the top of the water." },
    { word: "sink", meaning: "Go down below the top of the water." },
    { word: "shape", meaning: "The form of an object, like a ball or a boat." },
    { word: "hollow", meaning: "With an empty space inside." },
    { word: "rim", meaning: "The top edge of the boat." },
    { word: "load", meaning: "The things a boat carries." }
  ],
  readings: [
    {
      id: "cork-and-spoon",
      title: "A Cork and a Spoon",
      paragraphs: [
        "We set a cork on the water. It stays at the top. The cork floats.",
        "We set a metal spoon on the water. It goes down to the bottom. The spoon sinks."
      ],
      beforeReading: "Show the cork and metal spoon. Ask for a prediction while both are still dry.",
      prompt: "Where did the cork end up? Where did the spoon end up?",
      listenFor: "The cork was at the top of the water. The spoon was at the bottom. Children can point to both places as they say float or sink."
    },
    {
      id: "one-piece-of-clay",
      title: "One Piece of Clay, Two Shapes",
      paragraphs: [
        "We roll a piece of clay into a ball. The ball sinks. We lift it out.",
        "We press the same clay into a wide, hollow boat. There is room inside the boat. We set it on the water. The boat floats.",
        "Water pushes up on the boat. Some of the boat is under the water. Its rim stays above the water."
      ],
      beforeReading: "Show the clay ball. Ask how the same clay might act if you change its shape.",
      prompt: "What stayed the same? What did we change?",
      listenFor: "It was the same piece of clay. Its shape changed from a solid ball to a boat with room inside. Let children show the two shapes with their hands."
    },
    {
      id: "load-the-boat",
      title: "Load the Boat",
      paragraphs: [
        "The clay boat is empty. We put one counter inside. The boat still floats.",
        "We add counters one at a time. The load gets heavier. The boat sits lower in the water.",
        "In our test, water came over the rim. We counted how many counters the boat held just before water came in."
      ],
      beforeReading: "Show the empty boat and a counter. Point to the rim and ask where the water touches the side now.",
      prompt: "What changed as we added counters? What could we see?",
      listenFor: "The boat sat lower. The water came closer to the rim. In this reading, it later came in over the rim. Compare that account with the actual classroom result."
    }
  ],
  prediction: {
    prompt: "What do you think will float? What makes you think so?",
    frame: "I think the ___ will ___ because ___.",
    choices: [
      { id: "cork", label: "Cork" },
      { id: "spoon", label: "Metal spoon" }
    ],
    cue: "Invite children to use a feature they notice or something they remember from another water test. Make guesses before reading or testing. Then compare them with what the class actually saw."
  },
  investigation: {
    materials: [
      "A wide, clear plastic tub of water on a tray, with a towel nearby",
      "A large cork or cork block and a metal spoon",
      "A walnut-sized piece of firm, waterproof, non-hardening modeling clay",
      "Large identical flat classroom counters that fit inside the boat"
    ],
    prepare: [
      "Set the tub on a steady surface. Use enough water for the spoon and clay ball to reach the bottom and for the boat to float clear of the base. Keep the water shallow.",
      "Before class, test your exact objects and clay. Check that the cork floats, the spoon sinks and the solid clay ball sinks. Shape that same piece into a broad, hollow boat with an even base and unbroken raised rim. Check that it floats empty.",
      "Dry-run the loading step. Choose identical counters that fit with room to centre the load. Check that children will be able to see the water climb up the side as the boat sits lower.",
      "Read one short text and run its matching demonstration before moving on. Pause for the first prediction before reading. An adult handles the water and small materials."
    ],
    steps: [
      {
        title: "1. Cork and spoon",
        direction: "Lower the cork and the metal spoon gently onto the water, one at a time. Let the water settle. Point to the top and bottom of the tub.",
        observe: "Have partners say where each object ended up. Record the observed result. Comparing these two different objects alone does not show why either behaved as it did."
      },
      {
        title: "2. Clay ball and clay boat",
        direction: "Set the solid ball in the same tub. Lift it out and pat it dry. With all the same clay, press a wide, hollow boat with a raised rim. Set it gently on the same water without getting water inside.",
        observe: "Name what stayed the same and what changed. If the boat sinks, look for water coming in or a low rim. Record what happened. Dry it, reshape the same clay, and try again."
      },
      {
        title: "3. Load the boat",
        direction: "Float the empty boat. Add one counter at a time near the centre and spread the load evenly. Let the boat settle. After each counter, point to where the water touches the boat and count the load aloud.",
        observe: "If the boat tips or takes in water, record how many counters it held the last time it stayed afloat. If it still floats with all available counters, record what it carried in this test. If it tips early, say what happened and retry with a dry boat and the load centred."
      }
    ],
    misconception: "Avoid “heavy things sink” and “the clay got lighter.” The solid ball and the boat use exactly the same amount of clay. A hollow boat can push more water aside before water comes over its rim.",
    interpretation: "Water pushes up on both shapes. The solid clay ball cannot move enough water aside for that push to balance its weight. The hollow boat can move enough water aside while its rim is above water. Adding a load makes the floating boat sit lower because it must move more water aside."
  },
  response: {
    title: "What happened in the water?",
    model: "Point to the cork at the top of the water. Say, “The cork floated.”",
    draw: "Draw the clay ball and the clay boat in the water.",
    label: "Label each shape. Write what happened.",
    labelWords: ["clay ball", "clay boat", "water", "floated", "sank"],
    sentenceFrame: "The ___ ___.",
    talkOption: "Point to your drawing. Say what you saw.",
    extension: "Draw the boat with one counter. Then draw it with more counters. Show where the water touched the boat."
  },
  followOnBooks: [
    {
      bookId: "first-facts-a-15-things-that-float-and-sink",
      title: "What Floats? What Sinks?",
      reason: "Read together and compare one example with the cork and spoon test."
    },
    {
      bookId: "bright-ideas-16",
      title: "How a Lock Lifts a Boat",
      reason: "Read aloud and trace how the floating boat moves up with the water."
    }
  ],
  sources: [
    { title: "Institution of Engineering and Technology · Investigate why boats float", url: "https://education.theiet.org/primary/teaching-resources/investigate-why-boats-float" },
    { title: "NOAA · Build a boat", url: "https://www.noaa.gov/office-education/outreach-communication/hands-on-science-activities/build-a-boat" },
    { title: "What Works Clearinghouse · Teaching academic content and literacy to English learners", url: "https://ies.ed.gov/ncee/WWC/PracticeGuide/19/Published" }
  ]
};
