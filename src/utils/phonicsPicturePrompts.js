import { getChildWordAsset } from "../data/childAssets.js";

// Some reviewed initial-sound and vocabulary drawings are available outside
// the general child word index. Keep the additional links local to practice.
const EXTRA_ART = {
  lap: "/media/vocabulary/images/lap.webp",
  shark: "/media/vocabulary/images/shark.webp",
  cheese: "/media/vocabulary/images/cheese.webp",
  three: "/media/vocabulary/images/three.webp",
  wave: "/media/vocabulary/images/wave.webp",
  pup: "/media/vocabulary/images/pup.webp",
  ax: "/media/initial-sounds/images/a/ax.webp",
  turtle: "/media/initial-sounds/images/t/turtle.webp",
  watch: "/media/initial-sounds/images/w/watch.webp",
  itch: "/media/initial-sounds/images/i/itch.webp",
  gift: "/media/initial-sounds/images/g/gift.webp",
  exit: "/media/initial-sounds/images/e/exit.webp",
  zero: "/media/initial-sounds/images/z/zero.webp"
};

export function phonicsPicture(word) {
  // The classroom vocabulary poster spells ROOM across the bottom.
  if (word === "room") return { image: "/images/sound-seekers/questions/room-1hgohme-17z7pta.webp" };
  const asset = getChildWordAsset(word);
  if (asset?.image || asset?.fallbackImage) return asset;
  return EXTRA_ART[word] ? { image: EXTRA_ART[word] } : null;
}

// Short meaning cues for screen readers and failed picture requests. Avoid
// spelling out the answer even when both sound and the image are unavailable.
// Include words that can still occur in already saved outings.
const CLUES = {
  ant: "A tiny insect in a line", apple: "A crunchy red fruit", ax: "Chops wood",
  bag: "Carry things in it", ball: "It bounces", band: "A group playing music",
  bat: "Flies at night", bath: "A tub of bubbles", bear: "A big furry animal",
  bed: "Sleep in it", bell: "It rings", bench: "A long seat", bin: "Put rubbish in it",
  blow: "Puff out air", boat: "It has a sail", book: "Pages to read", boot: "A tall shoe",
  box: "A cardboard cube", brain: "Helps you think", branch: "Part of a tree",
  bread: "A fresh loaf", brush: "Smooths your hair", bug: "A little insect",
  bun: "A sweet roll", bus: "A ride to school", can: "A metal tin", cap: "A hat with a peak", car: "A ride on four wheels",
  cars: "They drive on roads", cart: "It holds shopping", cat: "A pet that meows",
  cats: "Pets that meow", chair: "A seat with a back", charm: "A tiny jewel",
  chart: "A grid of pictures", chat: "Talk to a friend", cheek: "Side of a face",
  check: "Look carefully", cheer: "Clap and call out", cheese: "Made from milk", chick: "A baby hen", chin: "Under your mouth",
  chip: "A crunchy snack", chop: "Cut up food", clock: "It tells the time",
  coat: "A warm jacket", cot: "A baby’s bed", crab: "Claws at the beach", corn: "Yellow on a cob",
  cup: "Drink tea from it", den: "An animal’s home", desk: "A table for work",
  dig: "Make a hole", dish: "A plate", dishes: "Cups and plates",
  dog: "A pet that barks", dot: "A tiny spot", dress: "A skirt with a top",
  drum: "Beat it with sticks", duck: "A bird that quacks", egg: "A hen lays it",
  end: "The last part", exit: "The way out", fan: "It blows cool air", farm: "Cows live here",
  feed: "Give food", feet: "You stand on them", fig: "A purple fruit",
  fin: "On a fish’s back", fish: "Swims with fins", flag: "Cloth on a pole",
  fork: "Use it to pick up peas", fort: "A den to play in", fox: "A bushy red tail",
  frog: "It hops by a pond", game: "Take turns to play", gap: "A space between",
  gate: "A door in a fence", gift: "A wrapped present", glass: "A see-through cup",
  glow: "Give a soft light", goat: "A farm animal with horns", gum: "Chew it for bubbles",
  hand: "Five fingers", hat: "Wear it on your head", hats: "One cap, then another",
  hen: "She lays eggs", hide: "Keep out of sight", hike: "A long walk", hole: "A pit in the ground",
  home: "Where you live", hop: "A little jump", house: "Walls and a roof",
  hut: "A little house", igloo: "An ice house", ink: "Liquid in a pen",
  insect: "Six legs", itch: "You want to scratch", jam: "Fruit spread",
  jet: "A fast plane", jug: "Pour from it", jump: "Leap in the air", kid: "A child",
  king: "A man with a crown", kit: "A first aid box", kite: "Flies on a string",
  lamp: "A bedside light", lap: "Sit on Mum’s knees", leaf: "Green on a tree",
  light: "It helps you see", lip: "Part of a smile", log: "A cut tree trunk",
  lunch: "A midday meal", man: "A grown-up like Dad", map: "Shows the way",
  mat: "Lies by the door", milk: "A white drink", moon: "In the night sky",
  mop: "Cleans the floor", moth: "Like a butterfly at night", mouse: "A tiny grey animal",
  mud: "Wet dirt", mug: "A tall cup", munch: "Eat with a crunch", nap: "A short sleep",
  nest: "A bird’s home", net: "Catch fish with it", night: "After dark",
  nose: "It helps you smell", orange: "Peel this round fruit", ox: "Pulls a heavy cart",
  paint: "Colour on a brush", pan: "Fry eggs in it", pen: "Write with ink",
  pig: "It says oink", pin: "It fastens fabric", plant: "Leaves in a pot",
  point: "Show with a finger", pot: "Boil soup in it", pup: "A baby dog",
  pound: "Bang with a hammer", rode: "Went by bike", roof: "Top of a house", room: "Part of a home",
  rabbit: "Long ears and a hop", rain: "Drops from clouds", rat: "Like a big mouse",
  red: "The colour of a rose", ring: "Wear it on a finger", rock: "A large stone",
  rug: "A small carpet", run: "Move on fast feet", seal: "Swims with flippers", seed: "A plant grows from it",
  shade: "Out of the sun", shake: "Move it quickly", share: "Give some",
  shark: "A big fish with teeth", sharp: "With a fine point", sheep: "It grows wool", shed: "Holds garden tools",
  shell: "A snail’s home", ship: "A big boat", shirt: "A top with buttons",
  shop: "Buy things here", short: "Not long", shout: "Call loudly", shrimp: "A small pink prawn",
  shut: "Close the door", sit: "Take a seat", sock: "Wear it in a shoe",
  song: "A tune with words", spit: "Push water out of your mouth",
  spring: "A bouncy coil", stamp: "Goes on a letter", star: "It twinkles", storm: "Rain and thunder",
  story: "A tale", string: "Thin cord", strong: "Can lift a lot", sun: "It warms the day",
  tap: "Water comes out", ten: "Fingers on both hands", tent: "Sleep in it at camp",
  that: "The one over there", thin: "Not thick", think: "Use your mind",
  three: "One more than two", thumb: "Beside four fingers", tin: "A metal can",
  top: "A toy that spins", train: "It runs on rails", tree: "A trunk with leaves",
  trail: "A path through the woods", trip: "Catch your foot", turtle: "Swims in a shell", under: "Below the table",
  up: "Towards the sky", van: "A delivery vehicle", vase: "Holds flowers",
  vest: "A sleeveless top", vet: "A doctor for pets", watch: "A clock on a wrist",
  wave: "Say hi with a hand", web: "A spider spins it", wig: "Hair you put on",
  wishes: "Hopes", wolf: "It howls at night", wood: "Boards from a tree",
  wool: "Yarn from sheep", yawn: "Open wide when tired", yell: "Call out loudly",
  yum: "It tastes good!", zap: "A sudden jolt", zero: "None at all",
  zip: "Closes a jacket", zoo: "Go to see animals"
};

