/*
 * Story-Bible-native Guided Reading additions, authored 2026-08-01.
 *
 * Unlike the legacy series packs, these books are born from one reviewed source:
 * manuscript, causal evidence, illustration blueprint and exact narration text stay
 * together. Stable media paths remain conventional so the runtime and release gates
 * can treat these books exactly like the older packs.
 */

import { CLEAN_CARTOON_ILLUSTRATION_STYLE } from "../content/illustrationStyle.js";

const normalizeReadingText = text => String(text || "").replace(/\s+([.,!?;:])/g, "$1").replace(/\s{2,}/g, " ").trim();

const wordAudio = word => `/guided-reading/audio/words/${String(word).toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "")}.mp3`;

const words = text => normalizeReadingText(text)
  .replace(/[.,!?;:()“”"]+/g, "")
  .split(/\s+/)
  .filter(Boolean)
  .map(word => ({ text: word, audioPath: wordAudio(word) }));

const pathFor = (seriesId, bookNumber, name) =>
  `/guided-reading/series/${seriesId}/book-${String(bookNumber).padStart(2, "0")}/${name}`;

const SERIES = Object.freeze({
  meadow: Object.freeze({
    seriesId: "meadow-pals",
    seriesTitle: "Meadow Pals",
    level: "A",
    ageRange: "4-5",
    author: "Nora Bell",
    illustrator: "Literacy Guide Studio",
    setting: "Sunny Meadow Farm in clear natural daylight: red barn, duck pond, mud wallow, big oak, hill, stone wall, hay, flower meadow and stream. No magic, text or human objects beyond simple farm materials.",
    style: `${CLEAN_CARTOON_ILLUSTRATION_STYLE} Rounded farm characters, warm natural daylight, simple depth and one large readable action`,
    characterReference: Object.freeze({
      muddy: "MEADOW-MUDDY — round pink pig with fixed dark mud-patch map, pig snout and ears; sensory, eager and persistent.",
      splashy: "MEADOW-SPLASHY — small yellow duckling with orange beak and feet; observant, practical and water-confident.",
      woolly: "MEADOW-WOOLLY — cream-yellow lamb with natural wool silhouette; gentle, patient and steady.",
      shy: "MEADOW-SHY — small gray mouse with rounded ears and tail; quiet, cautious and observant.",
      cuddly: "MEADOW-CUDDLY — orange cat with visible whiskers and cat tail; warm, enthusiastic and affectionate.",
      bouncy: "MEADOW-BOUNCY — yellow lamb, two woolly arms and two separate spring legs, each ending in one cloven hoof. Four limbs total. Energetic and optimistic.",
      tiny: "MEADOW-TINY — very small gray field mouse and the smallest recurring Meadow character; resourceful and willing.",
      brave: "MEADOW-BRAVE — small yellow chick, smaller than Clucky and Woolly; bold, curious and action-first.",
      grumpy: "MEADOW-GRUMPY — short stocky dark-brown goat with two straight slim tan horns angled backward, white muzzle, small white chin beard, white chest patch, white tail tip and black hooves; compact quadruped body, gruff face and stable scale; values quiet, privacy and direct boundaries; never the retired curled-horn ram model and never a pig.",
      giggly: "MEADOW-GIGGLY — plump white goose with broad white wings, orange beak, orange webbed feet and large expressive eyes; finds humor quickly and repairs consequences; never a pig or russet hen."
    })
  }),
  dino: Object.freeze({
    seriesId: "dino-pals",
    seriesTitle: "Dino Pals",
    level: "B",
    ageRange: "5-6",
    author: "Nora Bell",
    illustrator: "Literacy Guide Studio",
    setting: "Sunny Hollow in warm daylight: Cozy Cave, Berry Bush Corner, Big Flat Rock, Muddy Puddle Pool, stream, Fernwood and long meadow. Colourful rounded prehistoric valley with no unexplained magic.",
    style: `${CLEAN_CARTOON_ILLUSTRATION_STYLE} Rounded young dinosaurs, large readable gestures, a warm prehistoric valley and clear physical comedy`,
    characterReference: Object.freeze({
      fancy: "DINO-FANCY — purple plated young dinosaur with fixed plate shape, palette and scale; expressive and exacting.",
      shy: "DINO-SHY — small mint-green long-necked young dinosaur with darker teal oval spots, short smooth head, four sturdy feet and slender tail; no back plates; quiet, observant and considered; visibly distinct from Fancy and every Meadow mouse.",
      flappy: "DINO-FLAPPY — small feathered orange-brown young dinosaur with cream belly, long feathered wings tipped tan-blue and stable clawed feet; plausible short glides only.",
      clumsy: "DINO-CLUMSY — tall sky-blue long-necked young dinosaur with darker blue oval spots, four sturdy feet and long tapering tail; no back plates; careful observation makes the same body useful.",
      sneezy: "DINO-SNEEZY — small yellow-green young parasaurolophus with one backward-curving green crest, darker green spots and four feet; warns, prepares and repairs around sneezes.",
      sunny: "DINO-SUNNY — yellow-orange triceratops with fixed horns and frill; playful and hopeful.",
      grumpy: "DINO-GRUMPY — low heavy gray ankylosaur with tan armour plates and club tail; no shell.",
      chompy: "DINO-CHOMPY — orange young tyrannosaur with pale muzzle and belly plus white neckerchief.",
      bossy: "DINO-BOSSY — teal young pterodactyl with pink wing membranes; leaf clipboard appears only while carried.",
      zippy: "DINO-ZIPPY — red-yellow young velociraptor with fixed rainbow scarf.",
      honky: "DINO-HONKY — coral young parasaurolophus with large fixed rainbow crest.",
      cheeky: "DINO-CHEEKY — purple young oviraptor with stable orange spots and expressive grin.",
      wiggly: "DINO-WIGGLY — approved pale-blue long-tailed young dinosaur model with fixed body and scale.",
      dozy: "DINO-DOZY — purple sleepy young dinosaur; the blue pillow moves only when shown moving."
    })
  }),
  moonwood: Object.freeze({
    seriesId: "moonwood-tales",
    seriesTitle: "Moonwood Tales",
    level: "C",
    ageRange: "7-9",
    author: "Lina Moss",
    illustrator: "Literacy Guide Studio",
    setting: "Moonwood at night in the approved clean cartoon style: Hollow Oak, Crystal Stream, Fog Marsh, Deep Dark, old roots, glow cave, Fern's garden and star rooms. Controlled glow and rule-bound magic only.",
    style: `${CLEAN_CARTOON_ILLUSTRATION_STYLE} Moonlit woodland fantasy, uncluttered readable backgrounds, controlled blue-gold glow and clearly outlined bark and foliage`,
    characterReference: Object.freeze({
      pip: "MOON-PIP — small brown-haired woodland boy in green with pointed ears; quick, curious and observant.",
      stone: "MOON-STONE — original very large smooth pale-gray stone giant in an orange sleeveless tunic with rope belt and broad hands, always two to three times Pip's height; slow, literal and gentle. Match the original Moonwood cast identity sheet; no craggy guardian, mossy shoulders or leaf skirt.",
      fern: "MOON-FERN — tall green fern sprite with fixed leaf-body silhouette; calm, musical and attentive to living things.",
      wren: "MOON-WREN — small curly brown-haired child witch with green eyes, original plain navy pointed hat with brown band and dark navy robe with sewn taupe patches; inventive, eager and bookish. No blue eyes or gold-star formalwear.",
      luna: "MOON-LUNA — original slate/navy-gray owl with cream facial disc and chest, golden eyes and real wing anatomy; observant, ethical and patient. Match the original Moonwood cast identity sheet; no brown-owl replacement or added glasses.",
      burrow: "MOON-BURROW — small rounded brown mole with peach muzzle, round gold glasses, orange waistcoat over cream sleeves and digging paws; maps appear only while carried or shown. Match the original Moonwood cast identity sheet; no long brown coat or tools vest.",
      flint: "MOON-FLINT — red-brown-haired woodland boy in practical brown explorer clothes; lantern light is stateful.",
      glimmer: "MOON-GLIMMER — original lavender-purple young dragon with teal belly and eyes, purple wing membranes and short cream spikes; cinnamon warmth follows stated safety rules. Match the original Moonwood cast identity sheet; no cream belly or pink wings.",
      spark: "MOON-SPARK — junior wizard with bright red hair, freckles, red-gold robe and oversized wand; spells are tested and rule-bound."
    })
  })
});

const SCORECARD = Object.freeze({
  character: 4,
  goal: 4,
  causality: 4,
  obstacle: 4,
  agency: 4,
  ending: 4,
  language: 4,
  voice: 4,
  delight: 4,
  canon: 4,
  illustration: 4,
  audio: 4
});

function createBook(definition) {
  const series = SERIES[definition.world];
  const illustrationBlueprint = definition.pages.map(([text, scene], index) => Object.freeze({
    pageNumber: index + 1,
    exactText: normalizeReadingText(text),
    canonIds: Object.freeze(definition.canonIds),
    location: definition.location,
    state: scene,
    constraints: "Show exactly this beat and state; preserve cast identity, relative scale, direction, carried props and preceding consequences; keep faces, limbs and props inside the 8% safe area; no embedded text, extra characters, duplicate bodies, malformed limbs or faceless scenery."
  }));

  return Object.freeze({
    id: definition.id,
    seriesId: series.seriesId,
    seriesTitle: series.seriesTitle,
    seriesName: series.seriesTitle,
    title: definition.title,
    type: "fiction",
    category: "fiction",
    level: series.level,
    guidedReadingLevel: series.level,
    ageRange: series.ageRange,
    bookNumber: definition.bookNumber,
    order: definition.bookNumber,
    author: series.author,
    illustrator: series.illustrator,
    status: "approved",
    qaStatus: "approved",
    qaNotes: "Story-Bible-native release: manuscript, page blueprint, exact-text narration and media are locked together.",
    active: true,
    visible: true,
    teacherPreviewOnly: false,
    source: "guided_reading_world_expansion_2026_08_01",
    coverImage: pathFor(series.seriesId, definition.bookNumber, "cover.webp"),
    targetSkills: [`level-${series.level.toLowerCase()}`, "fiction", series.seriesId, ...definition.targetSkills],
    sightWords: definition.sightWords,
    targetPatterns: [`level-${series.level.toLowerCase()}`, "fiction", "causal-story"],
    theme: definition.theme,
    characterReference: Object.fromEntries(definition.cast.map(name => [name, series.characterReference[name]])),
    settingReference: series.setting,
    imageGenerationReference: `${series.style}. ${series.setting} Use the locked character descriptions and relative scale. One coherent moment per page; no captions, page numbers, signatures or watermarks.`,
    expectedStoryPageCount: definition.pages.length,
    availableStoryPageCount: definition.pages.length,
    missingStoryPages: Object.freeze([]),
    storyBibleReview: Object.freeze({
      format: "guided-reading-book",
      kind: "fiction",
      level: series.level,
      canonIds: Object.freeze(definition.canonIds),
      storyPromise: definition.storyPromise,
      storySpine: definition.storySpine,
      failedAttempt: definition.failedAttempt,
      turningPoint: definition.turningPoint,
      resolution: definition.resolution,
      landing: definition.landing,
      duplicateAudit: definition.duplicateAudit,
      policyVersion: "2026-07-31.1",
      reviewer: "Codex Story Bible editorial review",
      reviewedAt: "2026-08-01",
      scores: SCORECARD,
      mandatoryViolations: Object.freeze([]),
      illustrationBlueprint: Object.freeze(illustrationBlueprint),
      audioBlueprint: Object.freeze(definition.pages.map(([text], index) => Object.freeze({
        pageNumber: index + 1,
        exactText: normalizeReadingText(text),
        voice: "en-US-Chirp3-HD-Leda",
        wordForWordRequired: true
      }))),
      pages: Object.freeze(definition.pages.map(([text]) => normalizeReadingText(text)))
    }),
    pages: Object.freeze(definition.pages.map(([text, scene], index) => {
      const pageNumber = index + 1;
      const pagePath = pathFor(series.seriesId, definition.bookNumber, `page-${String(pageNumber).padStart(3, "0")}.webp`);
      const audioPath = pathFor(series.seriesId, definition.bookNumber, `audio/page-${String(pageNumber).padStart(3, "0")}.mp3`);
      const cleanText = normalizeReadingText(text);
      return Object.freeze({
        pageNumber,
        text: cleanText,
        pageAudioText: cleanText,
        image: pagePath,
        audio: audioPath,
        pageAudio: audioPath,
        words: words(cleanText),
        imageAlt: scene,
        pageDescription: scene,
        illustrationPrompt: `${series.style}. ${definition.location}. ${scene} ${illustrationBlueprint[index].constraints}`,
        embeddedImageText: "",
        qaStatus: "approved",
        qaNotes: "Released from the locked Story Bible manuscript and page blueprint.",
        active: true
      });
    }))
  });
}

const books = [
  {
    world: "meadow", bookNumber: 26, id: "meadow-pals-26-muddys-cool-wall", title: "Shade for Muddy’s Pool",
    theme: "testing sun-dried mud blocks to shade a wallow", cast: ["muddy"], canonIds: ["MEADOW-MUDDY"], location: "the mud wallow beside Sunny Meadow's stone wall at late morning",
    storyPromise: "Muddy must shade his wallow before noon warms it, but his wet mud wall will not stand.",
    storySpine: "Muddy wants a cool wallow, but wet blocks slump, so he dries a second set before stacking a shade wall.",
    failedAttempt: "Muddy stacks wet mud blocks and the soft wall slumps flat.", turningPoint: "Muddy feels the fallen blocks harden in sunshine and changes the order of his work.",
    resolution: "Dry blocks hold a small wall that shades the pool.", landing: "Muddy settles into the cool mud beneath the wall he tested.",
    duplicateAudit: "Distinct from bath and splash stories: the engine is material drying and load-bearing construction, not cleanliness or considerate water play.",
    targetSkills: ["material-change", "problem-solution"], sightWords: ["the", "a", "he", "into", "his", "one"],
    pages: [
      ["The sun makes Muddy’s pool hot.", "Muddy stands in a small sunlit wallow and studies the hot open edge."],
      ["He stacks wet blocks for shade.", "Muddy carefully stacks three visibly wet rectangular mud blocks beside the pool."],
      ["The wet blocks fall down.", "The wet blocks slump into one low heap while Muddy steps back in surprise."],
      ["Sunlight warms the pool.", "The fallen wall lies flat and bright noon sunshine reaches the whole pool."],
      ["Muddy lets the new blocks dry.", "Muddy lays separate fresh mud blocks in a tidy sunlit row to harden."],
      ["He stacks the hard blocks.", "The visibly dry firm blocks stack into a short stable wall under Muddy's hooves."],
      ["The wall shades the pool.", "The completed wall casts one clear shadow across half the wallow."],
      ["Muddy sinks into cool mud.", "Muddy relaxes contentedly in the shaded half with the intact dry wall beside him."]
    ]
  },
  {
    world: "meadow", bookNumber: 27, id: "meadow-pals-27-splashys-reed-boat", title: "Splashy's Reed Boat",
    theme: "changing sail height to make a reed boat travel straight", cast: ["splashy"], canonIds: ["MEADOW-SPLASHY"], location: "the duck pond and its reed-lined downstream edge in gentle daylight",
    storyPromise: "Splashy must sail her reed boat across the pond before the breeze turns, but its tall sail makes it spin.",
    storySpine: "Splashy launches a reed boat, but a tall sail spins it in circles, so she lowers the sail and gains control.",
    failedAttempt: "Splashy pushes the spinning boat harder and it circles back again.", turningPoint: "Splashy notices the tall sail catching too much side wind.",
    resolution: "A lower sail lets the reed boat glide straight across.", landing: "Splashy meets the boat downstream and inspects its straight wake.",
    duplicateAudit: "Distinct from puddle play, stream rescues and lost-item searches: the causal engine is sail area and steering.",
    targetSkills: ["wind", "testing-design"], sightWords: ["a", "the", "it", "she", "with", "one"],
    pages: [
      ["Splashy builds a reed boat.", "Splashy beside the pond ties three reeds into one tiny boat with a tall leaf sail."],
      ["Splashy lets it go.", "Splashy releases the complete reed boat from the near bank toward open water."],
      ["The wind spins her boat.", "The tall leaf sail catches a side breeze and the boat turns in a clear circle."],
      ["Splashy gives it one hard push.", "Splashy gives the circling boat one determined push with her orange foot."],
      ["The boat spins round once more!", "The boat completes another circle and returns nose-first beside surprised Splashy."],
      ["Splashy folds the tall sail.", "Splashy folds and reties the same leaf sail at half its former height."],
      ["The boat sails straight.", "The low-sailed reed boat leaves one straight wake across calm pond water."],
      ["Splashy meets it by the reeds.", "Splashy waits proudly at the downstream reeds as the intact boat reaches her."]
    ]
  },
  {
    world: "meadow", bookNumber: 28, id: "meadow-pals-28-woollys-wool-cloud", title: "Woolly Makes a Cloud",
    theme: "using sticky mud to hold a shed-wool picture", cast: ["woolly", "muddy"], canonIds: ["MEADOW-WOOLLY", "MEADOW-MUDDY"], location: "a simple craft board beside the red barn in breezy daylight",
    storyPromise: "Woolly must finish a wool cloud picture before the breeze rises, but every loose piece blows away.",
    storySpine: "Woolly arranges shed wool into a cloud, but wind scatters it, so Muddy's thin mud layer becomes a natural paste.",
    failedAttempt: "The unfastened wool blows off the board before the picture can hold.", turningPoint: "Woolly sees wet wool stick to one small muddy corner.",
    resolution: "A thin mud layer grips the wool until sunshine dries the board.", landing: "Woolly's cloud picture stays above its small muddy rain line.",
    duplicateAudit: "Distinct from baking, parties and garden growth: the engine is a tactile two-material art process.",
    targetSkills: ["art-process", "materials"], sightWords: ["a", "the", "she", "down", "every", "her"],
    pages: [
      ["Woolly makes a cloud picture.", "Woolly studies a clean low wooden board with a simple cloud shape laid in loose shed wool."],
      ["She puts wool on a board.", "Woolly gathers only loose shed wool into a small neat pile; her coat remains full."],
      ["Wind blows wool off the board.", "A breeze lifts the loose wool pieces away from the bare board in different directions."],
      ["Woolly chases the loose wool.", "Woolly trots after the last drifting pieces beside the barn."],
      ["Muddy spreads mud on the board.", "Muddy uses one hoof to spread a thin even mud layer over the same board."],
      ["Woolly pats the wool down.", "Woolly presses the recovered wool pieces into a clear cloud silhouette on wet mud."],
      ["The sun dries the wet mud.", "Warm sunshine dries the board while every wool piece remains fixed in place."],
      ["The cloud stays on the board.", "Woolly and Muddy view the finished tactile cloud picture standing firmly by the barn."]
    ]
  },
  {
    world: "meadow", bookNumber: 29, id: "meadow-pals-29-shys-pond-rings", title: "Rings on the Pond",
    theme: "patient observation reveals a hidden pond frog", cast: ["shy"], canonIds: ["MEADOW-SHY", "MEADOW-LOCAL-29-GREEN-FROG"], location: "the quiet duck pond bank with tall grass and one loose pebble",
    storyPromise: "Shy must discover what makes rings on the pond before they fade, but her first step scares it away.",
    storySpine: "Shy follows mysterious pond rings, but a loose stone stops them, so she waits behind grass and sees the frog emerge.",
    failedAttempt: "Shy's careful approach dislodges a pebble whose splash makes every ring vanish.", turningPoint: "Shy chooses a still hidden viewpoint instead of moving closer.",
    resolution: "A small green frog surfaces and reveals the ring-maker.", landing: "Shy watches the frog's bright leap without disturbing it.",
    duplicateAudit: "Distinct from social-shyness stories and Moonwood sound mysteries: this is a daylight wildlife observation solved through patient stillness.",
    targetSkills: ["observation", "pond-life"], sightWords: ["the", "a", "she", "one", "its", "at"],
    pages: [
      ["Shy sees rings on the pond.", "Tiny gray Shy notices three clean circular ripples on otherwise still pond water."],
      ["What swims below?", "Shy peers toward the rings from the grassy bank without any creature visible."],
      ["Shy creeps along the bank.", "Shy takes one cautious step along the bank toward the fading rings."],
      ["Plop! Shy knocks a stone in.", "Shy accidentally knocks a small pebble from the bank into the pond."],
      ["The pond goes still.", "The pond surface becomes completely still while Shy pauses and watches."],
      ["Shy waits behind tall grass.", "Shy sits quietly concealed behind tall grass with a clear view of the water."],
      ["A frog pops up. More rings!", "One small ordinary green frog surfaces at the exact center of new ripples."],
      ["Shy sees the frog leap!", "The frog makes one lively leap above the water as Shy watches from her hiding place."]
    ]
  },
  {
    world: "meadow", bookNumber: 30, id: "meadow-pals-30-cuddlys-yarn-ball", title: "Cuddly's Yarn Ball",
    theme: "untangling yarn by following it backward", cast: ["cuddly"], canonIds: ["MEADOW-CUDDLY"], location: "the big oak's low roots beside the flower meadow",
    storyPromise: "Cuddly wants to roll a loose red yarn strand into a ball, but pulling it tightens three loops around tree roots.",
    storySpine: "Cuddly pulls the yarn and tightens its loops around the roots, then follows the strand back and frees each loop before rolling it.",
    failedAttempt: "Pulling the far end cinches three loops around separate oak roots.", turningPoint: "Cuddly stops pulling and traces the strand from the free end.",
    resolution: "Reversing through each loop releases the yarn into one round ball.", landing: "Cuddly gives the tidy ball one satisfied cat-paw tap.",
    duplicateAudit: "Distinct from stuck-wool and lost-object plots: this is an ordered untangling problem driven by direction reversal.",
    targetSkills: ["sequence", "spatial-reasoning"], sightWords: ["a", "the", "she", "one", "three", "each"],
    pages: [
      ["Cuddly finds loose red yarn.", "Orange cat Cuddly finds one long red yarn strand snaking around three oak roots."],
      ["She wants one round ball.", "Cuddly holds the free end and imagines the loose strand rolled into a tidy ball."],
      ["Cuddly pulls the long strand.", "Cuddly leans backward and pulls while the yarn tightens around the roots."],
      ["Three loops pull tight.", "Three distinct red loops cinch tightly around three separate roots."],
      ["Cuddly follows the yarn back.", "Cuddly walks along the yarn from its free end toward the nearest root."],
      ["She frees each loop.", "Cuddly lifts the last of three loosened loops safely over its root."],
      ["Cuddly wraps it into a ball.", "Cuddly rolls the fully free red strand into one neat round ball."],
      ["Cuddly pats her ball of yarn.", "Cuddly gives the finished yarn ball one playful paw tap beside clear untangled roots."]
    ]
  },
  {
    world: "meadow", bookNumber: 31, id: "meadow-pals-31-bouncys-hay-lift", title: "Bouncy Stacks the Hay",
    theme: "controlling spring height to stack one hay bale", cast: ["bouncy", "woolly"], canonIds: ["MEADOW-BOUNCY", "MEADOW-WOOLLY"], location: "the red barn's low hay stack in clear afternoon light",
    storyPromise: "Bouncy must place the final hay bale on Woolly's stack, but her biggest spring sends it too far.",
    storySpine: "Bouncy uses a full spring to lift hay, overshoots the stack, then compresses both springs for one controlled bounce.",
    failedAttempt: "Bouncy's first full-height bounce launches the bale past the stack into an empty cart.", turningPoint: "Bouncy compares the cart's lower height with the stack and shortens her spring extension.",
    resolution: "A small centred bounce places the bale squarely on top.", landing: "Bouncy stands on two feet beside the stable completed stack.",
    duplicateAudit: "Distinct from racing and collision stories: the engine is calibrated vertical force and a precise hay-stacking task.",
    targetSkills: ["force", "control"], sightWords: ["the", "a", "she", "one", "with", "on"],
    pages: [
      ["Bouncy stacks hay for Woolly.", "Meadow Bouncy the yellow spring-legged lamb places hay beside Woolly's nearly complete stack."],
      ["One bale must go on top.", "One empty top position is clearly visible above the stack while Bouncy looks upward."],
      ["Bouncy jumps high with the bale.", "Bouncy holds one small bale and extends both coil legs with both feet visible."],
      ["The bale flies over the stack!", "The bale arcs beyond the stack while Bouncy lands safely on two attached feet."],
      ["It lands inside the cart.", "The intact bale lands in an empty wooden hay cart behind the stack."],
      ["Bouncy gets the bale back.", "Bouncy deliberately compresses both coil legs equally beside the recovered bale."],
      ["Now she makes a small jump.", "One short controlled bounce lifts the bale directly above the stack."],
      ["The bale lands on the stack!", "The bale rests squarely on the stable stack as Bouncy and Woolly inspect it."]
    ]
  },
  {
    world: "meadow", bookNumber: 32, id: "meadow-pals-32-tinys-giant-berry", title: "Tiny's Giant Berry",
    theme: "using a pebble wedge and a sideways turn to roll a berry", cast: ["tiny"], canonIds: ["MEADOW-TINY"], location: "the gentle hill path between the berry hedge and big oak",
    storyPromise: "Tiny must roll a giant berry home before dusk, but one raised root sends it backward downhill.",
    storySpine: "Tiny cannot push the wide side of an oval berry past a root. He props it with a pebble, turns it, and rolls it past.",
    failedAttempt: "A direct push cannot lift the berry over the root and it rolls backward.", turningPoint: "Tiny sees that the berry is narrower from one side and blocks the rollback with a pebble.",
    resolution: "The wedged berry turns sideways, rolls through the root gap and reaches home.", landing: "Tiny arrives home with the berry before dusk.",
    duplicateAudit: "Distinct from key and hat retrievals: Tiny solves a transport geometry problem without crawling into a small space.",
    targetSkills: ["shape", "simple-machines"], sightWords: ["a", "the", "he", "one", "with", "past"],
    pages: [
      ["Tiny finds a big oval berry.", "Very small Tiny stands beside one oval red berry several times his body size."],
      ["He rolls it toward home.", "Tiny pushes the giant berry along the gentle hill path toward the big oak."],
      ["It gets stuck between two roots.", "The wide side of the berry stops against one raised oak root."],
      ["Tiny pushes with both paws.", "Tiny braces both paws against the berry while it remains blocked by the root."],
      ["Whoops! It rolls back downhill.", "The berry rolls a short safe distance backward as Tiny steps aside."],
      ["Tiny props it with a pebble.", "Tiny places one flat pebble behind the berry to prevent another rollback."],
      ["Tiny turns it. It slips through!", "Tiny rotates the oval berry so its narrow end faces the root gap."],
      ["Tiny rolls the berry home!", "Tiny and the giant berry arrive home beside the big oak before dusk."]
    ]
  },
  {
    world: "meadow", bookNumber: 33, id: "meadow-pals-33-braves-beetle-bridge", title: "Brave's Beetle Tunnel",
    theme: "guiding a beetle with shelter rather than pushing", cast: ["brave"], canonIds: ["MEADOW-BRAVE", "MEADOW-LOCAL-33-BEETLE"], location: "a busy sunlit farm path beside the flower meadow",
    storyPromise: "Brave must help a beetle cross the farm path before the herd passes, but touching its shell makes it curl shut.",
    storySpine: "Brave taps a beetle and stops its movement, then builds a shaded leaf tunnel that the beetle chooses to follow.",
    failedAttempt: "Brave's direct tap makes the ordinary beetle stop and remain still.", turningPoint: "Brave notices the beetle move toward the shade under one leaf.",
    resolution: "A leaf tunnel guides the beetle across without another touch.", landing: "Brave watches the beetle reach flowers before distant hooves pass.",
    duplicateAudit: "Distinct from climbing and rescues by force: the engine is ordinary beetle behavior and an indirect habitat-shaped solution.",
    targetSkills: ["animal-behavior", "care"], sightWords: ["a", "the", "it", "one", "he", "through"],
    pages: [
      ["Flowers grow across the path.", "One small shiny ordinary beetle stands in the center of a broad farm path."],
      ["A beetle heads for the flowers.", "Small yellow chick Brave studies the beetle and the flower meadow across the path."],
      ["Brave taps the beetle.", "Brave gives the beetle shell one very gentle beak nudge."],
      ["The beetle stops and stays still.", "The beetle stands completely still after Brave's tap while Brave looks concerned."],
      ["Brave makes a tunnel of leaves.", "Brave arches overlapping green leaves into a shaded tunnel across the path."],
      ["Brave steps back and waits.", "Brave sits clear of the tunnel entrance and patiently watches."],
      ["The beetle walks through the tunnel.", "The uncurled beetle walks through the shaded leaf tunnel toward flowers."],
      ["It gets to the flowers!", "The beetle reaches the flower edge while Brave remains safely beside the path."]
    ]
  },
  {
    world: "meadow", bookNumber: 34, id: "meadow-pals-34-grumpys-sun-clock", title: "Grumpy's Lunch Spot",
    theme: "finding a lunch spot away from the moving edge of a tree shadow", cast: ["grumpy"], canonIds: ["MEADOW-GRUMPY"], location: "the big oak and its moving daylight shadow across flat meadow stones",
    storyPromise: "Grumpy wants lunch in the shade, but the moving edge keeps leaving his basket in the sun.",
    storySpine: "Grumpy follows the edge of a moving shadow twice, then finds lasting shade beside the trunk and settles there to eat.",
    failedAttempt: "Dragging the basket to the current shadow works briefly before sunlight reaches it again.", turningPoint: "Grumpy notices that the trunk is still shaded while the outer edge has moved.",
    resolution: "Grumpy brings his basket beside the shaded trunk and eats there.", landing: "Grumpy eats in the cool shade beside the trunk.",
    duplicateAudit: "Distinct from quiet-rest and garden secrecy: Grumpy stops chasing the shadow edge and chooses a spot close to the trunk.",
    targetSkills: ["light-shadow", "observation"], sightWords: ["the", "at", "he", "one", "his", "in"],
    pages: [
      ["Grumpy puts lunch in the shade.", "Grumpy places one closed lunch basket in the big oak's cool morning shadow."],
      ["He marks the shade with stones.", "Grumpy marks the edge of the oak's shade with one pale stone."],
      ["The shade moves. His lunch warms.", "The oak shadow has moved beyond the basket and warm light touches its lid."],
      ["Grumpy drags lunch into the shade.", "Grumpy pulls the same basket into the shadow's new position."],
      ["Soon the shade moves again.", "The shadow edge moves past a second time while Grumpy watches closely."],
      ["The trunk is in the shade.", "Grumpy pauses beside the shaded trunk; the stone marks lie beyond the moving edge of shade."],
      ["Grumpy moves lunch by the tree.", "Grumpy pulls his closed basket close to the trunk, away from the outer stone marks."],
      ["Grumpy eats in the cool shade.", "Grumpy rests beside his open lunch basket in the cool shade close to the trunk."]
    ]
  },
  {
    world: "meadow", bookNumber: 35, id: "meadow-pals-35-gigglys-round-wheel", title: "Giggly's Round Wheel",
    theme: "repairing a flower cart with a round wood slice", cast: ["giggly"], canonIds: ["MEADOW-GIGGLY"], location: "the flower meadow path leading to the red barn",
    storyPromise: "Giggly must deliver eight flowers before they wilt, but her cart's broken wheel has one square edge.",
    storySpine: "Giggly pulls a damaged cart faster and spills its flowers, then replaces the uneven wheel with a round wood slice.",
    failedAttempt: "Pulling faster magnifies every bump and throws the flower pots onto soft grass.", turningPoint: "Giggly stops laughing at the bumps and compares the broken wheel with a round wood slice.",
    resolution: "The round replacement turns smoothly and carries all eight flowers.", landing: "All eight flowers arrive upright beside the smooth round wheel.",
    duplicateAudit: "Distinct from spilled food and baking messes: the engine is wheel shape, rotation and a concrete mechanical repair.",
    targetSkills: ["shape", "repair"], sightWords: ["a", "the", "one", "she", "every", "her"],
    pages: [
      ["Eight flowers ride in Giggly’s cart.", "Giggly pulls a small cart holding eight upright potted meadow flowers."],
      ["Bump! The broken wheel thumps.", "One wooden wheel has a clearly missing curved section and bumps on its flat edge."],
      ["Giggly pulls even faster.", "Giggly increases speed while the damaged wheel jolts the cart more sharply."],
      ["Flowers bounce onto soft grass.", "All eight pots tumble safely onto grass without breaking while the cart stops."],
      ["Giggly stops. What went wrong?", "Giggly pauses beside the broken wheel and studies its flat edge."],
      ["Giggly fits a new wheel.", "Giggly aligns one smooth round wood slice on the empty axle."],
      ["Giggly puts the flowers back.", "The repaired round wheel turns smoothly with all eight pots upright again."],
      ["All eight flowers arrive!", "Giggly arrives at the red barn with eight intact flowers and the round wheel visible."]
    ]
  },

  {
    world: "dino", bookNumber: 21, id: "dino-pals-21-fancys-moonleaf-arch", title: "Fancy's Moonleaf Arch",
    theme: "building a stable decorative arch with flat stones", cast: ["fancy", "grumpy", "wiggly"], canonIds: ["DINO-FANCY", "DINO-GRUMPY", "DINO-WIGGLY"], location: "Big Flat Rock beside the long meadow before sunset",
    storyPromise: "Fancy must finish a moonleaf arch before sunset, but the branches shake in the wind and roll the round foundation stones.",
    storySpine: "Fancy's tall arch topples from rolling stones, so she rebuilds a lower curve on flat stones with Wiggly and Grumpy.",
    failedAttempt: "Wind shakes the branches, rolling the three round base stones and collapsing the first tall arch.", turningPoint: "Fancy studies the fallen parts and chooses stable shapes rather than greater height.",
    resolution: "Flat stones, a low branch curve and secure knots hold the arch.", landing: "Sunset shines through the sturdy purple-leaf opening.",
    duplicateAudit: "Distinct from tree-house construction and Fancy's sail repair: this plot tests foundation shape and arch stability.",
    targetSkills: ["stability", "collaboration"], sightWords: ["the", "one", "three", "she", "with", "every"],
    pages: [
      ["Fancy wants a moonleaf arch before sunset.", "Fancy arranges purple moon-shaped leaves and long branches beside Big Flat Rock; sun is lowering."],
      ["She balances long branches on three round stones.", "Three visibly round base stones support a tall narrow branch arch while Fancy adjusts it."],
      ["Whoosh! Wind shakes the branches. The stones roll. The arch falls.", "The branches shake in the wind, the round stones roll apart, and the arch falls against the grass."],
      ["“These round stones roll away,” says Fancy.\n“We need flat stones!”", "Fancy crouches thoughtfully beside separated leaves, branches and rolling stones."],
      ["Grumpy brings three flat stones. They stay still.", "Low heavy Grumpy pushes three broad flat stones into a stable row."],
      ["Wiggly bends two branches into a low curve.", "Pale-blue Wiggly uses his long body carefully to bend two branches over the bases."],
      ["Fancy ties each moonleaf with a strong grass knot.", "Fancy secures each purple leaf with visible grass knots on the low arch."],
      ["Sunset shines through Fancy's sturdy purple arch.", "Fancy, Grumpy and Wiggly stand beside the intact arch glowing in warm sunset light."]
    ]
  },
  {
    world: "dino", bookNumber: 22, id: "dino-pals-22-shys-sinking-path", title: "Shy's Sinking Path",
    theme: "reading animal tracks to mark a safe detour", cast: ["shy"], canonIds: ["DINO-SHY"], location: "Fernwood's damp path near Berry Bush Corner after rain",
    storyPromise: "Shy must mark a safe berry route before the picnic baskets arrive, but his first stepping stone sinks into hidden mud.",
    storySpine: "Shy tests a bubbling path and loses a flat stone, then follows dry beetle tracks and marks their firm detour.",
    failedAttempt: "The apparently flat center stone sinks when Shy tests it at the bubbling patch.", turningPoint: "Shy notices tiny beetles crossing dry ground around the mud rather than through it.",
    resolution: "Yellow leaves clearly mark the firm beetle route for every basket carrier.", landing: "Shy watches the last basket reach the picnic with clean feet.",
    duplicateAudit: "Distinct from lost-path stories: Shy is not lost; he diagnoses subsurface mud using visible wildlife evidence and creates an accessible detour.",
    targetSkills: ["evidence", "safety"], sightWords: ["the", "one", "under", "before", "where", "every"],
    pages: [
      ["Bubbles rise in Shy's path.", "Dino Shy studies small water bubbles rising through a muddy patch in Fernwood."],
      ["The Pals need to carry their berries across.", "Several filled berry baskets wait in the distance while Shy checks the route."],
      ["Shy lays one flat stone on the wet spot.", "Shy carefully places one broad flat stone over the suspicious patch."],
      ["Glug! The stone sinks. Mud hides the old path.", "The testing stone sinks visibly below mud while Shy remains on firm ground."],
      ["Shy spots beetles walking along the edge of the mud.", "A clear line of ordinary beetles follows dry ground around the muddy patch."],
      ["He follows them. Here, the ground is dry.", "Shy traces the firm curved beetle route with one claw."],
      ["Shy marks the safe track with bright yellow leaves.", "Bright yellow leaves form an unmistakable detour around the mud."],
      ["Each Pal takes a basket down Shy's dry path.", "Dino Pals carry baskets along the marked dry curve while Shy watches quietly."]
    ]
  },
  {
    world: "dino", bookNumber: 23, id: "dino-pals-23-flappys-fern-delivery", title: "Flappy's Fern Delivery",
    theme: "reducing wind drag by rolling a wide fern", cast: ["flappy", "wiggly"], canonIds: ["DINO-FLAPPY", "DINO-WIGGLY"], location: "the stream crossing between Fernwood and Cozy Cave during ongoing rain",
    storyPromise: "Flappy must carry a roof fern to Cozy Cave during the rain, but the wide leaf catches the crosswind.",
    storySpine: "Flappy tries gliding with an open fern and spins, then rolls and ties it into a narrow bundle that flies straight.",
    failedAttempt: "Crosswind catches both wide sides of the open fern and turns Flappy around.", turningPoint: "Flappy compares the leaf's wide open shape with its narrow rolled shape.",
    resolution: "A tied narrow bundle hangs steadily beneath Flappy's safe low glide.", landing: "The fern opens into an entrance roof that keeps Flappy and Wiggly dry while rain continues.",
    duplicateAudit: "Distinct from high-branch flight and general storm preparation: the engine is aerodynamic drag and reshaping one delivery object.",
    targetSkills: ["air-resistance", "delivery"], sightWords: ["the", "one", "before", "he", "with", "under"],
    pages: [
      ["Rain is falling. Flappy brings a fern to cover the cave entrance.", "Flappy holds one very broad fern near the stream as rain falls beneath dark clouds."],
      ["He grips the middle and glides low.", "Flappy launches into a plausible low glide holding the fern's center."],
      ["Whoosh! Wind catches both sides. Flappy spins around.", "A crosswind turns the open leaf and Flappy in one controlled airborne half-circle."],
      ["Flappy lands. He cannot see past the fern.", "Flappy stands safely while the broad fern blocks most of his forward view."],
      ["He rolls the wide fern into a narrow bundle.", "Flappy rolls the same intact fern lengthwise into a tight narrow cylinder."],
      ["Wiggly ties it with one long grass loop.", "Wiggly secures the rolled fern with one visible long grass tie."],
      ["The rolled fern hangs below. Flappy glides straight to Cozy Cave.", "Flappy makes a straight low glide with the narrow bundle hanging beneath him."],
      ["They untie the fern and spread it out.\nThe rain stays outside!", "The opened fern forms a small awning at Cozy Cave. Flappy and Wiggly stand dry beneath it while rain continues beyond the entrance."]
    ]
  },
  {
    world: "dino", bookNumber: 24, id: "dino-pals-24-clumsys-steady-bowls", title: "Clumsy Carries Four Bowls",
    theme: "carrying bowls safely and choosing flat ground", cast: ["clumsy"], canonIds: ["DINO-CLUMSY"], location: "the long meadow route from the stream to Big Flat Rock",
    storyPromise: "Clumsy must place four water bowls before the games begin, but carrying them stacked sends every bowl rolling.",
    storySpine: "Clumsy loses a tall stack of bowls on a turn, finds where they stopped, and brings them back one at a time.",
    failedAttempt: "One turn tips the four-bowl stack and sends differently sized bowls rolling downhill.", turningPoint: "The fallen bowls settle on rock and between roots; Clumsy retrieves them without making another tower.",
    resolution: "Clumsy carries one bowl at a time and sets all four on flat ground.", landing: "Four full bowls stand ready for the games.",
    duplicateAudit: "Clumsy changes both his overloaded carry and the final resting place of the bowls.",
    targetSkills: ["sequencing", "stability"], sightWords: ["the", "four", "one", "each", "where", "between"],
    pages: [
      ["Clumsy must set out four water bowls before the games.", "Tall Clumsy stands by four clean empty bowls of visibly different widths near the stream."],
      ["He stacks all four bowls on his back.", "Four nested but unstable bowls sit high across Clumsy's back as he starts walking."],
      ["Clatter! Clumsy turns.\nAll four bowls roll downhill.", "All four bowls roll harmlessly apart on grass after Clumsy turns."],
      ["Clumsy follows. Where does each bowl stop?", "Clumsy observes four bowls stopped at different terrain features down the slope."],
      ["The big bowl sits on Big Flat Rock.", "The widest bowl sits on top of Big Flat Rock."],
      ["The small bowls are stuck between the roots.", "The smaller bowls nest securely in separate shallow spaces between roots."],
      ["Clumsy brings them back, one at a time.", "Clumsy carefully carries a single water-filled bowl low and level."],
      ["This time he sets them on flat ground. Ready for the games!", "Four filled bowls stand in a row on flat ground, ready for the games."]
    ]
  },
  {
    world: "dino", bookNumber: 25, id: "dino-pals-25-sneezys-seed-cloud", title: "Sneezy's Seed Cloud",
    theme: "using a damp leaf to collect airborne seed fluff", cast: ["sneezy", "sunny", "dozy"], canonIds: ["DINO-SNEEZY", "DINO-SUNNY", "DINO-DOZY"], location: "the entrance to Cozy Cave beside the stream on a dry breezy day",
    storyPromise: "Sneezy must clear tickly seed fluff before Dozy's nap, but one careful sneeze makes a larger cloud.",
    storySpine: "Sneezy tries to blow seed fluff away and disperses it, then notices damp seeds sticking and sweeps them onto a wet leaf.",
    failedAttempt: "Even after warning everyone, Sneezy's directed sneeze explodes the dry fluff across the cave mouth.", turningPoint: "Sneezy sees that stream-damp seeds stay fixed instead of floating.",
    resolution: "A broad wet leaf traps the fluff while Sneezy sweeps it clear.", landing: "Dozy enters the clean cave and the collected seeds are planted outside.",
    duplicateAudit: "Distinct from waterfall clearing and magic sneezes: the sneeze fails, while moisture and deliberate cleanup solve airborne seed dispersal.",
    targetSkills: ["seed-dispersal", "repair"], sightWords: ["the", "before", "one", "he", "onto", "outside"],
    pages: [
      ["Tickly seed fluff drifts toward Cozy Cave.", "A visible cloud of harmless white plant seed fluff approaches Cozy Cave's entrance."],
      ["Sneezy must clear it before Dozy's nap.", "Sneezy stands ready outside while Dozy approaches carrying his blue pillow."],
      ["\"Stand back!\" Sneezy gives one careful sneeze.", "Sneezy signals Sunny and Dozy back before directing one sneeze away from them."],
      ["Poof! The fluff bursts into a bigger cloud.", "The sneeze disperses the dry seed fluff across the entire cave entrance."],
      ["By the stream, Sneezy spots seeds stuck to a wet rock.", "Sneezy examines a small patch of identical fluff held fast on a damp stream stone."],
      ["Sunny dips one broad leaf into the stream.", "Sunny dips one large clean fern leaf edge into the clear stream."],
      ["Sneezy sweeps the fluff onto the damp leaf.", "Sneezy uses the damp leaf to collect the loose fluff into one contained layer."],
      ["Dozy enters the clear cave. Sneezy plants the seeds.", "Dozy carries his pillow into the clear cave as Sneezy tips seeds onto bare soil outside."]
    ]
  },
  {
    world: "dino", bookNumber: 26, id: "dino-pals-26-sunnys-two-part-picnic", title: "A Picnic in Sun and Shade",
    theme: "using the edge of shade to meet two temperature needs", cast: ["sunny", "grumpy", "chompy"], canonIds: ["DINO-SUNNY", "DINO-GRUMPY", "DINO-CHOMPY"], location: "Big Flat Rock where one sharp fern shadow divides warm and cool ground",
    storyPromise: "Sunny must seat Grumpy and Chompy for lunch before noon, but one shaded spot makes Chompy's berries cold and damp.",
    storySpine: "Sunny puts both friends in deep shade, satisfying only Grumpy, then divides the picnic along the sun-and-shade line.",
    failedAttempt: "The all-shade picnic cools Grumpy but leaves Chompy's berries damp and unappealing.", turningPoint: "Sunny notices the rock's clear boundary between warm sun and cool shade.",
    resolution: "Two connected halves give Grumpy cool space and Chompy warm berries.", landing: "Chompy reaches across the rock to offer Sunny a berry.",
    duplicateAudit: "Distinct from food hunts and consent repairs: the problem is simultaneous contrasting temperature needs solved by spatial zoning.",
    targetSkills: ["contrasting-needs", "sun-shade"], sightWords: ["the", "one", "for", "you", "on", "she"],
    pages: [
      ["Sunny picks Big Flat Rock for a picnic.", "Sunny arranges a small picnic basket at Big Flat Rock in midday light."],
      ["Grumpy wants shade. Chompy wants warm berries.", "Grumpy points toward cool fern shade while Chompy holds a bowl of berries toward sunlight."],
      ["Sunny moves both mats beneath one thick fern.", "Sunny moves both mats and the berry bowl fully under dense fern shade."],
      ["Grumpy cools down. Chompy's berries stay cool.", "Grumpy rests comfortably while Chompy examines visibly cool dewy berries."],
      ["Part of the rock is in the sun.", "Sunny looks at a crisp boundary dividing sunlit and shaded halves of the rock."],
      ["Grumpy’s mat stays in the shade.\nSunny moves Chompy’s into the sun.", "Grumpy's mat sits completely within the cool shaded half with clear personal space."],
      ["Chompy’s berries warm up on the rock.", "Chompy's berry bowl sits in warm sunlight on the connected other half."],
      ["“One for you, Sunny,” says Chompy.", "Chompy offers Sunny a red berry from the sunny side of the rock. Grumpy rests on the green mat in the shade."],
    ]
  },
  {
    world: "dino", bookNumber: 27, id: "dino-pals-27-bossys-three-paths", title: "Bossy's Three Paths",
    theme: "designing different crossing routes for different bodies", cast: ["bossy", "zippy", "grumpy"], canonIds: ["DINO-BOSSY", "DINO-ZIPPY", "DINO-GRUMPY"], location: "Muddy Puddle Pool at its narrow meadow crossing",
    storyPromise: "Bossy must get every Pal across Muddy Puddle Pool before lunch, but her equal stepping-stone gaps fit only Zippy.",
    storySpine: "Bossy's uniform crossing strands Grumpy mid-route, so she tests comfortable gaps and builds three marked paths.",
    failedAttempt: "Grumpy cannot safely reach the next equally spaced stone that Zippy crossed easily.", turningPoint: "Bossy asks bodies of different sizes to test one comfortable step before rebuilding.",
    resolution: "Stone, branch and edge routes create three usable crossings.", landing: "Bossy's clipboard shows three routes while large and small Pals cross dry.",
    duplicateAudit: "Distinct from Bossy's overloaded picnic and storm plans: this is an accessibility design problem where equality fails and fit matters.",
    targetSkills: ["accessibility", "measurement"], sightWords: ["the", "every", "before", "one", "three", "without"],
    pages: [
      ["Bossy makes a stone path across Muddy Puddle Pool.", "Bossy holds her leaf clipboard beside a row of eight equally spaced stepping stones."],
      ["Zippy hops from stone to stone without a splash.", "Zippy crosses the regular gaps easily with his rainbow scarf fixed in place."],
      ["Grumpy stops in the middle.\nThe gap is too wide for him.", "Low heavy Grumpy pauses safely on a broad middle stone before a gap too wide for him."],
      ["Zippy waits on the bank. Grumpy stares at the gap.", "Zippy waits on the far bank while Grumpy looks at the gap ahead of his stone."],
      ["Bossy watches Grumpy try.\nThe stones are too far apart.", "Bossy records measured test steps from differently sized Pals on her carried clipboard."],
      ["Grumpy goes back. Bossy adds more stones.\nZippy lays a branch across the pool.", "Three clearly different routes use close stones, one stable branch and the shallow edge."],
      ["Bossy draws the closer stones, the branch\nand the path around the pool.", "Bossy's leaf clipboard carries three simple non-letter route diagrams matching the crossings."],
      ["Grumpy crosses the stones. Honky walks along\nthe branch. Zippy runs around!", "Grumpy, Zippy and other varied Pals use different dry routes successfully."],
    ]
  },
  {
    world: "dino", bookNumber: 28, id: "dino-pals-28-honkys-echo-tunnel", title: "Honky's Echo Tunnel",
    theme: "using short echoes and moving air to identify an open tunnel", cast: ["honky"], canonIds: ["DINO-HONKY"], location: "a newly exposed branching tunnel just behind Cozy Cave",
    storyPromise: "Honky must identify which tunnel reaches the stream before dusk, but his biggest call hides every direction in crashing echoes.",
    storySpine: "Honky floods the branching chamber with one huge call, then tests its tunnels separately with short notes and listens for moving air.",
    failedAttempt: "One enormous call rebounds from every branch at once and gives no usable direction.", turningPoint: "Honky separates the test into one short note at each branch and notices air movement.",
    resolution: "Deep closed echoes and one soft airy answer identify the stream branch.", landing: "Honky marks the open route and returns rather than entering alone.",
    duplicateAudit: "Distinct from inside-voice and storm-guidance stories: Honky uses controlled acoustics as measurement, not volume etiquette or broadcasting.",
    targetSkills: ["sound", "inquiry"], sightWords: ["the", "one", "which", "each", "with"],
    pages: [
      ["Honky finds branching tunnels behind Cozy Cave.", "Honky stands in one safe chamber where several distinct dark tunnel mouths branch apart."],
      ["Which tunnel reaches the stream? Honky wants to know.", "Honky compares the entrances while a small airflow bends one nearby fern."],
      ["HONK! His biggest call fills the chamber.", "Honky releases one powerful call from his fixed rainbow crest while standing at the junction."],
      ["BOOM! His call bounces back from every tunnel. These sounds are echoes.", "Visible vibration ripples rebound chaotically from every visible tunnel mouth as Honky covers his ears."],
      ["Honky tries a short, soft call at each tunnel.", "Honky tests one branch at a time with a brief controlled note."],
      ["Two tunnels boom back at him. He tries the last one.", "Closed tunnel mouths show tight returning ripple patterns against visible end walls."],
      ["A faint echo. A fern stirs.\nCool air blows out of this tunnel.", "One open tunnel shows a faint receding ripple and cool air lifting a fern toward Honky."],
      ["“The stream might be this way!”\nHonky marks the tunnel with a bright stone.", "Honky places one bright stone at the airy branch then safely walks back toward Cozy Cave."],
    ]
  },
  {
    world: "dino", bookNumber: 29, id: "dino-pals-29-cheekys-shadow-show", title: "Cheeky's Shadow Show",
    theme: "moving a shadow screen to catch low sunlight", cast: ["cheeky", "fancy", "wiggly"], canonIds: ["DINO-CHEEKY", "DINO-FANCY", "DINO-WIGGLY"], location: "Big Flat Rock and the western hill from noon to sunset",
    storyPromise: "Cheeky must make a giant shadow dinosaur before the evening show, but noon light falls straight down behind his leaf screen.",
    storySpine: "Cheeky cannot make a big shadow on his screen at noon. When he notices the long evening shadows, he turns the screen to face the low sun.",
    failedAttempt: "Waving harder beneath overhead light shows only Cheeky's feet at the bottom of the screen.", turningPoint: "Cheeky notices the western hill shadows stretching as the sun lowers.",
    resolution: "The relocated screen catches a long silhouette that Fancy and Wiggly enlarge.", landing: "Their giant shadow dinosaur bows to the invited audience.",
    duplicateAudit: "Distinct from prank stories and races: the humour is a consent-based performance built from changing light angle.",
    targetSkills: ["shadow", "performance"], sightWords: ["the", "a", "one", "behind", "beside", "their"],
    pages: [
      ["Cheeky plans a shadow show beside Big Flat Rock.", "Cheeky sets one broad upright leaf screen beside Big Flat Rock with show props neatly ready."],
      ["He holds up branches for big dino ears.", "Cheeky poses behind the screen with harmless branch shapes forming playful ears."],
      ["At noon, his shadow lies on the ground. The screen stays blank.", "Overhead sun leaves the leaf face bright and almost blank despite Cheeky's pose."],
      ["He waves and waves. Only tiny shadows reach the screen.", "Only tiny shadows appear at the bottom of the screen while Cheeky waves behind it."],
      ["Then the sun sinks lower. Long shadows stretch across the hill.", "Cheeky studies long clear tree shadows stretching from the western hill."],
      ["Cheeky turns the screen toward the low sun.", "Cheeky moves the same screen to face the low amber sun."],
      ["The plates on Fancy’s back cast shadows.\nSo does Wiggly’s tail.", "Cheeky, Fancy and Wiggly combine readable silhouettes with Fancy's plates and Wiggly's long tail."],
      ["The Pals bend down.\nTheir big dinosaur shadow bows!", "One huge playful dinosaur silhouette bows on the screen before a delighted seated audience."],
    ]
  },
  {
    world: "dino", bookNumber: 30, id: "dino-pals-30-dozy-stops-the-melon", title: "Dozy Stops the Melon",
    theme: "using a grassy dip and pillow as a gentle rolling stop", cast: ["dozy", "zippy"], canonIds: ["DINO-DOZY", "DINO-ZIPPY"], location: "the sloping long meadow above a narrow grassy dip",
    storyPromise: "Dozy must guard one round melon until lunch, but it rolls downhill with his blue pillow.",
    storySpine: "Dozy wedges a melon beside his pillow and accidentally starts both rolling; Zippy's chase worsens it, so Dozy blocks a grassy dip ahead.",
    failedAttempt: "Zippy catches up and bumps the rolling melon faster instead of stopping it.", turningPoint: "Slow Dozy studies the hill ahead and chooses the narrow dip rather than chasing from behind.",
    resolution: "Dozy lays his pillow across the dip and catches the melon gently.", landing: "The melon rests beside Dozy while Zippy walks the final stretch.",
    duplicateAudit: "Distinct from waking and dream stories: Dozy's calm pace and stateful pillow solve a rolling-object interception problem.",
    targetSkills: ["motion", "prediction"], sightWords: ["the", "one", "until", "his", "both", "across"],
    pages: [
      ["Dozy guards one round melon for lunch.", "Dozy stands beside one large round melon on the upper meadow with his blue pillow."],
      ["He props it against his blue pillow.", "The melon rests against the clearly visible blue pillow on sloped grass."],
      ["Dozy stretches and bumps the melon.\nIt knocks the pillow loose.", "Dozy stretches gently as the melon begins pushing the pillow downhill."],
      ["Bump, bump! The melon and the pillow\nroll down the grassy hill.", "The round melon and blue pillow roll together down a broad safe grassy slope."],
      ["Zippy taps the melon to stop it.\nNow it rolls even faster!", "Zippy reaches the melon and accidentally taps it faster while his scarf streams behind."],
      ["The pillow stops in a low spot.\nDozy runs past the melon.", "Dozy takes a calm diagonal route toward a visible narrow dip below the rolling objects."],
      ["He spreads the pillow there and waits.", "Dozy retrieves and lays the blue pillow securely across the dip before the melon arrives."],
      ["The melon lands on Dozy's pillow. Dozy lands there too.", "The melon rests on the blue pillow. Dozy settles his head beside it while Zippy watches."],
    ]
  },

  {
    world: "moonwood", bookNumber: 26, id: "moonwood-tales-c-26", title: "Pip and the Bell Below",
    theme: "tracing vibration to secure an underground bell rope", cast: ["pip", "burrow"], canonIds: ["MOON-PIP", "MOON-BURROW"], location: "Hollow Oak's lantern hall and the old roots directly beneath it during a windy moonlit night",
    storyPromise: "Pip must quiet Hollow Oak's bell before its lanterns shake loose, but holding the visible rope makes the ringing worse.",
    storySpine: "Pip restrains the upper bell rope and increases the ringing, then traces vibration below and secures a wind-pulled buried branch.",
    failedAttempt: "Holding the visible rope transmits stronger underground tugs and makes the bell ring harder.", turningPoint: "Pip feels each chime travel upward through the floor roots and asks Burrow to expose the hidden linkage.",
    resolution: "A loop around a smooth root peg keeps the buried branch from pulling the lower rope.", landing: "Pip rehanges one lantern beside the silent bell while wind bends harmlessly outside.",
    duplicateAudit: "Distinct from sound-source and Hollow Oak room searches: this mystery is solved through mechanical vibration and a two-sided rope system.",
    targetSkills: ["vibration", "mechanism"], sightWords: ["the", "before", "through", "while", "under", "one"],
    pages: [
      ["A bell rings under Hollow Oak although nobody pulls its rope.", "Pip looks up at a swinging brass root bell and untouched hanging rope inside Hollow Oak."],
      ["Pip must quiet it before the hanging lanterns shake loose.", "Several secured lanterns tremble on hooks while Pip reaches toward the bell rope."],
      ["He holds the rope still but the bell rings harder.", "Pip grips the visible rope with both hands as the bell swings more strongly."],
      ["Pip feels each chime tremble upward through the roots.", "Pip kneels with one hand on a vibrating floor root while the bell rings above."],
      ["Burrow uncovers a buried branch tugging the bell's lower rope.", "Burrow digs carefully below to reveal one branch connected to a lower rope section."],
      ["Wind bends an old tree and pulls that branch underground.", "A cutaway-like single scene shows the outside tree bending and its buried branch tugging the rope."],
      ["Pip wedges the branch free but one gust knocks it back.", "Pip's temporary wood wedge slips aside as the branch moves again; nobody is in danger."],
      ["He loops the loose rope around one smooth root peg.", "Pip deliberately ties the lower rope to one rounded fixed root peg beside Burrow."],
      ["The wind bends harmlessly while the bell remains still.", "Outside branches sway through a window while the indoor bell and lanterns hang motionless."],
      ["Pip hangs one fallen lantern beside the silent bell.", "Small Pip rehanges one intact lantern below the now-still bell as Burrow watches."],
    ]
  },
  {
    world: "moonwood", bookNumber: 27, id: "moonwood-tales-c-27", title: "Stone and the Glassleaf Moonbeam",
    theme: "reflecting moonlight into a shadowed glassleaf garden", cast: ["stone", "fern", "pip"], canonIds: ["MOON-STONE", "MOON-FERN", "MOON-PIP"], location: "Fern's glassleaf bed between Crystal Stream and old roots during one clear moonrise",
    storyPromise: "Stone must help Fern open the glassleaf buds before moonrise passes, but his enormous shadow blocks their only beam.",
    storySpine: "Stone tries working inside the garden and shades it, then redirects reflected stream light from outside the fragile bed.",
    failedAttempt: "Moving within the root ring keeps Stone's huge body between the moon and the buds.", turningPoint: "Pip notices a silver patch of stream light reaching beneath the roots from the opposite side.",
    resolution: "Stone tilts a flat wet rock until reflected moonlight enters the bed and opens every bud.", landing: "Stone watches the glassleaf bells reflect tiny moon shapes onto his hands.",
    duplicateAudit: "Distinct from bridge courage and stream force stories: the engine is reflection geometry and Stone helping without entering a small space.",
    targetSkills: ["reflection", "scale"], sightWords: ["the", "before", "between", "until", "every", "onto"],
    pages: [
      ["Fern's glassleaf buds need one moonbeam before they close.", "Fern kneels beside closed translucent glassleaf buds under old roots as moonrise begins."],
      ["Stone offers to clear the branches shading their garden.", "Stone stands two to three times Pip's height and reaches toward fallen branches outside the bed."],
      ["His enormous shadow covers every bud while he works.", "Stone's correctly scaled body casts one large clear shadow across all closed buds."],
      ["Stone moves left but the curving roots block his reach.", "Stone shifts outside the bed and stretches carefully around roots without touching plants."],
      ["Pip spots silver stream light beneath the opposite roots.", "Pip points to a bright reflected patch from Crystal Stream under the garden's far roots."],
      ["Stone carries one flat wet rock beside the stream.", "Stone lifts one broad wet reflective rock while tiny Pip guides from a safe distance."],
      ["His first tilt sends the moonbeam above the buds.", "The reflected beam visibly lands on bark above the closed glassleaf bed."],
      ["Fern guides Stone's hands one finger-width lower.", "Fern signals a tiny downward adjustment while Stone holds the rock steadily outside the bed."],
      ["Reflected moonlight opens every glassleaf bell.", "All translucent buds open into bell shapes under one redirected silver beam."],
      ["Tiny moon shapes shine across Stone's broad hands.", "Open glassleaves cast delicate reflected moon shapes onto Stone's enormous gentle hands."],
    ]
  },
  {
    world: "moonwood", bookNumber: 28, id: "moonwood-tales-c-28", title: "Fern and the Humming Root",
    theme: "guiding a sound-copying root with spaced taps", cast: ["fern", "luna"], canonIds: ["MOON-FERN", "MOON-LUNA", "MOON-LOCAL-28-HUMMING-ROOT"], location: "Hollow Oak's front step and one empty wooden arch frame before Luna's night class",
    storyPromise: "Fern must clear Hollow Oak's step before Luna's class, but the silver root copies every calming note with another loop.",
    storySpine: "Fern sings to a note-copying root and worsens its tangle, then uses silence and spaced taps to guide one controlled curve.",
    failedAttempt: "Fern's calming phrase produces a new root loop for every note and tangles the railing.", turningPoint: "Fern notices the root becomes completely still whenever the clearing falls silent.",
    resolution: "Three spaced taps lead the root around an empty frame instead of across the step.", landing: "Luna's class enters through a stable living silver arch.",
    duplicateAudit: "Distinct from overgrowth and root-song reversals: this root has one explicit sound-copying rule solved by rhythm and silence.",
    targetSkills: ["pattern", "rule-based-magic"], sightWords: ["the", "every", "before", "whenever", "instead", "through"],
    pages: [
      ["A silver root curls across Hollow Oak's front step.", "One story-local silver root crosses the step in a single loose curve; no face or limbs."],
      ["Fern hears it hum every note the forest makes.", "Fern listens as tiny vibration rings travel from night sounds along the silver root."],
      ["She must clear the step before Luna's night class.", "Luna waits with several young owl pupils beyond the blocked but safe step."],
      ["Fern sings calmly. The root copies each note with a loop.", "Each visible sung note corresponds to one new root loop around the railing."],
      ["More singing ties three tight loops around the rail.", "Exactly three silver loops now bind the railing while Fern stops singing."],
      ["Fern notices the root rests whenever the clearing falls silent.", "In a visibly quiet clearing the root lies completely still and Fern studies it."],
      ["She taps once beside an empty wooden frame.", "Fern taps one side of a simple empty arch frame placed clear of the step."],
      ["The root follows that single vibration instead of many songs.", "The root grows one controlled curve toward the tapped frame and away from the step."],
      ["Three spaced taps guide it around the frame.", "Fern makes a third measured tap as the root completes a stable arch around the frame."],
      ["Luna's class enters beneath the living silver arch.", "Luna and young owls pass safely under the finished silver-root arch while Fern watches."],
    ]
  },
  {
    world: "moonwood", bookNumber: 29, id: "moonwood-tales-c-29", title: "Wren's One-Object Pocket",
    theme: "using a one-object spell to carry a bundled harvest", cast: ["wren", "fern"], canonIds: ["MOON-WREN", "MOON-FERN"], location: "Fern's garden path to Hollow Oak as a brief night rain approaches",
    storyPromise: "Wren must carry ten dry moonberries inside before rain, but her weightless pocket keeps only one object.",
    storySpine: "Wren loads separate berries and unknowingly ejects each previous one, then wraps the harvest into one leaf bundle that fits the spell's rule.",
    failedAttempt: "Each new berry entering the pocket pops the previous berry onto the path behind Wren.", turningPoint: "Wren reaches Hollow Oak with one berry and sees one broad leaf holding the other nine together.",
    resolution: "The tied bundle counts as one whole object and travels safely in the pocket.", landing: "Ten dry berries fill Fern's bowl while rain drums outside.",
    duplicateAudit: "Distinct from wrong and backwards spells: the spell works exactly as declared; Wren revises how she defines the carried object.",
    targetSkills: ["classification", "rule-based-magic"], sightWords: ["the", "one", "before", "inside", "only", "whole"],
    pages: [
      ["Rain threatens Fern's ten dry moonberries.", "Fern guards exactly ten pale moonberries on a garden cloth beneath approaching rain clouds."],
      ["Wren promises to carry them inside before the first drop.", "Wren opens one robe pocket beside the ten berries while Hollow Oak glows nearby."],
      ["Her pocket spell holds one object without weight.", "A clear single-object gold symbol glows above the empty pocket; no letters or pseudo-writing."],
      ["Wren drops berry after berry inside.", "Wren places another berry into the pocket while earlier berries begin appearing behind her."],
      ["Each new berry pops the last one onto the path.", "A causal sequence is clear: one entering berry and one previous berry gently popping out behind."],
      ["She reaches Hollow Oak carrying only one berry.", "Surprised Wren opens the pocket at Hollow Oak and finds exactly one berry."],
      ["One broad leaf can hold the other nine together.", "Wren sees exactly nine berries resting together on one broad leaf along her return path."],
      ["Wren places the last berry with the other nine.", "Exactly nine berries rest in a clear three-by-three group on the broad leaf while Wren places the tenth beside them; a cord lies ready around the leaf."],
      ["The single bundle slips into the weightless pocket.", "The complete tied bundle enters the pocket with nothing popping out."],
      ["Rain drums outside while ten berries fill Fern's bowl.", "Inside Hollow Oak Fern counts exactly ten dry berries in a bowl as rain shows through the window."],
    ]
  },
  {
    world: "moonwood", bookNumber: 30, id: "moonwood-tales-c-30", title: "Luna and the Wandering Constellation",
    theme: "using the real sky to restore a tangled star mobile", cast: ["luna"], canonIds: ["MOON-LUNA"], location: "Hollow Oak's round-roofed star room after a windy night",
    storyPromise: "Luna must restore the seven-star mobile before her pupils arrive, but sorting by size makes the wrong constellation.",
    storySpine: "Luna neatly orders tangled glass stars by size, then rejects that plausible pattern and aligns their shadows with the real sky.",
    failedAttempt: "The size-sorted stars form a tidy row that matches no constellation in the ceiling light.", turningPoint: "Luna opens the roof and identifies the red eastern star among three silver points.",
    resolution: "Turning each thread until its shadow matches the sky restores the seven-light owl.", landing: "The pupils trace the correct owl shape and Luna secures the window latch.",
    duplicateAudit: "Distinct from fallen star rescue and Memory Room ordering: the engine is evidence-based astronomical alignment of a model.",
    targetSkills: ["model", "constellation"], sightWords: ["the", "before", "seven", "until", "among", "after"],
    pages: [
      ["Luna finds the star-room mobile tangled after a windy night.", "Luna flies beside seven tangled coloured glass stars hanging from crossed threads."],
      ["She must restore its pattern before the young owls arrive.", "Luna studies the tangled mobile while young owl silhouettes approach outside the round door."],
      ["Luna sorts the glass stars from smallest to largest.", "Seven glass stars hang in one tidy size-ordered row under Luna's careful wing."],
      ["The neat row forms no constellation in the ceiling light.", "Seven separate reflections make a straight line rather than a recognizable shape."],
      ["She opens the round roof window and studies the true stars.", "Luna uses her wings to open the round roof aperture onto a clear night sky."],
      ["One red star hangs east of three silver points.", "The sky clearly shows one red star to the east of three close silver stars."],
      ["Luna turns each thread until its shadow matches the sky.", "Luna adjusts threads one at a time while their reflected positions approach the sky pattern."],
      ["The mobile's seven lights join into an owl shape.", "Exactly seven reflected lights now form one clear owl constellation on the ceiling."],
      ["Young owls enter and trace that shape overhead.", "Several young owls look up and trace the seven-light owl with wing tips."],
      ["Luna ties the window latch before the next wind.", "Luna secures the roof latch with her beak and wing while the restored mobile hangs still."],
    ]
  },
  {
    world: "moonwood", bookNumber: 31, id: "moonwood-tales-c-31", title: "Burrow's Round Tunnel",
    theme: "measuring a root circle to find a firm tunnel crossing", cast: ["burrow", "fern"], canonIds: ["MOON-BURROW", "MOON-FERN"], location: "the old roots between Hollow Oak and Fern's garden above a safe shallow tunnel",
    storyPromise: "Burrow must dig a short garden tunnel before planting begins, but one curving root sends him back to his own shovel.",
    storySpine: "Burrow follows a blocking root in a full circle, then measures it and finds one firm crossing beneath its deepest point.",
    failedAttempt: "Following the root's easy curve produces a circular tunnel that returns to the starting entrance.", turningPoint: "Burrow marks the root and measures the complete circle instead of treating it as a line.",
    resolution: "A checked firm gap beneath the deepest root creates a direct safe route.", landing: "Fern plants moss over both entrances while Burrow adds the hidden circle to his map.",
    duplicateAudit: "Distinct from changing-map and getting-lost stories: the map is not the cause or answer; three-dimensional root geometry is.",
    targetSkills: ["geometry", "mapping"], sightWords: ["the", "before", "beneath", "instead", "through", "both"],
    pages: [
      ["Burrow plans a short tunnel from Hollow Oak to Fern's garden.", "Burrow holds a simple line map between two visible surface landmarks with his shovel ready."],
      ["His map shows one straight line beneath the clearing.", "A simple non-letter diagram shows one straight route while Burrow begins below ground."],
      ["A thick root bends his tunnel left.", "One enormous curved root blocks the direct tunnel and Burrow turns left around it."],
      ["Burrow follows it and emerges beside his starting shovel.", "Burrow pops up beside the same shovel and entrance with comic surprise."],
      ["He marks the curved root and measures its full circle.", "Burrow uses small clay dots and a cord to record the complete underground root circle."],
      ["A narrow firm gap crosses beneath its deepest point.", "Burrow identifies one compact-soil gap directly under the root's deepest curve."],
      ["Burrow checks the soil then digs through that gap.", "Burrow presses the firm soil first and then digs a safe narrow crossing."],
      ["The new tunnel rises beneath Fern's empty potting bench.", "Burrow emerges at the intended garden endpoint beneath an empty sturdy wooden bench."],
      ["Fern plants soft moss above both safe entrances.", "Fern places moss around two clearly separate reinforced tunnel entrances."],
      ["Burrow adds the hidden root circle to his map.", "Burrow draws one circular root symbol on his map while keeping round glasses fixed."],
    ]
  },
  {
    world: "moonwood", bookNumber: 32, id: "moonwood-tales-c-32", title: "Flint's Two Shadows",
    theme: "removing a beam-splitting crystal from a lantern", cast: ["flint", "pip"], canonIds: ["MOON-FLINT", "MOON-PIP"], location: "the fern path at the safe edge of Deep Dark before a night map delivery",
    storyPromise: "Flint must test his lantern before entering Deep Dark, but every root casts two conflicting shadows.",
    storySpine: "Flint covers a panel and follows the wrong doubled shadow, then Pip finds a crystal splitting the beam beneath the handle.",
    failedAttempt: "Covering one panel does not remove the second beam, and following its darker shadow leads into a fern wall.", turningPoint: "Pip looks at the lantern rather than the path and spots the angled crystal.",
    resolution: "Flint removes and pouches the crystal so one low beam makes reliable root shadows.", landing: "Flint enters Deep Dark only after the lantern passes the second test.",
    duplicateAudit: "Distinct from lost-glow and pathfinding books: the location is known; the problem is optical instrument validation and false evidence.",
    targetSkills: ["light", "testing-tools"], sightWords: ["the", "before", "every", "beneath", "again", "into"],
    pages: [
      ["Flint tests his lantern before carrying maps through Deep Dark.", "Flint holds his stateful lit lantern low beside rolled maps at Deep Dark's edge."],
      ["Every root casts two shadows in different directions.", "Each nearby root has exactly two distinct shadows from the lantern's split beam."],
      ["He covers one lantern panel but both shadows remain.", "Flint holds the lantern by its handle beside the roots. Two shadows stretch across the path."],
      ["Flint follows the darker shadow and meets a fern wall.", "Flint safely stops nose-to-leaf at a dense harmless fern wall beside the known path."],
      ["Pip notices one bright crystal beneath the lantern handle.", "Small Pip points to one angled clear crystal caught under the lantern handle."],
      ["The crystal splits the beam through its angled sides.", "Close readable view of one beam entering the crystal and two light beams leaving it."],
      ["Flint pulls it free but drops it into the beam again.", "The removed crystal falls safely across the light and briefly recreates two beams."],
      ["He wraps the crystal inside his brown pouch.", "Flint securely wraps and closes the crystal inside one brown explorer pouch."],
      ["One clear shadow now points away from every root.", "The tested lantern produces one clean shadow per root along the open path."],
      ["Flint enters Deep Dark with the tested lantern held low.", "Flint walks along the path holding his lantern low while small Pip brushes a fern leaf from Flint’s collar."],
    ]
  },
  {
    world: "moonwood", bookNumber: 33, id: "moonwood-tales-c-33", title: "Glimmer and the Sticky Stars",
    theme: "warming a glued paper-star stack slowly from below", cast: ["glimmer", "luna"], canonIds: ["MOON-GLIMMER", "MOON-LUNA"], location: "Hollow Oak's star room beside a marked circular warming area",
    storyPromise: "Glimmer must separate Luna's paper stars before class, but direct cinnamon warmth curls the top star while the sap stays cold.",
    storySpine: "Glimmer warms a sap-glued stack directly and damages its shape, then heats a rock at a safe distance to soften every layer slowly.",
    failedAttempt: "Direct warmth curls the exposed star points without reaching the cold sap between deeper sheets.", turningPoint: "Glimmer stops, measures three tail-lengths and changes from direct air to stored warmth beneath the stack.",
    resolution: "A gently warmed rock softens each layer evenly so the stars separate intact.", landing: "The repaired paper stars turn overhead during Luna's lesson.",
    duplicateAudit: "Distinct from flame-practice stories: Glimmer applies established safe warmth to a specific material-transfer problem, with no new fire ability.",
    targetSkills: ["heat-transfer", "safety"], sightWords: ["the", "before", "while", "beneath", "each", "without"],
    pages: [
      ["Cold tree sap glues Luna's paper stars into one stack.", "Luna shows Glimmer a stiff stack of cut paper stars joined by visible amber tree sap."],
      ["Glimmer must separate them before the star room opens.", "Glimmer studies the stack beside the marked circular warming area and closed classroom door."],
      ["He blows cinnamon warmth directly across the top star.", "Glimmer uses warm breath without flame directly over the top paper star."],
      ["Its points curl inward while the deeper sap stays cold.", "Only the top star's points curl; deeper sheets remain visibly stuck by hard sap."],
      ["Glimmer stops and measures three tail-lengths from the table.", "Glimmer marks a safe three-tail-length distance on the floor and fully stops warming."],
      ["He warms one flat rock inside the marked circle.", "Glimmer gently warms one flat rock within the established safety circle; no flame."],
      ["Luna slides the warm rock beneath the paper stack.", "Luna uses owl wings and beak naturally to slide the warm flat rock beneath the stack."],
      ["Heat rises slowly and softens every layer of sap.", "Gentle warmth rises from below and the amber sap visibly softens through all layers."],
      ["Glimmer lifts each flat star without tearing a point.", "Glimmer carefully separates intact flat stars one by one with natural dragon claws."],
      ["The repaired stars turn above Luna's evening lesson.", "The complete intact paper-star mobile rotates overhead as Luna teaches and Glimmer watches."],
    ]
  },
  {
    world: "moonwood", bookNumber: 34, id: "moonwood-tales-c-34", title: "Spark's Ten-Count Hook",
    theme: "using a temporary copy spell as a mould", cast: ["spark", "luna", "fern"], canonIds: ["MOON-SPARK", "MOON-LUNA", "MOON-FERN"], location: "Hollow Oak's lowest lantern rail beside Fern's root-fibre worktable",
    storyPromise: "Spark must replace a broken lantern hook before moonrise, but every copied hook vanishes after exactly ten counts.",
    storySpine: "Spark hangs a lantern from a ten-count copy and nearly drops it, then uses the temporary shape to mould a lasting root-fibre hook.",
    failedAttempt: "The copied hook vanishes precisely at count ten while Luna catches the lantern safely.", turningPoint: "Spark accepts that repetition cannot alter the spell's duration and uses its accurate shape instead.",
    resolution: "Soft clay records the copy's shape. Fern fills the mold with root fiber and glue. Once the glue dries, Spark removes the solid hook.", landing: "The permanent hook holds while Spark counts far beyond ten.",
    duplicateAudit: "Distinct from failed spell-correction plots: the spell is never fixed; its strict time limit becomes a manufacturing tool.",
    targetSkills: ["moulding", "rule-based-magic"], sightWords: ["the", "before", "exactly", "after", "inside", "beyond"],
    pages: [
      ["Hollow Oak needs a new curved hook for its lowest lantern.", "Spark examines one broken curved hook beside Hollow Oak's lowest unlit lantern."],
      ["Spark's copy spell lasts exactly ten spoken counts.", "Spark casts one clearly temporary gold copy beside the intact matching hook; ten glow dots indicate duration."],
      ["He copies the good hook and hangs the lantern immediately.", "Spark hangs the lantern on the glowing copied hook while keeping the original nearby."],
      ["At count ten the copy vanishes and Luna catches the lantern.", "The gold hook disappears as Luna safely catches the descending lantern with natural wings and feet."],
      ["Repeating the spell cannot make the copy last longer.", "A second copied hook fades at the same tenth glow dot while Spark observes instead of loading it."],
      ["Spark presses soft clay around the next ten-count copy.", "Spark packs soft clay around a third temporary curved hook without attaching a lantern."],
      ["The shape vanishes but leaves a perfect curved mould.", "The gold copy is gone and a clean curved hollow remains in the clay."],
      ["Fern packs the mould with strong root fibre.", "Fern presses visible woven root fibre into the complete clay mould."],
      ["The fibre dries into a solid matching hook.", "A dry permanent root-fibre hook comes cleanly from the mould and matches the original curve."],
      ["Spark hangs the lantern and counts far past ten.", "The lantern remains securely hung on the permanent hook as Spark happily counts many glow dots."],
    ]
  },
  {
    world: "moonwood", bookNumber: 35, id: "moonwood-tales-c-35", title: "Pip and Stone Tune the Root Chimes",
    theme: "matching four chimes to four different touching tools", cast: ["pip", "stone", "luna"], canonIds: ["MOON-PIP", "MOON-STONE", "MOON-LUNA"], location: "Hollow Oak's four root chimes before a moonrise gathering",
    storyPromise: "Pip and Stone must tune four root chimes before Luna opens the doors, but Stone's one large pebble makes every note collide.",
    storySpine: "Stone strikes every differently sized chime with one tool and twists the smallest, then Pip matches four touches to four chimes.",
    failedAttempt: "The same large pebble produces harsh overlapping notes and twists the smallest chime on its cord.", turningPoint: "Pip tests an acorn, leaf stem, smooth stone and fingertip separately and hears four clear responses.",
    resolution: "Stone steadies the cord while Pip sequences the four matched tools from low roots upward.", landing: "One clear pattern crosses Moonwood as Luna opens the gathering doors.",
    duplicateAudit: "Distinct from loud-noise mysteries and the underground bell mechanism: this is instrument tuning through material matching and precise cooperation.",
    targetSkills: ["sound-quality", "sequence"], sightWords: ["the", "four", "before", "while", "each", "from"],
    pages: [
      ["Hollow Oak's four root chimes sound wrong before moonrise.", "Exactly four differently sized root chimes hang unevenly inside Hollow Oak."],
      ["Pip and Stone must tune them before Luna opens the doors.", "Tiny Pip and Stone at two-to-three-times his height inspect the four chimes while Luna waits outside."],
      ["Stone taps every chime with the same large pebble.", "Stone gently uses one large pebble on each of the four chimes while Pip listens."],
      ["Four harsh notes collide and the smallest chime twists.", "Four overlapping vibration patterns surround one visibly twisted but unbroken smallest chime."],
      ["Pip tests an acorn, leaf stem, smooth stone, and fingertip.", "Pip lays out exactly four tools and tests them one at a time."],
      ["Each chime answers clearly to one different touch.", "Four chimes pair visibly with acorn, leaf stem, smooth stone and Pip's fingertip."],
      ["Stone steadies the twisted chime with one careful finger.", "Huge Stone steadies the smallest chime while tiny Pip reaches up with both hands to untwist its cord."],
      ["Pip places the three matching objects beneath their chimes.", "An acorn, leaf stem and smooth stone sit beneath their three matching chimes; Pip stands beside the fourth, ready to use a fingertip."],
      ["Together they play the notes from low roots upward.", "Pip touches the smaller chimes while Stone precisely taps larger ones in an upward sequence."],
      ["Luna opens the doors as one clear pattern crosses Moonwood.", "Luna opens Hollow Oak's doors while four harmonious sound ripples travel into the moonlit forest."],
    ]
  }
].map(createBook);

export const guidedReadingWorldExpansionBooks = Object.freeze(books);
