import {
  selfCollides,
  solve,
  type Arrow,
  type Board,
  type Direction,
  type Point,
} from './rules.ts';

export type ShapeFamily = 'fish' | 'butterfly' | 'turtle' | 'rocket';

export const SHAPE_FAMILIES: readonly ShapeFamily[] = ['fish', 'butterfly', 'turtle', 'rocket'] as const;

export const shapeDisplayNames: Record<ShapeFamily, string> = {
  fish: 'Fish',
  butterfly: 'Butterfly',
  turtle: 'Turtle',
  rocket: 'Rocket',
};

export type ShapeSilhouette = {
  family: ShapeFamily;
  displayName: string;
  size: number;
  mask: string[]; // array of strings where '#' is filled, '.' is empty
  featureCells: Point[];
  totalCells: number;
};

export function isShapeLevel(level: number): boolean {
  // Only Level 10 has the character/silhouette (Fish). Levels after 10 use normal generation.
  return level === 10;
}

export function getShapeGridSize(level: number): number {
  if (level <= 10) return 10;
  if (level <= 30) return 12;
  if (level <= 50) return 14;
  return 16;
}

function makeRng(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

/**
 * Chooses the shape family for a milestone level:
 * - Level 10 is guaranteed a simple Fish.
 * - Milestones 20, 30, 40 use a seeded shuffle of the remaining 3 shapes (Butterfly, Turtle, Rocket).
 * - Milestones 50+ use a seeded shuffle of all 4 shape families in cycles of 4.
 */
export function getShapeFamilyForLevel(level: number, _seed?: number): { family: ShapeFamily; displayName: string } {
  if (level === 10) {
    return { family: 'fish', displayName: 'Fish' };
  }

  const milestoneIndex = Math.floor(level / 10); // 2 for 20, 3 for 30, etc.

  if (milestoneIndex >= 2 && milestoneIndex <= 4) {
    const remaining: ShapeFamily[] = ['butterfly', 'turtle', 'rocket'];
    const rng = makeRng(0x85ebca6b ^ 1);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const temp = remaining[i];
      remaining[i] = remaining[j];
      remaining[j] = temp;
    }
    const family = remaining[milestoneIndex - 2];
    return { family, displayName: shapeDisplayNames[family] };
  }

  // Milestone 5+: seeded shuffle of all 4 families in blocks of 4
  const cycleIndex = Math.floor((milestoneIndex - 1) / 4);
  const posInCycle = (milestoneIndex - 1) % 4;
  const allFamilies: ShapeFamily[] = ['fish', 'butterfly', 'turtle', 'rocket'];
  const rng = makeRng(((cycleIndex * 104729) ^ 0x6d2b79f5) >>> 0);
  for (let i = allFamilies.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = allFamilies[i];
    allFamilies[i] = allFamilies[j];
    allFamilies[j] = temp;
  }
  const family = allFamilies[posInCycle];
  return { family, displayName: shapeDisplayNames[family] };
}

// -------------------------------------------------------------
// Procedural Silhouette Mask Generators
// -------------------------------------------------------------

