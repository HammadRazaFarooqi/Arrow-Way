import { difficultyFor } from './difficulty.ts';
import {
  directions,
  getOccupiedPoints,
  selfCollides,
  solve,
  vectors,
  type Arrow,
  type Board,
  type Direction,
  type Point,
} from './rules.ts';
import {
  FALLBACK_SHAPES,
  generateShapeSilhouette,
  getShapeFamilyForLevel,
  getShapeGridSize,
  isShapeLevel,
  type ShapeSilhouette,
} from './shapes.ts';

export const generatorVersion = 4;
export const shapeGeneratorVersion = 1;

export type Level = Board & {
  number: number;
  seed: number;
  solution: number[];
  shapeName?: string;
  usedFallback?: boolean;
};

export function seedFor(level: number, attempt: number): number {
  let hash = 2166136261;
  for (const character of `arrowway-v4-${level}-${attempt}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

export function shapeSeedFor(level: number, attempt: number): number {
  let hash = 2166136261;
  for (const character of `arrowway-shape-v${shapeGeneratorVersion}-${level}-${attempt}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

export function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

// -------------------------------------------------------------
// Normal Level Construction
// -------------------------------------------------------------

function constructLevel(
  size: number,
  targetCount: number,
  mask: string[] | undefined,
  isTutorial: boolean,
  random: () => number,
): Board {
  const isAllowed = (r: number, c: number) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    if (!mask) return true;
    return mask[r] && mask[r][c] === '#';
  };

  const occupied = new Uint8Array(size * size);
  const arrows: Arrow[] = [];
  const center = (size - 1) / 2;

  let freeCells: { r: number; c: number; idx: number }[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isAllowed(r, c)) {
        freeCells.push({ r, c, idx: r * size + c });
      }
    }
  }

  function isRayClear(r: number, c: number, dir: Direction): boolean {
    const [dr, dc] = vectors[dir];
    let er = r + dr;
    let ec = c + dc;
    while (er >= 0 && er < size && ec >= 0 && ec < size) {
      if (occupied[er * size + ec] === 1) return false;
      er += dr;
      ec += dc;
    }
    return true;
  }

  for (let iter = 0; iter < targetCount * 2; iter++) {
    if (arrows.length >= targetCount || freeCells.length === 0) break;

    const sampleSize = Math.min(freeCells.length, size <= 20 ? freeCells.length : 80);
    const candidates: { r: number; c: number; dir: Direction; distCenter: number }[] = [];

    for (let s = 0; s < sampleSize; s++) {
      const idx = size <= 20 ? s : Math.floor(random() * freeCells.length);
      const cell = freeCells[idx];
      if (occupied[cell.idx] === 1) continue;

      for (const dir of directions) {
        if (isRayClear(cell.r, cell.c, dir)) {
          const distCenter = Math.hypot(cell.r - center, cell.c - center);
          candidates.push({ r: cell.r, c: cell.c, dir, distCenter });
        }
      }
    }

    if (candidates.length === 0) {
      if (size > 20 && sampleSize < freeCells.length) {
        for (const cell of freeCells) {
          for (const dir of directions) {
            if (isRayClear(cell.r, cell.c, dir)) {
              candidates.push({
                r: cell.r,
                c: cell.c,
                dir,
                distCenter: Math.hypot(cell.r - center, cell.c - center),
              });
            }
          }
          if (candidates.length > 30) break;
        }
      }
      if (candidates.length === 0) break;
    }

    if (isTutorial) {
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
    } else {
      const phase = arrows.length / targetCount;
      if (phase < 0.6) {
        candidates.sort((a, b) => (a.distCenter - b.distCenter) + (random() - 0.5) * 1.5);
      } else {
        candidates.sort((a, b) => (b.distCenter - a.distCenter) + (random() - 0.5) * 1.5);
      }
    }

    let placed = false;
    for (const head of candidates.slice(0, 30)) {
      const [dr, dc] = vectors[head.dir];
      const backDir = [-dr, -dc] as const;
      const maxSeg1 = isTutorial
        ? 1 + Math.floor(random() * 2)
        : 1 + Math.floor(random() * (size >= 30 ? 6 : 4));
      const pts: Point[] = [{ r: head.r, c: head.c }];
      let curR = head.r;
      let curC = head.c;

      for (let step = 1; step <= maxSeg1; step++) {
        const nr = curR + backDir[0];
        const nc = curC + backDir[1];
        if (!isAllowed(nr, nc) || occupied[nr * size + nc] === 1) break;
        curR = nr;
        curC = nc;
      }
      if (curR === head.r && curC === head.c) continue;
      pts.unshift({ r: curR, c: curC });

      const turnProb = isTutorial ? 0.85 : 0.80;
      if (random() < turnProb) {
        const turnDirs =
          head.dir === 'up' || head.dir === 'down'
            ? ([[0, 1], [0, -1]] as const)
            : ([[1, 0], [-1, 0]] as const);
        const turn = turnDirs[Math.floor(random() * turnDirs.length)];
        const maxSeg2 = isTutorial
          ? 1 + Math.floor(random() * 2)
          : 1 + Math.floor(random() * 3);
        let tr = curR;
        let tc = curC;
        let turned = 0;
        for (let s = 1; s <= maxSeg2; s++) {
          const nr = tr + turn[0];
          const nc = tc + turn[1];
          if (!isAllowed(nr, nc) || occupied[nr * size + nc] === 1) break;
          tr = nr;
          tc = nc;
          turned++;
        }
        if (turned > 0) {
          pts.unshift({ r: tr, c: tc });
          curR = tr;
          curC = tc;

          if (!isTutorial && random() < 0.45) {
            const secondDirs =
              turn[0] === 0
                ? ([[1, 0], [-1, 0]] as const)
                : ([[0, 1], [0, -1]] as const);
            const turn2 = secondDirs[Math.floor(random() * secondDirs.length)];
            let sr = curR;
            let sc = curC;
            let turned2 = 0;
            for (let s = 1; s <= 3; s++) {
              const nr = sr + turn2[0];
              const nc = sc + turn2[1];
              if (!isAllowed(nr, nc) || occupied[nr * size + nc] === 1) break;
              sr = nr;
              sc = nc;
              turned2++;
            }
            if (turned2 > 0) pts.unshift({ r: sr, c: sc });
          }
        }
      }

      const candidate: Arrow = {
        id: arrows.length,
        points: pts,
        row: head.r,
        column: head.c,
        direction: head.dir,
      };

      if (selfCollides(candidate)) continue;
      const occPts = getOccupiedPoints(candidate);
      if (occPts.some((p) => occupied[p.r * size + p.c] === 1)) continue;

      occPts.forEach((p) => (occupied[p.r * size + p.c] = 1));
      arrows.push(candidate);
      placed = true;
      break;
    }

    if (placed) {
      freeCells = freeCells.filter((c) => occupied[c.idx] === 0);
    }
  }

  const sorted = arrows.map((a, idx) => ({ ...a, id: idx }));
  return { size, arrows: sorted };
}

