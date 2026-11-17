/** Logical dimensions are independent of viewport and game mode. */
export const gridMilestones = [
  { level: 1, size: 10 }, { level: 10, size: 14 },
  { level: 25, size: 20 }, { level: 50, size: 24 },
  { level: 75, size: 30 }, { level: 120, size: 36 },
  { level: 180, size: 40 }, { level: 250, size: 48 },
  { level: 350, size: 56 }, { level: 450, size: 64 },
] as const;
export function gridStage(level: number) {
  if (!Number.isSafeInteger(level) || level < 1) throw new RangeError('Invalid level');
  let index = 0;
  while (index + 1 < gridMilestones.length && gridMilestones[index + 1].level <= level) index++;
  const stage = gridMilestones[index];
  const next = gridMilestones[index + 1]?.level ?? stage.level + 100;
  return { ...stage, density: Math.min(1, (level - stage.level) / (next - stage.level)) };
}
export function gridSizeFor(level: number): number { return gridStage(level).size; }
