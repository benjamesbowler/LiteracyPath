// Static teacher-only discussion support for the twenty Willow Street Readers.
// Each visual move names evidence on one exact final reading page.
const record = (oralPrompt, listenFor, page, visualPrompt, lookFor) => Object.freeze({
  oral: Object.freeze({ prompt: oralPrompt, listenFor }),
  visual: Object.freeze({ page, prompt: visualPrompt, lookFor })
});

export const GUIDED_READING_DISCUSSION_PROMPTS_WILLOW = Object.freeze({
  "willow-street-the-lunchbox-mix-up": record(
    "How do Maya and Samir put the right things back in their lunchboxes?",
    "They keep their own boxes and return the blue cup and green apple. Maya spots the spoon left behind, and Samir returns it.",
    7,
    "Find Maya's apple and spoon. Find Samir's blue cup.",
    "Finds Maya's green apple and spoon together, plus Samir's blue cup and orange napkin."
  ),
  "willow-street-the-lost-library-book": record(
    "What does the dry leaf remind Leo of? How does that help?",
    "Leo remembers the bench. The children ask the librarian, who found Zoe’s book there.",
    5,
    "What small clue falls from Zoe's blue bag on page 5?",
    "Points to the dry brown leaf dropping beside the empty bag."
  ),
  "willow-street-the-windy-picnic": record(
    "What two changes finally kept the windy picnic in place?",
    "Names moving beside the hedge and weighting four cloth corners with food boxes.",
    6,
    "How do the four boxes stop the cloth from blowing away?",
    "One food box sits on each corner of the checked cloth."
  ),
  "willow-street-the-puddle-plan": record(
    "What does Leo’s muddy shoe show them about the first route?",
    "His shoe sinks into soft mud. Samir tests the stones and finds a firm way across.",
    6,
    "Can you trace a way across the puddle between the orange cones?",
    "Leo’s cones mark a line of stepping stones across the water."
  ),
  "willow-street-the-squeaky-wheel": record(
    "Why does the cart need more than another push?",
    "Pushing does not fix the squeak. The gardener puts oil on the dry axle so the wheel turns quietly.",
    5,
    "Where on the wheel is the gardener putting the oil?",
    "The drop falls onto the axle at the center of the wheel."
  ),
  "willow-street-the-garden-gate": record(
    "How did looking underneath change Maya and Leo's gate plan?",
    "Describes finding the stone, closing the gate, moving it, and sweeping grit.",
    3,
    "What exactly prevents the green gate moving on page 3?",
    "Shows the loose gray stone wedged below the bottom rail."
  ),
  "willow-street-nanis-chapati-lunch": record(
    "Why did folding the chapatis solve Maya's packing problem?",
    "Explains that triangles left room beside the small lentil pot.",
    6,
    "Compare the folded chapatis and lentil pot on page 6.",
    "Notices the chapati triangles fitting neatly beside the small pot."
  ),
  "willow-street-dumplings-for-new-year": record(
    "What did Zoe change when her first dumpling would not close?",
    "Mentions using less filling and pinching the full curved edge without gaps.",
    5,
    "How can you see Zoe sealing her dumpling on page 5?",
    "Follows her fingers pinching the crescent edge while the filling stays enclosed."
  ),
  "willow-street-drums-for-carnival": record(
    "Why does Leo wait before he plays again?",
    "He listens for the call to finish before playing the answer.",
    5,
    "How can you tell Leo is waiting for his turn?",
    "Leo watches Mr. Baptiste. He holds the rim of his drum with one hand and keeps the other hand raised."
  ),
  "willow-street-a-morning-with-friends": record(
    "Why did holding the cups fail to solve the table problem?",
    "Explains that the short leg still had a gap, and the block supports it so the table stays steady.",
    7,
    "What keeps the table still on page 7?",
    "Finds the one block beneath the short leg and all four cups staying upright while Maya nudges the table."
  ),
  "willow-street-grow-a-bean-in-a-jar": record(
    "What changes show that the bean has begun growing?",
    "Names the opened seed coat, downward white root, and upward green shoot.",
    7,
    "Use page 7 to compare the new root and shoot directions.",
    "Finds the white root pointing down and pale green shoot curving up."
  ),
  "willow-street-make-a-paper-kite": record(
    "Why does Samir check the kite before he flies it?",
    "Tight tape keeps the sticks in place. The line and tail help the kite balance.",
    6,
    "Can you point to the three parts of the kite Samir checks?",
    "Find the tape on the sticks, the ribbon tail and the line tied where the sticks cross."
  ),
  "willow-street-build-a-cardboard-ramp": record(
    "How can adding one book change the toy car's journey?",
    "Predicts that a slightly higher stable ramp can change how far the released car rolls.",
    8,
    "Point to both marks. Which one is farther from the ramp?",
    "In this test, the yellow mark is farther from the bottom of the ramp than the blue mark."
  ),
  "willow-street-make-fruit-and-yoghurt-cups": record(
    "How do you keep the fruit clean and the yogurt cold?",
    "Listen for rinsing the fruit and chilling the covered cups until snack time.",
    6,
    "How do the clear cups on page 6 reveal the layer order?",
    "Traces yogurt, fruit, then the second yogurt layer through each cup."
  ),
  "willow-street-from-wheat-to-bread": record(
    "Which two changes turn wheat grain into dough that can rise?",
    "Describes milling grain into flour, then mixing flour with water, yeast, and salt.",
    6,
    "What visible difference between the two bowls on page 6 shows rising?",
    "Compares the same dough before resting with its larger expanded volume afterwards."
  ),
  "willow-street-where-rainwater-goes": record(
    "Why does rainwater follow more than one path after landing?",
    "Distinguishes soaking into loose soil from running over hard sloping surfaces.",
    4,
    "Which parts in this picture collect or carry rainwater?",
    "The gutter collects rain along the roof. Children may also point to the black pipes or the covered rain barrel."
  ),
  "willow-street-inside-a-fire-station": record(
    "What do firefighters do before they leave and when they get back?",
    "They check equipment or put on protective clothing before leaving. Back at the station they clean and check their tools.",
    4,
    "Which pieces of equipment can you find on the fire engine?",
    "Look for a hose, a tool in an open compartment or a ladder on the roof."
  ),
  "willow-street-how-paper-is-recycled": record(
    "How does water help old paper become usable fibers again?",
    "Explains that water and mixing separate paper into pulp before screening and pressing.",
    6,
    "What are the rollers squeezing out of the wet paper?",
    "Sees water dripping below the rollers while the paper continues through them."
  ),
  "willow-street-a-snail-comes-out-at-night": record(
    "How does a damp night help the snail move and feed?",
    "Damp air helps the snail stay moist while it looks for food. Slime helps it glide over rough ground.",
    4,
    "Where are the snail's tiny eyes visible on page 4?",
    "Finds one dark eye spot at the tip of each longer upper tentacle."
  ),
  "willow-street-how-a-book-is-made": record(
    "Pick two people who help make a book. How does one person’s work help the other?",
    "Listen for a link between jobs. An editor checks the author’s words, or a designer fits the illustrator’s pictures beside the words.",
    7,
    "What will the worker do with the thread and the cover?",
    "The worker sews the folded pages together with thread. The cover is ready to go around them."
  )
});
