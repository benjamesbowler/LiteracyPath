import { gameRandom } from "../../../../utils/gameReplay.js";
import { hfwOptions, shuffled } from "../../../../utils/recognitionPractice.js";

// Derive a stable plank arrangement from the actual saved route. Rescue has
// its own vocabulary, so filter against that route, not the Pop word list.
export function rescueChoices(task, rounds, index) {
  const pool = [...new Set(rounds.flatMap(item => item.choices))];
  const random = gameRandom(`bridge:${index}:${rounds.map(item => item.word).join(",")}`);
  const word = task.word;
  const safe = hfwOptions(word, pool, random, pool.length).filter(choice => choice !== word);
  const preferStart = Math.floor(index / 6) % 2 === 0;
  const rank = candidate => {
    if (candidate.length !== word.length) return 5 + Math.abs(candidate.length - word.length);
    const changes = [...word].filter((letter, i) => letter !== candidate[i]).length;
    if (changes === 1) {
      const position = preferStart ? 0 : word.length - 1;
      return candidate[position] !== word[position] ? 0 : 1;
    }
    return candidate[0] === word[0] || candidate.at(-1) === word.at(-1) ? 2 : 3;
  };
  const mill = ["bug", "bun", "big"];
  const priority = choice => mill.includes(word) && mill.includes(choice) ? -1 : rank(choice);
  safe.sort((a, b) => priority(a) - priority(b));
  return shuffled([word, ...safe.slice(0, 2)], random);
}

export function plankContrast(target, response) {
  if (response.length !== target.length) return "Check how many letters.";
  if (response[0] !== target[0]) return "Compare the first letters.";
  if (response.at(-1) !== target.at(-1)) return "Compare the last letters.";
  return "Look in the middle.";
}
