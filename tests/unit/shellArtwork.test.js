import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { COMPANION_ARTWORK } from '../../src/data/companionArtwork.generated.js';
import { GAME_LIST } from '../../src/data/learnGamesData.js';
import { SHELL_IMAGE_REVISIONS, SHELL_PORTRAITS } from '../../src/data/generated/shellArtwork.generated.js';
import { STUDENT_LOGIN_RECOVERY_STATES } from '../../src/policy/studentLoginRecovery.js';
import { STUDENT_NAVIGATION_ART } from '../../src/policy/studentTabBar.js';
import { withRepairedImageVersion } from '../../src/utils/repairedImageVersion.js';
import { companionPortraitPath, withShellImageVersion } from '../../src/utils/shellArtwork.js';
import { buildShellArtwork } from '../../tools/generateShellArtwork.mjs';

test('shell artwork is current and leaves activity art and outfits in the full registry', () => {
  assert.deepEqual({ portraits: SHELL_PORTRAITS, revisions: SHELL_IMAGE_REVISIONS }, buildShellArtwork());
  for (const [id, art] of Object.entries(COMPANION_ARTWORK)) {
    assert.equal(companionPortraitPath(id), withRepairedImageVersion(art.portrait));
    assert.equal(SHELL_IMAGE_REVISIONS[art.base], undefined);
  }
  assert.equal(companionPortraitPath('future-guide'), '/images/companions/future-guide.webp');
  const lesson = '/media/initial-sounds/images/t/table.webp';
  assert.equal(withShellImageVersion(lesson), lesson);
  assert.notEqual(withRepairedImageVersion(lesson), lesson);
});

test('welcome, recovery, navigation and Pal art keep the full catalogue delivery URLs', () => {
  for (const game of GAME_LIST) {
    assert.equal(game.menuArt, withRepairedImageVersion(`/images/learn-games/menu/${game.id}.webp`));
  }
  const paths = new Set([
    ...Object.values(STUDENT_NAVIGATION_ART),
    ...Object.values(STUDENT_LOGIN_RECOVERY_STATES).map(state => state.image),
    ...Object.keys(SHELL_IMAGE_REVISIONS)
  ]);
  for (const file of ['components/StudentEntryPage.jsx', 'components/StudentLoginFlow.jsx', 'components/StudentHomePage.jsx', 'utils/palWorlds.js']) {
    const source = readFileSync(new URL('../../src/' + file, import.meta.url), 'utf8');
    for (const [, path] of source.matchAll(/['"](\/images\/[^'"]+\.webp)['"]/g)) paths.add(path);
  }
  for (const path of paths) {
    const src = path + '?display=card&v=old#cell=2';
    assert.equal(withShellImageVersion(src), withRepairedImageVersion(src), path);
  }
});
