import { specialSeed, specialGeneratorVersion, type SpecialBoard } from '../src/specials/build.ts';
import { randomFrom } from '../src/game/generator.ts';
import { buildOccupancyMap, getOccupiedPoints, indexArrows, selfCollides, traceRoute, vectors, type Arrow, type Direction, type Point } from '../src/game/rules.ts';
import { gridSizeFor } from '../src/game/progression.ts';
import type { MaskEntry } from '../src/specials/catalog.ts';
import { validateSpecial } from '../src/specials/build.ts';

export function optimizedBuildSpecial(entry: MaskEntry): SpecialBoard {
  const n = entry.size;
  let best: SpecialBoard | undefined;
  let bestCoverage = 0;
  const maskCells: Point[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (entry.mask[r]?.[c] === '#') maskCells.push({ r, c });

  for (let attempt = 0; attempt < 96; attempt++) {
    const rng = randomFrom(specialSeed(entry.id) + attempt);
    const arrows: Arrow[] = [];
    const used = new Set<number>();
    const allowed = (p: Point) => p.r >= 0 && p.r < n && p.c >= 0 && p.c < n && entry.mask[p.r]?.[p.c] === '#' && !used.has(p.r * n + p.c);

    while (true) {
      const occupied = buildOccupancyMap(arrows);
      const remainingAllowed = maskCells.filter(p => !used.has(p.r * n + p.c));
      if (!remainingAllowed.length) break;

      let candidate: Arrow | undefined;
      let bestScore = -Infinity;
      const isTight = remainingAllowed.length < maskCells.length * 0.3 || remainingAllowed.length < 35;
      const trialCount = isTight ? 320 : 180;
      const maxLen = isTight ? 3 : 6;

      for (let trial = 0; trial < trialCount; trial++) {
        const head = remainingAllowed[Math.floor(rng() * remainingAllowed.length)];
        const dirs: Direction[] = ['up', 'down', 'left', 'right'];
        const direction = dirs[Math.floor(rng() * 4)];
        const [dr, dc] = vectors[direction];
        const tail0 = { r: head.r - dr, c: head.c - dc };
        if (!allowed(tail0)) continue;
        const points: Point[] = [tail0, head];
        const pathKeys = new Set([head.r * n + head.c, tail0.r * n + tail0.c]);
        let tail = tail0;
        const length = 2 + Math.floor(rng() * maxLen);
        for (let step = 2; step < length; step++) {
          const options = Object.values(vectors).map(([vr, vc]) => ({ r: tail.r + vr, c: tail.c + vc })).filter(p => allowed(p) && !pathKeys.has(p.r * n + p.c));
          if (!options.length) break;
          tail = options[Math.floor(rng() * options.length)];
          points.unshift(tail);
          pathKeys.add(tail.r * n + tail.c);
        }
        const a: Arrow = { id: arrows.length, row: head.r, column: head.c, direction, points };
        if (selfCollides(a) || traceRoute(n, a, occupied).blocker) continue;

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
    const board: SpecialBoard = {
      number: entry.number, specialId: entry.id, generator: specialGeneratorVersion,
      maskVersion: entry.maskVersion, size: n, seed: specialSeed(entry.id) + attempt, shapeName: entry.name,
      arrows, solution: arrows.map(a => a.id).reverse(), usedFallback: false
    };
    if (used.size > bestCoverage) { best = board; bestCoverage = used.size; }
    try { validateSpecial(entry, board); return board; } catch { /* bounded deterministic repair */ }
  }
  if (!best) throw new Error(entry.id + ': no layout');
  validateSpecial(entry, best);
  return best;
}

// Test Sweet Potato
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
const ellipse = (region: string, x: number, y: number, rx: number, ry: number): Primitive => ({
  region, contains: (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 <= 1
});
const rect = (region: string, x: number, y: number, w: number, h: number): Primitive =>
  poly(region, [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);

const size = 30;
const k = 25;
const topW = 32 + (k * 7 % 13);
const botW = 12 + (k * 5 % 9);
const rootH = 44 + (k * 7 % 13);
const parts: Primitive[] = [
  poly('root', [
    [50 - topW * 0.5, 34],
    [50 + topW * 0.5, 34],
    [50 + botW * 0.5, 34 + rootH],
    [50 - botW * 0.5, 34 + rootH],
  ]),
  rect('leaves', 44, 10 + (k % 4) * 2, 12, 28),
  ellipse('leaves', 32 - (k % 5) * 2, 20 + (k % 3) * 2, 18 + (k % 4) * 2, 11 + (k % 3) * 2),
  ellipse('leaves', 68 + (k % 5) * 2, 20 + (k % 3) * 2, 18 + (k % 4) * 2, 11 + (k % 3) * 2),
  { ...ellipse('root core', 50, 34 + rootH * 0.45, topW * 0.28, rootH * 0.25), hole: true },
];

const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
const regions = new Map<string, number[]>();
for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
  const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
  if (parts.some(p => p.hole && p.contains(x, y))) continue;
  const active = parts.filter(p => !p.hole && p.contains(x, y));
  if (active.length) {
    mask[r][c] = '#';
    for (const p of active) {
      if (!regions.has(p.region)) regions.set(p.region, []);
      regions.get(p.region)!.push(r * size + c);
    }
  }
}
const entry = {
  id: 'special-sweet-potato-orig', number: 92, name: 'Sweet Potato', category: 'Vegetables' as const, maskVersion: 1, size,
  mask: mask.map(row => row.join('')),
  regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
};

const b = optimizedBuildSpecial(entry);
const rep = validateSpecial(entry, b);
console.log(`Original Sweet Potato with optimized build: PASS! (${rep.pieces} arrows, cov ${(rep.coverage * 100).toFixed(1)}%)`);
