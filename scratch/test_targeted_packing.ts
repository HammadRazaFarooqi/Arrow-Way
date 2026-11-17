import { specialSeed, specialGeneratorVersion } from '../src/specials/build.ts';
import { randomFrom } from '../src/game/generator.ts';
import { buildOccupancyMap, getOccupiedPoints, selfCollides, traceRoute, vectors, type Arrow, type Direction, type Point } from '../src/game/rules.ts';
import { validateSpecial } from '../src/specials/build.ts';

type Primitive = { region: string; contains(x: number, y: number): boolean; hole?: boolean };
const poly = (region: string, points: number[][]): Primitive => ({
  region, contains(x, y) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i], [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
});
const rect = (region: string, x: number, y: number, w: number, h: number): Primitive =>
  poly(region, [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);

const size = 64;
const cW = 100 / size;
const stroke = 3 * cW;

const sailboatParts: Primitive[] = [
  poly('hull', [[10, 72], [90, 72], [76, 92], [24, 92]]),
  { ...poly('hull interior', [[10 + stroke, 72], [90 - stroke, 72], [76 - stroke, 92 - stroke], [24 + stroke, 92 - stroke]]), hole: true },
  rect('mast', 50 - stroke * 0.5, 14, stroke, 58),
  poly('main sail', [[50 + stroke * 0.5, 18], [86, 68], [50 + stroke * 0.5, 68]]),
  { ...poly('main sail hollow', [[50 + stroke * 1.5, 26], [78, 68 - stroke], [50 + stroke * 1.5, 68 - stroke]]), hole: true },
  poly('jib sail', [[50 - stroke * 0.5, 26], [18, 68], [50 - stroke * 0.5, 68]]),
  { ...poly('jib sail hollow', [[50 - stroke * 1.5, 34], [26, 68 - stroke], [50 - stroke * 1.5, 68 - stroke]]), hole: true },
];

const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
const regions = new Map<string, number[]>();
for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
  const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
  if (sailboatParts.some(p => p.hole && p.contains(x, y))) continue;
  const active = sailboatParts.filter(p => !p.hole && p.contains(x, y));
  if (active.length) {
    mask[r][c] = '#';
    for (const p of active) {
      if (!regions.has(p.region)) regions.set(p.region, []);
      regions.get(p.region)!.push(r * size + c);
    }
  }
}
const maskCells = mask.flat().filter(c => c === '#').length;
console.log('Mask cells total:', maskCells);

const n = size;
const maskCellsList: Point[] = [];
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mask[r][c] === '#') maskCellsList.push({ r, c });

// Fast targeted packing
function packAttempt(seed: number) {
  const rng = randomFrom(seed);
  const arrows: Arrow[] = [];
  const used = new Set<number>();
  const allowed = (p: Point) => p.r >= 0 && p.r < n && p.c >= 0 && p.c < n && mask[p.r]?.[p.c] === '#' && !used.has(p.r * n + p.c);

  const isRayClear = (r: number, c: number, dr: number, dc: number) => {
    let curR = r + dr, curC = c + dc;
    while (curR >= 0 && curR < n && curC >= 0 && curC < n) {
      if (used.has(curR * n + curC)) return false;
      curR += dr;
      curC += dc;
    }
    return true;
  };

  while (true) {
    const remainingAllowed = maskCellsList.filter(p => !used.has(p.r * n + p.c));
    if (!remainingAllowed.length) break;

    // Find all (head, dir) pairs with clear ray
    const dirs: Direction[] = ['up', 'down', 'left', 'right'];
    let candidate: Arrow | undefined;
    let bestScore = -Infinity;

    // Try up to 120 trials of available clear-ray candidates
    for (let trial = 0; trial < 120; trial++) {
      const head = remainingAllowed[Math.floor(rng() * remainingAllowed.length)];
      const direction = dirs[Math.floor(rng() * 4)];
      const [dr, dc] = vectors[direction];
      const tail0 = { r: head.r - dr, c: head.c - dc };
      if (!allowed(tail0) || !isRayClear(head.r, head.c, dr, dc)) continue;

      const points: Point[] = [tail0, head];
      const pathKeys = new Set([head.r * n + head.c, tail0.r * n + tail0.c]);
      let tail = tail0;
      const maxLen = remainingAllowed.length < 50 ? 4 : 6;
      const length = 2 + Math.floor(rng() * maxLen);
      for (let step = 2; step < length; step++) {
        const options = Object.values(vectors).map(([vr, vc]) => ({ r: tail.r + vr, c: tail.c + vc })).filter(p => allowed(p) && !pathKeys.has(p.r * n + p.c));
        if (!options.length) break;
        tail = options[Math.floor(rng() * options.length)];
        points.unshift(tail);
        pathKeys.add(tail.r * n + tail.c);
      }
      const a: Arrow = { id: arrows.length, row: head.r, column: head.c, direction, points };
      if (selfCollides(a)) continue;

      // Check if tail blocks own exit ray
      let blocksSelf = false;
      let curR = head.r + dr, curC = head.c + dc;
      while (curR >= 0 && curR < n && curC >= 0 && curC < n) {
        if (pathKeys.has(curR * n + curC)) { blocksSelf = true; break; }
        curR += dr; curC += dc;
      }
      if (blocksSelf) continue;

      let orphanPenalty = 0;
      const checked = new Set<number>();
      for (const p of points) {
        for (const [vdr, vdc] of Object.values(vectors)) {
          const nr = p.r + vdr, nc = p.c + vdc, key = nr * n + nc;
          if (checked.has(key) || pathKeys.has(key) || !allowed({ r: nr, c: nc })) continue;
          checked.add(key);
          const hasNeighbor = Object.values(vectors).some(([ndr, ndc]) => {
            const nnr = nr + ndr, nnc = nc + ndc;
            return allowed({ r: nnr, c: nnc }) && !pathKeys.has(nnr * n + nnc);
          });
          if (!hasNeighbor) orphanPenalty++;
        }
      }
      const score = points.length - orphanPenalty * 5 + rng();
      if (score > bestScore) { bestScore = score; candidate = a; }
    }

    if (!candidate) break;
    for (const p of candidate.points) used.add(p.r * n + p.c);
    arrows.push(candidate);
  }

  return { arrows, coverage: used.size / maskCells };
}

const t0 = Date.now();
for (let attempt = 0; attempt < 20; attempt++) {
  const res = packAttempt(12345 + attempt);
  console.log(`Attempt ${attempt}: ${res.arrows.length} arrows, coverage: ${(res.coverage * 100).toFixed(1)}%`);
  if (res.coverage >= 0.90) {
    console.log(`SUCCESS in ${Date.now() - t0}ms! Coverage: ${(res.coverage * 100).toFixed(1)}%`);
    break;
  }
}