export function generateFishSilhouette(
  size: number,
  rng: () => number,
  isSimpleLevel10 = false,
): ShapeSilhouette {
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const featureCells: Point[] = [];
  const facing = isSimpleLevel10 ? 'right' : rng() > 0.5 ? 'right' : 'left';

  const cy = Math.floor(size / 2);
  const cx = facing === 'right' ? Math.floor(size * 0.55) : Math.floor(size * 0.45);
  const rx = Math.max(2, Math.floor(size * 0.28));
  const ry = Math.max(2, Math.floor(size * 0.22));

  // Solid body ellipse
  for (let r = 1; r < size - 1; r++) {
    for (let c = 1; c < size - 1; c++) {
      const dx = (c - cx) / rx;
      const dy = (r - cy) / ry;
      if (dx * dx + dy * dy <= 1.05) {
        grid[r][c] = true;
      }
    }
  }

  // Snout tip
  const snoutC = facing === 'right' ? cx + rx : cx - rx;
  if (snoutC >= 1 && snoutC < size - 1) {
    grid[cy][snoutC] = true;
  }

  // Caudal peduncle & flared triangular tail
  const tailDir = facing === 'right' ? -1 : 1;
  const tailStartC = facing === 'right' ? cx - rx + 1 : cx + rx - 1;
  const tailEndC = facing === 'right' ? 1 : size - 2;

  for (let c = tailStartC; facing === 'right' ? c >= tailEndC : c <= tailEndC; c += tailDir) {
    const dist = Math.abs(c - tailStartC);
    const spread = dist <= 1 ? 1 : Math.min(Math.floor(size * 0.35), dist + 1);
    for (let dy = -spread; dy <= spread; dy++) {
      const r = cy + dy;
      if (r >= 1 && r < size - 1) {
        grid[r][c] = true;
        if (c === tailEndC) {
          featureCells.push({ r, c });
        }
      }
    }
  }

  // Dorsal fin (top)
  const dorsalR = Math.max(1, cy - ry);
  if (dorsalR >= 1) {
    grid[dorsalR][cx] = true;
    grid[dorsalR][cx - 1] = true;
  }

  // Ventral fin (bottom) for advanced fish
  if (!isSimpleLevel10 && rng() > 0.4) {
    const ventralR = Math.min(size - 2, cy + ry);
    grid[ventralR][cx] = true;
    grid[ventralR][cx - 1] = true;
  }

  const mask = grid.map((row) => row.map((v) => (v ? '#' : '.')).join(''));
  let totalCells = 0;
  for (const row of mask) {
    for (const ch of row) {
      if (ch === '#') totalCells++;
    }
  }

  return {
    family: 'fish',
    displayName: shapeDisplayNames.fish,
    size,
    mask,
    featureCells,
    totalCells,
  };
}

export function generateButterflySilhouette(
  size: number,
  rng: () => number,
): ShapeSilhouette {
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const featureCells: Point[] = [];
  const cx = Math.floor(size / 2);
  const cy = Math.floor(size / 2);

  // Antennae tips
  grid[1][cx - 2] = true;
  grid[1][cx + 1] = true;
  grid[2][cx - 1] = true;
  grid[2][cx] = true;

  // Thorax & abdomen centerline
  for (let r = 2; r < size - 2; r++) {
    grid[r][cx - 1] = true;
    grid[r][cx] = true;
  }

  // Forewings (upper wing lobes)
  for (let r = 2; r <= cy; r++) {
    const span = Math.min(Math.floor(size * 0.42), 2 + (r - 2) * 2);
    for (let dc = 1; dc <= span; dc++) {
      if (cx - 1 - dc >= 1) {
        grid[r][cx - 1 - dc] = true;
        if (dc >= span - 1) featureCells.push({ r, c: cx - 1 - dc });
      }
      if (cx + dc < size - 1) {
        grid[r][cx + dc] = true;
        if (dc >= span - 1) featureCells.push({ r, c: cx + dc });
      }
    }
  }

  // Hindwings (lower wing lobes)
  for (let r = cy + 1; r < size - 2; r++) {
    const distFromBottom = size - 2 - r;
    const span = Math.min(Math.floor(size * 0.35), 1 + distFromBottom * 2);
    for (let dc = 1; dc <= span; dc++) {
      if (cx - 1 - dc >= 1) grid[r][cx - 1 - dc] = true;
      if (cx + dc < size - 1) grid[r][cx + dc] = true;
    }
  }

  const mask = grid.map((row) => row.map((v) => (v ? '#' : '.')).join(''));
  let totalCells = 0;
  for (const row of mask) {
    for (const ch of row) {
      if (ch === '#') totalCells++;
    }
  }

  return {
    family: 'butterfly',
    displayName: shapeDisplayNames.butterfly,
    size,
    mask,
    featureCells,
    totalCells,
  };
}

