const recallCues = {
  monday: 'Listen to my example. Then say it with me.',
  tuesday: 'Say it together. Now try without my voice.',
  wednesday: 'Think first. Take turns saying it to a partner.',
  thursday: 'Say it quietly to yourself. Then tell a partner.',
  friday: 'Try it on your own. Then share an example.'
};

export function dailyTeachingCue(day) {
  return recallCues[day] || recallCues.monday;
}

export function dailyTeachingObjective(day, focus, review) {
  if (day === 'friday') return 'Weekly review · Sounds, words and sentences';
  if (!focus) return review;
  return ['wednesday', 'thursday'].includes(day)
    ? `Read the sight words · ${focus}`
    : `Read and write · ${focus}`;
}

export function pictureRetry(target, choice) {
  const word = String(target);
  const selected = String(choice);
  if (word === selected) return '';
  let common = 0;
  while (common < word.length && word[common] === selected[common]) common++;
  if (!common) return `You chose “${selected}”. Name the picture. Compare the first letter of each word.`;
  if (common === Math.min(word.length, selected.length)) {
    return `You chose “${selected}”. Read to the end. Which word names the picture?`;
  }
  return `You chose “${selected}”. Look just after “${word.slice(0, common)}”. Read both words aloud.`;
}
