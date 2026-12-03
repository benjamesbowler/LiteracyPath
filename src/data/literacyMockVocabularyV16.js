// Each pair keeps its historical exposure family. Context supports its sense
// through actions and descriptions, without repeating a dictionary definition.
export const mockVocabularyV16 = [
  {
    ids: ['mock.v4.context.spring.l1.v11', 'mock.v4.context.spring.l2.v11'],
    entry: 'Jo pressed the spring inside her toy and watched it push the lid up as soon as she let go.',
    pair: 'In spring, Jo took her toy outside on the first warm day after a long winter. She pressed the spring inside the toy and watched it push the lid up as soon as she let go.',
    labels: ['a part that pushes back when pressed', 'the season that follows winter', 'a place where water comes out of the ground', 'a quick jump into the air'],
    ordered: ['c1', 'c0'],
    clues: ['It pushes up the lid when Jo lets go.', 'The warm day after a long winter signals a new season.'],
    alternatives: ['No water flows out of the toy or the ground.', 'The passage describes a toy part moving the lid. It does not name someone jumping.'],
  },
  {
    ids: ['mock.v4.context.ring.l1.v11', 'mock.v4.context.ring.l2.v11'],
    entry: 'Before she put on her gloves, May slipped her ring off and saw a pale line around her finger.',
    pair: 'Before she put on her gloves, May slipped off her ring and saw a pale line around her finger. At the ring of the phone, she stopped and went to answer it.',
    labels: ['a band worn on a finger', 'the sound of a phone', 'a circle of people standing together', 'a mark left on a finger'],
    ordered: ['c0', 'c1'],
    clues: ['May takes it off before putting on gloves, leaving a line on her finger.', 'May hears the phone and goes to answer it.'],
    alternatives: ['No group stands in a circle.', 'The pale mark stays after May takes the ring off, so the mark and the ring are different.'],
  },
  {
    ids: ['mock.v8.vocabulary.context.chest.b3.v11', 'mock.v8.vocabulary.context.chest.b5.v11'],
    entry: 'Grandpa opened the old chest at the foot of his bed and took out a blanket.',
    pair: 'After carrying bags upstairs, Grandpa sat down and felt his heart thump in his chest. Then he opened the old chest at the foot of his bed and took out a blanket.',
    labels: ['a box for keeping things', 'the front part of the upper body', 'a shelf for folded clothes', 'a cover for the bed'],
    ordered: ['c1', 'c0'],
    clues: ['Grandpa opens it and takes out a blanket.', 'Grandpa feels his heartbeat there after climbing the stairs.'],
    alternatives: ['Grandpa opens something he can store a blanket inside.', 'The blanket comes out of the chest, so it is a different thing.'],
  },
  {
    ids: ['mock.v8.vocabulary.context.date.b3.v11', 'mock.v8.vocabulary.context.date.b5.v11'],
    entry: 'Lena checked the date on the card, then drew a star in a square on the calendar.',
    pair: 'Lena checked the date on the card, then drew a star in a square on the calendar. At the party, she found a date on her plate and took a bite.',
    labels: ['a particular day on a calendar', 'a sweet fruit', 'the time shown on a clock', 'a star drawn on a page'],
    ordered: ['c0', 'c1'],
    clues: ['Lena marks a square on the calendar after looking at it.', 'Lena takes a bite of it.'],
    alternatives: ['Lena marks a calendar square. The clue is about a day, so a clock cannot show it.', 'Lena draws the star to mark the date. The star is a reminder, not the date itself.'],
  },
  {
    ids: ['mock.v8.vocabulary.context.patch.b3.v11', 'mock.v8.vocabulary.context.patch.b5.v11'],
    entry: 'After I fell, Mom sewed a bright patch on my jeans, and you could no longer see my knee through them.',
    pair: 'We picked carrots from a patch behind the house. When I fell beside the garden, Mom sewed a bright patch on my jeans so you could no longer see my knee.',
    labels: ['a piece of material that covers a hole', 'a small area of ground', 'a pocket used to carry things', 'a tear in a piece of clothing'],
    ordered: ['c1', 'c0'],
    clues: ['Mom sews it on and the knee no longer shows through the jeans.', 'Carrots grow there behind the house.'],
    alternatives: ['Mom is closing a hole, and the passage gives no reason to store something there.', 'The tear is what the patch covers. The tear was already there when Mom started sewing.'],
  },
  {
    ids: ['mock.v8.vocabulary.context.pitch.b3.v11', 'mock.v8.vocabulary.context.pitch.b5.v11'],
    entry: 'Maya waited for the pitch, then swung her bat as the ball came toward her.',
    pair: 'Maya waited for the pitch, then swung her bat as the ball came toward her. Later she tried to match the pitch of the high note her brother played.',
    labels: ['a throw of the ball in a game', 'how high or low a sound is', 'the place where the batter stands', 'a swing with the bat'],
    ordered: ['c0', 'c1'],
    clues: ['The ball comes toward Maya after the pitch. She swings to hit it.', 'Maya tries to match a high note.'],
    alternatives: ['Maya waits for the ball to move. There is no clue that pitch names a place.', 'Maya swings after the pitch. The passage describes two separate actions.'],
  },
];

export function mockVocabularyV16AudioPath(row, part) {
  return `/audio/production/en-US/mock-v16/${row.ids[0].split('.').at(-3)}-${part}.mp3`;
}

export function mockVocabularyV16AudioRequests() {
  return mockVocabularyV16.flatMap(row => [
    ['entry', row.entry],
    ['pair', row.pair],
    ...row.labels.map((label, index) => [`c${index}`, label]),
  ].map(([part, text]) => ({
    role: part === 'entry' || part === 'pair' ? 'passage' : 'choice',
    text,
    path: mockVocabularyV16AudioPath(row, part),
  })));
}