// -------------------------------------------------------------
// Procedural Shape Level Construction (Reverse-Removal Order)
// -------------------------------------------------------------

function constructShapeLevel(
  silhouette: ShapeSilhouette,
  targetCount: number,
  rng: () => number,
): Board | null {
  const { size, mask, featureCells } = silhouette;
  const isAllowed = (r: number, c: number) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    return mask[r] && mask[r][c] === '#';
  };

  const occupied = new Map<string, number>();
  const arrows: Arrow[] = [];

  for (let id = 0; id < targetCount; id++) {
    // In reverse removal order:
    // Candidate arrow's exit ray must be clear to board edge given currently occupied cells.
    const candidateHeads: { r: number; c: number; dir: Direction; isFeature: boolean }[] = [];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isAllowed(r, c) || occupied.has(`${r},${c}`)) continue;

        const isFeature = featureCells.some((p) => p.r === r && p.c === c);

        for (const dir of directions) {
          const [dr, dc] = vectors[dir];
          let er = r + dr;
          let ec = c + dc;
          let clear = true;
          while (er >= 0 && er < size && ec >= 0 && ec < size) {
            if (occupied.has(`${er},${ec}`)) {
              clear = false;
              break;
            }
            er += dr;
            ec += dc;
          }
          if (clear) {
            candidateHeads.push({ r, c, dir, isFeature });
          }
        }
      }
    }

    if (candidateHeads.length === 0) break;

    // Prioritize feature cells (e.g. fish tail, butterfly wing tips, turtle flippers, rocket fins)
    candidateHeads.sort((a, b) => {
      if (a.isFeature !== b.isFeature) return a.isFeature ? -1 : 1;
      return rng() - 0.5;
    });

    let placed = false;
    for (const head of candidateHeads) {
      const [dr, dc] = vectors[head.dir];
      const backDir = [-dr, -dc] as const;

      // Segment 1 (straight back opposite to dir)
      const maxSeg1 = 1 + Math.floor(rng() * 3);
      const pts: Point[] = [{ r: head.r, c: head.c }];
      let curR = head.r;
      let curC = head.c;

      for (let step = 1; step <= maxSeg1; step++) {
        const nr = curR + backDir[0];
        const nc = curC + backDir[1];
        if (!isAllowed(nr, nc) || occupied.has(`${nr},${nc}`)) break;
        curR = nr;
        curC = nc;
      }
      if (curR === head.r && curC === head.c) continue;
      pts.unshift({ r: curR, c: curC });

      // Turn 1 (90 degree bend) - 80% probability
      if (rng() < 0.8) {
        const turnDirs =
          head.dir === 'up' || head.dir === 'down'
            ? ([[0, 1], [0, -1]] as const)
            : ([[1, 0], [-1, 0]] as const);
        const shuffledTurnDirs = [...turnDirs].sort(() => rng() - 0.5);

        for (const tdir of shuffledTurnDirs) {
          const maxSeg2 = 1 + Math.floor(rng() * 2);
          let tr = curR;
          let tc = curC;
          let turnSteps = 0;
          for (let s = 1; s <= maxSeg2; s++) {
            const nr = tr + tdir[0];
            const nc = tc + tdir[1];
            if (!isAllowed(nr, nc) || occupied.has(`${nr},${nc}`)) break;
            tr = nr;
            tc = nc;
            turnSteps++;
          }
          if (turnSteps > 0) {
            pts.unshift({ r: tr, c: tc });
            curR = tr;
            curC = tc;

            // Optional Turn 2 for larger shapes (size >= 12)
            if (size >= 12 && rng() < 0.45) {
              const secondDirs =
                tdir[0] === 0
                  ? ([[1, 0], [-1, 0]] as const)
                  : ([[0, 1], [0, -1]] as const);
              const shuffledSecondDirs = [...secondDirs].sort(() => rng() - 0.5);
              for (const sdir of shuffledSecondDirs) {
                let sr = curR;
                let sc = curC;
                let sSteps = 0;
                for (let s = 1; s <= 2; s++) {
                  const nr = sr + sdir[0];
                  const nc = sc + sdir[1];
                  if (!isAllowed(nr, nc) || occupied.has(`${nr},${nc}`)) break;
                  sr = nr;
                  sc = nc;
                  sSteps++;
                }
                if (sSteps > 0) {
                  pts.unshift({ r: sr, c: sc });
                  break;
                }
              }
            }
            break;
          }
        }
      }

      const candidate: Arrow = {
        id,
        points: pts,
        row: head.r,
        column: head.c,
        direction: head.dir,
      };

      // Reject pieces whose exit ray intersects their own body
      if (selfCollides(candidate)) continue;

      const occPts = getOccupiedPoints(candidate);
      const isFree = occPts.every((p) => !occupied.has(`${p.r},${p.c}`));
      const uniqueKeys = new Set(occPts.map((p) => `${p.r},${p.c}`));

      if (isFree && uniqueKeys.size === occPts.length && occPts.length >= 2) {
        occPts.forEach((p) => occupied.set(`${p.r},${p.c}`, id));
        arrows.push(candidate);
        placed = true;
        break;
      }
    }

    if (!placed && candidateHeads.length < 3) break;
  }

  // Renumber IDs sequentially
  const sorted = arrows.map((a, idx) => ({ ...a, id: idx }));
  return {
    size,
    arrows: sorted,
    shapeName: silhouette.displayName,
  };
}

