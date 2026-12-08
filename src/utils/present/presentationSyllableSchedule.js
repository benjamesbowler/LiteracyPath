import { PRESENT_SYLLABLE_WORDS } from "../../data/presentSyllableWords.js";
import { PRESENT_VOCABULARY } from "../../data/presentVocabulary.js";

const BEAT_COUNTS = [1, 2, 3];
const REVIEW_BEAT_COUNTS = [2, 3, 1, 3];
const activityDays = ["monday", "wednesday"];

function rotate(items, offset) {
  const start = offset % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}

function buildSyllableSchedule() {
  const practiceByWeek = new Map();
  const practised = new Set();
  const retrieved = new Set();
  const firstVocabularyWeek = new Map();
  for (const [number, vocabulary] of Object.entries(PRESENT_VOCABULARY)) {
    for (const { word } of vocabulary) {
      if (!firstVocabularyWeek.has(word)) firstVocabularyWeek.set(word, Number(number));
    }
  }

  const activities = new Map();
  for (const [number, vocabulary] of Object.entries(PRESENT_VOCABULARY)) {
    const week = Number(number);
    const focus = new Set(vocabulary.map(item => item.word));
    const fresh = [];
    activityDays.forEach((day, index) => {
      let review;
      if (week > 1) {
        const lastWeek = index === 0 || week === 2;
        const preferredWeek = Math.max(1, week - (2 + week % 4));
        const sources = lastWeek ? [week - 1]
          : [...practiceByWeek.keys()].filter(source => source < week - 1)
            .sort((left, right) => Math.abs(left - preferredWeek) - Math.abs(right - preferredWeek));
        const eligible = sources.flatMap(source => rotate(practiceByWeek.get(source), week + index)
          .filter(item => !retrieved.has(item.word)).map(item => ({ ...item, reviewCycle: source })));
        const preferredBeats = REVIEW_BEAT_COUNTS[(week * 2 + index) % REVIEW_BEAT_COUNTS.length];
        const example = eligible.find(item => item.beats === preferredBeats) || eligible[0];
        if (!example) throw new Error(`Missing syllable retrieval for Cycle ${week}, ${day}`);
        review = { ...example, roundRole: lastWeek ? "last-week" : "earlier-review" };
        retrieved.add(review.word);
      }

      const beatCounts = rotate(BEAT_COUNTS, week + index).filter(beats => beats !== review?.beats);
      const rounds = beatCounts.map(beats => {
        const eligible = PRESENT_SYLLABLE_WORDS.filter(item => item.beats === beats && !practised.has(item.word)
          && (firstVocabularyWeek.get(item.word) || 1) <= week);
        const example = eligible.find(item => focus.has(item.word)) || eligible[0];
        if (!example) throw new Error(`Missing new ${beats}-beat word for Cycle ${week}, ${day}`);
        practised.add(example.word);
        const item = { ...example, reviewCycle: null, roundRole: week === 1 ? "starter-practice" : "weekly-practice" };
        fresh.push(item);
        return item;
      });
      if (review) rounds.push(review);
      activities.set(`${week}:${day}`, rounds);
    });
    practiceByWeek.set(week, fresh);
  }
  return activities;
}

const syllableSchedule = buildSyllableSchedule();

export function presentSyllableRounds(cycleNumber, day) {
  return syllableSchedule.get(`${cycleNumber}:${day}`) || [];
}
