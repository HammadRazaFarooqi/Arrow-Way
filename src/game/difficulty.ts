import { gridMilestones, gridStage } from './progression.ts';
export const milestones = gridMilestones;

export function getLevelMask(level: number, size: number): string[] | undefined {
  if (level === 1) return undefined;
  if (level === 2) {
    return Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => r >= 2 && r <= 7 && c >= 2 && c <= 7 ? '#' : '.').join('')
    );
  }

  // 6 engaging geometric shapes that give each level visual variety and identity:
  // 0: Diamond (cut 4 corners at 45 deg)
  // 1: Octagon (clipped corners)
  // 2: Cross / Plus (thick horizontal & vertical bars)
  // 3: Shield (curved tapered bottom)
  // 4: Rounded Box (smoothly rounded corners)
  // 5: Solid Full Square (full grid edge-to-edge)
  const shapeType = level % 6;
  if (shapeType === 5) return undefined;

  const mid = (size - 1) / 2;
  const mask: string[] = [];

  for (let r = 0; r < size; r++) {
    let row = '';
    for (let c = 0; c < size; c++) {
      let allowed = false;
      const dr = Math.abs(r - mid);
      const dc = Math.abs(c - mid);

      switch (shapeType) {
        case 0: // Diamond
          allowed = dr + dc <= mid * 1.15;
          break;
        case 1: // Octagon
          allowed = dr + dc <= mid * 1.45;
          break;
        case 2: // Cross / Plus
          allowed = dr <= mid * 0.45 || dc <= mid * 0.45;
          break;
        case 3: // Shield
          if (r < mid * 0.75) {
            allowed = c >= 1 && c < size - 1;
          } else {
            allowed = dc <= (size - 1 - r) * 1.35 + 1.2;
          }
          break;
        case 4: // Rounded Box
        default:
          allowed = (dr / mid) ** 2.4 + (dc / mid) ** 2.4 <= 1.05;
          break;
      }

      // Ensure boundary tips touch borders so span >= size - 4
      if ((r === 0 || r === size - 1) && Math.abs(c - mid) <= 1) allowed = true;
      if ((c === 0 || c === size - 1) && Math.abs(r - mid) <= 1) allowed = true;

      row += allowed ? '#' : '.';
    }
    mask.push(row);
  }
  return mask;
}

export function difficultyFor(level: number) {
  const { size } = gridStage(level);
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

  const mask = getLevelMask(level, size);
  let totalAllowed = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!mask || (mask[r] && mask[r][c] === '#')) totalAllowed++;
    }
  }

  // Target count calibrated to 90-95% coverage: ZERO empty holes inside the shape!
  const count = Math.round(totalAllowed / 2.3);

  return {
    size,
    count,
    pressure: 1 + Math.log2(level) * 0.6,
    shapeName: undefined,
    mask,
    isTutorial: false,
  };
}


