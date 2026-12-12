import assert from "node:assert/strict";
import test from "node:test";
import { storyQuests } from "../../src/data/storyQuests.js";
import { storyQuestReplayOption } from "../../src/utils/storyQuestRoutes.js";

// Branch-specific clues and actions must survive up to the ending.
// The two routes to the van merge only after the map has been recovered.
const branches = [
  ["story_quest_short_a_sam_pam_01", "page-nap", [
    ["Pat the cat", ["page-03", "page-07-bag"], ["page-10", "page-jam"]],
    ["Tap the mat", ["page-06", "page-mat", "page-07"], ["page-10", "page-09"]]
  ]],
  ["mp_ra_a_01_muddy_splashy_missing_hat", "p01_start", [
    ["Search the mud", ["p02_muddy", "p04_stick", "p06_hat_muddy", "p07_wash_hat", "p06_clean_stick", "p07_stick_hat", "p07_clucky_muddy_hat"], ["p09_hat_stand", "p09_fancy_muddy_ending"]],
    ["Search the pond", ["p02_splashy", "p04_leaf", "p06_hat_wet", "p07_dry_hat", "p06_brim", "p07_fan_leaf", "p08_clucky_leaf"], ["p09_pond_ending", "p09_leaf_hat"]]
  ]],
  ["mp_ra_a_02_shy_cuddly_quiet_adventure", "p07_tree_under", [
    ["Take one step", ["p06_step", "p07_wait"], ["p08_tree_hug", "p08_tree_purr"]],
    ["Wave from here", ["p06_wave", "p07_wave"], ["p08_wave"]]
  ]],
  ["mp_ra_a_03_bouncy_speedy_fast_map", "p04_too_fast", [
    ["Jump with Bouncy", ["p02_bouncy", "p06_treetop", "p05_speedy_waits", "p03_barn", "p05_big_tree"], ["p09_tiny_snack_ending", "p09_home_ending"]],
    ["Run ahead with Speedy", ["p04_map_caught", "p06_gap", "p07_gap_map", "p08_gap_barn", "p09_gap_tree"], ["p10_mark", "p10_tiny_ride"]]
  ]],
  ["mp_ra_a_04_brave_tiny_big_little_rescue", "p05_brave_stuck", [
    ["Tip the pot", ["p06_woolly_helps", "p05_hat_found", "p07_clucky_happy"], ["p09_fancy_brave_ending", "p06_hat_on_brave"]],
    ["Use Tiny's rope", ["p06_tiny_helps", "p07_hat_up", "p04_tiny_in_pot", "p09_rope_return"], ["p10_rope_feathers", "p10_share"]]
  ]]
];

for (const [id, fork, options] of branches) {
  test(`${id} follows each chosen action through to its own set of outcomes`, () => {
    const quest = storyQuests.find(quest => quest.id === id);
    const pages = new Map(quest.pages.map(page => [page.id, page]));
    const seen = new Set();
    function visit(id, route = []) {
      const page = pages.get(id);
      assert.ok(page && !route.includes(id), `Missing or repeated scene ${id}`);
      seen.add(id);
      const path = [...route, id];
      if (!page.endingTitle) return page.choices.flatMap(choice => visit(choice.nextPageId, path));
      assert.ok(path.length >= 8 && path.length <= 10, path.join(" → "));
      assert.ok(path.some(id => pages.get(id).play), "Every route has an encounter");
      const replay = storyQuestReplayOption(path, [id], path, pages);
      assert.equal(path[replay.index], fork, "First replay should offer the other journey");
      assert.notEqual(pages.get(fork).choices.find(choice => choice.label === replay.label).nextPageId, path[replay.index + 1]);
      return [path];
    }
    const routes = visit(quest.startPageId);
    assert.equal(seen.size, quest.pages.length);
    assert.equal(new Set(quest.pages.map(page => page.imageUrl.split("?")[0])).size, seen.size);
    assert.equal(routes.length, options.flatMap(([, , endings]) => endings).length);
    for (const [label, scenes, endings] of options) {
      const choice = pages.get(fork).choices.find(choice => choice.label === label);
      assert.equal(choice.nextPageId, scenes[0]);
      const paths = routes.filter(path => path.includes(scenes[0]));
      const suffixes = paths.map(path => path.slice(path.indexOf(fork) + 1));
      assert.deepEqual(suffixes, endings.map(ending => [...scenes, ending]));
    }
  });
}

test("Sam and Pam keep every new story line within the declared short-a code", () => {
  const quest = storyQuests.find(quest => quest.id === branches[0][0]);
  const exceptions = new Set(quest.phonicsScope.commonExceptionWords);
  const targets = new Set(quest.targetWords.map(word => word.toLowerCase()));
  for (const page of quest.pages) {
    for (const word of page.text.join(" ").toLowerCase().match(/[a-z]+/g)) {
      if (exceptions.has(word)) continue;
      assert.ok(targets.has(word), word);
      assert.match(word, /^[bcdfghjklmnpqrstvwxyz]a[bcdfghjklmnpqrstvwxyz]$/);
    }
  }
});
