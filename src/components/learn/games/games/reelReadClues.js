// Short semantic clues supplement pictures in silent play. They give the
// meaning of the whole word without showing its spelling or a choice.
export const reelReadClues = {
  rainbow: 'Sky colours', cupcake: 'Iced treat', football: 'Kick it', toothbrush: 'Cleans teeth',
  happy: 'All smiles', hot: 'Like a flame', helpful: 'Lends a hand', playing: 'Having fun',
  small: 'Mouse-sized', teacher: 'Leads a class', rabbit: 'Long ears', picnic: 'Outdoor meal',
  sunset: 'Day ends', quick: 'Like a flash', noisy: 'Full of sound', unpack: 'Empty a bag',
  careless: 'Takes risks', basket: 'Woven carrier', brave: 'Faces danger', reader: 'Enjoys books',
  dinosaur: 'Extinct reptile', kangaroo: 'Pouch hopper', butterfly: 'Colourful wings',
  ancient: 'From long ago', fragile: 'Breaks easily', unhappy: 'Feeling sad', reread: 'Book again',
  wonderful: 'Amazing', dislike: 'Do not enjoy', fearless: 'Never afraid'
};

// The school is constructed with required fish first. Reading that array
// directly in DOM order would reveal correct answers to keyboard and rail
// users. Slots are seeded, fixed through a miss, and reused after landing.
export function reelReadStationaryChoices(school) {
  return [...school].sort((a,b) => a.slot - b.slot).map(({id,word}) => ({id,word}));
}
