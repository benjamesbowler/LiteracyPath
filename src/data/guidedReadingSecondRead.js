import room from "../content/reading-room/secondRead.json" with { type: "json" };

// Optional teacher-led rereading. Keep the original discussion and reading mode.
export const secondRead = new Map([
  ...Object.entries(room),
  ["moonwood-tales-c-01", {
    page: 6,
    ask: "Pip still felt scared. How did he get to the top?",
    listen: "Look at his hands and breathing. Where was the stone while he climbed?",
    compare: "Who showed courage without a stone during the race?",
    pairId: "moonwood-tales-c-22",
    pairTitle: "The Big Moonwood Race"
  }],
  ["moonwood-tales-c-02", {
    page: 7,
    ask: "If the leaves could ask Fern for one thing, what would they say?",
    listen: "Listen for the point where the leaves go quiet. Try humming a tune and leaving off the end.",
    compare: "When does Fern need to stop singing instead?",
    pairId: "moonwood-tales-c-28",
    pairTitle: "Fern and the Humming Root"
  }],
  ["moonwood-tales-c-05", {
    page: 6,
    ask: "Wren found the arrow. Why did she still need Luna?",
    listen: "Trace the line to the last word. What happened to the page under Wren’s feet?",
    compare: "How do Wren and Stone solve a problem with size in different ways?",
    pairId: "bright-ideas-19",
    pairTitle: "A Flower Made of Stones"
  }],
  ["moonwood-tales-c-06", {
    page: 6,
    ask: "Flint expected a meadow. What did he find? Was his drawing wrong when he made it?",
    listen: "Find the reeds. Ask someone to explain why Flint keeps both maps.",
    compare: "Would Pip’s drawing of the baskets still be useful the next day? What would have to stay put?",
    pairId: "bright-ideas-18",
    pairTitle: "Wren and the Borrowed Ribbons"
  }],
  ["moonwood-tales-c-07", {
    page: 8,
    ask: "Why might Ripple find it hard to tell the truth now?",
    listen: "Notice where the fish looks. How does Dewdrop check the story about the spring?",
    compare: "How do Dewdrop and Pip each check a claim for themselves?",
    pairId: "moonwood-tales-c-23",
    pairTitle: "The Fog Marsh Mystery"
  }],
  ["moonwood-tales-c-08", {
    page: 8,
    ask: "Imagine you are the door. Why didn’t you open when everyone pulled?",
    listen: "Let a child show the difference between pulling the ring and pressing the latch.",
    compare: "What might someone learn from Burrow’s chalk drawing many years later?",
    pairId: "moonwood-tales-c-15",
    pairTitle: "How Hollow Oak Began"
  }],
  ["moonwood-tales-c-09", {
    page: 10,
    ask: "Why does Spark put his wand down just when his friends need help?",
    listen: "Find two useful things he does without casting a spell. What does the cloth change?",
    compare: "When does Spark’s magic help even though it wears off?",
    pairId: "moonwood-tales-c-34",
    pairTitle: "Spark Makes a Lantern Hook"
  }],
  ["moonwood-tales-c-15", {
    page: 10,
    ask: "Did the rabbit mean to grow a tree? Which part makes you think so?",
    listen: "Follow the acorn from the tunnel to the shoot. Accept different ideas about what the rabbit meant.",
    compare: "What would you carve beside Burrow’s chalk drawing of Hollow Oak?",
    pairId: "moonwood-tales-c-08",
    pairTitle: "Burrow Finds a Door"
  }],
  ["moonwood-tales-c-19", {
    page: 5,
    ask: "The arrows point at sleeves. Are the spells broken?",
    listen: "Compare what is on the sleeves with what is under the leaves. Ask which clue leads to a living plant.",
    compare: "How is finding the seeds like working out what Fern’s plant wants?",
    pairId: "moonwood-tales-c-02",
    pairTitle: "Fern’s Plant Keeps Growing"
  }],
  ["moonwood-tales-c-22", {
    page: 8,
    ask: "If you had a third golden leaf, who would you give it to?",
    listen: "Trace one racer’s route home. A child might choose Wren for marking the turns or defend another choice.",
    compare: "Where would Flint put Wren’s markers on a map? How long would they help?",
    pairId: "moonwood-tales-c-06",
    pairTitle: "Flint Makes a Map"
  }],
  ["moonwood-tales-c-23", {
    page: 2,
    ask: "How can Pip tell the fog moved? What could he check again tomorrow?",
    listen: "Compare the stick and the mushrooms here with the last page. Ask what the spirit might say changed.",
    compare: "What would make Ripple’s story about the spring as easy to check as the fog?",
    pairId: "moonwood-tales-c-07",
    pairTitle: "Dewdrop and the Lying Fish"
  }],
  ["moonwood-tales-c-28", {
    page: 5,
    ask: "What might happen if Fern sings two more notes? How many loops would that make?",
    listen: "Invite a prediction. Compare it with what happens when Fern taps the ground instead.",
    compare: "Why does finishing a song work at Hollow Oak but seem risky here?",
    pairId: "moonwood-tales-c-02",
    pairTitle: "Fern’s Plant Keeps Growing"
  }],
  ["moonwood-tales-c-29", {
    page: 8,
    ask: "Ten berries go into a pocket that holds one thing. Has the rule changed?",
    listen: "Ask a child to point to the one thing Wren puts in. What would happen if the knot came loose?",
    compare: "Wren puts things together. Why does Stone have to take his flower apart?",
    pairId: "bright-ideas-19",
    pairTitle: "A Flower Made of Stones"
  }],
  ["moonwood-tales-c-34", {
    page: 5,
    ask: "Why does Spark count again without hanging the lantern?",
    listen: "Compare what disappears at ten with what is still there at twelve. What can the short spell help him make?",
    compare: "When would Wren’s step stool be a better idea than a spell?",
    pairId: "moonwood-tales-c-05",
    pairTitle: "Wren and the Backwards Spell"
  }],
  ["bright-ideas-18", {
    page: 9,
    ask: "If the ribbons are all loose, how does Wren know where the red one goes?",
    listen: "Find the crooked root in the drawing and beside the real basket. What if someone had moved the baskets?",
    compare: "Why can Wren trust an earlier drawing when Flint cannot trust his first map?",
    pairId: "moonwood-tales-c-06",
    pairTitle: "Flint Makes a Map"
  }],
  ["bright-ideas-19", {
    page: 6,
    ask: "Which part gets stuck at the gate? Could the flower fit through another way?",
    listen: "Try moving six counters and a middle one. What has to stay the same when you put the flower back together?",
    compare: "Wren makes one bundle. Why is one big load a problem for Stone?",
    pairId: "moonwood-tales-c-29",
    pairTitle: "Ten Berries in a Magic Pocket"
  }],
  ["bright-ideas-20", {
    page: 5,
    ask: "A drop leaves the tap and goes down the sink. Does it go back the way it came?",
    listen: "Trace both routes on this model. Which pipe would a raindrop enter at the curb on page 7?",
    compare: "What can you follow in each book that you cannot see from the outside?",
    pairId: "meadow-pals-science-01-missing-sandwich",
    pairTitle: "The Case of the Missing Sandwich"
  }],
  ["meadow-pals-science-01-missing-sandwich", {
    page: 7,
    ask: "Muddy thinks the whole sandwich goes to waste. Which part of the picture changes his mind?",
    listen: "Follow a useful part of lunch to the running legs. What stays in the tube and moves on?",
    compare: "Where do the routes split in the model street? How is that different from the journey of food?",
    pairId: "bright-ideas-20",
    pairTitle: "Beneath Our Street"
  }]
]);
