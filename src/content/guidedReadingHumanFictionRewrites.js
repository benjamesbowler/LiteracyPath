/*
 * Story-Bible manuscripts for the James and Anna and Aiden and Betty series.
 *
 * This file is intentionally standalone. It does not mutate the imported book
 * catalogues. Each manuscript preserves the current illustration sequence while
 * making the goal, failed attempt, causal turn and earned resolution explicit.
 */

const humanFictionRewrite = ({ title, canonIds, storySpine, failedAttempt, resolution, sourcePageNumbers, pages }) =>
  Object.freeze({
    kind: "fiction",
    ...(title ? { title } : {}),
    canonIds: Object.freeze(canonIds),
    storySpine,
    failedAttempt,
    resolution,
    ...(sourcePageNumbers
      ? { sourcePageNumbers: Object.freeze(sourcePageNumbers) }
      : {}),
    pages: Object.freeze(pages)
  });

export const GUIDED_READING_HUMAN_FICTION_REWRITES = Object.freeze({
  "james-and-anna-01-space": humanFictionRewrite({
    title: "A Cardboard Rocket for James and Anna",
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-ZIM"],
    storySpine: "James and Anna want to turn their cardboard rocket into a shared journey to the Moon.",
    failedAttempt: "Their first countdown leaves the rocket sitting in the garden.",
    resolution: "Anna starts a make-believe flight; they land on the Moon, jump with Zim and return to cake in the garden.",
    sourcePageNumbers: [1, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14],
    pages: [
      "James and Anna find big boxes in the garden.",
      "“Let’s make a rocket!” says James. “To the Moon!”",
      "Anna draws wings, a door, and one pointy nose.",
      "Snip! Rip! They cut the boxes.\nThey tape the pieces together.",
      "At last, the red and silver rocket is ready.",
      "“Five, four, three, two, one!” The rocket stays still.",
      "“Let’s pretend!” says Anna. Up, up goes their rocket.",
      "In their game, the rocket lands on the Moon.",
      "A little green alien waves. “I’m Zim! Come and jump!”",
      "James jumps. Anna jumps. Their feet hardly touch the ground!",
      "“Home!” calls James. They wave to Zim and blast off.",
      "Mom brings cake. The astronauts tumble onto the grass."
    ]
  }),

  "james-and-anna-02-chips": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James wants to teach Chips to drop things; Chips ignores him, Dad demonstrates with a hat, and James finally gets his sweater back with the same command.",
    failedAttempt: "Chips trots past James, then pulls free on the walk and tugs a rose bush.",
    resolution: "After Anna frees the rose and they feed Chips at home, James uses Drop to get the sweater back.",
    pages: [
      "This is Chips. James wants to teach him “Drop!”",
      "Chips hears James. He trots straight past. Jingle, jingle!",
      "Chips grabs Dad’s hat. Chomp!",
      "Dad holds out a hand. “Drop!”\nChips lets go. James watches.",
      "James clips on the leash. “My turn to try!”",
      "Chips eats grass. James waits beside him.",
      "Chips pulls free. He tugs at a rose bush.",
      "Anna pulls the rose away. Chips licks her nose.",
      "James fills a bowl with grass and apple.\nChips comes over to eat.",
      "Chips finishes eating. James sets down his sweater.\nChips looks at the sleeve.",
      "Chomp! Chips pulls the sleeve.\nJames holds out his hand like Dad.",
      "“Drop!” says James. Down goes the sweater. Jingle, jingle!"
    ]
  }),

  "james-and-anna-03-shopping": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want to bring every item on Mom's list home safely.",
    failedAttempt: "The cake stand distracts them before they finish checking the list.",
    resolution: "They check again, protect the eggs and unpack every item before Mom cuts the cakes.",
    sourcePageNumbers: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13],
    pages: [
      "Mom has a long list. She needs two helpers.",
      "James grabs the list. Anna grabs the bags. Ready!",
      "The bright shop smells of warm bread and ripe fruit.",
      "“Bread, grapes, cheese, eggs, and orange juice,” James reads.",
      "Anna picks the round loaf with crunchy seeds.",
      "Grapes, cheese, eggs, juice—everything goes in. James carries the eggs with both hands.",
      "They stop to look at the cakes. Did they find everything on the list?",
      "“Check first,” says Mom. They check off each thing on the list.",
      "One lemon cake for James. One jam tart for Anna.",
      "At checkout, James counts each item. Every egg stays whole.",
      "James reaches for the bread. Anna frowns.\n“Save it for home,” she says.",
      "At home, they unpack.\nMom shares the cake and the tart."
    ]
  }),

  "james-and-anna-04-dentist": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want to finish their dental checks despite feeling frightened.",
    failedAttempt: "The waiting room calms them, but James's fear returns in the rising chair.",
    resolution: "James uses one slow breath, then Anna copies him and completes her check.",
    sourcePageNumbers: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13],
    pages: [
      "A dental checkup today! James frowns. Anna folds her arms.",
      "Mom kneels beside them. “I’m coming in with you.”",
      "Anna holds James’s hand. He frowns all the way.",
      "Bright fish swim in the waiting room tank.",
      "Anna finds a shark book. She opens it and starts to read.",
      "The chair moves up. James grips both armrests.",
      "He breathes in. He opens wide. The check is quick!",
      "James runs back smiling. “It doesn’t hurt, Anna!”",
      "Anna climbs into the chair. She breathes in too.",
      "The dentist sings. Anna opens wide\nfor one last check.",
      "Outside, James shows his rocket sticker. Anna shows her star.",
      "At home they brush for two minutes.\nChips watches from the door."
    ]
  }),

  "james-and-anna-05-tree-house": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want to build a safe tree house from their own plan.",
    failedAttempt: "Chips steals the paint lid before the final details are finished.",
    resolution: "They recover the paint lid, finish their tree house and sleep in the place they designed.",
    sourcePageNumbers: [1, 2, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14],
    pages: [
      "James and Anna stare up at the old oak tree.",
      "James draws their tree house.\nHe adds a window, flag, door and ladder.",
      "Dad studies the plan. “You two are in charge.”",
      "Dad climbs the ladder. James passes up the hammer.",
      "Step, step, stomp! The new floor stays firm.",
      "Dad cuts the wood for the window. James and Anna watch.",
      "James paints blue. Anna paints yellow. Chips steals the paint lid.",
      "They get the lid and move the paint\nup high. They hang the flag!",
      "“Can we sleep up there?” James asks Dad.",
      "Dad nods. James and Anna climb up.\nThey look out at the garden.",
      "Mom sends juice and cookies up on a rope.",
      "James and Anna say good night.\nChips is already asleep!"
    ]
  }),

  "ja-b-06": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want to help Grandma gather food and care for the farm animals.",
    failedAttempt: "Their two-way chase cannot return escaped Percy to his pen.",
    resolution: "Grandma shuts Percy's gate, Anna stops Chips and Grandma cooks the gathered eggs for dinner.",
    pages: [
      "James, Anna and their goat Chips\narrive at Grandma’s farm.",
      "Grandma has eggs to gather and animals to feed.",
      "James gathers five warm eggs.\nOne, two, three, four, five!",
      "Anna feeds three white ducks. One tickles her palm.",
      "Bess the horse lowers her soft nose. James reaches up and strokes it.",
      "Anna brushes Bess. James offers one bright red apple.",
      "Bang! Percy the pig escapes. Hens flap across the yard.",
      "James runs left. Anna runs right.\nThey leave a path to the pen.",
      "Percy runs back. Grandma shuts his gate.\nThen they spot Chips in the beans.",
      "“Out, Chips!” calls Anna. Grandma leads him out and shuts the gate.",
      "Grandma cooks soup and the five eggs.\nEveryone eats.",
      "Chips looks at the beans again.\nJames offers him hay. Crunch!"
    ]
  }),

  "ja-b-07": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James wants to perform as the dragon while Anna creates the play's world.",
    failedAttempt: "James steps onstage, sees the crowd and forgets his first line.",
    resolution: "Anna's quiet signal helps him use his practiced roar and finish the play.",
    sourcePageNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    pages: [
      "Mrs. Green holds up a script. “Our play needs a dragon!”",
      "James wants the part. Six other children raise their hands too.",
      "Anna chooses to paint the mountains,\nthe sunset and the castle.",
      "James roars all week. Mom grins in earmuffs. Chips peeks out.",
      "James roars. Mrs. Green’s glasses slip down.\nJames gets the part!",
      "Anna paints for three days. Her giant sunset glows.",
      "Play night! James wears green scales and a red mask.",
      "The lights come on. James sees the crowd. His knees shake.",
      "James forgets his words.\nAnna smiles and gives him a thumbs-up.",
      "James breathes in. His biggest dragon roar shakes the stage!",
      "James stomps across the stage.\nThe children in the front row squeal.",
      "James and Anna bow together. The whole school cheers."
    ]
  }),

  "ja-b-08": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want Chips and Bella to enjoy a safe first play date.",
    failedAttempt: "Uncontrolled chasing soaks the children and sends petals flying.",
    resolution: "Mrs. Chen calls the pets back; James holds Bella while Anna supports the bent flowers, then the animals rest and drink.",
    pages: [
      "Mrs. Chen brings bouncy Bella to meet Chips.",
      "James and Anna grin. “This play date will be easy!”",
      "Anna opens the gate. Bella runs into the garden.",
      "Bella circles Chips. One, two—Chips races after her!",
      "They run around the garden. James cannot catch either pet.",
      "Splash! Bella hits the pool. James and Anna drip.",
      "Bent flowers, flying petals—too rough! The children call, “Stop!”",
      "Mrs. Chen laughs, then sees the mess. She calls both pets back.",
      "At last, both pets flop down. Chips licks Bella’s ear.",
      "James holds Bella’s leash. Anna props up the bent flowers.",
      "Mom brings water for Bella\nand apple slices for Chips.",
      "Chips drinks Bella’s water. “Chips!” James points. Bella wags and shares."
    ]
  }),

  "ja-b-09": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want to ride their new bicycles to the duck pond.",
    failedAttempt: "James watches the ground, wobbles and lands in the hedge.",
    resolution: "He follows Anna's advice, keeps both hands on and completes the family ride.",
    sourcePageNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13],
    pages: [
      "Birthday bikes! James gets a red bike.\nAnna gets a purple one.",
      "Helmets on. Anna checks both brakes. They want to ride to the duck pond.",
      "James watches his feet. Wobble—rustle! He lands in the hedge.",
      "Anna looks ahead. Her purple bike rolls straight and steady.",
      "“Look ahead,” Anna tells him.",
      "James looks ahead and pedals. He stays up!",
      "Soon both bikes roll down the whole sunny lane.",
      "James lifts both hands.\nWobble, rustle! Into the hedge again!",
      "James holds on with both hands.\nHe rides beside Anna and Dad.",
      "At the duck pond, they rest and share sandwiches.",
      "They race home. The red and purple bikes cross the line together!",
      "James whispers, “Ride tomorrow?” Anna is already fast asleep."
    ]
  }),

  "ja-b-10": humanFictionRewrite({
    canonIds: ["HUMAN-JAMES", "HUMAN-ANNA", "HUMAN-CHIPS"],
    storySpine: "James and Anna want to complete one whole night camping in the garden.",
    failedAttempt: "A fox wakes them, then morning reveals that Chips has chewed the tent.",
    resolution: "They stay outside until breakfast, and Anna patches the hole before Chips can chew it again.",
    sourcePageNumbers: [1, 2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 14],
    pages: [
      "Dad sets up camp in the garden.\nChips steals one tent peg.",
      "James hammers the pegs. Anna fits the poles.\nDad gets the peg back.",
      "In go sleeping bags, flashlight, cards, books, and snacks.",
      "Dad watches the little fire. They turn their marshmallow sticks.",
      "Chips lunges. Dad pulls the hot marshmallow away. Phew!",
      "At midnight, a fox barks. They stay inside the tent.",
      "“I’ll scare it!” Anna lifts a toy horn.\n“Wait!” calls Dad from the house.",
      "Dad steps outside.\nThe fox runs across the lawn.",
      "Chips leans on James. James leans on Anna. Squash!",
      "Sunlight shines through the tent.\nChips has chewed a hole!",
      "Dad brings toast. “Breakfast in bed!” says James.",
      "Anna patches the hole. Chips sniffs it.\n“Don’t chew it!”"
    ]
  }),

  "ab-c-01": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY"],
    storySpine: "Aiden wants to find out whether he can handle the unfamiliar work in Grade 1.",
    failedAttempt: "His first handwriting attempt ends in a huge ink blot and a burning face.",
    resolution: "Betty shares her own wobbly work, so Aiden tries again and discovers that hard work can also be fun.",
    pages: [
      "Summer was over. Aiden stared at his new school bag. Was Grade 1 going to be hard?",
      "Betty had packed twice. “Real lessons at last!” she said. Aiden pictured one mistake after another.",
      "Miss Okafor welcomed them into a bright classroom filled with books.",
      "“We'll read, solve number puzzles, and investigate things,” she said. Aiden leaned closer.",
      "His desk was right beside Betty's. Aiden ran one finger across its smooth top.",
      "His pen slipped during handwriting. Splat! Ink covered his page. Aiden felt embarrassed.",
      "Betty held up her page. “Look how wobbly my letters are!” Aiden laughed and tried again.",
      "At lunch, Aiden found Mom’s note under his sandwich. It said, “Keep trying. I love you!” Aiden smiled.",
      "Next came number puzzles. Each one was harder, but Aiden did not stop.",
      "He answered one question aloud and got a gold star, just like Betty.",
      "Then a woodlouse scuttled across the science tray. Aiden forgot to be nervous.",
      "At the gate, both children told Mom about the day at once.",
      "That night, Aiden fell asleep quickly. Grade 1 had been hard—and fun."
    ]
  }),

  "ab-c-02": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY"],
    storySpine: "Aiden and Betty want to clear their crowded playroom and earn enough for a reading tent.",
    failedAttempt: "Their first slow customer spends only twenty cents, making the goal seem unreachable.",
    resolution: "A busy sale and their lemonade stand complete the tent fund, while Aiden chooses one treasured toy to bring inside it.",
    pages: [
      "Toys covered the playroom floor. Aiden looked down. “We have too many toys,” he said.",
      "“Let’s sell some toys in the yard,” said Betty. “Then we can buy a reading tent,” said Aiden.",
      "They put toys to sell by the red card and toys to keep by the blue one. Yellow meant “maybe.”",
      "Betty made price stickers while Aiden decorated the gate sign.",
      "On Saturday, they arranged toys and books across two folding tables.",
      "Mr. Perkins looked at everything for twenty minutes. Then he bought one twenty-cent duck.",
      "Families came to buy toys. Aiden took the money, and Betty wrote down each sale.",
      "By midday, Betty counted forty-eight dollars and thirty cents.",
      "Rosa chose some books, a snow globe and a foam sword.",
      "Aiden also sold cups of lemonade. Clink! Betty dropped the last coins into the tin for their tent.",
      "They counted every coin with Mom. They had enough for the reading tent!",
      "They bought the tent and put it up. Now they could read inside on rainy days.",
      "Aiden hugged Nelly, his elephant. “I know just where to put you. You belong in our reading tent.”"
    ]
  }),

  "ab-c-03": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY"],
    storySpine: "Betty wants to explore the places on the seaside brochure; rain interrupts their outings, so she draws a route that takes the family to the lighthouse.",
    failedAttempt: "Rain stops the beach outings and leaves Aiden slumped over the indoor game.",
    resolution: "Betty plans a route during the rain, leads the family to the lighthouse and sees their route from above; Aiden wants to keep her map.",
    pages: [
      "The final bell rang. Aiden and Betty raced home shouting, “Vacation!”",
      "Mom opened the cottage brochure. “One week by the sea.” Betty traced the coast. “Can we visit all these places?”",
      "Three hours into the drive to the cottage, Betty was still counting red cars. Aiden had finished two chapters and one nap.",
      "They raced upstairs. Aiden chose the bigger room. Betty opened her window—and heard the sea.",
      "Past the last dune, they saw the wide green sea. Aiden stopped. “Wow,” was all he said.",
      "Aiden drew the animals in the tide pools and wrote their names beside the pictures.",
      "Betty learned to steer her boogie board through the foaming waves.",
      "Rain rattled the window. While Aiden played a board game, Betty drew a map from the beach to the harbor and lighthouse.",
      "The rain stopped. Betty led them along her route. At the lighthouse, Aiden counted all 147 steps.",
      "From the top, they traced their route below. “There’s the beach!” said Betty. Aiden found the tiny harbor.",
      "At dinner, Aiden held up a fry. “I’m going to draw the whole trip. Even the rain!” Betty laughed.",
      "“The beach was our first stop,” Betty said. She picked up a smooth white pebble. “This one is coming home.”",
      "On the drive home, Betty held her pebble. “Your map got us there,” Aiden said. “Can I keep it?”"
    ]
  }),

  "ab-c-04": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY", "HUMAN-SOCKS"],
    storySpine: "Aiden and Betty want to help foster dog Socks feel safe in their unfamiliar home.",
    failedAttempt: "The cozy kitchen crate does not settle Socks; he leaves it to seek Aiden's room.",
    resolution: "The family lets Socks settle near Aiden; he approaches both children for petting and rests beside Aiden as he draws.",
    pages: [
      "Scritch, scratch! Uncle Eddie's pet carrier bumped beside his travel bag. “Who's in there?” Aiden asked.",
      "“A rescue dog,” said Uncle Eddie. “Frightened dogs need time before they trust a new home.”",
      "A small brown-and-white dog curled inside. Four black paws peeked out. “Socks,” Betty whispered.",
      "Socks crept onto the blanket. “He learns fast,” Uncle Eddie said. “Watch out! He likes taking things.”",
      "Socks spotted Aiden's watch, carried it to his blanket, and pinned it under one paw. “Hey!”",
      "“Socks needs a home,” Uncle Eddie said. Aiden and Betty’s family agreed to care for him.",
      "Socks nosed through low drawers, lined up slippers, then carried three letters behind the television.",
      "“How can we get our things back?” Betty asked over dinner. “Try a trade,” Uncle Eddie said. “Give him time.”",
      "Dad dropped his napkin. Socks carried it to his mat. Everyone sat still. Out he came again for a slipper.",
      "Dad put a crate in the kitchen. In the morning Aiden found Socks asleep beside a flashlight on his bedroom floor.",
      "Aiden crouched down. Betty waited beside him. Socks came close and let the children pet him.",
      "Socks picked up a clothespin. Betty held out a chew ring. Socks dropped the clothespin. “A trade!” she whispered.",
      "Mom measured his food while Socks waited calmly on his mat.",
      "Aiden drew Socks beside his flashlight. Socks settled on his blanket, close enough to hear the scratch of Aiden’s pencil."
    ]
  }),

  "ab-c-05": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY", "HUMAN-SOCKS"],
    storySpine: "Aiden and Betty discover that Socks is missing from his crate. They look for him at home and then ask their neighbors for help.",
    failedAttempt: "Searching the entire house, garden and street produces no sign of him.",
    resolution: "A neighbor's call and Aiden's notes reveal Socks followed warmth through a cat flap; the family improves his safety.",
    pages: [
      "Their dog, Socks, was missing from his crate. When Betty last saw him, he was wearing his red harness.",
      "Every morning Socks waited there for Aiden and Betty. On Tuesday morning, where could he be?",
      "They searched cushions, shelves, cupboards and the garden. Socks was nowhere.",
      "Mom saw a loose latch on the side gate. The gap under the gate was big enough for Socks.",
      "“Socks!” they called. Dry leaves blew past, but they did not hear him bark.",
      "Betty printed fourteen missing-dog posters. The family hurried from door to door.",
      "Aiden looked at his drawings of a ball, a bowl and a radiator. “Where does Socks go when he’s cold?”",
      "On the front step, Aiden pulled his knees in close. “I bet he’s curled up by somebody’s radiator.”",
      "The phone rang. “I saw your poster,” said Mrs. Obi. “Socks is here, fast asleep by my radiator!”",
      "They ran to Mrs. Obi’s house. They could hear crunching from her kitchen.",
      "There was Socks in his red harness, lying beside the warm radiator and chewing a dog biscuit.",
      "Muddy pawprints led from Mrs. Obi's cat flap. Socks had followed the warmth straight inside.",
      "Aiden hugged him tight. Socks licked his cheek. “I thought we'd lost you,” Aiden whispered.",
      "They walked Socks home on his leash. Then they fixed the gate and added a tracker tag."
    ]
  }),

  "ab-c-06": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY", "HUMAN-SOCKS"],
    storySpine: "Aiden and Betty want to grow safe crystals and explain their method at the Science Fair.",
    failedAttempt: "Two mornings pass without crystals, and Aiden wants to start again.",
    resolution: "Betty asks him to wait; their dated photographs and chart show growth that the children can explain at the fair.",
    sourcePageNumbers: [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    pages: [
      "“Science Fair!” Miss Okafor announced. Aiden's notebook was open before she finished speaking.",
      "Aiden had eleven ideas. Betty had nine. They picked one from both lists. “Let’s grow crystals!” said Betty.",
      "Their crystal kit arrived. Mom read the instructions with them, then mixed the powder and water.",
      "Two days passed. Still no crystals! Mom moved the jar away from Socks. Aiden wanted to start again.",
      "“Let’s wait,” Betty said. Days passed. Blue crystals grew! Each day, Aiden took a photo and Betty wrote down the date.",
      "They lined up the photographs beside Betty’s chart. Each day’s crystals were taller. “Look!” Aiden said. “They kept growing.”",
      "Betty packed the board. Aiden held the closed jar in both hands.",
      "The hall was full of models of volcanoes and planets. Their jar looked small. Aiden felt worried.",
      "But the judges kept asking questions. Betty showed the chart. Aiden explained why they had waited.",
      "“Third place!” Miss Okafor cheered. The judges liked their clear chart and daily photographs.",
      "Aiden wrote the dates in his notebook. Socks watched the pencil move. “Are you checking my work?” Aiden asked.",
      "“He's learning science,” Aiden whispered. Betty blocked the doorway. “Please don't teach him to open jars.”"
    ]
  }),

  "ab-c-07": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY", "HUMAN-SOCKS"],
    storySpine: "Aiden and Betty want to record the nature preserve's hidden wildlife with Socks and Uncle Eddie.",
    failedAttempt: "After one kingfisher, the children wait at the bird blind without seeing more birds.",
    resolution: "Following the path with Socks leads them to aquatic insects; Betty fills the logbook, and the children remember to include their animal guide.",
    pages: [
      "Ding-dong! Socks saw Uncle Eddie and spun in circles. His tail thumped the door.",
      "“Let’s visit the nature preserve,” Uncle Eddie said. “We can write down all the animals we see.”",
      "At the preserve, insects buzzed, birds called, and water rushed. Socks stopped to listen.",
      "They waited for birds in a shelter by the reeds. Betty opened a book to write down what they saw.",
      "A blue-and-orange kingfisher flashed past. “One!” Betty whispered. She wrote it in the book.",
      "They waited. No more birds came. Socks tugged toward the bridge, so Uncle Eddie picked up his leash.",
      "Across the bridge, they followed the path beside the water. Socks tugged again. Somewhere ahead, wings buzzed.",
      "Dragonflies flew over a pool. Little beetles swam below them. Aiden crouched. “Look at all the tiny animals!”",
      "Back in the shelter, Betty drew a dragonfly and beetles. Her page was full of animal drawings.",
      "At sunset, Socks walked beside Uncle Eddie through the glowing meadow.",
      "After Uncle Eddie left, Socks watched the road, then rested against Aiden.",
      "That evening Betty added to her nature notebook. Aiden started one of his own.",
      "“We forgot one animal,” Betty said. Socks snored between their chairs. Aiden grinned. “Our guide!”"
    ]
  }),

  "ab-c-08": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY", "HUMAN-SOCKS"],
    storySpine: "Aiden wants the repeated name-calling to stop; asking Marcus is not enough, so he and Betty tell Miss Okafor, who intervenes and checks on him.",
    failedAttempt: "Marcus laughs at Aiden’s request to stop and repeats the name-calling at lunch despite Betty’s objection.",
    resolution: "Miss Okafor sets a boundary and monitors the week; the name-calling stops, and Marcus lets Aiden pass with his lunch tray.",
    sourcePageNumbers: [1, 2, 3, 4, 7, 5, 6, 8, 13, 12, 9, 10, 11],
    pages: [
      "Marcus called Aiden a hurtful name again. Betty saw Aiden look down.",
      "At home, Aiden told Betty. “He says it every day. I want it to stop.”",
      "“Want me to come with you to tell Miss Okafor?” Betty asked. Aiden nodded. “I’ll ask Marcus to stop first.”",
      "Aiden tried the words aloud. He spoke quietly. Socks looked up, and Aiden tried once more.",
      "Next morning, Marcus started again. “Stop calling me that,” Aiden said. Marcus laughed, and Aiden looked away.",
      "At lunch, Marcus did it again. Betty stepped beside Aiden. “He asked you to stop.” Marcus shrugged.",
      "“Come on,” Betty said. “We’ll tell Miss Okafor.” This time, Aiden went with her. His lunch could wait.",
      "Aiden’s voice shook outside the classroom. Betty stayed beside him. Together, they went in.",
      "Miss Okafor listened. “You did nothing wrong,” she said. “I’ll speak to Marcus and stay close at lunch.”",
      "Miss Okafor spoke to Marcus. “No more name-calling.” She checked on Aiden at lunch and playtime all week.",
      "On Friday evening, Aiden wrote in his book: Marcus did not call me a hurtful name today.",
      "Betty bumped his shoulder with hers. “You told her,” she said. “We told her,” Aiden said.",
      "At lunch the next week, Marcus stepped aside. “After you, Aiden.” Aiden carried his tray past him. His hands stayed steady."
    ]
  }),

  "ab-c-09": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY", "HUMAN-SOCKS"],
    storySpine: "Aiden wants to know whether losing his loose tooth will hurt or change how he looks.",
    failedAttempt: "Mom explains that loose teeth are part of growing, but Aiden still wonders whether it will hurt and how the gap will look.",
    resolution: "Betty's experience and Aiden's painless tooth loss ease his fears. Mom leaves a coin as a gift, and Aiden decides that he likes the new tooth.",
    pages: [
      "Aiden bit an apple and felt one front tooth wobble.",
      "Betty shone her flashlight. “A baby tooth! A bigger tooth is pushing up below it.”",
      "That night, Aiden kept touching the tooth. Would it hurt? Would the gap look strange?",
      "“Loose teeth mean you’re growing,” Mom said. Aiden nodded, but he still felt worried.",
      "The next day—pop! Betty's tooth came out at lunch. She wrapped it in a tissue.",
      "Betty showed Aiden the gap in her smile. “It only hurt for a second.”",
      "On Thursday, Aiden's tooth slipped out while he read. “Oh!” It had not hurt at all.",
      "He placed the tiny tooth in an envelope beneath his pillow.",
      "In the morning, Aiden found a coin under his pillow. He thanked Mom for the gift.",
      "Three weeks later, Aiden could see the white edge of a new tooth coming through his gum.",
      "“You don't look strange,” Betty said. “You look like Aiden—with one new tooth.”",
      "Socks sniffed at their faces as they smiled.",
      "Aiden stopped checking. He scratched Socks behind one ear. “I like my new tooth,” he said."
    ]
  }),

  "ab-c-10": humanFictionRewrite({
    canonIds: ["HUMAN-AIDEN", "HUMAN-BETTY"],
    storySpine: "Aiden wants to fill one notebook page with clues about how people used the castle.",
    failedAttempt: "Aiden cannot work out what the dark underground room was used for, and its dim display picture does not help.",
    resolution: "A picture book identifies the dark room as a storeroom; Aiden adds the food barrels to his drawing and understands its purpose.",
    pages: [
      "Dad showed them a picture of a castle. “How did people live there?” asked Aiden. Betty grabbed a guidebook.",
      "On Saturday, the castle rose above the hill. “There!” Aiden pressed close to the car window.",
      "They crossed the wooden bridge. “This water is a moat,” Aiden said. “It helped keep people out.”",
      "Inside the great hall, the floor stones were worn smooth. Many people had walked on them.",
      "Betty opened her map. “Armor room next, then the tower.” Aiden followed.",
      "The guide showed plate armor. Aiden lifted one metal glove. “Heavy!”",
      "Downstairs, Aiden peered into a dark stone room. “What was this for?” The display picture was too dark to tell.",
      "They climbed 112 steps. From the tower, the river and fields stretched far below.",
      "“Guards could see for miles,” Betty said. Aiden drew the castle, the river and the fields in his notebook.",
      "Aiden found a narrow opening called an arrow slit. Archers could shoot through it from behind the thick stone wall.",
      "At the shop, Betty chose a model. Aiden found a book with a picture of the dark room.",
      "“It held food!” Aiden told Betty in the car. “Barrels and sacks. That dark room was a storeroom!”",
      "At home, Aiden added barrels to his drawing. Now his castle had somewhere to keep its winter food."
    ]
  })
});

export default GUIDED_READING_HUMAN_FICTION_REWRITES;
