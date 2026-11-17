import { specialSeed } from '../src/specials/build.ts';
import { randomFrom } from '../src/game/generator.ts';
import { buildOccupancyMap, getOccupiedPoints, selfCollides, traceRoute, vectors, type Arrow, type Direction, type Point } from '../src/game/rules.ts';

const uRx = 16, uRy = 22, lRx = 12, lRy = 16;
// Left wing: 24 (ends at 40). Channel: 40..47. Body: 47..53. Channel: 53..60. Right wing: 76 (starts at 60).
const parts = [
  { region: 'left upper wing', contains: (a: number, b: number) => ((a - 24) / uRx) ** 2 + ((b - 32) / uRy) ** 2 <= 1 },
  { region: 'right upper wing', contains: (a: number, b: number) => ((a - 76) / uRx) ** 2 + ((b - 32) / uRy) ** 2 <= 1 },
  { region: 'left lower wing', contains: (a: number, b: number) => ((a - 26) / lRx) ** 2 + ((b - 66) / lRy) ** 2 <= 1 },
  { region: 'right lower wing', contains: (a: number, b: number) => ((a - 74) / lRx) ** 2 + ((b - 66) / lRy) ** 2 <= 1 },
  { region: 'body', contains: (a: number, b: number) => a >= 46 && a <= 54 && b >= 26 && b <= 54 },
  { region: 'head', contains: (a: number, b: number) => (a - 50)**2 + (b - 16)**2 <= 64 },
  // Wing holes
  { region: 'lu hole', contains: (a: number, b: number) => ((a - 24) / (uRx*0.55)) ** 2 + ((b - 32) / (uRy*0.55)) ** 2 <= 1, hole: true },
  { region: 'ru hole', contains: (a: number, b: number) => ((a - 76) / (uRx*0.55)) ** 2 + ((b - 32) / (uRy*0.55)) ** 2 <= 1, hole: true },
  { region: 'll hole', contains: (a: number, b: number) => ((a - 26) / (lRx*0.5)) ** 2 + ((b - 66) / (lRy*0.5)) ** 2 <= 1, hole: true },
  { region: 'rl hole', contains: (a: number, b: number) => ((a - 74) / (lRx*0.5)) ** 2 + ((b - 66) / (lRy*0.5)) ** 2 <= 1, hole: true },
];
const size = 30;
const mask = Array.from({ length: size }, () => Array(size).fill('.'));
for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
  const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
  if (parts.some((p: any) => p.hole && p.contains(x, y))) continue;
  if (parts.some((p: any) => !p.hole && p.contains(x, y))) mask[r][c] = '#';
}
const total = mask.flat().filter(c => c === '#').length;
console.log('Total cells:', total);

const n = size;
const maskCellsList: Point[] = [];
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mask[r][c] === '#') maskCellsList.push({ r, c });

let maxUsed = 0;
let bestUsedSet = new Set<number>();

for (let attempt = 0; attempt < 96; attempt++) {
  const rng = randomFrom(12345 + attempt);
  const arrows: Arrow[] = [];
  const used = new Set<number>();
  const allowed = (p: Point) => p.r >= 0 && p.r < n && p.c >= 0 && p.c < n && mask[p.r]?.[p.c] === '#' && !used.has(p.r * n + p.c);

  while (true) {
    const occupied = buildOccupancyMap(arrows);
    const remainingAllowed = maskCellsList.filter(p => !used.has(p.r * n + p.c));
    if (!remainingAllowed.length) break;

    let candidate: Arrow | undefined;
    let bestScore = -Infinity;
    for (let trial = 0; trial < 400; trial++) {
      const head = remainingAllowed[Math.floor(rng() * remainingAllowed.length)];
      const dirs: Direction[] = ['up', 'down', 'left', 'right'];
      const direction = dirs[Math.floor(rng() * 4)];
      const [dr, dc] = vectors[direction];
      const tail0 = { r: head.r - dr, c: head.c - dc };
      if (!allowed(tail0)) continue;
      const points: Point[] = [tail0, head];
      const pathKeys = new Set([head.r * n + head.c, tail0.r * n + tail0.c]);
      let tail = tail0;
      const length = 2 + Math.floor(rng() * 6);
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
  if (used.size > maxUsed) {
    maxUsed = used.size;
    bestUsedSet = new Set(used);
  }
}
console.log('Max used:', maxUsed, 'out of', total, 'percentage:', (maxUsed / total * 100).toFixed(1) + '%');
const unvisited = mask.map((row, r) => row.map((ch, c) => (ch === '#' && !bestUsedSet.has(r * n + c)) ? 'X' : ch).join(''));
console.log('Unvisited cells marked as X:');
console.log(unvisited.join('\n'));
