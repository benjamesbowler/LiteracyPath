// Use the sentence and the actual carriage. Repeated words can occupy any
// interchangeable instance, so compare the text rather than the car number.
export function carriageFeedback(words, slot, selected) {
  const first = words[0], previous = words[slot-1];
  if (slot === 0) {
    if (first === "I" && words[1] === "can") return "Who can "+words.slice(2).join(" ")+"? Start with I.";
    if (first === "The" || first === "A") return "Start with "+first+". It goes before "+words[1]+".";
    if (/^(I|We|He|She|They|You)$/u.test(first)) return "Who is the sentence about? Start with "+first+".";
    return selected+" comes later. Find the capital at the start.";
  }
  if (previous === "can") return "What can they do? Find the action after can.";
  if (/^(a|an|the)$/iu.test(previous)) return "Read from “"+previous+"”. What goes with it?";
  return "“"+selected+"” comes later. Read on from “"+previous+"”.";
}
