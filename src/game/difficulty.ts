import { gridMilestones, gridStage } from './progression.ts';
export const milestones = gridMilestones;

export function difficultyFor(level: number) {
  const { size, density } = gridStage(level);
  const tutorial = level <= 2;
  if (tutorial) {
    return {
      size,
      count: level === 1 ? 7 : 6,
      pressure: 1 + Math.log2(level) * 0.6,
      shapeName: undefined,
      mask: level === 2 ? Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => r >= 2 && r <= 7 && c >= 2 && c <= 7 ? '#' : '.').join('')) : undefined,
      isTutorial: true,
    };
  }

  // Smooth progressive growth across all levels:
  // Starts at 14 for level 3, ramping smoothly and monotonically.
  // Arrows are compact (avg 2.4 - 2.6 cells), packing tightly to eliminate gaps.
  let count: number;
  if (size === 10) {
    // Level 3 to 9: 14 -> 32
    count = Math.round(14 + ((level - 3) / 6) * 18);
  } else if (size === 14) {
    // Level 10 to 24: 44 -> 68
    count = Math.round(44 + density * 24);
  } else if (size === 20) {
    // Level 25 to 49: 88 -> 135
    count = Math.round(88 + density * 47);
  } else if (size === 24) {
    // Level 50 to 74: 160 -> 210
    count = Math.round(160 + density * 50);
  } else {
    // size >= 30: dense packing with 74-86% coverage
    const targetCoverage = 0.74 + density * 0.12;
    const avgLen = 2.55;
    count = Math.round((size * size * targetCoverage) / avgLen);
  }

  return {
    size,
    count,
    pressure: 1 + Math.log2(level) * 0.6,
    shapeName: undefined,
    mask: undefined,
    isTutorial: false,
  };
}