export function generateShapeLevel(number: number): Level {
  const masterSeed = shapeSeedFor(number, 0);
  const { family, displayName } = getShapeFamilyForLevel(number, masterSeed);
  const size = getShapeGridSize(number);

  let bestBoard: Board | null = null;
  let bestSolution: number[] | null = null;
  let bestSeed = 0;

  for (let attempt = 0; attempt < 8; attempt++) {
    const seed = shapeSeedFor(number, attempt);
    const rng = randomFrom(seed);
    const silhouette = generateShapeSilhouette(family, size, rng, number === 10);
    const targetCount = Math.max(7, Math.floor(silhouette.totalCells / 3.2));

    const board = constructShapeLevel(silhouette, targetCount, rng);
    if (board && board.arrows.length > 0) {
      // 1. Measure coverage
      const occupiedCount = board.arrows.reduce(
        (sum, a) => sum + getOccupiedPoints(a).length,
        0,
      );
      const coverage = occupiedCount / silhouette.totalCells;

      // 2. Check defining feature coverage
      const featureCovered =
        silhouette.featureCells.length === 0 ||
        silhouette.featureCells.some((fc) =>
          board.arrows.some((a) =>
            getOccupiedPoints(a).some((p) => p.r === fc.r && p.c === fc.c),
          ),
        );

      // 3. Replay through gameplay collision rules
      const solution = solve(board);

      if (coverage >= 0.5 && featureCovered && solution && solution.length === board.arrows.length) {
        if (!bestBoard || board.arrows.length > bestBoard.arrows.length) {
          bestBoard = board;
          bestSolution = solution;
          bestSeed = seed;

          // If high coverage achieved, early break
          if (coverage >= 0.6) {
            break;
          }
        }
      }
    }
  }

  if (bestBoard && bestSolution) {
    return {
      size: bestBoard.size,
      arrows: bestBoard.arrows,
      shapeName: displayName,
      number,
      seed: bestSeed,
      solution: bestSolution,
      usedFallback: false,
    };
  }

  // Validated deterministic fallback for this shape family
  const fallback = FALLBACK_SHAPES[family];
  const fallbackBoard: Board = {
    size: Math.max(size, fallback.size),
    arrows: fallback.arrows,
    shapeName: displayName,
  };
  const fallbackSolution = solve(fallbackBoard) || fallback.arrows.map((a) => a.id);

  return {
    size: fallbackBoard.size,
    arrows: fallbackBoard.arrows,
    shapeName: displayName,
    number,
    seed: masterSeed,
    solution: fallbackSolution,
    usedFallback: true,
  };
}

