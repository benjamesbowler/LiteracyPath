import test from "node:test";
import assert from "node:assert/strict";
import { buildDailyMission, loadMissionState, rememberDailySuggestions } from "../../src/utils/dailyMission.js";
import { GUIDED_READING_BOOK_INDEX } from "../../src/data/generated/guidedReadingBookIndex.generated.js";
import { GAME_LIST, gameMenuGroup } from "../../src/data/learnGamesData.js";
import { emptyElQuestProgress } from "../../src/utils/adventureMapProgress.js";
import { filterSample, setSampleContentScope } from "../../src/policy/freeTierContent.js";

function withMission(t) {
  const scope = "mission-review";
  const previous = globalThis.window;
  const storage = new Map();
  const set = (key,value) => storage.set(key, JSON.stringify(value));
  globalThis.window = {localStorage:{getItem:key => storage.get(key) ?? null, setItem:(key,value)=>storage.set(key,value)}};
  t.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
    setSampleContentScope(false);
  });
  const update = (count, targetWord, mechanicId = "sceneHunt") => {
    const progress = emptyElQuestProgress();
    for(let i=1;i<=count;i++) progress.cycles["cycle-"+i] = {stars:1};
    if(targetWord) Object.assign(progress.cycles["cycle-"+count], {lastPlayedAt:"2026-12-12",lastCheck:{
      questionRecords:[{targetWord,responseStatus:"incorrect",mechanicId}]}});
    set("lp-el-quest:"+scope,progress);
  };
  const books = (...ids) => GUIDED_READING_BOOK_INDEX.filter(book => !ids.includes(book.id)).map(book => book.id);
  return {scope,set,update,books};
}

test("a reviewed book can reinforce a missed word after the taught cycle, then stays pinned until withdrawn", t => {
  const {scope,update,books,set} = withMission(t);
  const approved = books("small-steps-01","small-steps-02");
  update(9,"cat");
  assert.equal(buildDailyMission(scope,approved).book.bookId,"");
  update(10,"cat");
  const first = buildDailyMission(scope, approved);
  assert.equal(first.quest.cycleId, "cycle-11");
  assert.equal(first.book.bookId,"small-steps-01");
  assert.ok(["rocket-run","sound-safari"].includes(first.game.gameId));
  rememberDailySuggestions(scope,first);
  assert.deepEqual(loadMissionState(scope).suggestions, {cycleId:"cycle-11",bookId:first.book.bookId,gameId:first.game.gameId});
  update(11,"rug","letterGrid");
  const next = buildDailyMission(scope,approved);
  assert.equal(next.book.bookId,first.book.bookId);
  assert.equal(next.game.gameId,first.game.gameId);
  assert.equal(next.quest.cycleId,"cycle-12");
  assert.equal(buildDailyMission(scope,books("small-steps-02")).book.bookId,"small-steps-02");
  assert.equal(buildDailyMission(scope,null).book.bookId,"");
  assert.equal(buildDailyMission("another-child",approved).book.bookId,"");
  set("lp-daily-mission:"+scope,{...loadMissionState(scope),day:"2001-01-01"});
  assert.equal(loadMissionState(scope).suggestions,undefined);
  assert.equal(buildDailyMission(scope,approved).game.gameId,"letter-leap");
});

test("blend prerequisites, missing vocabulary and sample restrictions prevent unavailable daily suggestions", t => {
  const {scope,update,books} = withMission(t);
  update(27,"dash");
  assert.equal(buildDailyMission(scope,books("next-steps-16")).book.bookId,"");
  const complete = buildDailyMission(scope,books("small-steps-01"));
  assert.equal(complete.book.bookId,"");
  assert.equal(complete.quest.kind,"more-words");
  assert.equal(complete.quest.cycleId,"cycle-27");
  assert.equal(complete.quest.title,"More Word Match");
  assert.equal(gameMenuGroup(GAME_LIST.find(game=>game.id===complete.game.gameId)), "arcade");
  setSampleContentScope(true);
  const sample = buildDailyMission(scope,[]);
  assert.equal(sample.quest.kind,"finished");
  assert.ok(filterSample("games",GAME_LIST).some(game=>game.id===sample.game.gameId));
  if (sample.book.bookId) assert.ok(filterSample("books",GUIDED_READING_BOOK_INDEX).some(book=>book.id===sample.book.bookId));
});

test("a heard b/w confusion keeps book choice open when no reviewed title includes the pair", t => {
  const {scope,set,books} = withMission(t);
  const progress = emptyElQuestProgress();
  for (let index=1;index<=13;index++) progress.cycles["cycle-"+index] = {stars:2};
  Object.assign(progress.cycles["cycle-13"], {lastPlayedAt:"2026-12-12",lastCheck:{
    questionRecords:[{targetSound:"b",selectedAnswer:"w",responseStatus:"incorrect",mechanicId:"soundChoice"}]}});
  set("lp-el-quest:"+scope,progress);
  // Both books are eligible, but one offers box and the other wig.
  const mission = buildDailyMission(scope,books("small-steps-03","next-steps-12"));
  assert.equal(mission.quest.cycleId,"cycle-14");
  assert.equal(mission.book.bookId,"");
});

test("Home matches taught printed graphemes, respects their position and prioritises confirmed placement", t => {
  const { scope, set, books } = withMission(t);
  const progress = emptyElQuestProgress();
  const row = { mechanicId:"sceneHunt", construct:"initial_phoneme_discrimination",
    targetSound:"sh", targetWord:"sheep", responseStatus:"incorrect" };
  progress.cycles["cycle-15"] = { stars: 1, lastCheck: { questionRecords:[row] } };
  set("lp-el-quest:"+scope,progress);
  const access = books("small-steps-09","small-steps-10");
  assert.equal(buildDailyMission(scope,access,14).book.bookId,"");
  const mission = buildDailyMission(scope,access,15);
  assert.equal(mission.book.bookId,"small-steps-09");
  assert.match(mission.book.why,/shop|shut/);
  assert.equal(buildDailyMission(scope,books("small-steps-10"),15).book.bookId,"");
  row.construct = "ending_sound_picture_identification";
  set("lp-el-quest:"+scope,progress);
  assert.equal(buildDailyMission(scope,access,15).book.bookId,"small-steps-10");
  rememberDailySuggestions(scope,mission);
  assert.equal(buildDailyMission(scope,access,14).book.bookId,"");
  assert.equal(buildDailyMission(scope,null,15).book.bookId,"");
});
