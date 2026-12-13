// Each daily language turn follows its own shared picture. With no new line,
// use the recorded caption verbatim. Additional lines are spoken by the adult,
// never sent to the caption audio resolver. Friday's extra uses Thursday's art.
const gap = (answer, line) => ({ answer, line });
const order = (draft, phrase, repair) => ({ draft, phrase, repair });
const week = (monday, tuesday, wednesday, thursday, friday, extra) =>
  ({ monday, tuesday, wednesday, thursday, friday, extra });

export const PRESENT_GRAMMAR = {
  1: week(
    gap('has'),
    gap('a'),
    order('Count ships the on the map.', 'the ships', 'Count what? Say the two words for the boats together.'),
    gap('are', 'The rays are yellow.'),
    gap('is'),
    gap('have', 'How many rays does the sun have?')
  ),
  2: week(
    gap('are', 'The heel and the toe are grey.'),
    gap('is'),
    order('Point to the toe grey.', 'grey toe', 'Say the colour before the part of the sock.'),
    gap('a', 'Can you find a red cross?'),
    gap('have', 'Does the sock have a grey toe?'),
    gap('has', 'This map has one ship.')
  ),
  3: week(
    gap('has'),
    gap('an', 'Can you see an open doorway?'),
    order('Trace round roof the.', 'the round roof', 'Put “the” before the shape and the part you trace.'),
    gap('have', 'Does this sock have a grey heel?'),
    gap('are', 'The walls are made of snow blocks.'),
    gap('is', 'The top of the sock is white.')
  ),
  4: week(
    gap('are', 'The ears are brown.'),
    order('The dog sitting is down.', 'is sitting', 'Say the little helping word before the action.'),
    gap('have', 'How many ears does the dog have?'),
    gap('an', 'This is an igloo.'),
    gap('has'),
    gap('is', 'The roof of the igloo is curved.')
  ),
  5: week(
    gap('has'),
    gap('are'),
    gap('a'),
    order('This dog has a chest white.', 'white chest', 'Tell the colour before you name the body part.'),
    gap('is'),
    gap('have', 'Both ears have brown fur.')
  ),
  6: week(
    gap('are', 'The feathers are brown.'),
    gap('has'),
    gap('an', 'Point to an eye.'),
    gap('have', 'Does this log have a round end?'),
    order('The red comb above is the eyes.', 'is above', 'Name the comb. Say the linking word before you tell where it is.'),
    gap('is', 'The end of the log is round.')
  ),
  7: week(
    gap('is'),
    gap('are', 'The shade and the base are green.'),
    order('Trace the lamp wide shade.', 'wide lamp shade', 'Say the size before the two words for the part you trace.'),
    gap('a'),
    gap('have', 'Does the lamp have a round base?'),
    gap('has')
  ),
  8: week(
    gap('is'),
    gap('has'),
    gap('a'),
    gap('have', 'Does this lamp have a wide shade?'),
    order('The spider from hangs a thread.', 'hangs from', 'What does the spider do? Put the action before the place.'),
    gap('are', 'The shade and the base are parts of the lamp.')
  ),
  9: week(
    gap('an', 'Can you see an orange umbrella?'),
    order('The handle at curves the bottom.', 'curves at', 'What does the handle do? Say that before you tell where.'),
    gap('have', 'Does the umbrella have a curved handle?'),
    gap('are', 'The threads are part of the web.'),
    gap('is'),
    gap('has', 'This web has a spider below it.')
  ),
  10: week(
    gap('has'),
    gap('have', 'How many horns does the goat have?'),
    order("Count hooves the goat's.", "the goat's hooves", 'Whose hooves? Say who they belong to before you name them.'),
    gap('an', 'Point to an open umbrella.'),
    gap('are'),
    gap('is', 'The handle is brown.')
  ),
  11: week(
    gap('is'),
    gap('have', 'Does the box have corners?'),
    order('Trace the edge the of lid.', 'of the lid', 'Which edge? Listen for the words after “edge”.'),
    gap('a'),
    gap('has', 'The box has tape on top.'),
    gap('are', 'The horns are brown.')
  ),
  12: week(
    gap('an', 'Look at an orange vest.'),
    gap('has'),
    gap('have', 'How many stripes does the vest have?'),
    order('This box has a top flat.', 'flat top', 'Tell the shape before you name the part of the box.'),
    gap('are'),
    gap('is', 'The box is closed.')
  ),
  13: week(
    gap('has'),
    gap('is'),
    order('Trace the handle curved.', 'curved handle', 'Which word describes the handle? Say that word first.'),
    gap('an', 'Find the stripes on an orange vest.'),
    gap('have', 'Does this jug have a spout?'),
    gap('are', 'The stripes are grey.')
  ),
  14: week(
    gap('a'),
    order('The boy jumping is.', 'is jumping', 'Listen for the little word that helps us say the action.'),
    gap('have', 'Does the boy have his hands up?'),
    gap('has'),
    gap('are'),
    gap('is', 'The heel of the sock is grey.')
  ),
  15: week(
    gap('an', 'I can see an armchair.'),
    gap('has'),
    gap('are', 'Two buttons are on the back.'),
    order('The green shade above is the base.', 'is above', 'Say what we see, then link it to the place.'),
    gap('is'),
    gap('have', 'The base and shade have the same colour.')
  ),
  16: week(
    gap('has'),
    gap('is'),
    gap('an', 'Point to an ear.'),
    gap('are', 'The two lights are yellow.'),
    order('The boy is at sitting a table.', 'sitting at', 'What is the boy doing? Say the action before the place.'),
    gap('have', 'The two lights have the same colour.')
  ),
  17: week(
    gap('is'),
    order('The pig has a tail curly.', 'curly tail', 'Say the word for the shape before you name the body part.'),
    gap('an', 'Show me an ear.'),
    gap('have', 'Does this chair have four legs?'),
    gap('has'),
    gap('are', 'The legs of the chair are short.')
  ),
  18: week(
    gap('have', 'How many handles does the pot have?'),
    gap('is'),
    gap('a', 'The pot has a round lid.'),
    order('This pig has two eyes black.', 'black eyes', 'Say how many, then the colour, then the body part.'),
    gap('are'),
    gap('has', 'The pig has a round snout.')
  ),
  19: week(
    gap('a'),
    order('The cat under is the table.', 'is under', 'Name the cat. Listen for the little word before the place.'),
    gap('have', 'The cat and the table both have legs.'),
    gap('are', 'The ears are pink.'),
    gap('is'),
    gap('has')
  ),
  20: week(
    gap('an', 'I see an elephant.'),
    order('The trunk up curves.', 'curves up', 'Say the action first. Which way does the trunk go?'),
    gap('are', 'The ears are on the sides of the head.'),
    gap('has'),
    gap('have'),
    gap('is', 'The knob is on the lid.')
  ),
  21: week(
    gap('is'),
    gap('are', 'The spokes are inside the rim.'),
    order('Trace round rim the.', 'the round rim', 'Say the little word first, then the shape and the part.'),
    gap('an', 'Can you find an elephant with its trunk up?'),
    gap('has', 'The wheel has a round rim.'),
    gap('have', 'Does the elephant have a trunk?')
  ),
  22: week(
    gap('has'),
    gap('is'),
    gap('a'),
    gap('have', 'Does this net have a brown hoop?'),
    order('The brush is the beside pink paint.', 'beside the pink paint', 'Say the word for where the brush is before you name the paint.'),
    gap('are', 'The holes are inside the hoop.')
  ),
  23: week(
    gap('a'),
    order('The girl is into singing a microphone.', 'singing into', 'Say the action before you tell where her voice goes.'),
    gap('have', 'What does the girl have in her hand?'),
    gap('are', 'The tail and the flipper are blue.'),
    gap('has'),
    gap('is', 'Water is spraying above the whale.')
  ),
  24: week(
    gap('is'),
    gap('a'),
    gap('are', 'Three buttons are on the dress.'),
    order('This tap over curves the sink.', 'curves over', 'What does the tap do? Say that before you tell where.'),
    gap('have', 'The buttons and collar have the same colour.'),
    gap('has', 'The sink has a silver tap.')
  ),
  25: week(
    gap('are', 'The sleeves are short.'),
    gap('is'),
    gap('a', 'Sit like a dog.'),
    gap('has'),
    order('The boy holds up hand one.', 'one hand', 'Say how many before you name the body part.'),
    gap('have', 'How many arms does this chair have?')
  ),
  26: week(
    gap('is'),
    gap('an', 'The child is holding an open book.'),
    order('Pretend to a open book.', 'open a book', 'What will you do? Say the action before the thing you use.'),
    gap('has', 'The ring has a blue stone.'),
    gap('are', 'The trousers are blue.'),
    gap('have', 'Does the ring have a blue stone?')
  ),
  27: week(
    order('This red loop above is the bell.', 'is above', 'Name the loop. Then link it to the place.'),
    gap('is'),
    gap('have', 'Does the snake have spots?'),
    gap('are', 'The legs are short.'),
    gap('a'),
    gap('has', 'The pig has a curly tail.')
  )
};
