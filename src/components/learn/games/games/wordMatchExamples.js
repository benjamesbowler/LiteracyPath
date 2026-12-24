// Short, hand-written reading examples for the Word Match curriculum.
// Pair finding remains spatial practice. Reading along never awards a second
// response or counts as an independent word-recognition check.
const examples = [
  "I am", "a drum", "the moon", "an egg", "and me", "is it",
  "of course", "go home", "no thanks", "so tall", "do it", "my kite",
  "to school", "into town", "she said", "not yet", "that one", "he ran",
  "help me", "we are", "as big", "thank you", "see you", "it was",
  "for you", "or both", "her hat", "his dog", "this way", "with me",
  "your turn", "good night", "look up", "all done", "Mum says", "they play",
  "each day", "like this", "little duck", "from Dad", "have fun", "more milk",
  "about cats", "look out", "put away", "be kind", "get ready", "very soft",
  "what now", "when ready", "who knows", "it does", "he goes", "only one",
  "other side", "hop off", "which one", "try again", "say hello", "by bus",
  "why not", "first step", "best friend", "one half", "come in", "on top",
  "at home", "had fun", "but why", "they were", "can jump", "over there",
  "use both", "how many", "their nest", "what if", "I will", "then what",
  "feed them", "these shoes", "some bread", "would you", "make art", "tell him",
  "lunch time", "she has", "two socks", "write back", "number five", "I could",
  "kind people", "more than", "drink water", "has been", "olive oil", "find me",
  "long tail", "sit down", "I did", "come here", "we made", "may I",
  "my part", "new shoes", "soft sound", "take turns", "work together", "I know",
  "quiet place", "we live", "give me", "most days", "after lunch", "our class",
  "just right", "my name", "short sentence", "kind man", "think again", "great job",
  "where now", "help out", "walk through", "much more", "before bed", "straight line",
  "me too", "old tree", "any more", "same size", "little boy", "we came",
  "I want", "show me", "also true", "turn around", "form pairs", "three hats",
  "small mouse", "set sail", "the end", "another turn", "feel well", "large bag",
  "must go", "even numbers", "such fun", "ask Dad", "she went", "two men",
  "read aloud", "need help", "dry land", "different colours", "join us", "move over",
  "kind words", "left hand", "funny picture", "change places", "spell cat", "just because",
  "fresh air", "wild animal", "tree house", "point here", "next page", "first letter",
  "my mother", "correct answer", "found it", "study time", "stand still", "learn together",
  "we should", "South America", "our world", "jump high", "every morning", "come near",
  "add one", "hot food", "in between", "my own", "look below", "country road",
  "plant seeds", "last night", "her father", "keep going", "never mind", "start here",
  "big city", "planet Earth", "green light", "I thought", "my head", "under water",
  "funny story", "I saw", "don't worry", "a few", "a while", "sing along",
  "I might", "close quietly", "something new", "work hard", "open wide", "for example",
  "let's begin", "sea life", "always ready", "those birds", "white paper", "we got",
  "small group", "how often", "run fast", "important news", "until tomorrow", "happy children",
  "cold feet", "red car", "one mile", "it began", "plants grow", "he took",
  "long river", "four fish", "carry me", "state park", "once more", "read books",
  "open book", "I hear", "bus stop", "without shoes", "second place", "too late",
  "miss you", "good idea", "enough room", "eat slowly", "funny face", "watch closely",
  "how far", "Indian Ocean", "real gold", "almost there", "let go", "look above",
  "young girl", "sometimes sunny", "cut carefully", "talk soon", "shopping list", "bird song",
  "being kind", "leave now", "my family", "it's raining", "whole body", "soft music",
  "favorite color", "bright sun", "ask questions", "play area", "pencil mark", "brown horse",
  "tricky problem", "complete circle", "I knew", "since yesterday", "best ever", "missing piece",
  "Dad told", "usually quiet", "I didn't", "new friends", "easy game", "I heard",
  "in order", "front door", "make sure", "become friends", "big ship", "swim across",
  "today only", "during lunch", "feel better", "however small", "low wall", "two hours",
  "black bear", "milk products", "what happened", "measure it", "I remember", "early spring",
  "sea waves", "listen carefully", "strong wind", "smooth rock", "outer space", "snow covered",
  "several times", "hold tight", "by himself", "toward home", "we passed", "short vowel",
  "one hundred", "lean against", "striped pattern", "Roman numeral", "round table", "North Pole",
  "save money", "street map", "our farm", "she pulled", "draw shapes", "quiet voice",
  "never seen", "baby cried", "good plan", "notice board", "world war", "soft ground",
  "leaves fall", "the king", "I'll try", "one unit", "figure eight", "for certain",
  "green field", "travel together", "smooth wood", "warm fire", "once upon", "speak English",
  "we reached", "they seem", "ten fingers", "birds fly", "she gave", "empty box",
  "finally home", "please wait", "oh dear", "move quickly", "one person", "it became",
  "as shown", "five minutes", "action verb", "bright stars", "fun fact", "six inches",
  "we decided", "may contain", "flat surface", "fresh produce", "tall building", "short note",
  "nothing left", "rest here", "come inside", "car wheels", "stay close", "best known",
  "tiny island", "last week", "less noise", "washing machine", "home base", "long ago",
  "I stood", "paper plane", "solar system", "stay behind", "blue boat", "gentle force",
  "Mum brought", "I understand", "common name", "bring water", "please explain", "even though",
  "sign language", "square shape", "deep lake", "many thousands", "yes please", "clear sky",
  "simple equation", "local government", "filled cups", "summer heat", "full moon", "check again",
  "heavy object", "class rule", "among friends", "plural noun", "wind power", "cannot see",
  "able to", "dark forest", "round ball", "soft material", "special day", "fine weather",
  "one pair", "include me", "we built", "can't wait", "what's wrong", "no matter",
  "two syllables", "perhaps tomorrow", "duck bill", "I felt", "suddenly quiet", "spelling test",
  "wrong direction", "town center", "farmers grow", "anything else", "divided equally", "general idea",
  "save energy", "favorite subject", "Western Europe", "cold region", "return home", "I believe",
  "dance together", "team members", "she picked", "plant cells", "wet paint", "love you",
  "cause trouble", "heavy rain", "daily exercise", "three eggs", "train ride", "one wish",
  "rain drop", "plants developed", "open window", "small difference", "long distance", "my heart",
  "the sum", "probably not", "long legs", "we sat", "main street", "winter coat",
  "written words", "rope length", "good reason", "Dad kept", "show interest", "both arms",
  "little brother", "fun race", "birthday present", "beautiful flowers", "toy store", "table edge",
  "walk past", "record music", "all finished", "we discovered", "beside me", "all gone",
  "glass jar", "one million", "west coast", "lay eggs", "tree root", "musical instruments",
  "meet friends", "third place", "six months", "first paragraph", "raised hands", "represent numbers",
  "whether or", "dry clothes", "shall we", "our teacher", "we held", "describe it",
  "drive slowly", "cross here", "solve problems", "stars appear", "metal spoon", "her son",
  "either way", "thin ice", "sleep well", "small village", "two factors", "final result",
  "we jumped", "take care", "wood floor", "steep hill", "Dad pushed", "buy fruit",
  "last century", "play outside", "everything fits", "already here", "walk instead", "short phrase",
  "wet soil", "copy me", "free time", "I hope", "pencil case", "she laughed",
  "one nation", "quite sure", "type slowly", "by themselves", "room temperature", "everyone smiled",
  "new method", "next section", "first consonant", "within reach", "picture dictionary", "long hair",
  "my age", "small amount", "weighing scale", "two pounds", "although small", "per hour",
  "broken stick", "one moment", "possible answer", "natural light", "a lot", "flat stone",
  "act quickly", "build together", "middle seat", "full speed", "count slowly", "someone called",
  "it rolled", "I wonder", "right angle", "small fraction", "South Africa", "sweet melody",
  "bottom shelf", "school trip", "deep hole", "poor puppy", "snowball fight", "birthday surprise",
  "French bread", "plant died", "steady beat", "exactly right", "remain calm", "yellow dress",
  "iron gate", "I couldn't", "front row", "at least", "catch it", "we climbed",
  "I wrote", "he shouted", "rain continued", "by itself", "wide plains", "gas stove",
  "in England", "burning bright", "poster design", "we joined", "left foot", "new law",
  "rabbit ears", "green grass", "you're welcome", "it grew", "apple skin", "ten cents",
  "lost key", "class president", "cool breeze", "grey cloud", "we sent", "map symbols",
  "wear shoes", "bad weather", "science experiment", "train engine", "all alone", "drawing paper",
  "east wind", "pay attention", "single file", "soft touch", "more information", "express train",
  "open mouth", "back yard", "equal parts", "decimal point", "help yourself", "remote control",
  "reading practice", "true statement", "birthday party", "I suppose", "kind woman", "river bank",
  "short period", "thin wire", "choose one", "clean hands", "visit Grandma", "a bit",
  "whose hat", "we received", "flower garden", "strange noise", "she caught", "I fell",
  "thank God", "ship captain", "direct light", "gold ring", "serve lunch", "happy child",
  "dry desert", "increase speed", "family history", "total cost", "maybe tomorrow", "small business",
  "separate piles", "lunch break", "my uncle", "treasure hunting", "rivers flow", "kind lady",
  "new students", "human body", "feeling better", "water supply", "street corner", "electric train",
  "tiny insects", "grow crops", "gentle tone", "hit it", "wet sand", "my doctor",
  "thus far", "I won't", "cook dinner", "modern art", "compound word", "it's mine",
  "I wasn't", "shoes fit", "easy addition", "we belong", "stay safe", "toy soldiers",
  "guess who", "silent reading", "trade cards", "I'd rather", "compare sizes", "large crowd",
  "short poem", "enjoy reading", "natural elements", "arrows indicate", "except me", "expect rain",
  "seven days", "interesting story", "make sense", "long string", "blow bubbles", "famous writer",
  "place value", "bird wings", "slow movement", "exciting news", "thick branches", "red blood",
  "lie down", "wet spot", "school bell", "loud music", "consider both", "she suggested",
  "starting position", "they entered", "tied shoes", "rich soil", "five dollars", "send help",
  "in sight", "chief cook", "lead us", "stars rise", "news report", "killed germs",
  "follow me", "green valley", "provide shade", "Japanese art", "clear stream", "eight planets",
  "steady rhythm", "major change", "observe closely", "paper tube", "when necessary", "body weight",
  "cooked meat", "we lifted", "growing process", "ant army", "school property", "particular shade",
  "new terms", "strong current", "sell apples", "my shoulder", "local industry", "wash hands",
  "wooden block", "spread butter", "feed cattle", "his wife", "sharp pencil", "bus company",
  "radio show", "we'll see", "capital letter", "busy factories", "dust settled", "it isn't",
  "southern sky", "big truck", "school fair", "printed words", "I wouldn't", "look ahead",
  "one chance", "just born", "water level", "blue triangle", "water molecules", "in France",
  "repeated sounds", "first column", "church bell", "my sister", "need oxygen", "various shapes",
  "we agreed", "opposite side", "weather chart", "food prepared", "pretty shells", "good solution",
  "toy shop", "common suffix", "especially good", "actually true", "my nose", "feeling afraid",
  "dead leaves", "brown sugar", "strong adjective", "ripe fig", "post office", "huge waves",
  "glue gun", "similar shapes", "natural death", "final score", "step forward", "arms stretched",
  "pink rose", "allow time", "no fear", "farm workers", "Washington State", "Greek yogurt",
  "two women", "Mum bought", "Dad led", "march together", "northern lights", "create music",
  "British birds", "difficult puzzle", "socks match", "we win", "doesn't fit", "steel bridge",
  "good deal", "determine size", "evening walk", "jump rope", "cotton shirt", "small details",
  "entire class", "sweet corn", "sticky substances", "smell flowers", "garden tools", "weather conditions",
  "milk cows", "running track", "we arrived", "located near", "yes sir", "long division",
  "sound effect", "underline words", "beautiful view",
];
const phrases = new Map();
for (const example of examples) {
  for (const word of example.split(" ")) {
    const key = word.toLowerCase();
    if (!phrases.has(key)) phrases.set(key, []);
    phrases.get(key).push(example);
  }
}
// Preserve the curriculum word on its own board. Prefer a full recorded
// example, then a phrase made of available individual words.
const extraPhrases = [
  "It is time", "a big sound", "show me", "make a form", "a small cat", "read a book",
  "my world", "we begin", "how far", "my family", "what color", "two birds", "in space",
  "against the wall", "a farm", "wait for me", "a strong wind", "the ocean", "a noun",
  "six cats", "a heavy bag", "a test", "a simple word", "a sign", "speak up", "solve it",
  "the result", "a bright star", "a scale", "natural light", "a food fight", "a single tree",
  "take control", "a stick", "my team", "the cost", "it is mine", "it can fit",
  "I would rather walk", "blow it", "the wrong way", "the score", "a Greek ship"
];
for (const phrase of extraPhrases) for (const word of phrase.split(" ")) {
  const list=phrases.get(word.toLowerCase());
  if (list && !list.includes(phrase)) list.push(phrase);
}

