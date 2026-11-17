import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { boardThumbnail } from '../src/ui/boardThumbnail.ts';
import { writeFileSync } from 'node:fs';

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

function makeEntry(id: string, number: number, size: number, name: string, category: any, parts: Primitive[]) {
  const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
  const regions = new Map<string, number[]>();
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
    if (parts.some(p => p.hole && p.contains(x, y))) continue;
    const active = parts.filter(p => !p.hole && p.contains(x, y));
    if (!active.length) continue;
    mask[r][c] = '#';
    for (const p of active) {
      if (!regions.has(p.region)) regions.set(p.region, []);
      regions.get(p.region)!.push(r * size + c);
    }
  }
  return {
    id, number, name, category, maskVersion: 1, size,
    mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };
}

// 1. Trophy (Size 30)
const trophyParts: Primitive[] = [
  // Cup bowl
  poly('cup', [[26, 14], [74, 14], [68, 52], [32, 52]]),
  { ...poly('cup hollow', [[36, 14], [64, 14], [60, 44], [40, 44]]), hole: true },
  // Left handle
  poly('left handle', [[12, 18], [28, 18], [28, 26], [22, 26], [22, 40], [32, 44], [30, 50], [14, 44]]),
  // Right handle
  poly('right handle', [[72, 18], [88, 18], [86, 44], [70, 50], [68, 44], [78, 40], [78, 26], [72, 26]]),
  // Stem
  rect('stem', 44, 52, 12, 22),
  // Base
  poly('base', [[20, 92], [32, 74], [68, 74], [80, 92]]),
  { ...ellipse('base cutout', 50, 94, 16, 8), hole: true },
];

// 2. Anchor (Size 30)
const anchorParts: Primitive[] = [
  ellipse('ring', 50, 14, 15, 12),
  { ...ellipse('ring hole', 50, 14, 7, 6), hole: true },
  rect('crossbar', 20, 26, 60, 8),
  rect('shank', 45, 20, 10, 64),
  poly('flukes', [
    [16, 54], [26, 54], [26, 76],
    [50, 88], [74, 76], [74, 54], [84, 54],
    [84, 82], [50, 96], [16, 82]
  ]),
];

// 3. Dog (Size 30)
const dogParts: Primitive[] = [
  // Body with hollow belly
  rect('body', 24, 42, 46, 22),
  // Front legs
  rect('front legs', 58, 64, 12, 28),
  // Back legs
  rect('back legs', 24, 64, 12, 28),
  // Neck
  rect('neck', 56, 24, 14, 20),
  // Head
  ellipse('head', 66, 22, 14, 12),
  // Snout
  rect('snout', 72, 22, 16, 10),
  // Ears
  poly('ears', [[60, 16], [66, 4], [72, 16]]),
  // Tail
  poly('tail', [[24, 46], [10, 26], [16, 24], [26, 42]]),
  // Belly opening
  { ...ellipse('belly', 47, 53, 14, 6), hole: true },
];

// 4. Butterfly (Size 30)
const butterflyParts: Primitive[] = [
  ellipse('left upper wing', 26, 32, 22, 24),
  ellipse('right upper wing', 74, 32, 22, 24),
  ellipse('left lower wing', 30, 70, 18, 20),
  ellipse('right lower wing', 70, 70, 18, 20),
  { ...ellipse('left upper eye', 26, 32, 10, 11), hole: true },
  { ...ellipse('right upper eye', 74, 32, 10, 11), hole: true },
  { ...ellipse('left lower eye', 30, 70, 8, 9), hole: true },
  { ...ellipse('right lower eye', 70, 70, 8, 9), hole: true },
  rect('body', 44, 16, 12, 68),
  ellipse('head', 50, 14, 10, 8),
  ellipse('antennae left', 38, 8, 7, 7),
  ellipse('antennae right', 62, 8, 7, 7),
  rect('stalk left', 42, 8, 6, 8),
  rect('stalk right', 52, 8, 6, 8),
];

const samples = [
  { name: 'Trophy', parts: trophyParts },
  { name: 'Anchor', parts: anchorParts },
  { name: 'Dog', parts: dogParts },
  { name: 'Butterfly', parts: butterflyParts },
];

for (const s of samples) {
  const entry = makeEntry(`special-${s.name.toLowerCase()}`, 75, 30, s.name, 'Everyday objects', s.parts);
  const board = buildSpecial(entry);
  const rep = validateSpecial(entry, board);
  console.log(`${s.name}: PASS! pieces: ${rep.pieces}, coverage: ${(rep.coverage * 100).toFixed(1)}%`);
  writeFileSync(`previews/specials/sample-${s.name.toLowerCase()}.svg`, boardThumbnail(board));
}
console.log('All 4 sample shapes built and rendered to SVG!');