export function generateTurtleSilhouette(
  size: number,
  rng: () => number,
): ShapeSilhouette {
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const featureCells: Point[] = [];
  const cx = Math.floor(size / 2);
  const cy = Math.floor(size / 2);

  // Head and neck extending forward
  grid[1][cx - 1] = true;
  grid[1][cx] = true;
  grid[2][cx - 1] = true;
  grid[2][cx] = true;
  grid[3][cx - 1] = true;
  grid[3][cx] = true;

  // Carapace domed shell
  const rx = Math.max(2, Math.floor(size * 0.28));
  const ry = Math.max(2, Math.floor(size * 0.26));
  for (let r = 3; r <= cy + ry; r++) {
    for (let c = 1; c < size - 1; c++) {
      const dx = (c - (cx - 0.5)) / rx;
      const dy = (r - cy) / ry;
      if (dx * dx + dy * dy <= 1.05) {
        grid[r][c] = true;
      }
    }
  }

  // Front flippers (diagonal limbs reaching out from shell shoulders)
  grid[3][cx - rx - 1] = true;
  grid[3][cx + rx] = true;
  grid[4][cx - rx - 1] = true;
  grid[4][cx + rx] = true;
  featureCells.push({ r: 3, c: cx - rx - 1 }, { r: 3, c: cx + rx });

  // Rear flippers
  const rearR = Math.min(size - 3, cy + ry);
  grid[rearR][cx - rx - 1] = true;
  grid[rearR][cx + rx] = true;
  featureCells.push({ r: rearR, c: cx - rx - 1 }, { r: rearR, c: cx + rx });

  // Tail
  if (rearR + 1 < size - 1) {
    grid[rearR + 1][cx - 1] = true;
    grid[rearR + 1][cx] = true;
  }

  const mask = grid.map((row) => row.map((v) => (v ? '#' : '.')).join(''));
  let totalCells = 0;
  for (const row of mask) {
    for (const ch of row) {
      if (ch === '#') totalCells++;
    }
  }

  return {
    family: 'turtle',
    displayName: shapeDisplayNames.turtle,
    size,
    mask,
    featureCells,
    totalCells,
  };
}

export function generateRocketSilhouette(
  size: number,
  rng: () => number,
): ShapeSilhouette {
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const featureCells: Point[] = [];
  const cx = Math.floor(size / 2);

  // Nosecone: pointed cone tapering to tip
  grid[1][cx - 1] = true;
  grid[1][cx] = true;
  grid[2][cx - 2] = true;
  grid[2][cx - 1] = true;
  grid[2][cx] = true;
  grid[2][cx + 1] = true;

  // Fuselage body column
  const bodyHalfW = Math.max(1, Math.floor(size * 0.14));
  for (let r = 3; r <= size - 4; r++) {
    for (let c = cx - bodyHalfW - 1; c <= cx + bodyHalfW; c++) {
      if (c >= 1 && c < size - 1) grid[r][c] = true;
    }
  }

  // Swept delta side fins
  for (let r = size - 5; r <= size - 3; r++) {
    const finFlare = r - (size - 6);
    for (let dc = 1; dc <= finFlare + 1; dc++) {
      const leftC = cx - bodyHalfW - 1 - dc;
      const rightC = cx + bodyHalfW + dc;
      if (leftC >= 1) {
        grid[r][leftC] = true;
        if (r === size - 3) featureCells.push({ r, c: leftC });
      }
      if (rightC < size - 1) {
        grid[r][rightC] = true;
        if (r === size - 3) featureCells.push({ r, c: rightC });
      }
    }
  }

  // Engine nozzle flame at base
  grid[size - 3][cx - 1] = true;
  grid[size - 3][cx] = true;
  grid[size - 2][cx - 1] = true;
  grid[size - 2][cx] = true;

  const mask = grid.map((row) => row.map((v) => (v ? '#' : '.')).join(''));
  let totalCells = 0;
  for (const row of mask) {
    for (const ch of row) {
      if (ch === '#') totalCells++;
    }
  }

  return {
    family: 'rocket',
    displayName: shapeDisplayNames.rocket,
    size,
    mask,
    featureCells,
    totalCells,
  };
}