// Arcade words also need a usable clue if the drawing cannot load. Some
// belong to previous versions and can still appear in saved practice.
const ARCADE_CLUES = {
  acorn: "An oak grows from it", back: "Behind your chest", badger: "Striped face in a burrow",
  big: "The opposite of small", black: "The colour of coal", blend: "Mix things together",
  blink: "Close and open your eyes", bright: "Full of light", butterfly: "Colourful insect with wings",
  cake: "A birthday treat", chill: "Make it cold", clap: "Tap your hands together",
  cloud: "It can bring rain", coin: "Round metal money", crash: "A loud smash",
  crisp: "A crunchy potato snack", crunch: "Bite a hard snack", cube: "Six square sides",
  dark: "The lights are out", day: "From dawn to dusk", dream: "A story in your sleep",
  drink: "Take a sip", fast: "The opposite of slow", fern: "A plant with feathery leaves",
  flame: "It flickers on a candle", flight: "A trip by plane", float: "Stay on top of water",
  flute: "Blow across its hole", fright: "A sudden scare", frost: "Ice on morning grass",
  food: "Things we eat", fun: "A good time", glimmer: "A faint sparkle",
  glowing: "Giving off soft light", goldfish: "An orange pet in water", green: "The colour of peas",
  grin: "A wide smile", grump: "Someone in a bad mood", hair: "It grows on your head",
  herd: "A group of cows", high: "Far above the ground", hit: "Strike a ball",
  hot: "Too warm to touch", hug: "Put your arms around me", join: "Put together",
  kick: "Hit with a foot", leg: "From hip to foot", long: "The opposite of short",
  make: "Create something", meadow: "A grassy field", mist: "A thin fog",
  moss: "A soft green carpet on rocks", mushroom: "A fungus with a cap",
  neck: "Between head and shoulders", oak: "A tree with acorns", owl: "A bird that hoots",
  pair: "Two that go together", park: "A place to play", plan: "Decide what to do",
  play: "Have fun with friends", pop: "A balloon bursts", prize: "Win it in a race",
  rainbow: "Colours after rain", ran: "Moved fast on foot", river: "Water flowing to the sea",
  road: "Cars drive on it", rope: "A thick cord", rush: "Go in a hurry",
  sat: "Took a seat", shine: "Give off light", shining: "Giving off bright light",
  silver: "A shiny grey metal", sing: "Use your voice for a tune", sleep: "Rest with closed eyes",
  slept: "Rested all night", slide: "A smooth ride down", slip: "Lose your footing",
  smile: "A happy mouth", snail: "A slow animal with a shell", snap: "Break a twig",
  soft: "Like a fluffy pillow", soil: "What roots grow in", sound: "Something you hear",
  splash: "Water flies up", spot: "A small dot", stay: "Keep still here",
  stone: "A small rock", stop: "Do not go", stream: "A small river",
  stretch: "Reach up high", stump: "A tree cut near the ground", sunlight: "Light in the daytime",
  sunset: "The day turns to night", sunshine: "Warm rays from the sky", swift: "Very quick",
  swim: "Move through water", tail: "A dog wags it", term: "Part of a school year",
  thank: "Show you are grateful", thread: "Sew with it", thrill: "A rush of excitement",
  thud: "A heavy bump", thunder: "A storm makes this noise", track: "A path for racing",
  tube: "A hollow pipe", twist: "Turn it round", wet: "The opposite of dry"
};

export function phonicsPictureClue(word) {
  const key = String(word || "").toLowerCase();
  return CLUES[key] || ARCADE_CLUES[key] || "";
}
