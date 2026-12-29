/*
 * Locked Story Bible manuscripts for Guided Reading.
 *
 * These overrides are deliberately separate from the imported asset catalogues: the
 * pictures retain their stable paths while the child-facing manuscript can be reviewed,
 * fingerprinted and narrated word for word. Every entry records the story evidence used
 * by the publication gate.
 */

function fictionReview({ title, canonIds = [], storySpine, failedAttempt, resolution, sourcePageNumbers, pages }) {
  return Object.freeze({
    format: "guided-reading-book",
    kind: "fiction",
    ...(title ? { title } : {}),
    canonIds: Object.freeze(canonIds),
    storySpine,
    failedAttempt,
    resolution,
    ...(sourcePageNumbers ? { sourcePageNumbers: Object.freeze(sourcePageNumbers) } : {}),
    pages: Object.freeze(pages)
  });
}

function nonfictionReview({ title, level, topicQuestion, progression, synthesis, sourcePageNumbers, pages }) {
  return Object.freeze({
    format: "guided-reading-book",
    kind: "nonfiction",
    title,
    ...(level ? { level } : {}),
    topicQuestion,
    progression,
    synthesis,
    ...(sourcePageNumbers ? { sourcePageNumbers: Object.freeze(sourcePageNumbers) } : {}),
    pages: Object.freeze(pages)
  });
}

