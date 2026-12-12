import {loadLearnGamesProgress, saveLearnGamesProgress} from './learnGamesProgress.js';

// Cosmetic replay data lives with the child's local session. Never merge it
// into a completion, a best time, or another child's cloud learning history.
export function readMotorMemento(scope, game, key) {
  return loadLearnGamesProgress(scope).games[game]?.practiceSession?.['motor-' + key];
}

export function saveMotorMemento(scope, game, key, data) {
  try {
    const progress = loadLearnGamesProgress(scope);
    const old = progress.games[game] || {};
    const practiceSession = {...old.practiceSession, ['motor-' + key]:data};
    saveLearnGamesProgress(scope, {...progress, games:{...progress.games, [game]:{...old, practiceSession}}});
  } catch { /* A full device can still play without cosmetic history. */ }
}
