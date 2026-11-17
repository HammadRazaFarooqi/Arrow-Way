import { gridMilestones, gridStage } from './progression.ts';
export const milestones = gridMilestones;
export function difficultyFor(level: number) {
  const { size, density } = gridStage(level);
  const tutorial = level <= 2;
  return {
    size,
    count: tutorial
      ? (level === 1 ? 7 : 6)
      : Math.round((size * size * (0.62 + density * 0.18)) / (size >= 30 ? 4.2 : 3.8)),
    pressure: 1 + Math.log2(level) * 0.6,
    shapeName: undefined,
    mask: level === 2 ? Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => r >= 2 && r <= 7 && c >= 2 && c <= 7 ? '#' : '.').join('')) : undefined,
    isTutorial: tutorial,
  };
}
