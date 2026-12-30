import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { storyQuests } from "../../src/data/storyQuests.js";
import { storyQuestClueCentre } from "../../src/utils/storyQuestClue.js";

test("every targeted clue remains in the enlarged card without exposed image edges", () => {
  const css = readFileSync("src/components/StoryQuestPlayer.css", "utf8");
  const rule = css.match(/\.story-quest-clue-card img\s*\{([^}]+)\}/)[1];
  const zoom = ["width", "height"].map(property =>
    Number(rule.match(new RegExp(property + ": *([0-9.]+)%"))[1]) / 100);
  assert.deepEqual(zoom, [3, 2.25]);
  for (const book of storyQuests) {
    const actions = book.pages.flatMap(p => p.play?.actions ?? []);
    assert.ok(actions.length > 0, book.id);
    for (const { target, label } of actions) {
      const centre = storyQuestClueCentre(target);
      if (!target) {
        assert.equal(centre, null, label);
        continue;
      }
      for (const axis of [0, 1]) {
        const half = 50 / zoom[axis];
        assert.ok(centre[axis] - half >= -1e-8 && centre[axis] + half <= 100 + 1e-8, label);
        assert.ok(Math.abs(centre[axis] - target[axis]) <= half, label);
      }
    }
  }
  assert.equal(storyQuestClueCentre([30, NaN]), null);
  assert.deepEqual(storyQuestClueCentre([72, 73]), [72, 73]);
});

test("the hinged picture reaches the page, settles upright and stays still with reduced motion", () => {
  const css = readFileSync("src/components/questClueMotion.generated.css", "utf8");
  const angles = Array.from(css.matchAll(/rotateX\(([-\d.]+)deg\)/g), m => Number(m[1]));
  assert.equal(angles[0], 90);
  assert.ok(Math.min(...angles) < -7 && Math.min(...angles) > -14);
  assert.equal(angles.at(-1), 0);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/);
});
