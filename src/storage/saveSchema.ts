import { generatorVersion, type Level } from '../game/generator.ts';
import { maxLives, startLevel, type Progress } from '../game/session.ts';
export function restoreProgress(
  board: Level,
  raw: Partial<Progress> | undefined,
  version: unknown,
): Progress {
  const defaults = startLevel(board, raw?.reviveUsed === true);
  // Replace incompatible old board snapshots with the newly generated puzzle for that level
  if (version !== generatorVersion || !Array.isArray(raw?.active)) return defaults;
  const allowed = new Set(defaults.active);
  if (new Set(raw.active).size !== raw.active.length || raw.active.some((id) => !allowed.has(id))) {
    return defaults;
  }
  if (typeof raw.lives !== 'number' || !Number.isInteger(raw.lives) || raw.lives < 0 || raw.lives > maxLives) {
    return defaults;
  }
  return {
    ...defaults,
    active: raw.active,
    lives: raw.lives,
  };
}