export const GUIDED_READING_STORY_BIBLE_REWRITES = Object.freeze({
  "bob-and-nan-01": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN"],
    storySpine: "Bob and Nan each want a running pal and discover one another.",
    failedAttempt: "Each child runs alone before they meet.",
    resolution: "Bob and Nan run together, rest side by side and become the running pals each wanted.",
    pages: [
      "Bob wants a running pal.",
      "Bob runs alone.",
      "Nan wants a running pal.",
      "Nan runs alone.",
      "Bob and Nan run together.",
      "Bob and Nan rest together.",
      "Two happy running pals!"
    ]
  }),
  "bob-and-nan-02-park": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN"],
    storySpine: "Bob wants a view of the park, but the swings are below the trees, so he and Nan climb the hill.",
    failedAttempt: "Even on the swings, the trees block their view.",
    resolution: "They climb the hill and see the whole park from the top.",
    pages: [
      "Can Bob see the whole park?",
      "Bob runs to the swings.",
      "Nan runs to Bob.",
      "Bob swings up high.",
      "The trees block their view.",
      "They climb the big hill.",
      "Now they see the whole park!"
    ]
  }),
  "bob-and-nan-03-fluff": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN", "HUMAN-FLUFF"],
    storySpine: "Bob wants lively Fluff to sit calmly with him and Nan.",
    failedAttempt: "Fluff walks past Bob and runs to Nan instead.",
    resolution: "Bob copies Nan's calm pats, and Fluff settles between them.",
    pages: [
      "Bob wants Fluff to sit.",
      "Fluff walks past Bob.",
      "Fluff runs to Nan.",
      "Nan gives Fluff a soft pat.",
      "Bob gives Fluff a pat too.",
      "Fluff stays beside Bob.",
      "Fluff sits between them."
    ]
  }),
  "bob-and-nan-04-beach": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN"],
    storySpine: "Bob and Nan want to build a sand fort before the tide arrives.",
    failedAttempt: "A wave washes over the first fort.",
    resolution: "Bob and Nan rebuild farther from the waves, leaving their new fort dry.",
    pages: [
      "Bob and Nan reach the beach.",
      "They want a sand fort.",
      "Bob builds a long wall.",
      "Nan makes a sand tower.",
      "A wave knocks it down.",
      "They build farther from the waves.",
      "This fort stays dry!"
    ]
  }),
  "bob-and-nan-05-school": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN"],
    storySpine: "Bob and Nan want to enter their new classroom and join the first activity.",
    failedAttempt: "Bob stops at the doorway until Nan smiles with him.",
    resolution: "They smile, sit together and begin drawing.",
    pages: [
      "It's their first day at school.",
      "Bob holds his bag.",
      "Nan holds her bag.",
      "Bob stops at the classroom door.",
      "Nan smiles. Bob smiles too.",
      "They sit together at one table.",
      "Soon they draw side by side."
    ]
  }),
  "bob-and-nan-06-zoo": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN"],
    storySpine: "Bob and Nan want to spot every animal on their zoo card.",
    failedAttempt: "They see large animals but cannot find the small frog.",
    resolution: "They find the frog and elephant, completing the card.",
    pages: [
      "Their zoo card shows six animals.",
      "Bob spots a lion.",
      "Nan spots a red parrot.",
      "They spot the big fish.",
      "Nan finds the hidden frog.",
      "Bob spots a gorilla.",
      "They spot the big elephant.",
      "They spot all six animals!"
    ]
  }),
  "bob-and-nan-07-birthday": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN"],
    storySpine: "Bob wants a birthday game, but he cannot open Nan's gift; he pulls the wrapping off and discovers a bat to play with.",
    failedAttempt: "The wrapping will not rip at first.",
    resolution: "Bob uses the new bat to play ball with Nan, then the children, Fluff and the bat all rest.",
    pages: [
      "Bob wants a birthday game.",
      "Nan brings one big gift.",
      "The paper does not rip.",
      "Bob pulls harder.",
      "A red bat pops out!",
      "Cake first. Then time to play!",
      "Bob hits. Nan gets the ball.",
      "Now they rest with Fluff."
    ]
  }),
  "bob-and-nan-08-sick": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN", "HUMAN-MUM", "HUMAN-FLUFF"],
    storySpine: "Bob and Nan want enough strength to play again.",
    failedAttempt: "A short rest is not enough.",
    resolution: "Rest and drinks lead to recovery; Bob and Nan can run with Fluff again.",
    pages: [
      "Bob feels too sick to play.",
      "Bob rests in bed.",
      "Nan feels sick too.",
      "Nan falls asleep beside Fluff.",
      "Mom brings two warm drinks.",
      "They rest for two days.",
      "Soon they feel stronger.",
      "Now they run with Fluff!"
    ]
  }),
  "bob-and-nan-09-read": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN", "HUMAN-FLUFF"],
    storySpine: "Bob wants to read Nan's book by himself.",
    failedAttempt: "The first word is too hard for Bob.",
    resolution: "Nan helps Bob sound out one page, and they keep practising together each day.",
    pages: [
      "Nan has a red book.",
      "Bob cannot read it yet.",
      "Nan points to the first letter.",
      "Bob sounds out the word cat.",
      "Bob reads about a sleeping cat.",
      "Bob jumps up with the book!",
      "They practice each day.",
      "Nan and Bob read. Fluff naps."
    ]
  }),
  "bob-and-nan-10-vet": fictionReview({
    canonIds: ["HUMAN-BOB", "HUMAN-NAN", "HUMAN-FLUFF"],
    storySpine: "Bob and Nan want the vet to help Fluff's sore leg.",
    failedAttempt: "Rest at home has not fixed the pain.",
    resolution: "Medicine and several weeks of rest let Fluff's leg heal before he runs again.",
    pages: [
      "Fluff has a sore leg.",
      "Rest does not help.",
      "Mom takes Fluff to the vet.",
      "Fluff sits on the table.",
      "The vet checks his leg.",
      "Fluff gets his medicine.",
      "The vet orders more rest.",
      "Weeks pass. Fluff runs again!"
    ]
  }),

  "meadow-pals-01-muddy-has-a-bath": fictionReview({
    canonIds: ["MEADOW-MUDDY", "MEADOW-CLUCKY"],
    storySpine: "Muddy needs to wash before he eats.",
    failedAttempt: "His first bath becomes muddy too.",
    resolution: "Fresh water lets Muddy wash again. He walks past the mud and is clean when it is time to eat.",
    pages: [
      "Muddy rolls in the mud.",
      "It is time to eat.",
      "Muddy needs a bath.",
      "Muddy jumps into the bath.",
      "The water turns brown.",
      "Muddy needs clean water.",
      "He washes again.",
      "Muddy walks past the mud.",
      "Muddy is clean. Time to eat!"
    ]
  }),
  "meadow-pals-02-woolly-cant-sleep": fictionReview({
    canonIds: ["MEADOW-WOOLLY", "MEADOW-HUNGRY"],
    storySpine: "Woolly wants to sleep despite the meadow noises.",
    failedAttempt: "Listening for the next sound keeps Woolly sitting up and awake.",
    resolution: "Woolly takes a slow breath, nestles into the straw and falls asleep.",
    pages: [
      "Woolly wants to sleep.",
      "The wind goes hoo.",
      "Woolly listens for more.",
      "A bug goes buzz.",
      "Woolly listens again.",
      "Hungry the cow goes moo.",
      "Woolly takes a slow breath.",
      "She lies in the straw.",
      "Woolly falls asleep."
    ]
  }),
  "meadow-pals-03-clucky-lays-an-egg": fictionReview({
    canonIds: ["MEADOW-CLUCKY"],
    storySpine: "Clucky wants a safe, clean place for her egg.",
    failedAttempt: "The high nest, hard log, small box and tipping hat do not feel safe.",
    resolution: "Clucky finds a dry corner, the farmer brings straw, and her egg rests in the soft nest.",
    pages: [
      "Clucky needs a safe nest.",
      "The nest feels too high.",
      "The log feels too hard.",
      "The box feels too small.",
      "The hat tips over.",
      "Clucky finds a dry corner.",
      "The farmer brings soft straw.",
      "Clucky's egg rests in soft straw."
    ]
  }),
  "meadow-pals-04-bouncy-wont-stop": fictionReview({
    canonIds: ["MEADOW-BOUNCY", "MEADOW-GRUMPY", "MEADOW-CLUCKY"],
    storySpine: "Bouncy's joyful hopping bumps Grumpy and Clucky before she chooses a safer pass.",
    failedAttempt: "Bouncy spills Grumpy's water and knocks eggs from Clucky's basket after being told to stop.",
    resolution: "Bouncy replaces the water and eggs, then takes a hopping route around her friends.",
    pages: [
      "Bouncy loves to hop.",
      "Bouncy hops fast down the path.",
      "Splash! She tips Grumpy's full pail.",
      "Clucky tells Bouncy to stop.",
      "Bouncy spills Clucky's eggs. They roll.",
      "Bouncy fetches water and gathers eggs.",
      "Now Bouncy hops past her friends."
    ]
  }),
  "meadow-pals-05-grumpy-gets-a-surprise": fictionReview({
    canonIds: ["MEADOW-GRUMPY", "MEADOW-TINY"],
    storySpine: "The Meadow Pals want Grumpy to enjoy one birthday treat.",
    failedAttempt: "Hats and a loud surprise make Grumpy retreat.",
    resolution: "A quiet slice of cake suits him.",
    pages: [
      "Today is Grumpy's birthday.",
      "Grumpy does not want noise.",
      "He pushes the hats away.",
      "He hides from the crowd.",
      "His friends wait quietly.",
      "Tiny brings a small cake.",
      "Grumpy tries one bite.",
      "He asks for one more bite.",
      "The cake is all gone.",
      "Grumpy smiles at his friends."
    ]
  }),
  "meadow-pals-06-sleepy-cant-wake-up": fictionReview({
    canonIds: ["MEADOW-SLEEPY", "MEADOW-CLUCKY", "MEADOW-BOUNCY", "MEADOW-NOISY"],
    storySpine: "The friends need Sleepy awake for breakfast.",
    failedAttempt: "Calling louder does not keep Sleepy up.",
    resolution: "Sleepy smells the toast and sits down at the table for breakfast.",
    pages: [
      "Hot toast is on the table.",
      "Sleepy does not wake.",
      "Clucky taps the bed.",
      "Sleepy stays in bed.",
      "Bouncy shakes the bell.",
      "Sleepy still snores.",
      "Noisy calls out loudly.",
      "Sleepy smells toast and wakes up!",
      "Sleepy sits down for breakfast."
    ]
  }),
  "meadow-pals-07-noisy-tries-to-be-quiet": fictionReview({
    canonIds: ["MEADOW-NOISY", "MEADOW-SLEEPY"],
    storySpine: "Noisy wants to stay quiet near Sleepy's bed.",
    failedAttempt: "A bug makes Noisy yell.",
    resolution: "Noisy whispers when the worm appears.",
    pages: [
      "Sleepy needs quiet to sleep.",
      "Noisy shuts his beak.",
      "A bug lands on Noisy.",
      "Noisy lets out one loud yell.",
      "Sleepy starts to wake.",
      "Noisy tries once more.",
      "A worm crawls past.",
      "Noisy points and whispers.",
      "Sleepy keeps sleeping.",
      "Noisy stays quiet!"
    ]
  }),
  "meadow-pals-08-tiny-is-very-small": fictionReview({
    canonIds: ["MEADOW-TINY"],
    storySpine: "Tiny wants to get a key from inside a log.",
    failedAttempt: "Grumpy and Clucky cannot reach the key deep inside the log.",
    resolution: "Tiny's small size lets him enter the log and fetch the key.",
    pages: [
      "A key falls inside a log.",
      "The hole is very small.",
      "Grumpy cannot reach the key.",
      "Clucky tries. The key stays there.",
      "Everyone looks at Tiny.",
      "Tiny is small enough.",
      "Tiny crawls inside.",
      "Tiny finds the key.",
      "Tiny brings the key. They cheer!"
    ]
  }),
  "meadow-pals-09-shy-comes-out-to-play": fictionReview({
    canonIds: ["MEADOW-SHY", "MEADOW-BOUNCY", "MEADOW-CUDDLY"],
    storySpine: "Shy wants to join a game but feels safer near the barn.",
    failedAttempt: "Fast invitations make Shy hide again.",
    resolution: "Cuddly waits quietly and Shy chooses to join.",
    pages: [
      "Shy wants to play.",
      "Shy waits by the barn.",
      "Bouncy runs up.",
      "Shy goes back in.",
      "Cuddly sits near Shy.",
      "Cuddly stays quite still.",
      "Shy steps out.",
      "Shy sits with Cuddly.",
      "Shy joins the game."
    ]
  }),
  "meadow-pals-10-giggly-has-the-hiccups": fictionReview({
    canonIds: ["MEADOW-GIGGLY"],
    storySpine: "Giggly wants the hiccups to stop before quiet time.",
    failedAttempt: "Drinking and jumping make the hiccups funnier, not better.",
    resolution: "After a quiet pause and one last hiccup, Giggly chooses another slow breath.",
    pages: [
      "Giggly has the hiccups.",
      "Hiccup! Hiccup! Hiccup!",
      "Her laughs make them worse.",
      "A sip does not help.",
      "A hop does not help.",
      "Giggly takes one slow breath.",
      "All quiet.",
      "Hic!",
      "Giggly takes one more slow breath."
    ]
  }),
  "meadow-pals-11-brave-climbs-the-hay-bale": fictionReview({
    canonIds: ["MEADOW-BRAVE"],
    storySpine: "Brave wants to reach the top of the hay bale.",
    failedAttempt: "Brave falls twice using the same steep side.",
    resolution: "Brave uses a lower foothold to reach the top, then follows that route down.",
    pages: [
      "The hay bale is huge.",
      "Brave wants to climb up.",
      "Brave climbs the steep side.",
      "Brave falls into straw.",
      "Brave tries the steep side again.",
      "Brave falls again.",
      "Brave finds a lower step.",
      "Brave reaches the top!",
      "Brave stands tall at last.",
      "Brave steps down the same way."
    ]
  }),
  "meadow-pals-12-hungry-eats-everything": fictionReview({
    canonIds: ["MEADOW-HUNGRY"],
    storySpine: "Hungry wants enough suitable food for lunch.",
    failedAttempt: "A little grass and a little hay do not fill him, and the water trough is empty.",
    resolution: "Hungry calls from the gate, and the farmer brings enough fresh hay and water.",
    pages: [
      "Hungry chews some grass.",
      "Hungry eats a bit of hay.",
      "The trough has no water.",
      "Hungry calls at the gate.",
      "The farmer brings hay and water.",
      "Hungry eats and drinks slowly.",
      "Hungry's tummy feels full."
    ]
  }),
  "meadow-pals-13-splashy-finds-a-puddle": fictionReview({
    sourcePageNumbers: [1, 2, 3, 4, 6, 7, 8, 9],
    canonIds: ["MEADOW-SPLASHY", "MEADOW-GRUMPY", "MEADOW-CLUCKY"],
    storySpine: "Splashy wants bigger splashes but soaks friends and their things before making amends.",
    failedAttempt: "Splashy's big jumps soak Grumpy and Clucky's hat.",
    resolution: "Splashy dries Grumpy and Clucky's hat, then chooses a puddle away from his friends.",
    pages: [
      "Splashy finds a small puddle.",
      "Splashy wants a big splash.",
      "Splashy jumps up high.",
      "Splash! Mud flies everywhere.",
      "Grumpy gets wet. He scowls.",
      "Clucky's hat drips. She frowns.",
      "Splashy dries Grumpy and the hat.",
      "Splashy finds a puddle far away."
    ]
  }),
  "meadow-pals-14-speedy-slows-down": fictionReview({
    canonIds: ["MEADOW-SPEEDY", "MEADOW-TINY"],
    storySpine: "Speedy wants to race home but runs too quickly to notice the path.",
    failedAttempt: "Speedy races past every landmark and becomes lost.",
    resolution: "Speedy stops, listens to Tiny and follows the path home.",
    pages: [
      "Speedy races toward home.",
      "Speedy runs past the barn.",
      "Speedy runs past the pond.",
      "Speedy runs past the hill.",
      "Speedy misses the home path.",
      "Which path leads home?",
      "Speedy cannot find home.",
      "Speedy stops and listens.",
      "Tiny calls from home.",
      "Speedy finds his way home!"
    ]
  }),
  "meadow-pals-15-cuddly-wants-a-hug": fictionReview({
    canonIds: ["MEADOW-CUDDLY", "MEADOW-GRUMPY", "MEADOW-SPLASHY", "MEADOW-SPEEDY", "MEADOW-MUDDY", "MEADOW-WOOLLY"],
    storySpine: "Cuddly wants a hug and must find a willing friend.",
    failedAttempt: "Several friends cannot hug at that moment.",
    resolution: "Cuddly asks Woolly, who freely agrees.",
    pages: [
      "Cuddly wants a hug.",
      "Grumpy does not want one.",
      "Splashy is too wet.",
      "Speedy runs past.",
      "Muddy drips with mud.",
      "Cuddly waits.",
      "She asks Woolly.",
      "Woolly hugs her.",
      "Cuddly asks for one more.",
      "Woolly nods. They hug. Cuddly smiles!"
    ]
  }),
  "meadow-pals-16-muddy-and-splashy-make-a-mess": fictionReview({
    canonIds: ["MEADOW-MUDDY", "MEADOW-SPLASHY", "MEADOW-GRUMPY"],
    storySpine: "Muddy and Splashy want a mud pool without covering Grumpy.",
    failedAttempt: "Their first giant jump splashes Grumpy.",
    resolution: "They wash Grumpy, who smiles and walks with them.",
    pages: [
      "Muddy brings some mud.",
      "Splashy carries a pail.",
      "They make a mud pool.",
      "They both jump in.",
      "Mud flies up.",
      "Mud lands all around.",
      "Mud hits Grumpy. He frowns.",
      "They wash Grumpy clean.",
      "Grumpy grins and walks with them."
    ]
  }),
  "meadow-pals-17-bouncy-and-speedy-have-a-race": fictionReview({
    canonIds: ["MEADOW-BOUNCY", "MEADOW-SPEEDY"],
    storySpine: "Bouncy and Speedy want to race to the hill and return.",
    failedAttempt: "They race past the turning point.",
    resolution: "They stop, turn together and share the finish.",
    pages: [
      "Speedy plans a race.",
      "Bouncy joins the race.",
      "They start together.",
      "Speedy runs beside Bouncy.",
      "They pass the barn.",
      "They pass the pond.",
      "They pass the hill.",
      "They miss the turn!",
      "They stop and turn.",
      "They finish together."
    ]
  }),
  "meadow-pals-18-noisy-wakes-everyone-up": fictionReview({
    canonIds: ["MEADOW-NOISY", "MEADOW-GRUMPY", "MEADOW-WOOLLY", "MEADOW-CLUCKY", "MEADOW-SLEEPY"],
    storySpine: "Noisy starts morning too soon, then learns to wait for light.",
    failedAttempt: "Noisy calls before sunrise and wakes the meadow too early.",
    resolution: "Noisy sees his friends frown and waits quietly.",
    pages: [
      "The sky is dark.",
      "Noisy wakes up too early.",
      "Noisy calls out loudly.",
      "Three friends wake up.",
      "Sleepy stays in bed.",
      "Noisy calls once more.",
      "Sleepy peeks with one eye.",
      "The sky is still dark.",
      "They frown. Noisy waits for dawn."
    ]
  }),
  "meadow-pals-19-tiny-and-brave-go-on-an-adventure": fictionReview({
    canonIds: ["MEADOW-TINY", "MEADOW-BRAVE"],
    storySpine: "Tiny and Brave want to recover Tiny's hat after the wind blows it away.",
    failedAttempt: "The hat is trapped inside a narrow log that Brave cannot enter.",
    resolution: "Tiny retrieves the hat and Brave ties it securely under his chin.",
    pages: [
      "Wind lifts Tiny's red hat.",
      "Tiny and Brave chase it.",
      "The hat falls into a log.",
      "Brave cannot fit inside.",
      "Tiny crawls through the log.",
      "Tiny reaches the red hat.",
      "Tiny carries it outside.",
      "Brave ties the red hat tight.",
      "Tiny's red hat stays on."
    ]
  }),
  "meadow-pals-20-shy-and-cuddly-find-each-other": fictionReview({
    canonIds: ["MEADOW-SHY", "MEADOW-CUDDLY"],
    storySpine: "Cuddly wants a friend and Shy wants company without being rushed.",
    failedAttempt: "Cuddly searches the ground while Shy hides above.",
    resolution: "Cuddly asks before hugging, and Shy leans into the cuddle.",
    pages: [
      "Cuddly looks for a friend.",
      "Shy hides close by.",
      "Cuddly checks the tree.",
      "Shy waits on a branch.",
      "Shy makes a soft hum.",
      "Cuddly looks up.",
      "They sit in the tree.",
      "Cuddly asks for a hug.",
      "Shy leans in for a hug.",
      "They smile in the tree."
    ]
  }),
  "meadow-pals-21-woolly-and-grumpy-are-stuck": fictionReview({
    canonIds: ["MEADOW-WOOLLY", "MEADOW-GRUMPY", "MEADOW-TINY"],
    storySpine: "Woolly and Grumpy want to untangle a loose lock of Woolly's wool from Grumpy's horn.",
    failedAttempt: "Pulling and moving together tightens the loose wool.",
    resolution: "They stop, Tiny frees the lock of wool, and they leave space.",
    pages: [
      "Woolly and Grumpy are stuck.",
      "Woolly's wool catches on Grumpy's horn.",
      "They pull too hard.",
      "They both move left.",
      "They both move right.",
      "The knot gets tighter.",
      "They stop moving.",
      "Tiny pulls the wool free.",
      "Now they leave space between them."
    ]
  }),
  "meadow-pals-22-sleepys-big-dream": fictionReview({
    canonIds: ["MEADOW-SLEEPY"],
    storySpine: "Sleepy wants to finish a dream race before waking.",
    failedAttempt: "Sleepy runs too fast, tires his legs and must stop before the last lap.",
    resolution: "One calm breath and a short rest give dream Sleepy the strength to finish.",
    pages: [
      "Sleepy falls asleep before the race.",
      "A race starts in his dream.",
      "Sleepy runs much too fast.",
      "He jumps over one big log.",
      "His legs feel tired.",
      "Sleepy stops for one breath.",
      "One last lap. Sleepy feels ready!",
      "He runs on and wins!"
    ]
  }),
  "meadow-pals-23-giggly-and-clucky-bake-a-cake": fictionReview({
    canonIds: ["MEADOW-GIGGLY", "MEADOW-CLUCKY"],
    sourcePageNumbers: [1, 2, 3, 4, 5, 7, 8, 10, 11],
    storySpine: "Giggly and Clucky want to bake a tall cake for tea.",
    failedAttempt: "After flour spills, the first cake comes out flat.",
    resolution: "They laugh, measure again and share the next cake.",
    pages: [
      "Clucky plans a tall cake.",
      "Clucky brings the eggs.",
      "Clucky brings the flour.",
      "Oops! Giggly spills the flour.",
      "Giggly wipes it up.",
      "They mix and bake the cake.",
      "Flat! Too little flour?",
      "They measure flour and bake again.",
      "A tall cake to share!"
    ]
  }),
  "meadow-pals-24-grumpys-secret": fictionReview({
    canonIds: ["MEADOW-GRUMPY", "MEADOW-TINY", "MEADOW-WOOLLY", "MEADOW-CLUCKY", "MEADOW-BOUNCY"],
    sourcePageNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11],
    storySpine: "Tiny wants to find Grumpy and learn his morning secret.",
    failedAttempt: "Woolly, Clucky and Bouncy do not know.",
    resolution: "Tiny finds Grumpy's garden and beams when Grumpy shares it.",
    pages: [
      "Grumpy goes out at dawn.",
      "Where is Grumpy?",
      "Woolly does not know.",
      "Clucky does not know.",
      "Bouncy shrugs too.",
      "Tiny follows Grumpy’s tracks.",
      "Grumpy grows green plants.",
      "He wets the soil.",
      "Weeks pass. His friends see flowers!",
      "Tiny smiles in Grumpy's garden."
    ]
  }),
  "meadow-pals-25-the-big-farm-party": fictionReview({
    canonIds: ["MEADOW-MUDDY", "MEADOW-CLUCKY", "MEADOW-NOISY", "MEADOW-BOUNCY", "MEADOW-TINY", "MEADOW-SHY", "MEADOW-CUDDLY", "MEADOW-GRUMPY"],
    sourcePageNumbers: [1, 2, 3, 4, 6, 7, 8, 9, 10, 13],
    storySpine: "The Meadow Pals want every friend, including Shy and Grumpy, to enjoy the farm party.",
    failedAttempt: "The first party is too loud and crowded for them.",
    resolution: "The friends lower the music and make a quiet place where everyone joins.",
    pages: [
      "The farm party starts!",
      "Muddy makes a mud cake.",
      "Clucky brings a fruit cake.",
      "Noisy bangs a loud drum.",
      "Tiny hangs the flags.",
      "Shy hides by the barn.",
      "Cuddly finds Shy.",
      "Grumpy sits far off.",
      "Noisy taps the drum softly.",
      "Shy and Grumpy join the party."
    ]
  }),

  "gr-a-26": nonfictionReview({
    topicQuestion: "How do different pets need different kinds of care?",
    progression: "Each page connects one familiar pet to the food, space, exercise or rest it needs.",
    synthesis: "Dogs, cats, fish, birds and rabbits need care that fits the animal.",
    pages: [
      "A dog needs food and a walk. Then it needs a rest.",
      "A cat needs food, time to play and a quiet bed.",
      "A fish needs clean water. It needs fish food, too.",
      "A pet bird needs room to fly.",
      "A rabbit needs hay to eat and room to hop.",
      "The dog and the cat need food.\nWhich one needs a walk?"
    ]
  }),
  "gr-a-27": nonfictionReview({
    topicQuestion: "How does the Sun help life on Earth?",
    progression: "The pages move from the Sun's identity to daylight, warmth, plant food and safe observation.",
    synthesis: "The Sun's light and warmth support life across Earth.",
    pages: [
      "Our Sun is one huge star in space.",
      "Sunlight brings daytime to our side of Earth.",
      "The Sun warms the land and water.",
      "Plants use sunlight to make food.",
      "Never look straight at the Sun. It can hurt your eyes.",
      "The Sun's light and warmth help life on Earth."
    ]
  }),
  "gr-a-28": nonfictionReview({
    title: "What Color Is It?",
    topicQuestion: "Which colors can we spot in familiar things?",
    progression: "The pages pair five colors with qualified, visible examples before inviting a new search.",
    synthesis: "The reader can transfer the color words to objects nearby.",
    pages: [
      "A ripe apple can look red.",
      "A clear sky can look blue.",
      "The Sun can look yellow from Earth.",
      "Fresh grass can look green.",
      "Clouds can look bright white.",
      "Find the red apple.\nWhat color are its leaves?"
    ]
  }),
  "gr-a-29": nonfictionReview({
    title: "How I Use My Body",
    topicQuestion: "What can these parts of my body help me do?",
    progression: "The pages move from seeing, hearing and smelling to eating, speaking, holding and making.",
    synthesis: "The child uses both hands to build a tower, then washes them at the sink.",
    pages: [
      "My eyes help me see.",
      "My ears help me hear.",
      "My nose helps me smell.",
      "My mouth helps me eat and speak.",
      "I use both hands to stack the blocks.",
      "I rub my hands together.\nSoap and water get them clean."
    ]
  }),
  "gr-b-31": nonfictionReview({
    topicQuestion: "How can seasons change in a temperate place?",
    progression: "The pages follow one place from spring through summer, fall and winter, then back to spring.",
    synthesis: "Seasonal changes repeat in a yearly cycle.",
    pages: [
      "In some places, spring brings buds and rain.",
      "Summer sunshine lasts late into the day.",
      "In fall, many leaves change color.",
      "Winter air may bring frost or snow.",
      "The same tree looks different in each season.",
      "After winter, spring comes again."
    ]
  }),
  "gr-b-32": nonfictionReview({
    topicQuestion: "How can fruits look, feel and taste different?",
    progression: "Observe fruit texture, taste, grouping and peel, then compare these differences with their shared beginning in a flower.",
    synthesis: "Different fruits can look and feel unlike one another but all develop from flowers.",
    pages: [
      "Bite an apple. It feels crisp.",
      "A ripe banana feels soft and tastes sweet.",
      "Grapes grow together in bunches.",
      "An orange has a bright, bumpy peel.",
      "Which of these fruits grow from flowers?",
      "All of them!\nAn apple grows from part of a flower."
    ]
  }),
  "gr-b-33": nonfictionReview({
    topicQuestion: "What jobs do common tools perform?",
    progression: "Each page pairs one tool with its main function.",
    synthesis: "Each tool has a particular job and needs careful use.",
    pages: [
      "A hammer hits nails into wood.",
      "A saw cuts wood.",
      "A wrench turns nuts and bolts.",
      "A drill makes holes.",
      "How long is the wood?\nA ruler helps us find out.",
      "Each tool has a job. Adults help us use tools safely."
    ]
  }),
  "gr-b-34": nonfictionReview({
    title: "Our Town by Day and Night",
    topicQuestion: "Why does the same town have day and night?",
    progression: "A red dot marks the town. A playground in daylight and a beach at sunset show the change on the ground.",
    synthesis: "As Earth turns, the town moves out of sunlight and back into it.",
    pages: [
      "See the red dot? It marks our town.",
      "Our playground is in the sunlight. It’s day!",
      "Earth turns. Watch the red dot!",
      "Earth turns our town away from the Sun.",
      "At the beach, the Sun sets. Night begins.",
      "Earth keeps turning all night.\nNow the dot is back in sunlight!"
    ]
  }),
  "gr-b-35": nonfictionReview({
    topicQuestion: "How do different community workers help people?",
    progression: "Each page names one worker and a concrete service.",
    synthesis: "Different jobs meet different needs and help a community work.",
    pages: [
      "A chef cooks meals.",
      "A doctor helps sick people.",
      "A firefighter puts out fires.",
      "A teacher helps kids learn.",
      "A branch blocks the road.\nPolice officers keep cars away.",
      "Who cooks our meals?\nWho helps us learn?"
    ]
  }),
  "gr-c-37": nonfictionReview({
    title: "Three Forms of Water",
    level: "B",
    topicQuestion: "Where can we find water, and what forms can it take?",
    progression: "Compare liquid, solid and vapor, then recognize liquid water used by plants and animals before bringing the three forms together.",
    synthesis: "Ice, liquid water and water vapor are different forms of water.",
    pages: [
      "Liquid water pours and flows.",
      "Cold can freeze water into ice.",
      "The Sun warms the water.\nSome turns into invisible water vapor.",
      "Plants take in liquid water through their roots.",
      "People and other animals drink liquid water.",
      "Ice, liquid water, and vapor are water in different forms."
    ]
  }),
  "gr-c-38": nonfictionReview({
    title: "Can You Guess?",
    level: "B",
    topicQuestion: "How do our five senses collect information?",
    progression: "Each page connects one sense organ or body system to its job.",
    synthesis: "The five senses work together while we learn.",
    pages: [
      "I see bright wings by a flower.\nWhat has wings like that?",
      "I hear a song in the tree.\nCan you find the singer?",
      "I smell something sweet.\nWhich flower is right by my nose?",
      "I take a bite.\nWhich red fruit am I tasting?",
      "One feels smooth. One feels rough.\nWhich one is the pine cone?",
      "Your turn! Close your eyes and listen.\nWhat can you hear?"
    ]
  }),
  "gr-c-39": nonfictionReview({
    title: "Find the Shapes Around You",
    level: "B",
    topicQuestion: "How can flat shapes appear in everyday objects?",
    progression: "Each page looks closely at the flat face or outline of one solid object.",
    synthesis: "Flat shapes can be found on solid things all around us.",
    pages: [
      "Trace the circle around the wheel.",
      "This sign is square.",
      "Trace the edges of this roof. Can you see a triangle?",
      "This book cover is a rectangle.",
      "This egg has an oval outline.",
      "What other shapes can you find around you?"
    ]
  }),
  "gr-d-42": nonfictionReview({
    level: "B",
    topicQuestion: "Which large features make Earth our shared home?",
    progression: "The pages travel from Earth in space to coasts, mountains, oceans and forests, then locate a familiar local park within that same Earth.",
    synthesis: "The large landscapes and the familiar local park are parts of the same Earth.",
    pages: [
      "Earth is our home in space.",
      "Blue water meets green land along the coast.",
      "High peaks rise from the land.",
      "Deep oceans cover much of Earth.",
      "Trees grow in great forests.\nThey grow in our little park too.",
      "Our park is part of Earth.\nSo are the mountains and oceans."
    ]
  }),
  "gr-d-43": nonfictionReview({
    level: "B",
    topicQuestion: "Which daily habits support health?",
    progression: "A first-person sequence moves through washing, food, water, toothbrushing, play and sleep.",
    synthesis: "Small repeated habits help a child care for their body.",
    pages: [
      "I wash my hands with soap and water.",
      "I eat many kinds of food.",
      "I drink water during the day.",
      "I brush my teeth twice a day.",
      "I play in the day. I sleep at night.",
      "I do these things to keep my body healthy."
    ]
  }),
  "gr-d-44": nonfictionReview({
    level: "B",
    title: "Animal Shelters and Habitats",
    topicQuestion: "How do food and shelter fit into an animal habitat?",
    progression: "Name nests and dens as shelters, observe food and hiding places in a pond, then compare a burrow and a food-catching web before defining the larger habitat.",
    synthesis: "Shelters and places to find food are parts of a habitat, not synonyms for the whole habitat.",
    pages: [
      "A nest is a shelter for eggs and chicks.",
      "A den is a shelter for a bear.",
      "This pond is a habitat for fish.\nIt has water, food and shelter.",
      "A burrow gives a rabbit a place to hide.",
      "Animals need food, too.\nThis spider catches food in its web.",
      "This whole place is the rabbit’s habitat.\nFind the rabbit’s shelter here."
    ]
  }),
  "gr-d-45": nonfictionReview({
    title: "What Is Close to Earth?",
    level: "B",
    topicQuestion: "What is near Earth, and what lies farther away in space?",
    progression: "Relate the Sun, Earth and Moon, compare distant stars with spacecraft near Earth, and close by distinguishing nearby Moon from farther planets and stars.",
    synthesis: "The Moon and spacecraft circling Earth are much nearer than other planets and stars.",
    pages: [
      "The Sun is our nearest star.",
      "Earth travels around the Sun.",
      "The Moon circles Earth again and again.",
      "Look up at night.\nThose stars are far from Earth.",
      "This spacecraft flies around Earth.\nIt is closer to us than the Moon.",
      "Our Moon is close to us.\nOther planets and stars are far beyond it."
    ]
  }),
  "gr-e-46": nonfictionReview({
    level: "B",
    topicQuestion: "Which traits are common among reptiles?",
    progression: "The pages move from shared skin and egg traits to snakes, turtles, lizards and body warmth.",
    synthesis: "Warm surroundings can help a reptile move and hunt.",
    pages: [
      "Reptiles have dry, scaly skin.",
      "Most reptiles lay eggs.",
      "Snakes are reptiles with no legs.",
      "A turtle's shell helps protect its body.",
      "Many lizards sit in warm, sunny places.",
      "Sunlight warms these reptiles.\nThe warmth helps them move."
    ]
  }),
  "gr-e-47": nonfictionReview({
    level: "B",
    title: "Living Things Change",
    topicQuestion: "What do living things need as they grow and change?",
    progression: "Food and water lead into visible changes in a seed, tadpole and caterpillar.",
    synthesis: "Growth can change both the size and the shape of a living thing.",
    pages: [
      "Animals need food to grow and change.",
      "Plants and animals need water too.",
      "A seed grows roots, a stem, and leaves.",
      "A tadpole grows legs. Soon it is a frog.",
      "A caterpillar forms a chrysalis. A butterfly comes out.",
      "Living things grow bigger. Some change shape too."
    ]
  }),
  "gr-e-48": nonfictionReview({
    level: "B",
    topicQuestion: "What can magnets attract or repel?",
    progression: "The pages identify poles, one magnetic material, two non-magnetic materials and unlike or like pole pairs.",
    synthesis: "Opposite poles attract; matching poles push apart.",
    pages: [
      "A magnet has a north pole and a south pole.",
      "It pulls on some kinds of metal.",
      "It does not pull on wood.",
      "It does not pull on glass.",
      "Bring two magnets close.\nThe north and south poles pull together.",
      "Turn one magnet around.\nNow the two north poles push apart."
    ]
  }),
  "gr-e-49": nonfictionReview({
    level: "B",
    topicQuestion: "How can clothes suit weather and activity?",
    progression: "Each page pairs a garment with a visible condition or purpose.",
    synthesis: "Different clothes fit different weather and activities.",
    pages: [
      "On sunny days my hat shades me.",
      "My coat keeps out the cold.",
      "I splash in a puddle.\nMy boots keep my feet dry.",
      "I make a snowman.\nMy mittens keep my hands warm.",
      "What do we wear at bedtime?\nThis boy wears soft pajamas.",
      "Now he’s ready for a cool day.\nHe wears a jacket to play outside."
    ]
  }),
  "gr-e-50": nonfictionReview({
    title: "How Do You Know?",
    level: "B",
    topicQuestion: "How do our senses help us explore?",
    progression: "Each page gives one sense a concrete contrast or detail to discover.",
    synthesis: "The five senses work together during exploration.",
    pages: [
      "Look at the rainbow.\nHow many colors can you see?",
      "I hear a bird sing.\nI can make music on my drum too.",
      "I smell a flower.\nWhat else here might smell good?",
      "I taste a strawberry.\nSome taste sweet and some taste sour.",
      "I stroke my dog.\nI can feel soft fur under my hand.",
      "I see and smell the flowers.\nWhich two senses do I use?"
    ]
  }),

  "first-facts-a-01-look-at-the-colors": nonfictionReview({
    title: "Colors We Can See",
    topicQuestion: "Which colors can natural and everyday objects appear?",
    progression: "Each page introduces one color through two qualified visible examples.",
    synthesis: "The ending asks readers to transfer the color words to their surroundings.",
    pages: [
      "A ripe apple looks red. A robin's breast looks orange-red.",
      "The Sun can look yellow. This duck has yellow feathers.",
      "A clear sky looks blue. These flowers can look blue.",
      "Fresh grass looks green. This frog has green skin.",
      "This fox has orange fur. This pumpkin is orange, too.",
      "These grapes look purple. Lavender flowers can look purple.",
      "Look around you.\nWhat two things are the same color?"
    ]
  }),
  "first-facts-a-02-the-four-seasons": nonfictionReview({
    title: "Seasons Change",
    topicQuestion: "How can one temperate place change across four seasons?",
    progression: "Follow a place through spring growth, summer plants, fall leaves and stored nuts, winter snow and warm clothing, then spring again.",
    synthesis: "After winter, spring returns and the yearly cycle begins again.",
    pages: [
      "In some places, spring brings rain and new flowers.",
      "Some birds build nests. Some animals have babies.",
      "Summer often brings long, warm days.",
      "Many plants grow in the summer Sun.",
      "In fall, some leaves change color.",
      "This squirrel hides nuts for winter.",
      "Winter can bring frost or snow.",
      "We pull on warm coats and hats.",
      "After winter, spring comes again. New flowers start to grow."
    ]
  }),
  "first-facts-a-03-little-seeds-grow": nonfictionReview({
    title: "A Seed Starts to Grow",
    topicQuestion: "How can one flowering-plant seed begin to grow?",
    progression: "The sequence follows damp soil, water, seed coat, root, shoot, leaves and flower in biological order.",
    synthesis: "The first flower completes the visible change from seed to growing plant.",
    pages: [
      "A tiny plant is inside this seed.",
      "The seed rests in damp soil.",
      "Water enters the seed. Its coat splits.",
      "First, a root pushes down.",
      "Next, a green shoot pushes up.",
      "Leaves open and catch sunlight.",
      "At last, the plant opens its first flower."
    ]
  }),
  "first-facts-a-04-what-is-weather": nonfictionReview({
    topicQuestion: "Which conditions make up weather?",
    progression: "The pages move through sunshine, rain, wind, snow, cloud, storm and rainbow conditions.",
    synthesis: "Weather changes, and the reader can observe today's conditions.",
    pages: [
      "The Sun warms the ground.",
      "Raindrops fall from clouds.",
      "Wind makes twigs and grass bend.",
      "Snow falls in soft, white flakes.",
      "Gray clouds can hide the Sun.",
      "Lightning lights the sky. Then thunder booms.",
      "Sunlight and raindrops can make a rainbow.",
      "Rain and wind are kinds of weather.\nWhat’s the weather like today?"
    ]
  }),
  "first-facts-a-05-flowers-and-trees": nonfictionReview({
    title: "Flowers and Trees",
    topicQuestion: "How do flowering plants and trees use their parts?",
    progression: "The pages compare flower colors and forms before moving below ground and through two kinds of trees.",
    synthesis: "Flowers and trees share basic needs even though their parts can look different.",
    pages: [
      "This plant has a flower, stem, and roots.",
      "This sunflower grows tall with bright yellow petals.",
      "Daisies can have white petals and gold centers.",
      "Roses come in many colors. Their stems may have thorns.",
      "This tree has roots too.\nThey hold it up and take in water.",
      "Some trees drop their leaves each fall.",
      "Pine trees stay green through the cold months.",
      "Flowers and trees need light, water, and room to grow."
    ]
  }),
  "first-facts-a-06-baby-animals": nonfictionReview({
    title: "What Is a Baby Duck Called?",
    topicQuestion: "What are young animals called and how do they change?",
    progression: "Each page names one young animal and a visible feature or action.",
    synthesis: "The ending gathers growth without assigning universal colors or textures.",
    pages: [
      "A young dog is called a puppy.",
      "A young cat is called a kitten.",
      "A baby cow is called a calf.",
      "A young chicken is called a chick.",
      "A young sheep is called a lamb.",
      "A young horse is called a foal.",
      "A young duck is called a duckling.\nWhich other baby has a beak?",
      "Find the duckling beside the duck.\nFind the chick beside the hen."
    ]
  }),
  "first-facts-a-07-animals-on-the-farm": nonfictionReview({
    topicQuestion: "What can we observe about animals on one farm?",
    progression: "The pages identify food, body covering, products and movement without universal color claims.",
    synthesis: "The ending frames farms as places where animals need skilled care.",
    pages: [
      "This cow munches grass and hay.",
      "A cow makes milk for her calf.",
      "This pig rolls in mud to keep cool.",
      "A sheep grows a thick, woolly coat.",
      "A hen lays eggs.",
      "A horse can pull a heavy load.",
      "This duck paddles across the pond.",
      "Which animal swims in the pond?\nWhich one rolls in mud to cool off?"
    ]
  }),
  "first-facts-a-08-animals-in-the-ocean": nonfictionReview({
    topicQuestion: "How do different ocean animals move, breathe and protect themselves?",
    progression: "The sequence moves through fins, air breathing, arms, shells, gripping tails and group swimming.",
    synthesis: "Ocean animals move, hide and breathe in many different ways.",
    pages: [
      "Oceans are home to animals of every size.",
      "This fish moves its tail from side to side to swim.",
      "Blue whales are Earth's biggest animals. They come up for air.",
      "An octopus uses eight arms to crawl and grab.",
      "A crab's hard shell guards its soft body.",
      "A seahorse curls its tail around plants.",
      "Dolphins breathe air and often swim in groups.",
      "Ocean animals move, breathe, and protect themselves\nin many ways."
    ]
  }),
  "first-facts-a-09-animals-at-night": nonfictionReview({
    topicQuestion: "How do some nocturnal animals find food after dark?",
    progression: "An opening question leads through sight, echoes, smell and hearing used after dark.",
    synthesis: "Darkness is an active time for many nocturnal animals.",
    pages: [
      "How do these animals find food at night?",
      "Owls spot movement in dim light.",
      "A bat makes sounds.\nIt listens for echoes to find insects.",
      "Hedgehogs sniff for insects after dark.",
      "Foxes listen and sniff for small animals to catch.",
      "These animals look for food at night."
    ]
  }),
  "first-facts-a-10-bugs-all-around-us": nonfictionReview({
    title: "Small Creatures Around Us",
    topicQuestion: "Where do small creatures live around a patch of flowers?",
    progression: "Look among the flowers, down into nests and soil, and across a stone before joining the above-ground and below-ground habitats.",
    synthesis: "The plants, ground and soil around a flower patch hold food and shelter for different small creatures.",
    pages: [
      "Look closely. Who lives among these flowers?",
      "A butterfly rests on a flower.",
      "Bees move pollen from flower to flower.",
      "Some ladybugs eat tiny insects called aphids.",
      "Ants keep their young in underground nests.",
      "Earthworms tunnel through the soil below the plants.",
      "Back above ground, a snail glides\nover a stone on one broad foot.",
      "Above ground and below, small creatures find food and shelter here."
    ]
  }),
  "first-facts-a-11-pets-we-love": nonfictionReview({
    title: "Caring for Pets",
    topicQuestion: "What does responsible care look like for different pets?",
    progression: "The pages compare the food, movement, space, water and health needs of several familiar pets.",
    synthesis: "Good care changes to fit the animal rather than following one rule for every pet.",
    pages: [
      "Dogs need exercise and rest.\nThey can run and play.",
      "Dogs need food, clean water, and regular care.",
      "Cats need food, play, and quiet places.",
      "Rabbits need hay, shelter, company, and room.",
      "Fish need the right food and clean water.",
      "Hamsters need space to dig and explore.",
      "Different pets need different care."
    ]
  }),
  "first-facts-a-12-shapes-everywhere": nonfictionReview({
    title: "Shapes on Everyday Objects",
    topicQuestion: "Where can we find flat shapes on three-dimensional objects?",
    progression: "Each page gives one defining feature, then locates the shape on an object's face or outline.",
    synthesis: "The reader can use sides, points and curves to find more flat shapes nearby.",
    pages: [
      "A circle has no straight sides. This wheel looks like a circle.",
      "A square has four equal sides and four square corners. This window looks square.",
      "A triangle has three straight sides. This roof looks like a triangle.",
      "A rectangle has four straight sides and four square corners. This door looks rectangular.",
      "Find the star in her hand.\nCan you count all five points?",
      "An oval is round and stretched. This egg outline looks oval.",
      "Now look around. Which flat shapes can you find?"
    ]
  }),
  "first-facts-a-13-big-and-small": nonfictionReview({
    topicQuestion: "How does size change when two things are compared?",
    progression: "Each page makes one explicit paired comparison rather than assigning absolute size.",
    synthesis: "The words big and small only make sense through comparison.",
    pages: [
      "An elephant looks big beside a mouse.",
      "That mouse looks small beside the elephant.",
      "A bus looks big beside a toy car.",
      "A tree looks big beside a flower.",
      "This fish looks small beside a whale.",
      "Big or small? Compare two things."
    ]
  }),
  "first-facts-a-14-hot-and-cold": nonfictionReview({
    title: "Which Is Hotter?",
    topicQuestion: "Which things have higher or lower temperatures?",
    progression: "The pages compare sunlight, fire, ice, food and water, then connect temperature words to safe touch.",
    synthesis: "Hot and cold describe temperature, and extreme temperatures can hurt.",
    pages: [
      "Sunlight can feel warm on our skin.",
      "Fire feels hot from far away. Stay back.",
      "Ice and snow feel very cold.",
      "The soup is hot.\nWe wait for it to cool.",
      "Cool water can feel good on a hot day.",
      "Hot and cold tell us about temperature.",
      "Which is hotter, the soup or the water?\nAsk an adult. Do not touch."
    ]
  }),
  "first-facts-a-15-things-that-float-and-sink": nonfictionReview({
    title: "What Floats? What Sinks?",
    topicQuestion: "Which things float and which things sink?",
    progression: "Paired examples disprove the heavy-sinks rule before a supervised comparison.",
    synthesis: "A heavy object can float and a light object can sink, so weight alone is not enough.",
    pages: [
      "A hollow toy duck floats on water.",
      "This solid stone sinks to the bottom.",
      "A leaf may float. A coin sinks.",
      "Even a heavy, hollow boat can float.",
      "This wooden ball floats. This metal ball sinks.",
      "Pick two things with an adult.\nDo they float or sink?",
      "Heavy things can float. Light things can sink."
    ]
  }),
  "first-facts-a-16-push-and-pull": nonfictionReview({
    topicQuestion: "How can pushes, pulls and magnets change motion?",
    progression: "The pages move from contact forces to motion examples and magnetic attraction or repulsion.",
    synthesis: "Pushes and pulls can start, stop or turn motion.",
    pages: [
      "A push can send something away.",
      "A pull can bring something close.",
      "A door moves with a push or pull.",
      "A push sends this swing up.",
      "A pull opens this zipper.",
      "A magnet pulls this steel paper clip.",
      "The girl can push the ball.\nShe can pull the wagon."
    ]
  }),
  "first-facts-a-17-hello-sun": nonfictionReview({
    title: "Sunlight Through the Day",
    topicQuestion: "Why does the Sun seem to cross our sky?",
    progression: "The pages move from the Sun and its light through morning, midday and evening before safe viewing and Earth's rotation.",
    synthesis: "Earth turns, so the Sun only seems to cross our sky; safe watching never means staring.",
    pages: [
      "The Sun is the star closest to Earth.",
      "The Sun gives us light and warmth.",
      "Earth turns, and morning sunlight reaches us.",
      "The day often feels warmest after midday.",
      "Earth keeps turning. Evening sunlight fades.",
      "Never look directly at the Sun.\nIts light can hurt your eyes.",
      "Earth turns, so the Sun only seems to cross our sky."
    ]
  }),
  "first-facts-a-18-the-moon": nonfictionReview({
    topicQuestion: "Why does the Moon shine and seem to change shape?",
    progression: "Explain reflected light, observe crescent and full phases, relate them to orbit, then compare the gray sunlit surface with moonlight seen from Earth.",
    synthesis: "Every view of the shining Moon begins with reflected sunlight.",
    pages: [
      "The Moon makes no light of its own.",
      "Its rocky surface reflects sunlight back to us.",
      "A crescent shows a thin curve of the Moon’s sunlit side.",
      "At full Moon, we see a round, sunlit side.",
      "The Moon goes around Earth.\nWe see different amounts of its sunlit side.",
      "The Sun shines on the gray ground.\nThe astronaut casts a shadow.",
      "By day or night, moonlight is reflected sunlight."
    ]
  }),
  "first-facts-a-19-day-and-night": nonfictionReview({
    title: "Why Is It Night Here?",
    topicQuestion: "Can I tell it’s night just by looking for the Moon?",
    progression: "A child wakes, plays and sees the house grow dark. The Moon appears in two skies over the same tree.",
    synthesis: "Sunlight reaches the house again in the morning. The Moon can be visible by day or by night.",
    pages: [
      "The Sun lights one half of Earth.",
      "Sunlight fills my room. I stretch and get up.",
      "I play. Earth keeps turning.",
      "Earth turns my house away from the Sun. Now it’s night.",
      "I see the Moon at night. Sometimes I see it by day, too!",
      "It’s night here.\nIt’s daytime somewhere else.",
      "My window fills with light again. Good morning!"
    ]
  }),
  "first-facts-a-20-my-five-senses": nonfictionReview({
    topicQuestion: "How do five sensory systems help one child learn?",
    progression: "An opening question leads through sight, hearing, smell, taste and touch before the senses combine.",
    synthesis: "The five senses work together and give the reader new things to notice.",
    pages: [
      "How do I use my five senses?",
      "My eyes help me see the blocks.\nI see red, green and blue.",
      "Outside, I hear the wind chimes.",
      "My nose helps me smell the leaves.",
      "My tongue helps me taste the fruit.",
      "I touch the pine cone.\nMy skin helps me feel the bumps.",
      "I see the fruit with my eyes.\nI taste it with my tongue.",
      "Is a pine cone rough or smooth?\nHow can you tell?"
    ]
  }),
  "first-facts-a-21-how-i-grow": nonfictionReview({
    title: "Ways I Grow",
    topicQuestion: "How can one child change and learn over time?",
    progression: "The pages move from a baby's need for help through crawling, walking, active play, new skills and supportive care.",
    synthesis: "Bodies and skills change, and people grow in their own way and time.",
    pages: [
      "Babies need help with many things.",
      "As a baby, I learned to sit and crawl.",
      "Then I practiced standing and walking.",
      "Now I can run, jump, and play.",
      "I can build with blocks and talk.",
      "I need food, play, and sleep to help me grow.",
      "I am taller now!\nWe all grow at different speeds."
    ]
  }),
  "first-facts-a-22-staying-healthy": nonfictionReview({
    title: "How Do We Stay Healthy?",
    topicQuestion: "Which everyday habits can support health?",
    progression: "The pages move through food, water, active play, clean hands, tooth care and sleep.",
    synthesis: "Small healthy habits build their effect through daily repetition.",
    pages: [
      "Different foods help our bodies grow and stay healthy.",
      "Drinking water helps our bodies work well.",
      "Running and jumping help us stay healthy.",
      "Soap and water wash germs from hands.",
      "Toothpaste with fluoride helps stop holes forming in our teeth.",
      "Sleep gives bodies and brains time to rest.",
      "We eat, drink, move, wash, brush, and rest each day."
    ]
  }),
  "first-facts-a-23-my-body": nonfictionReview({
    title: "What Can My Body Do?",
    topicQuestion: "Which body parts help one child act and sense?",
    progression: "Notice the jobs of brain, hands, stomach, feet and senses, use arms for balance, then protect skin and head for outdoor play.",
    synthesis: "The child uses her senses, balances and gets ready for a ride with sunscreen and a helmet.",
    pages: [
      "My brain helps me think.\nWhat else can my body do?",
      "I reach out with my arms.\nI clap my hands.",
      "My stomach helps break down food.",
      "My legs and feet help me kick.",
      "My eyes see. My ears hear. My nose smells.",
      "I spread my arms to help me balance.",
      "I rub sunscreen on my skin.",
      "My hands fasten my helmet.\nMy legs are ready to pedal!"
    ]
  }),
  "first-facts-a-24-rocks-and-pebbles": nonfictionReview({
    topicQuestion: "How can rocks and pebbles vary and change?",
    progression: "Compare large rocks and pebbles, observe smoothing by water and human use, examine a fossil and a loose stone, then connect stream pebbles to larger rock.",
    synthesis: "Rocks vary in size and preserve visible signs of change; moving water wears larger rocks into smaller pieces.",
    pages: [
      "A rock can be huge or small.",
      "Small pieces can break off big rocks.\nA pebble is a small rock.",
      "Water rolls pebbles against other rocks.\nThis can rub the pebbles smooth.",
      "Look at the big rocks in this wall.\nCan you see any rounded edges?",
      "This rock holds a fossil.\nA shell left its shape long ago.",
      "Ask an adult for a safe spot.\nPick up only loose rocks there.",
      "Look at the stream.\nCan you spot big rocks and smooth pebbles?"
    ]
  }),
  "first-facts-a-25-water-everywhere": nonfictionReview({
    topicQuestion: "Where do we find water, and how do living things use it?",
    progression: "The pages move through waterways, rain, living needs, household uses, water's forms and rain collection.",
    synthesis: "The water observed at ground level also appears as oceans and clouds when Earth is seen from space.",
    pages: [
      "There is water in oceans, rivers, lakes, and clouds.",
      "Rain falls from clouds. Some of the rain flows into rivers.",
      "This deer drinks fresh water from the river.",
      "People need clean water to drink.",
      "We also use water to wash.",
      "Water helps gardens and crops grow.",
      "The pitcher holds liquid water.\nThe ice cubes are frozen water.",
      "We can collect rainwater for plants.",
      "See the blue oceans and white clouds? Both hold water."
    ]
  }),

  "level-c-nonfiction-01-bees": nonfictionReview({
    title: "Honeybees and Pollination",
    topicQuestion: "How do honeybees share hive work and help flowering plants reproduce?",
    progression: "The sequence follows hive roles, nectar, honey, pollen transfer, fruit growth and practical help.",
    synthesis: "The ending connects a honeybee colony's work to both food stores and plant reproduction.",
    pages: [
      "One garden can buzz with many kinds of bees. Which ones make honey?",
      "Inside a honeybee hive, one queen lays the eggs.",
      "Worker bees sip flower nectar and gather dusty pollen.",
      "Back at the hive, workers turn the sweet nectar into honey.",
      "As a bee visits flowers, pollen brushes onto its body.",
      "Pollen can rub onto the sticky part of another flower of the same kind. This is pollination. Fruit may grow later.",
      "Worker bees gather nectar from thousands of flowers to make honey.",
      "More blooming plants give hungry bees more places to feed.",
      "Which bees made the honey? The honeybees did. They carried pollen from flower to flower, too."
    ]
  }),
  "level-c-nonfiction-02-volcanoes": nonfictionReview({
    topicQuestion: "How do volcanoes form, erupt and change Earth's surface?",
    progression: "The pages move from magma to vents, eruption styles, islands, soil, global distribution and monitoring.",
    synthesis: "The ending gathers destructive and constructive effects without treating a volcano as the erupting magma itself.",
    pages: [
      "Far below a volcano, melted rock gathers. It is called magma.",
      "Magma can rise through cracks and openings called vents.",
      "Magma is called lava after it comes out of a volcano. Some lava flows slowly.",
      "Other eruptions blast ash, rocks, and gases high into the air.",
      "Lava cools into rock. Underwater, layer after layer of rock can build up until an island rises above the waves.",
      "Over time, old volcanic rock breaks down. It helps form soil rich in minerals where plants can grow.",
      "Look at the two close views. One volcano rises from the ocean floor. The other stands on land.",
      "Will another eruption change the land? Scientists check for clues such as small earthquakes and changes in the ground.",
      "Look at the island and the rocky shore. Each new flow of lava can cool into another layer of rock."
    ]
  }),
  "level-c-nonfiction-03-penguins": nonfictionReview({
    title: "An Emperor Penguin Family",
    topicQuestion: "How do emperor penguins survive and how do other penguin species differ?",
    progression: "The sequence follows swimming anatomy, Antarctic conditions, egg care, chicks, diving, colonies, countershading and warmer-climate species.",
    synthesis: "The ending places emperor adaptations within a diverse penguin family.",
    pages: [
      "Penguins cannot fly, but their strong wings sweep them through water.",
      "Emperor penguins live through fierce Antarctic cold and wind.",
      "A father holds one egg on his feet. A fold of skin keeps it warm.",
      "The fathers huddle close for warmth while the mothers hunt at sea.",
      "When the mothers return, both parents feed and warm their chicks.",
      "To catch fish for the family, an emperor penguin dives deep. Its strong flippers help it steer underwater.",
      "Back on the ice, how does a parent find its chick among so many others? They know each other’s calls.",
      "What helps a penguin hide underwater? Its dark back matches the deep water. Its pale belly matches the light above.",
      "These other penguins live on a rocky coast, far from the ice. Like emperor penguins, they use their wings to swim."
    ]
  }),
  "level-c-nonfiction-04-the-moon": nonfictionReview({
    title: "How Do We Study the Moon?",
    sourcePageNumbers: [1, 8, 2, 3, 6, 4, 5, 7, 9],
    topicQuestion: "How can we learn about the Moon from Earth and from visiting its surface?",
    progression: "Measure size, observe reflected light and changing phases, notice tides, inspect craters, follow a historic visit and study returned rock samples.",
    synthesis: "Watching, measuring, visiting and studying samples are connected ways to learn about the same distant rocky world.",
    pages: [
      "Our Moon circles Earth. How can we learn about a world so far away?",
      "We can measure it from Earth. The Moon is about one quarter as wide as our planet.",
      "The Moon reflects light from the Sun. That is how we can see it from Earth.",
      "Watch for a month. As the Moon circles Earth, we see different parts of its sunlit half.",
      "The Moon also affects our shores. Its gravity helps make the ocean tides rise and fall.",
      "Look closely through a telescope. Space rocks made these bowl-shaped holes, called craters.",
      "In 1969, Apollo 11 astronauts walked across that rocky ground. They brought samples home.",
      "Scientists study those Moon rocks to learn how the Moon formed and changed.",
      "Look up tonight. Can you spot a dark patch on the Moon? What would you look for with a telescope?"
    ]
  }),
  "level-c-nonfiction-05-how-seeds-grow": nonfictionReview({
    title: "How a Flowering Plant Grows",
    topicQuestion: "How can one flowering plant germinate, grow, reproduce and disperse seeds?",
    progression: "The sequence follows a scoped seed through germination, root, shoot, photosynthesis, pollination, new seeds and dispersal.",
    synthesis: "The ending invites observation of the same evidence-based cycle.",
    pages: [
      "Seeds come in many shapes. Each holds a tiny plant inside.",
      "With water, air, and warmth, a seed begins to grow.",
      "A root usually grows out first. It takes in water from the soil.",
      "A shoot reaches light and opens its first leaves.",
      "The leaves use sunlight, water, and air to make food. This is photosynthesis.",
      "The bean plant grows flowers. Bees and butterflies can carry pollen from flower to flower. This is called pollination.",
      "After pollination, new seeds grow inside the pods on this bean plant.",
      "Wind, water, and animals carry some seeds to new places.",
      "Plant a seed in soil. Add water and watch a new plant grow."
    ]
  }),
  "level-c-nonfiction-06-spiders": nonfictionReview({
    topicQuestion: "How do spider bodies, silk and senses support survival?",
    progression: "The sequence compares anatomy, silk production, web types, hunting, sensing, feeding, reproduction and ecological roles.",
    synthesis: "The ending connects spider anatomy, senses and silk to hunting, egg care and a garden web.",
    pages: [
      "A spider has eight legs and two body sections. It has no wings. How can it catch a flying insect?",
      "Silk comes out through tiny parts called spinnerets at the back of the spider's body.",
      "An orb-weaver spins a spiral across straight threads. A flying insect can get caught in this round web.",
      "Other spiders make flat sheets, deep funnels, or loose tangles.",
      "A jumping spider hunts without a web. It watches an insect land on a leaf, creeps close and pounces.",
      "Back in the round web, a winged insect is caught near the edge. It struggles. The spider feels the threads shake.",
      "The spider reaches the insect. It wraps its catch in silk. The silk covers the wings.",
      "Silk can hold more than food. This mother spider has wrapped her eggs in a ball of silk.",
      "A jumping spider can pounce when an insect lands. This garden spider can catch one in silk while it flies."
    ]
  }),
  "level-c-nonfiction-07-under-the-ocean": nonfictionReview({
    topicQuestion: "How do ocean depth, light and pressure shape habitats?",
    progression: "Introduce ocean layers, begin with shallow reefs, descend into darker and deeper water, then compare deep-ocean darkness with sunlit plankton near the surface.",
    synthesis: "The ending returns to the vast portion of ocean still unobserved.",
    pages: [
      "Oceans cover most of Earth. Deep down, less light gets through the water.",
      "The ocean has layers. Let's begin in the sunlit water near the surface.",
      "Many animals live on coral reefs in warm, sunlit water.",
      "Tiny coral animals build hard skeletons. The skeletons build up in layers and can form a reef.",
      "Below 200 meters, we see very little sunlight. The deeper we go, the more the water presses on us.",
      "Farther down, there’s no sunlight at all. Some fish make their own light. This is called bioluminescence.",
      "The Mariana Trench reaches nearly eleven kilometers below sea level.",
      "Back near the surface, tiny plankton float in sunlight. Some use it to make food. No sunlight reaches the deepest water.",
      "How can we see in such dark water? We send down small submarines with bright lights and cameras."
    ]
  }),
  "level-c-nonfiction-08-butterflies": nonfictionReview({
    title: "The Monarch Butterfly Life Cycle",
    topicQuestion: "How does a monarch change through four life stages and begin a new cycle?",
    progression: "Connect the adult to its egg, caterpillar and chrysalis stages, follow its emergence and feeding, then return to eggs laid by an adult female.",
    synthesis: "A new adult can lay eggs on milkweed, beginning another passage through the four life stages.",
    pages: [
      "This monarch has six legs, four wings, and two antennae.",
      "But it did not begin with wings. A monarch has four life stages.",
      "A female monarch lays a tiny egg on a milkweed leaf.",
      "A striped caterpillar hatches, eats milkweed, and grows and grows.",
      "It hangs upside down and forms a green chrysalis.",
      "Inside, its whole body changes. This change is called metamorphosis.",
      "The new butterfly crawls out with wet, crumpled wings.",
      "Its wings dry and grow firm. The butterfly sips nectar through a long tube called a proboscis.",
      "Now a female lays new eggs on milkweed. Each egg can become another butterfly."
    ]
  }),
  "level-c-nonfiction-09-caves": nonfictionReview({
    topicQuestion: "How do caves form and what histories or habitats can they preserve?",
    progression: "The sequence covers cave types, limestone dissolution, passages, mineral deposits, columns, bats, cave specialists and ancient art.",
    synthesis: "Alongside stone formations and living animals, caves can preserve visible marks left by people long ago.",
    pages: [
      "Moving water and flowing lava can form caves. Let’s explore a limestone cave. What shapes and signs of life might we find?",
      "Rainwater can become slightly acidic as it seeps through soil. Over time, it can dissolve a rock called limestone.",
      "Drop by drop, small cracks can grow into rooms and winding passages.",
      "Water drops leave tiny bits of minerals on the ceiling. These build long points called stalactites.",
      "More drops leave minerals on the floor. These build points called stalagmites.",
      "Joined stalactites and stalagmites form stone columns.",
      "What lives inside a cave? Some bats rest here during the day and fly out at dusk.",
      "Even the dark water can be home to animals. Some cave fish are pale, with tiny eyes or none at all.",
      "Look at this animal painted on the wall. Thousands of years ago, people painted pictures of animals in caves like this one."
    ]
  }),
  "level-c-nonfiction-10-frogs": nonfictionReview({
    title: "The Common Frog Life Cycle",
    topicQuestion: "How does a common frog develop and live on land and in water?",
    progression: "The pages follow frogspawn, tadpole, metamorphosis, froglet, diet, breathing, color and breeding calls.",
    synthesis: "The frogs return to the pond and the next clutch of eggs can begin the cycle again.",
    pages: [
      "A common frog lives in ponds and on damp land.",
      "In spring, a female lays a clump of eggs. Soft jelly covers the eggs.",
      "Tadpoles hatch with tails and gills, but no legs.",
      "Back legs grow first. Front legs follow as the tail shrinks.",
      "This little frog is called a froglet. It climbs out of the pond but stays near the water.",
      "The little frog grows. Soon it can flick out its sticky tongue and catch an insect.",
      "A frog can breathe through its moist skin as well as its lungs.",
      "Among the damp leaves, can you find the grown frogs?",
      "In spring the males call beside the pond. Soon there may be eggs in the water again."
    ]
  }),

  "first-facts-level-a-01-colors": nonfictionReview({
    topicQuestion: "What colors can we see on familiar things?",
    progression: "Each page pairs one color with visible everyday objects.",
    synthesis: "The reader finds a pair of things that share a color.",
    pages: [
      "The ball and hat are red.",
      "The cup and bag are blue.",
      "The bright sun looks yellow.",
      "The frog is green.",
      "The cat and bat are black.",
      "The pig and flower are pink.",
      "Find two things the same color."
    ]
  }),
  "first-facts-level-a-02-farm-animals": nonfictionReview({
    topicQuestion: "Which animals live on a farm and what sounds do they make?",
    progression: "Each page names one familiar farm animal and its sound.",
    synthesis: "The ending gathers the different animal sounds in one farm setting.",
    pages: [
      "A pig says oink.",
      "A hen says cluck.",
      "A cow says moo.",
      "A dog says woof.",
      "A duck says quack.",
      "A cat says meow.",
      "Moo! Can you find the cow?"
    ]
  }),
  "first-facts-level-a-03-big-and-little": nonfictionReview({
    topicQuestion: "How can two things differ in size?",
    progression: "Each page shows a concrete big and little comparison.",
    synthesis: "The last page repeats the comparison words in reverse order.",
    pages: [
      "Big dog. Little bug.",
      "Big fish. Little crab.",
      "Big bus. Little car.",
      "Big tree. Little seed.",
      "Big sun. Little moon.",
      "Big hat. Little cap.",
      "Which animal is little?"
    ]
  }),
  "first-facts-level-a-04-water": nonfictionReview({
    topicQuestion: "Who uses water and how?",
    progression: "The sequence moves from people using water to animals living in it.",
    synthesis: "The ending states the shared need for water.",
    pages: [
      "We drink water.",
      "We play in water.",
      "We wash with water.",
      "Fish swim in water.",
      "Ducks swim in water.",
      "Frogs hop into water.",
      "Who needs water in this picture?"
    ]
  }),
  "first-facts-level-a-05-the-sky": nonfictionReview({
    topicQuestion: "What can we see in the sky?",
    progression: "Pages move from natural objects to living and human-made flyers.",
    synthesis: "The final page invites a full-sky observation.",
    pages: [
      "The Sun shines above us.",
      "The Moon glows at night.",
      "Stars shine at night.",
      "A bird flies in daylight.",
      "A cloud drifts slowly by.",
      "A jet flies very fast.",
      "What moves faster than the cloud?"
    ]
  }),
  "first-facts-level-a-06-animals-can": nonfictionReview({
    topicQuestion: "How do different animals move?",
    progression: "Each page names one animal and one visible movement.",
    synthesis: "The ending connects animal movement to the child reader.",
    pages: [
      "A dog can run.",
      "A cat can jump.",
      "A fish can swim.",
      "A bird can fly.",
      "A frog can jump too.",
      "A worm can dig without legs.",
      "I can jump like the frog!"
    ]
  }),
  "first-facts-level-a-07-bugs": nonfictionReview({
    title: "Small Creatures",
    topicQuestion: "What can small creatures do?",
    progression: "The pages introduce insects and a worm through observable behaviors.",
    synthesis: "The ending gathers them accurately as small creatures nearby.",
    pages: [
      "A bug flies over the flowers.",
      "A bee visits a flower.",
      "An ant digs in the soil.",
      "A worm digs in the soil.",
      "A bug hides on a leaf.",
      "A bug crawls on a log.",
      "Which two dig in the soil?"
    ]
  }),
  "first-facts-level-a-08-my-pet": nonfictionReview({
    title: "Pets We Care For",
    topicQuestion: "What does each pet need at this moment?",
    progression: "Observe rest, clean water, perching space, hopping space and gentle contact, then return to the resting dog now ready to play.",
    synthesis: "Care responds to the animal and to its changing need for rest, contact or activity.",
    pages: [
      "This dog needs a soft bed.",
      "This cat needs quiet to rest.",
      "This fish needs clean water.",
      "This bird needs a perch.",
      "This rabbit needs space to hop.",
      "This dog likes a gentle pat.",
      "This dog needs time to play."
    ]
  }),
  "first-facts-level-a-09-hot-and-cold": nonfictionReview({
    topicQuestion: "Which familiar things feel hot or cold?",
    progression: "The pages alternate clear examples of heat and cold.",
    synthesis: "The ending contrasts the two temperature words.",
    pages: [
      "Sunlight can feel hot.",
      "Ice feels cold.",
      "Fire is very hot.",
      "Snow feels very cold.",
      "My soup is hot.",
      "My milk is cold.",
      "Which is hot? Which is cold?"
    ]
  }),
  "first-facts-level-a-10-shapes": nonfictionReview({
    topicQuestion: "Which shapes appear in familiar objects?",
    progression: "Each page names an object and its matching shape.",
    synthesis: "The ending asks the reader to find another shape.",
    pages: [
      "A ball looks round.",
      "The box lid is a square.",
      "The door is a rectangle.",
      "This slice looks like a triangle.",
      "Find the circle on the wall.",
      "This wheel looks like a circle.",
      "Can you find a green triangle?"
    ]
  }),
  "first-facts-level-a-11-at-the-farm": nonfictionReview({
    topicQuestion: "What can we notice on a farm?",
    progression: "A call and response introduces the pig, chick and cow. The child sees hay before the dog runs up.",
    synthesis: "The animals, their food and their places to live are found together on this farm.",
    pages: [
      "Who lives by the red barn?",
      "Oink! A pig.",
      "Peep! A chick.",
      "Moo! A cow.",
      "The cow eats hay.",
      "Here comes the farm dog!",
      "Can you find four farm animals?"
    ]
  }),
  "first-facts-level-a-12-in-the-sea": nonfictionReview({
    topicQuestion: "How do animals and people move in water?",
    progression: "The pages compare sea animal movements before ending with human swimming.",
    synthesis: "The final page connects the movement pattern to people.",
    pages: [
      "A fish swims with its tail.",
      "A shark uses its tail too.",
      "A crab crawls sideways.",
      "A whale swims with its tail.",
      "A seal swims with its flippers.",
      "A turtle swims with its flippers.",
      "I kick my legs to swim!"
    ]
  }),
  "first-facts-level-a-13-fruit": nonfictionReview({
    topicQuestion: "How can familiar fruits differ?",
    progression: "The examples compare taste, texture, size, shape and color.",
    synthesis: "The ending gathers different fruits by their bright colors.",
    pages: [
      "This red apple is round.",
      "This yellow banana is long.",
      "This purple plum is small.",
      "This orange is round too.",
      "This grape is small and round.",
      "A big apple. A little plum.",
      "Which fruit is long and yellow?"
    ]
  }),
  "first-facts-level-a-14-the-tree": nonfictionReview({
    title: "The Apple Tree",
    topicQuestion: "Which parts make up a tree?",
    progression: "The pages move from the whole tree to roots, trunk, branches, leaves and fruit.",
    synthesis: "The ending returns to the complete living tree.",
    pages: [
      "The tree grows tall.",
      "Roots take in water.",
      "The trunk holds up the branches.",
      "Branches reach toward the sky.",
      "Green leaves catch sunlight.",
      "Red apples grow on branches.",
      "Water and sunlight help apples grow."
    ]
  }),
  "first-facts-level-a-15-baby-animals": nonfictionReview({
    topicQuestion: "What are different baby animals called and like?",
    progression: "Each page introduces one visible young animal.",
    synthesis: "The ending states the shared change from small to grown.",
    pages: [
      "This little chick is yellow.",
      "This lamb has white wool.",
      "This little kitten feels soft.",
      "This little puppy can run.",
      "This little cub has brown fur.",
      "This little calf drinks milk.",
      "Which baby has wool?"
    ]
  }),
  "first-facts-level-a-16-fast-and-slow": nonfictionReview({
    topicQuestion: "Which things move quickly and which move slowly?",
    progression: "The pages contrast fast machines with slow animals.",
    synthesis: "The ending asks readers to classify movement.",
    pages: [
      "A car can move fast.",
      "A bus can move fast.",
      "A jet moves very fast.",
      "A snail moves slowly.",
      "A worm moves slowly.",
      "A turtle can move slowly.",
      "Find something fast and something slow."
    ]
  }),
  "first-facts-level-a-17-a-seed-grows": nonfictionReview({
    topicQuestion: "How does a seed become a flower?",
    progression: "The pages follow planting, water, root, shoot, leaf, bud and flower in order.",
    synthesis: "The flower visibly completes the growth sequence.",
    pages: [
      "A seed rests in soil.",
      "Rain wets the seed.",
      "A root grows down.",
      "A green shoot grows up.",
      "A leaf opens in sunlight.",
      "A small bud forms.",
      "The bud becomes a flower."
    ]
  }),
  "first-facts-level-a-18-my-body": nonfictionReview({
    topicQuestion: "What can different body parts help us do?",
    progression: "Each page connects one visible body part to a concrete action.",
    synthesis: "The ending gathers the parts into one valued body.",
    pages: [
      "My two eyes can see.",
      "My two ears can hear.",
      "My nose can smell.",
      "I eat with my mouth.",
      "My two hands can clap.",
      "I run on my feet.",
      "This is my body."
    ]
  }),
  "first-facts-level-a-19-day-and-night": nonfictionReview({
    topicQuestion: "What changes between day and night?",
    progression: "The sequence moves from sunlight through sunset to Moon and stars.",
    synthesis: "The ending names the repeating contrast.",
    pages: [
      "The Sun lights the blue sky.",
      "Daytime is bright.",
      "Birds sing during the day.",
      "The Sun sets.",
      "We see the Moon at night.",
      "Stars shine at night.",
      "Day comes back after night."
    ]
  }),
  "first-facts-level-a-20-space": nonfictionReview({
    topicQuestion: "What can we find in space?",
    progression: "The pages introduce the Moon, Sun, Earth, Mars, Saturn and distant stars.",
    synthesis: "The ending places those objects in a vast shared setting.",
    pages: [
      "The Moon goes around Earth.",
      "The Sun is a hot star.",
      "Earth goes around the Sun.",
      "Mars is a rocky planet.",
      "Wide rings circle Saturn.",
      "Stars shine far out in space.",
      "These planets circle the Sun."
    ]
  })
});