// -------------------------------------------------------------
// Primary Level Generator Dispatch
// -------------------------------------------------------------

export function generateLevel(number: number): Level {
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new RangeError('Level must be a positive safe integer.');
  }

  // Shape levels: every positive level divisible by 10

  // Normal levels: route through standard generator
  const { size, count, shapeName, mask, isTutorial } = difficultyFor(number);

  let bestBoard: Board | null = null;
  let bestSolution: number[] | null = null;
  let bestSeed = 0;

  for (let attempt = 0; attempt < 8; attempt++) {
    const seed = seedFor(number, attempt);
    const board = constructLevel(size, count, mask, isTutorial, randomFrom(seed));
    board.shapeName = shapeName;

    if (board.arrows.length > 0) {
      // Replay the whole solution through gameplay rules
      const solution = solve(board);
      if (solution && solution.length === board.arrows.length) {
        if (!bestBoard || board.arrows.length > bestBoard.arrows.length) {
          bestBoard = board;
          bestSolution = solution;
          bestSeed = seed;

          const minAcceptable = isTutorial ? Math.min(count, 6) : Math.round(count * 0.80);
          if (board.arrows.length >= minAcceptable) {
            break;
          }
        }
      }
    }
  }

  if (bestBoard && bestSolution) {
    return {
      size: bestBoard.size,
      arrows: bestBoard.arrows,
      shapeName,
      number,
      seed: bestSeed,
      solution: bestSolution,
      usedFallback: false,
    };
  }

  // Validated fallback: tutorial-friendly 10x10 board with bent paths
  const fallbackArrows: Arrow[] = [
    {
      id: 0,
      points: [
        { r: 2, c: 2 },
        { r: 4, c: 2 },
        { r: 4, c: 4 },
      ],
      row: 4,
      column: 4,
      direction: 'right',
    },
    {
      id: 1,
      points: [
        { r: 1, c: 6 },
        { r: 3, c: 6 },
      ],
      row: 3,
      column: 6,
      direction: 'down',
    },
    {
      id: 2,
      points: [
        { r: 7, c: 5 },
        { r: 5, c: 5 },
      ],
      row: 5,
      column: 5,
      direction: 'up',
    },
    {
      id: 3,
      points: [
        { r: 6, c: 2 },
        { r: 6, c: 0 },
      ],
      row: 6,
      column: 0,
      direction: 'left',
    },
  ];

  const fallbackBoard: Board = {
    size: Math.max(10, size),
    arrows: fallbackArrows,
    shapeName,
  };
  const fallbackSolution = solve(fallbackBoard) || [0, 1, 2, 3];

  return {
    size: Math.max(10, size),
    arrows: fallbackArrows,
    shapeName,
    number,
    seed: seedFor(number, 0),
    solution: fallbackSolution,
    usedFallback: true,
  };
}
