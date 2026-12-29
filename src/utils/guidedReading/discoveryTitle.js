// Current titles are unique. Only older, renamed editions need their original
// topic qualifier when a saved selection supplies the former title.
const priorTopics = new Map([
  ["gr-a-28",{"title":"Colors","topic":"Colors outside"}],
  ["gr-a-29",{"title":"My Body","topic":"Hands at work"}],
  ["gr-b-34",{"title":"Day and Night","topic":"Follow the red dot"}],
  ["gr-c-37",{"title":"Water","topic":"Ice, liquid and vapor"}],
  ["gr-c-39",{"title":"Shapes","topic":"Roofs and signs"}],
  ["gr-d-45",{"title":"Space","topic":"Earth and its neighbors"}],
  ["first-facts-a-06-baby-animals",{"title":"Baby Animals","topic":"Parents and young"}],
  ["first-facts-a-14-hot-and-cold",{"title":"Hot and Cold","topic":"Feeling temperature"}],
  ["first-facts-a-19-day-and-night",{"title":"Day and Night","topic":"A day at home"}],
  ["first-facts-a-22-staying-healthy",{"title":"Healthy Habits","topic":"Food, play and rest"}],
  ["first-facts-a-23-my-body",{"title":"My Body","topic":"Balance and protection"}],
  ["level-c-nonfiction-04-the-moon",{"title":"The Moon","topic":"Rocks and craters"}]
]);

export function discoveryTitle(book) {
  const prior = priorTopics.get(book?.id);
  return prior && prior.title === book?.title ? `${book.title} · ${prior.topic}` : book?.title || "";
}
