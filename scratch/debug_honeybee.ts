import { buildSpecial, validateSpecial } from '../src/specials/build.ts';

type Primitive = { region: string; contains(x: number, y: number): boolean; hole?: boolean };
const ellipse = (region: string, x: number, y: number, rx: number, ry: number): Primitive => ({
  region, contains: (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 <= 1
});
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

const size = 36;
// Beautiful contoured insect with 2-3 cell features
const parts: Primitive[] = [
  // Upper wings: slender contoured loops
  ellipse('left upper wing', 24, 34, 18, 22),
  { ...ellipse('left upper hole', 24, 34, 11, 14), hole: true },
  ellipse('right upper wing', 76, 34, 18, 22),
  { ...ellipse('right upper hole', 76, 34, 11, 14), hole: true },

  // Lower wings: smaller contoured loops
  ellipse('left lower wing', 30, 68, 14, 18),
  { ...ellipse('left lower hole', 30, 68, 8, 11), hole: true },
  ellipse('right lower wing', 70, 68, 14, 18),
  { ...ellipse('right lower hole', 70, 68, 8, 11), hole: true },

  // Slender body (width 8 = ~3 cells on size 36)
  rect('body', 46, 20, 8, 64),
  // Head
  ellipse('head', 50, 16, 7, 7),
  // Antennae
  ellipse('antennae left', 38, 8, 6, 6),
  ellipse('antennae right', 62, 8, 6, 6),
  rect('stalk left', 42, 8, 6, 8),
  rect('stalk right', 52, 8, 6, 8),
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
const maskCells = mask.flat().filter(c => c === '#').length;
console.log('Mask cells total:', maskCells);
console.log('Mask:');
console.log(mask.map(r => r.join('')).join('\n'));

const entry = {
  id: 'special-honeybee', number: 120, name: 'Honeybee', category: 'Insects' as const, maskVersion: 1, size,
  mask: mask.map(row => row.join('')),
  regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
};
try {
  const b = buildSpecial(entry);
  const rep = validateSpecial(entry, b);
  console.log(`Honeybee (size ${size}): PASS! pieces: ${rep.pieces}, coverage: ${(rep.coverage * 100).toFixed(1)}%`);
} catch (e: any) {
  // Let us inspect best coverage
  let best = 0;
  const n = entry.size;
  const maskCellsList: Point[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (entry.mask[r]?.[c] === '#') maskCellsList.push({ r, c });

  for (let attempt = 0; attempt < 96; attempt++) {
    const rng = randomFrom(specialSeed(entry.id) + attempt);
    const arrows: Arrow[] = [];
    const used = new Set<number>();
    const allowed = (p: Point) => p.r >= 0 && p.r < n && p.c >= 0 && p.c < n && entry.mask[p.r]?.[p.c] === '#' && !used.has(p.r * n + p.c);

    while (true) {
      const occupied = buildOccupancyMap(arrows);
      const remainingAllowed = maskCellsList.filter(p => !used.has(p.r * n + p.c));
      if (!remainingAllowed.length) break;

      let candidate: Arrow | undefined;
      let bestScore = -Infinity;
      for (let trial = 0; trial < 180; trial++) {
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
    if (used.size > best) best = used.size;
  }
  console.log(`Failed. Best coverage was ${best} / ${maskCellsList.length} = ${(best / maskCellsList.length * 100).toFixed(1)}%`);
}
