import assert from "node:assert/strict";
import test from "node:test";

import { storyQuests } from "../../src/data/storyQuests.js";
import {
  isStoryQuestEnding,
  storyQuestPrintedTargets,
  storyQuestReplayOption
} from "../../src/utils/storyQuestRoutes.js";

// Each pair is the player's last intervention and its consequence. Checking
// scene IDs protects the story state even when the wording of a button changes.
const adventures = {
  dp_ra_b_01_chompy_big_lunch_hunt: {
    p08_thank_you_ending: "p06_grumpy_full",
    melon_feast: "melon_split",
    p08_leaf_hat_ending: "p07_leaf_hat",
    berry_line_ending: "leaf_slide"
  },
  dp_ra_b_02_sunnys_rainy_day_rescue: {
    p08_quiet_ending: "p06_grumpy_smile",
    p08_grumpy_laugh_ending: "p07_leaf_boat",
    rock_shade: "rock_sun",
    rock_mask: "rock_sun"
  },
  dp_ra_b_03_grumpy_almost_good_day: {
    p06_twig_fixed: "p05_sunny_helps",
    p08_sunny_help_ending: "p07_one_thing_done",
    p08_warm_ground_ending: "p05_quiet_stream",
    p08_soaked_ending: "p07_all_soaked",
    p07_tower_rebuilt: "test_stack"
  },
  dp_ra_b_04_bouncy_big_bounce: {
    p08_berry_ending: "basket_sweep",
    ramp_ending: "ramp_picnic",
    p08_quiet_rock_ending: "quiet_save",
    quiet_pass_end: "quiet_pass",
    p08_rock_ending: "p07_dozy_advice"
  },
  dp_ra_b_05_shys_snail_shade: {
    p06_fern_ending: "fern_low",
    fern_tunnel_end: "fern_high",
    p06_log_ending: "log_wait",
    log_window_end: "log_roof"
  }
};

for (const [id, steps] of Object.entries(adventures)) {
  test(`${id} keeps the chosen solution, offers picture clues and rewards a replay`, () => {
    const quest = storyQuests.find(book => book.id === id);
    assert.equal(quest.level, "B");
    const pages = new Map(quest.pages.map(page => [page.id, page]));
    const visited = new Set();
    const endings = new Set();
    const titles = new Set();

    function walk(pageId, route = [], forks = 0, clues = 0) {
      const scene = pages.get(pageId);
      assert.ok(scene, `missing scene ${pageId}`);
      assert.ok(!route.includes(pageId), `cycle at ${pageId}`);
      visited.add(pageId);
      const path = [...route, pageId];
      const options = scene.choices;
      const nextClues = clues + Number(Boolean(scene.play?.actions?.length));
      if (!isStoryQuestEnding(scene)) {
        for (const choice of options) {
          walk(choice.nextPageId, path, forks + Number(options.length > 1), nextClues);
        }
        return;
      }

      const journey = path.join(" > ");
      assert.ok(path.length >= 9 && path.length <= 12, journey);
      assert.ok(forks >= 2, journey);
      assert.ok(nextClues >= 2, journey);
      assert.ok(route.includes(steps[pageId]), journey);
      assert.ok(!endings.has(pageId), `routes merged at ${pageId}`);
      endings.add(pageId);
      assert.ok(scene.endingTitle && scene.replayPrompt, journey);
      titles.add(scene.endingTitle);
      const firstFork = route.findIndex(key => pages.get(key).choices.length > 1);
      const replay = storyQuestReplayOption(path, [pageId], path, pages);
      // These questions invite a different first decision for the first replay.
      assert.equal(replay?.index, firstFork, journey);
      const alternative = pages.get(route[firstFork]).choices.find(choice => choice.label === replay.label);
      assert.ok(alternative && !path.includes(alternative.nextPageId), journey);
    }

    walk(quest.startPageId);
    assert.equal(visited.size, quest.pages.length);
    assert.deepEqual(endings, new Set(Object.keys(steps)));
    assert.equal(titles.size, endings.size);
    assert.deepEqual(
      new Set(storyQuestPrintedTargets(quest, visited)),
      new Set(quest.targetWords.map(word => word.toLowerCase()))
    );
    for (const scene of pages.values()) {
      for (const action of scene.play?.actions || []) {
        assert.equal(action.target?.length, 2, scene.id);
        assert.ok(action.target.every(value => value > 0 && value < 100), scene.id);
      }
    }
  });
}
