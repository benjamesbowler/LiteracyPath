// Static teacher-only discussion support for the twenty Willow Street Readers.
// Each visual move names evidence on one exact final reading page.
const record = (oralPrompt, listenFor, page, visualPrompt, lookFor) => Object.freeze({
  oral: Object.freeze({ prompt: oralPrompt, listenFor }),
  visual: Object.freeze({ page, prompt: visualPrompt, lookFor })
});

export const GUIDED_READING_DISCUSSION_PROMPTS_WILLOW = Object.freeze({
  "willow-street-the-lunchbox-mix-up": record(
    "How do Maya and Samir put the right things back in their lunchboxes?",
    "Maya gives Samir his blue cup. Samir gives Maya her green apple and then her spoon.",
    7,
    "Find Maya's apple and spoon. Find Samir's blue cup.",
    "Maya’s apple and spoon are in the yellow box. Samir’s blue cup is in the green box."
  ),
  "willow-street-the-lost-library-book": record(
    "What does the dry leaf remind Leo of? Where did the librarian find the book?",
    "The leaf reminds Leo of the bench under the tree. The librarian found the book on that bench.",
    5,
    "What small clue falls from Zoe's blue bag on page 5?",
    "A dry brown leaf falls out."
  ),
  "willow-street-the-windy-picnic": record(
    "What two changes finally kept the windy picnic in place?",
    "They moved beside the hedge and put a food box on each corner of the cloth.",
    6,
    "How do the four boxes stop the cloth from blowing away?",
    "One food box sits on each corner of the checked cloth."
  ),
  "willow-street-the-puddle-plan": record(
    "What did Leo find out when he stepped beside the puddle?",
    "The ground there was soft and muddy. His shoe sank into it.",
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
    "How did Maya and Leo get the gate to open?",
    "They saw a stone under the gate. They closed the gate, moved the stone and swept the path.",
    3,
    "What is stopping the gate?",
    "A gray stone is stuck under the gate."
  ),
  "willow-street-nanis-chapati-lunch": record(
    "Why did Nani fold the chapatis?",
    "The flat chapatis filled the tin. Folding them into triangles made room for the lentils.",
    6,
    "Where do the folded chapatis fit?",
    "The triangles fit beside the small pot of lentils."
  ),
  "willow-street-dumplings-for-new-year": record(
    "What did Zoe change when her first dumpling would not close?",
    "She took out some filling, folded the wrapper and pinched the edges together.",
    5,
    "What is Zoe doing with her fingers?",
    "She is pinching the edges of the dumpling together to keep the filling inside."
  ),
  "willow-street-drums-for-carnival": record(
    "Why does Leo wait before he plays again?",
    "He listens for the call to finish before playing the answer.",
    5,
    "What is Leo doing while he waits for his turn?",
    "Leo watches Mr. Baptiste. He holds the rim of his drum with one hand and keeps the other hand raised."
  ),
  "willow-street-a-morning-with-friends": record(
    "Why did the table still rock when Samir held the cups?",
    "One leg was too short to touch the floor. The table needed a block under that leg.",
    7,
    "What keeps the table still when Maya gives it a push?",
    "There is a flat block under the short leg. All four cups stay upright."
  ),
  "willow-street-grow-a-bean-in-a-jar": record(
    "What grows out of the bean first? What comes next?",
    "A root grows first. Then a shoot grows.",
    7,
    "Trace the root and the shoot. Do they grow in the same direction?",
    "The white root grows down. The green shoot curves up."
  ),
  "willow-street-make-a-paper-kite": record(
    "Why does Samir check the kite before he flies it?",
    "Tight tape keeps the sticks in place. The line and tail help the kite balance.",
    6,
    "Can you point to the three parts of the kite Samir checks?",
    "Tape holds the sticks together. A line is tied where the sticks cross. The kite has a ribbon tail."
  ),
  "willow-street-build-a-cardboard-ramp": record(
    "How can adding one book change the toy car's journey?",
    "One more book lifts the top of the ramp. The car may roll farther.",
    8,
    "Point to both marks. Which one is farther from the ramp?",
    "The yellow mark is farther from the ramp’s lower end than the blue mark."
  ),
  "willow-street-make-fruit-and-yoghurt-cups": record(
    "How do you keep the fruit clean and the yogurt cold?",
    "We rinse the fruit and keep the covered cups in the fridge until snack time.",
    6,
    "Look through the side of the cup. What is in each layer?",
    "There is yogurt at the bottom, fruit in the middle and more yogurt on top."
  ),
  "willow-street-from-wheat-to-bread": record(
    "How does wheat grain become dough that can rise?",
    "The mill grinds the grain into flour. Bakers mix the flour with water, yeast and salt. The yeast makes the dough rise.",
    6,
    "What looks different about the dough after it rises?",
    "The dough takes up more room in the bowl after it rests."
  ),
  "willow-street-where-rainwater-goes": record(
    "What happens when rain falls on garden soil? What happens on a sloping road?",
    "Rainwater can soak into loose soil. On the hard road it runs downhill.",
    4,
    "Which parts in this picture collect or carry rainwater?",
    "The gutter catches rain from the roof. The pipe carries it down to the barrel."
  ),
  "willow-street-inside-a-fire-station": record(
    "What do firefighters do before they leave? What do they do when they get back?",
    "They check their gear and put on protective clothing. When they get back, they clean and check their tools.",
    4,
    "What equipment do you notice on the fire engine?",
    "I can see a ladder on the roof. Hoses and tools are inside the open doors."
  ),
  "willow-street-how-paper-is-recycled": record(
    "How do workers turn old paper into pulp?",
    "They use machines to mix old paper with water until the paper becomes soft pulp.",
    6,
    "What are the rollers squeezing out of the wet paper?",
    "Water drips out below the rollers as they press the wet paper."
  ),
  "willow-street-a-snail-comes-out-at-night": record(
    "How does a damp night help the snail move and feed?",
    "Damp air helps the snail stay moist while it looks for food. Slime helps it glide over rough ground.",
    4,
    "Where are the snail's tiny eyes visible on page 4?",
    "There is a dark spot at the tip of each long tentacle."
  ),
  "willow-street-how-a-book-is-made": record(
    "Pick two people who help make a book. How does one person’s work help the other?",
    "The author writes the words. The editor checks them and helps make them easier to understand.",
    7,
    "What will the worker do with the thread and the cover?",
    "The worker sews the folded pages together with thread. The cover is ready to go around them."
  )
});
