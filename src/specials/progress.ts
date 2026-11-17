import { startLevel, status, type Progress } from '../game/session.ts';
import type { SpecialBoard } from './build.ts';

export const SPECIAL_COUNT = 100;
export type SpecialProgress = {
  completedThrough: number;
  lastViewed: number;
  attempts: Record<string, { generator: number; progress: Progress }>;
};
export const emptySpecialProgress = (): SpecialProgress => ({ completedThrough: 0, lastViewed: 1, attempts: {} });
export function isSpecialUnlocked(state: SpecialProgress, number: number) {
  return Number.isInteger(number) && number >= 1 && number <= Math.min(SPECIAL_COUNT, state.completedThrough + 1);
}
export function completeSpecial(state: SpecialProgress, number: number, progress: Progress): SpecialProgress {
  if (!isSpecialUnlocked(state,number) || progress.level !== number || status(progress) !== 'cleared') return state;
  return { ...state, completedThrough: Math.max(state.completedThrough,number), lastViewed: Math.min(SPECIAL_COUNT,number+1) };
}
export function normalizeSpecialProgress(raw: unknown): SpecialProgress {
  const defaults = emptySpecialProgress();
  if (!raw || typeof raw !== 'object') return defaults;
  const value = raw as Partial<SpecialProgress>;
  const completedThrough = Number.isInteger(value.completedThrough) && value.completedThrough! >= 0 && value.completedThrough! <= SPECIAL_COUNT ? value.completedThrough! : 0;
  const lastViewed = Number.isInteger(value.lastViewed) && value.lastViewed! >= 1 && value.lastViewed! <= Math.min(SPECIAL_COUNT,completedThrough+1) ? value.lastViewed! : 1;
  return { completedThrough, lastViewed, attempts: value.attempts && typeof value.attempts === 'object' && !Array.isArray(value.attempts) ? value.attempts : {} };
}
export function restoreSpecialAttempt(board: SpecialBoard, state: SpecialProgress): Progress {
  const saved = state.attempts[board.specialId];
  const fresh = startLevel(board);
  if (!saved || saved.generator !== board.generator || !saved.progress) return fresh;
  const p = saved.progress, ids = new Set(fresh.active);
  if (p.level !== board.number || !Array.isArray(p.active) || new Set(p.active).size !== p.active.length || p.active.some(id => !ids.has(id)) ||
    !Number.isInteger(p.lives) || p.lives < 0 || p.lives > 3) return fresh;
  return { ...fresh, active: p.active, lives: p.lives, reviveUsed: p.reviveUsed === true };
}