export function wordMatchExample(word, board = 0, canSpeak = null) {
  const options = phrases.get(word.toLowerCase());
  if (!options) return "";
  const spoken = canSpeak && options.filter(line => line.split(" ").every(canSpeak));
  const pool = spoken?.length ? spoken : options.filter(line => line.split(" ").length === 2);
  return pool[board % pool.length];
}

// Whole recordings already used by the Phonics games, Meadow Pals stories
// and guided books. No assessment-only passages or synthetic speech.
const readAloud = [
  "Walk, don't run.", "During assembly", "Woolly can't sleep.", "Old in age",
  "Full of energy", "Trumpets are brass instruments.", "A glass case",
  "Wrong turns can lead to good discoveries.", "Five pounds", "The pots are broken.",
  "Blocking trouble can also block friendship.", "Whose tree gives the most fruit?",
  "He was the captain.", "The history of real aeroplanes", "Send them home.",
  "In the lost property box", "Secrets keep you company.", "Pieces of cotton",
  "I am Sam. I am Pam.", "I see a big dog.", "The sun is up.", "Oh! An egg!", "Go and look.",
  "This is Bob.", "Both of them are happy.", "Go into the cave.", "It had no sleeves.",
  "It was so loud.", "Do it again.", "My dog can dig.", "We went to the shop.",
  '"Can I hug you?" said Cuddly.', "He will not stop.", "The museum was free that day.",
  "Watch me first.", "She is very happy.", "Who are you?", "Sweet as honey.", "Ask for help.",
  "No eating or drinking.", "Let her finish.", "Bob has his bag.", "Go with Shy.",
  "We drink water.", "Fruits are good to eat.", "Eat them all.", "They went home.",
  "Shy and Cuddly find each other.", "Wave a little.", "Shy waves from up high.",
  "I have two ears.", "Grandad reads about kites.", "Hold it out.", "Put it down.",
  "Water can be ice.", "Get the map.", "Sit very still.", "What a fun day!",
  "When does the hamster run?", "Pip goes first.", "Brave fell off.", "Which way now?",
  "Say thank you.", "A pal walks by.", "Why did the bike get rusty?", "Our senses help us explore.",
  "The sun helps us grow.", "We sleep at night.", "Can you see the sun?", "I see a red bus.",
  "The cat sat on the mat.", "The hen is in the pen.", "The pig is in the mud.", "The fox sat in the box.",
  "Is the bug on the rug?", "We can hop and run.", "Where is my hat?",
  "The frog can jump high.", "The stars shine at night.", "The king wears a gold ring.",
  "The ship sails on the sea.", "Can the crab swim fast?", "They went to the park."
];

export function wordMatchRecording(word, board = 0) {
  const key = word.toLowerCase();
  const options = readAloud.filter(line => line.toLowerCase().split(/[^a-z']+/).includes(key));
  return options.length ? options[board % options.length] : "";
}