export function generateShapeSilhouette(
  family: ShapeFamily,
  size: number,
  rng: () => number,
  isSimpleLevel10 = false,
): ShapeSilhouette {
  switch (family) {
    case 'fish':
      return generateFishSilhouette(size, rng, isSimpleLevel10);
    case 'butterfly':
      return generateButterflySilhouette(size, rng);
    case 'turtle':
      return generateTurtleSilhouette(size, rng);
    case 'rocket':
      return generateRocketSilhouette(size, rng);
  }
}

// -------------------------------------------------------------
// Deterministic, Validated Handcrafted Fallbacks
// -------------------------------------------------------------

export const FALLBACK_FISH: Board = {
  size: 10,
  shapeName: 'Fish',
  arrows: [
    {
      id: 0,
      direction: 'right',
      row: 3,
      column: 7,
      points: [
        { r: 2, c: 5 },
        { r: 2, c: 7 },
        { r: 3, c: 7 },
      ],
    },
    {
      id: 1,
      direction: 'right',
      row: 5,
      column: 7,
      points: [
        { r: 6, c: 5 },
        { r: 6, c: 7 },
        { r: 5, c: 7 },
      ],
    },
    {
      id: 2,
      direction: 'up',
      row: 1,
      column: 5,
      points: [
        { r: 2, c: 4 },
        { r: 1, c: 4 },
        { r: 1, c: 5 },
      ],
    },
    {
      id: 3,
      direction: 'down',
      row: 7,
      column: 5,
      points: [
        { r: 6, c: 4 },
        { r: 7, c: 4 },
        { r: 7, c: 5 },
      ],
    },
    {
      id: 4,
      direction: 'right',
      row: 4,
      column: 8,
      points: [
        { r: 4, c: 5 },
        { r: 4, c: 8 },
      ],
    },
    {
      id: 5,
      direction: 'up',
      row: 3,
      column: 3,
      points: [
        { r: 4, c: 3 },
        { r: 3, c: 3 },
      ],
    },
    {
      id: 6,
      direction: 'left',
      row: 2,
      column: 1,
      points: [
        { r: 4, c: 2 },
        { r: 2, c: 2 },
        { r: 2, c: 1 },
      ],
    },
    {
      id: 7,
      direction: 'left',
      row: 6,
      column: 1,
      points: [
        { r: 5, c: 2 },
        { r: 6, c: 2 },
        { r: 6, c: 1 },
      ],
    },
  ],
};

export const FALLBACK_BUTTERFLY: Board = {
  size: 12,
  shapeName: 'Butterfly',
  arrows: [
    {
      id: 0,
      direction: 'left',
      row: 3,
      column: 1,
      points: [
        { r: 3, c: 2 },
        { r: 3, c: 1 },
      ],
    },
    {
      id: 1,
      direction: 'right',
      row: 3,
      column: 10,
      points: [
        { r: 3, c: 9 },
        { r: 3, c: 10 },
      ],
    },
    {
      id: 2,
      direction: 'up',
      row: 2,
      column: 3,
      points: [
        { r: 4, c: 3 },
        { r: 2, c: 3 },
      ],
    },
    {
      id: 3,
      direction: 'up',
      row: 2,
      column: 8,
      points: [
        { r: 4, c: 8 },
        { r: 2, c: 8 },
      ],
    },
    {
      id: 4,
      direction: 'up',
      row: 1,
      column: 4,
      points: [
        { r: 2, c: 4 },
        { r: 1, c: 4 },
      ],
    },
    {
      id: 5,
      direction: 'up',
      row: 1,
      column: 7,
      points: [
        { r: 2, c: 7 },
        { r: 1, c: 7 },
      ],
    },
    {
      id: 6,
      direction: 'left',
      row: 7,
      column: 2,
      points: [
        { r: 6, c: 3 },
        { r: 7, c: 3 },
        { r: 7, c: 2 },
      ],
    },
    {
      id: 7,
      direction: 'right',
      row: 7,
      column: 9,
      points: [
        { r: 6, c: 8 },
        { r: 7, c: 8 },
        { r: 7, c: 9 },
      ],
    },
    {
      id: 8,
      direction: 'down',
      row: 9,
      column: 5,
      points: [
        { r: 4, c: 5 },
        { r: 9, c: 5 },
      ],
    },
    {
      id: 9,
      direction: 'down',
      row: 9,
      column: 6,
      points: [
        { r: 4, c: 6 },
        { r: 9, c: 6 },
      ],
    },
  ],
};

