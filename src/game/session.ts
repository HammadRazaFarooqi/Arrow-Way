import {
  findUnblockedArrows,
  indexArrows,
  traceRoute,
  type Arrow,
  type Route,
} from './rules.ts';
import type { Level } from './generator.ts';

export const maxLives = 3;

export type Progress = {
  level: number;
  active: number[];
  lives: number;
  reviveUsed: boolean;
};

export type Move = {
  arrow: Arrow;
  route: Route;
};

export function startLevel(board: Level, reviveUsed = false): Progress {
  return {
    level: board.number,
    active: board.arrows.map(({ id }) => id),
    lives: maxLives,
    reviveUsed,
  };
}

export function activeArrows(board: Level, progress: Progress): Arrow[] {
  const active = new Set(progress.active);
  return board.arrows.filter(({ id }) => active.has(id));
}

export function status(progress: Progress): 'playing' | 'cleared' | 'failed' {
  if (progress.active.length === 0) return 'cleared';
  return progress.lives > 0 ? 'playing' : 'failed';
}

export function planMove(
  size: number,
  id: number,
  occupied: ReadonlyMap<number, Arrow>,
  progress: Progress,
): Move | null {
  if (status(progress) !== 'playing') return null;
  const arrow = occupied.get(id);
  if (!arrow) return null;
  return { arrow, route: traceRoute(size, arrow, occupied) };
}

export function resolveMove(progress: Progress, move: Move): Progress {
  if (status(progress) !== 'playing' || !progress.active.includes(move.arrow.id)) {
    return progress;
  }
  if (move.route.blocker) {
    return { ...progress, lives: Math.max(0, progress.lives - 1) };
  }
  return {
    ...progress,
    active: progress.active.filter((id) => id !== move.arrow.id),
  };
}

/**
 * Finds an unblocked legal arrow for hint. Usable offline and without ads.
 */
export function requestHint(
  size: number,
  occupied: ReadonlyMap<number, Arrow>,
  progress: Progress,
): number | null {
  if (status(progress) !== 'playing') return null;
  const freeArrows = findUnblockedArrows(size, occupied);
  if (freeArrows.length === 0) return null;
  return freeArrows[0].id;
}

export function revive(progress: Progress, earnedReward: boolean): Progress {
  if (!earnedReward || status(progress) !== 'failed' || progress.reviveUsed) {
    return progress;
  }
  return { ...progress, lives: 1, reviveUsed: true };
}

export function restart(board: Level, progress: Progress): Progress {
  return startLevel(board, progress.reviveUsed);
}

export function advance(progress: Progress, generate: (level: number) => Level): Progress {
  if (status(progress) !== 'cleared' || progress.level === Number.MAX_SAFE_INTEGER) {
    return progress;
  }
  return startLevel(generate(progress.level + 1), false);
}

export function occupiedArrows(board: Level, progress: Progress): Map<number, Arrow> {
  return indexArrows(activeArrows(board, progress));
}
