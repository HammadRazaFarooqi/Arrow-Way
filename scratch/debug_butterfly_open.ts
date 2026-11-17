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

const size = 30;
// Butterfly with open channels to edges
const parts: Primitive[] = [
  // Upper wings: angled up and outward, leaves center top completely open
  poly('left upper wing', [[44, 46], [12, 38], [10, 14], [34, 12], [44, 38]]),
  { ...poly('lu hole', [[38, 40], [18, 34], [18, 20], [32, 18], [38, 34]]), hole: true },

  poly('right upper wing', [[56, 46], [56, 38], [66, 12], [90, 14], [88, 38]]),
  { ...poly('ru hole', [[62, 40], [62, 34], [68, 18], [82, 20], [82, 34]]), hole: true },

  // Lower wings: angled down and outward, leaves center bottom open
  poly('left lower wing', [[44, 52], [44, 60], [20, 84], [14, 64], [44, 48]]),
  { ...poly('ll hole', [[40, 54], [40, 60], [24, 76], [20, 64], [40, 52]]), hole: true },

  poly('right lower wing', [[56, 52], [56, 48], [86, 64], [80, 84], [56, 60]]),
  { ...poly('rl hole', [[60, 54], [60, 52], [80, 64], [76, 76], [60, 60]]), hole: true },

  // Body in center
  rect('body', 45, 26, 10, 48),
  // Head
  ellipse('head', 50, 20, 8, 8),
  // Antennae
  poly('antennae left', [[46, 16], [32, 6], [36, 4], [50, 14]]),
  poly('antennae right', [[54, 16], [50, 14], [64, 4], [68, 6]]),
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
const entry = {
  id: 'special-butterfly-v2', number: 75, name: 'Butterfly', category: 'Insects' as const, maskVersion: 1, size,
  mask: mask.map(row => row.join('')),
  regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
};
const b = buildSpecial(entry);
const rep = validateSpecial(entry, b);
console.log(`Butterfly (size ${size}): PASS! pieces: ${rep.pieces}, coverage: ${(rep.coverage * 100).toFixed(1)}%`);