export const FALLBACK_TURTLE: Board = {
  size: 12,
  shapeName: 'Turtle',
  arrows: [
    {
      id: 0,
      direction: 'up',
      row: 1,
      column: 5,
      points: [
        { r: 3, c: 5 },
        { r: 1, c: 5 },
      ],
    },
    {
      id: 1,
      direction: 'up',
      row: 1,
      column: 6,
      points: [
        { r: 3, c: 6 },
        { r: 1, c: 6 },
      ],
    },
    {
      id: 2,
      direction: 'left',
      row: 3,
      column: 2,
      points: [
        { r: 4, c: 3 },
        { r: 3, c: 3 },
        { r: 3, c: 2 },
      ],
    },
    {
      id: 3,
      direction: 'right',
      row: 3,
      column: 9,
      points: [
        { r: 4, c: 8 },
        { r: 3, c: 8 },
        { r: 3, c: 9 },
      ],
    },
    {
      id: 4,
      direction: 'left',
      row: 8,
      column: 2,
      points: [
        { r: 7, c: 3 },
        { r: 8, c: 3 },
        { r: 8, c: 2 },
      ],
    },
    {
      id: 5,
      direction: 'right',
      row: 8,
      column: 9,
      points: [
        { r: 7, c: 8 },
        { r: 8, c: 8 },
        { r: 8, c: 9 },
      ],
    },
    {
      id: 6,
      direction: 'down',
      row: 7,
      column: 4,
      points: [
        { r: 5, c: 4 },
        { r: 7, c: 4 },
      ],
    },
    {
      id: 7,
      direction: 'down',
      row: 7,
      column: 7,
      points: [
        { r: 5, c: 7 },
        { r: 7, c: 7 },
      ],
    },
    {
      id: 8,
      direction: 'down',
      row: 10,
      column: 5,
      points: [
        { r: 8, c: 5 },
        { r: 10, c: 5 },
      ],
    },
  ],
};

export const FALLBACK_ROCKET: Board = {
  size: 14,
  shapeName: 'Rocket',
  arrows: [
    {
      id: 0,
      direction: 'up',
      row: 1,
      column: 6,
      points: [
        { r: 3, c: 6 },
        { r: 1, c: 6 },
      ],
    },
    {
      id: 1,
      direction: 'up',
      row: 1,
      column: 7,
      points: [
        { r: 3, c: 7 },
        { r: 1, c: 7 },
      ],
    },
    {
      id: 2,
      direction: 'left',
      row: 10,
      column: 2,
      points: [
        { r: 8, c: 4 },
        { r: 10, c: 4 },
        { r: 10, c: 2 },
      ],
    },
    {
      id: 3,
      direction: 'right',
      row: 10,
      column: 11,
      points: [
        { r: 8, c: 9 },
        { r: 10, c: 9 },
        { r: 10, c: 11 },
      ],
    },
    {
      id: 4,
      direction: 'left',
      row: 5,
      column: 4,
      points: [
        { r: 6, c: 5 },
        { r: 5, c: 5 },
        { r: 5, c: 4 },
      ],
    },
    {
      id: 5,
      direction: 'right',
      row: 5,
      column: 9,
      points: [
        { r: 6, c: 8 },
        { r: 5, c: 8 },
        { r: 5, c: 9 },
      ],
    },
    {
      id: 6,
      direction: 'down',
      row: 12,
      column: 6,
      points: [
        { r: 9, c: 6 },
        { r: 12, c: 6 },
      ],
    },
    {
      id: 7,
      direction: 'down',
      row: 12,
      column: 7,
      points: [
        { r: 9, c: 7 },
        { r: 12, c: 7 },
      ],
    },
  ],
};

export const FALLBACK_SHAPES: Record<ShapeFamily, Board> = {
  fish: FALLBACK_FISH,
  butterfly: FALLBACK_BUTTERFLY,
  turtle: FALLBACK_TURTLE,
  rocket: FALLBACK_ROCKET,
};
