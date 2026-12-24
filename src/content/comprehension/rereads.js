// An oral discussion is deliberately separate from the recorded four-choice task.
// Evidence uses zero-based indices into the approved, narrated manuscript.
const invitations = {
  'muddy-pot-lid': [
    ['If Muddy tries another pot, which lid would you take along? Why?', [2,3,4,5]],
    ['Could a lid sit on a pot and still let steam out? Show me how.', [0,2,3]],
    ['What would you check before you put a lid away with a pot?', [3,5]],
  ],
  'muddy-gate': [
    ['Would pushing harder have helped Muddy? Show me what was in the way.', [1,2,4]],
    ['What might happen if the stone rolled back? Explain your guess.', [2,3,4]],
    ['How could you test the gate without holding it?', [4,5]],
  ],
  'muddy-bench-picnic': [
    ['Why does Muddy wait to open the lunch box?', [0,1,2,3]],
    ['Where might the rain have fallen if there were no roof?', [0,1,2]],
    ['What could Muddy see from the new seat? Tell it as Muddy.', [4,5]],
  ],
  'muddy-cone-stack': [
    ['Where would you put stones for the second cone? Why there?', [2,3,4]],
    ['Why might pulling one stone away spoil the game?', [1,2,3]],
    ['How can the same piece of paper be a cone and a mountain?', [0,5]],
  ],
  'muddy-cardboard-tube': [
    ['Did the toy have to move? What makes you think so?', [2,3,4,5]],
    ['What would you see if you turned the tube round before peeling the paper?', [2,4]],
    ['How could Muddy make the toy disappear again without touching it?', [2,3,4,5]],
  ],
  'muddy-ten-eggs': [
    ['Would a box with three more spaces have held all the eggs? Show how you know.', [0,1,4]],
    ['What might happen if Muddy tried to put two eggs in each space?', [2,3,5]],
    ['If the second box also had six spaces, how many would be empty? Show me.', [1,4,5]],
  ],
  'muddy-ring': [
    ['Where would the bell hang if the string were shorter?', [1,2,3]],
    ['What might happen if Muddy let go before tying the string?', [1,2,3]],
    ['Could the word ring mean two things in this story? Show me both.', [0,1,5]],
  ],
  'muddy-mat': [
    ['What might the roof of the hut have kept off the mat?', [1,2,4]],
    ['Would Muddy still have moved on a cold day? Tell me why.', [0,1,4,5]],
    ['What do you think Muddy was looking for on the way across the yard?', [0,1,3,4,5]],
  ],
};

export function rereadInvitation(passage, turn) {
  const set = invitations[passage.sourcePassageId || passage.id];
  if (!set || !Number.isSafeInteger(turn) || turn < 0) return null;
  const [prompt, indices] = set[turn % set.length];
  return { prompt, evidence: indices.map(i => passage.sentences[i]), scored: false };
}

const dailyPurpose = {
  monday: 'Pause at the title. What might happen? Check the prediction at the end.',
  tuesday: 'Ask a child to point to the words that gave them a clue.',
  wednesday: 'Cover the story. Tell the first event, the change and the ending in order.',
  thursday: 'What made things change? Read the line that helped you decide.',
  friday: 'Hide the choices. Have a partner retell the story, then check one detail together.',
};
const links = {
  1: 'What could happen between the mat and the leaf? Act out your idea.',
  2: 'What might be under a mat that tips? Show how you could make it lie flat.',
  5: 'Think back to the mat that tipped. Why might Muddy try it again now?',
  22: 'What could Muddy do with the pink cup now that the water has gone down?',
  23: 'Remember the string and the branch. Next time we will listen for another sound.',
  24: 'Remember how Muddy hung the bell. Why wait to pull the string today?',
  27: 'Where could Clucky have been when the apple rolled away? Tell the ending in her voice.',
};
export function shortReadingPurpose(passage, day) {
  const cycle = passage.cycleNumber;
  // Both spellings have been taught by Wednesday. These model lines are
  // separate from the story so they never receive a story highlight or cue.
  const transfer = {
    18: 'Read two new lines together. “Snow on my boat! Will it still float?”',
    19: 'Read two new lines together. “A dot of glue. A moon in my sky.”',
  };
  const variation = day === 'wednesday' ? transfer[cycle] : day === 'thursday' ? links[cycle] : '';
  return variation || dailyPurpose[day] || dailyPurpose.monday;
}
