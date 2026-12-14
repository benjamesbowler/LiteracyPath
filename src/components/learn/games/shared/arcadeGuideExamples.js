// Illustration only. These fixed stories never consume a live prompt, choice,
// response or save. Recorded instructions stay with their original games.
const action = (caption, touch, keys, point, marked = []) => ({ caption, touch, keys, point, marked });
const tab = (caption, touch, point, marked) => action(caption, touch, 'Tab → Enter', point, marked);
const sounds = ['c', 'a', 't'];
const lanes = ['sun', 'fish', 'cat'];
const build = 'Choose a piece, then tap the island to build.';
const kits = 'Open Word kits. Hear the picture word and choose its sounds.';
function story(kind, target, pieces, frames, options = {}) {
  return { kind, target, pieces, frames, ...options, steps: frames.map(frame => frame.caption) };
}

export const ARCADE_GUIDE_EXAMPLES = Object.freeze({
  'tower-tumble': story('jump', 'cat', sounds, [
    action('Climb the ladder to the c brick.', 'Hold up', '↑', 0),
    action('Jump onto the platform by c.', 'Jump', 'Space', 0),
    action('Smash c, then find and smash a and t.', 'Smash', 'E', 2, [0, 1, 2])
  ], { instruction: 'Pick letters in order to build each word.' }),
  'rally-pals': story('aim', 'sun', ['m', 's', 't'], [
    action('Sun starts with s. Aim at the middle court.', 'Tap s', '2', 1),
    action('Serve the ball towards s.', 'Serve', 'Space', 1, [1]),
    action('Move to the ball. Swing to return it.', 'Move + Swing', 'Arrows + Space', 1, [1])
  ], { instruction: 'Follow the sound.' }),
  'burrow-builders': story('place', 'Your island', ['Wood', 'Stone', 'Bridge'], [
    tab('Choose a wooden block.', 'Tap Wood', 0),
    action('Tap a spot to build. Use Undo to try again.', 'Tap island', 'Arrows + E', 0, [0]),
    tab(kits, 'Word kits', null, [0])
  ], { instruction: build }),
  'drum-trail': story('choose', 'rabbit', ['1 drum', '2 drums', '3 drums'], [
    action('Listen to the whole word, rabbit.', 'Hear', 'Tab → Enter', null),
    action('Clap twice as you say rab-bit.', 'Find 2 drums', 'Tab', 1),
    tab('Cross on two drums, one for each part.', 'Tap 2 drums', 1, [1])
  ], { frameMilliseconds: 1900, instruction: 'Listen to the word. Choose the crossing with that many syllables.' }),
  'lantern-lagoon': story('choose', 'The rabbit is sleeping.', ['jumping', 'sleeping', 'eating'], [
    action('Read the sentence. What is the rabbit doing?', 'Look at scenes', 'Tab', null),
    action('Find the rabbit with its eyes shut.', 'Find the scene', 'Tab', 1),
    tab('Light the scene with the sleeping rabbit.', 'Tap scene', 1, [1])
  ], { frameMilliseconds: 2200, instruction: 'Read or listen to the sentence. Light the matching scene.' }),
  'rocket-run': story('steer', 's', lanes, [
    action('Look for a word that starts with s.', 'Find a lane', '← or →', null),
    action('Sun starts with s. Steer to the left.', 'Swipe left', '←', 0),
    action('Stay in that lane to catch sun.', 'Stay left', 'Release', 0, [0])
  ]),
  'letter-leap': story('jump', 'cat', sounds, [
    action('Run under c, the first sound in cat.', 'Move', '← or →', 0),
    action('Jump up through c.', 'Jump', 'Space', 0, [0]),
    action('Jump through a, then t to finish cat.', 'Jump again', 'Space', 2, [0, 1, 2])
  ]),
  'word-climb': story('climb', 's', ['cat', 'sun', 'fish'], [
    action('Climb until you see a row of words.', 'Hold up', '↑', null),
    action('Find sun. It starts with s.', 'Find the ledge', '← or →', 1),
    action('Jump onto the sun ledge.', 'Tap sun', 'Space', 1, [1])
  ], { instruction: 'Climb up, then jump to a word that starts with the sound.' }),
  'sound-racer': story('steer', 's', lanes, [
    action('Look for a gate with a word starting with s.', 'Find a gate', '← or →', null),
    action('Sun starts with s. Steer to the left.', 'Swipe left', '←', 0),
    action('Drive through the sun gate for a boost.', 'Stay left', 'Release', 0, [0])
  ]),
  'word-bridge': story('place', 'cat', sounds, [
    action('Go to c and pick it up.', 'Pick up', 'Space', 0),
    action('Carry c to the first gap. Put it down.', 'Drop', 'Space', 0, [0]),
    action('Place a and t to finish the bridge.', 'Pick + drop', 'Space', 2, [0, 1, 2])
  ]),
  'sound-beat': story('beat', 'cat', sounds, [
    action('Tap the lit pad as c reaches the line.', 'Tap lit pad', 'Space', 0, [0]),
    action('Tap as a reaches the line.', 'Tap lit pad', 'Space', 1, [0, 1]),
    action('Tap on t. The sounds blend into cat.', 'Tap lit pad', 'Space', 2, [0, 1, 2])
  ], { instruction: 'Tap each sound on the beat, then blend it into the word.' }),
  'rhyme-pop': story('aim', 'cat', ['hat', 'sun', 'bat'], [
    action('Cat and hat rhyme. Aim at hat.', 'Aim left', '← or →', 0),
    action('Fire when the path to hat is clear.', 'Fire', 'Space', 0, [0]),
    action('Bat rhymes too. Aim and fire again.', 'Aim + Fire', '→ then Space', 2, [0, 2])
  ]),
  'sound-safari': story('catch', 'cat', sounds, [
    action('Move the net close to c.', 'Move', 'Arrows', 0),
    action('Catch c when it is in reach.', 'Catch', 'Space', 0, [0]),
    action('Catch a, then t to make cat.', 'Catch again', 'Space', 2, [0, 1, 2])
  ]),
  'reel-read': story('catch', 'sunshine', ['sun', 'fish', 'shine'], [
    action('Steer the boat over sun, the first part.', 'Steer left', '←', 0),
    action('Cast, then hold to reel in sun.', 'Cast + hold', 'Hold Space', 0, [0]),
    action('Move to shine. Reel it in to make sunshine.', 'Cast + hold', 'Hold Space', 2, [0, 2])
  ]),
  'star-gallery': story('catch', 'I ___ a cat.', ['see', 'blue', 'on'], [
    action('Read the sentence. Which word fits the gap?', 'Look at trees', 'Arrows', null),
    action('Drive up to the tree marked see.', 'Drive', 'Arrows', 0),
    action('Cut the tree. Now it reads “I see a cat.”', 'Cut', 'Space', 0, [0])
  ]),
  'sentence-express': story('choose', 'The cat sat.', ['The', 'cat', 'sat.'], [
    tab('Start with The. It has a capital letter.', 'Tap The', 0, [0]),
    tab('Join cat, then sat. Read the whole train.', 'Tap each car', 2, [0, 1, 2]),
    tab('Press Send the train! to set off.', 'Send the train!', null, [0, 1, 2])
  ]),
  'grammar-grind': story('steer', 'cat', sounds, [
    action('Skate towards the first sound, c.', 'Steer', 'Arrows', 0),
    action('Collect c, then a, then t.', 'Steer', 'Arrows', 2, [0, 1, 2]),
    action('Read cat and skate through its gate.', 'Steer to cat', 'Arrows', null, [0, 1, 2])
  ], { instruction: 'Skate through each sound part in order to build the word.' }),
  soundkeys: story('choose', 'cat', sounds, [
    action('Play c, the first sound in cat.', 'Tap c', 'C', 0, [0]),
    action('Play a next.', 'Tap a', 'A', 1, [0, 1]),
    action('Play t. Read the word you built, cat.', 'Tap t', 'T', 2, [0, 1, 2])
  ], { instruction: 'Press the sound keys in order to build the word.' })
});

export function arcadeGuideForGame(game, { difficulty } = {}) {
  const example = ARCADE_GUIDE_EXAMPLES[game?.id];
  if (!example) return null;
  if (game.id === 'burrow-builders' && difficulty === 'hard') {
    const plan = 'Open Word kits. Read the plan and choose from three marked places.';
    return story(example.kind, example.target, example.pieces, [
      ...example.frames.slice(0, 2), tab(plan, 'Word kits', null, [0])
    ], { instruction: build });
  }
  return { ...example, instruction: example.instruction || game.description };
}
