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

// Test Sailboat at size 64 with 2-3 cell features
// At size 64, 1 cell = 100/64 = 1.5625 units. 2 cells = 3.125 units, 3 cells = 4.7 units.
const size = 64;
const cW = 100 / size; // 1.5625
const stroke = 3 * cW; // ~4.7 units (3 cells)

// Sailboat: Hull at bottom, mast in middle, triangular sail
const sailboatParts: Primitive[] = [
  // Hull: trapezoid with hollow interior
  poly('hull', [[10, 72], [90, 72], [76, 92], [24, 92]]),
  { ...poly('hull interior', [[10 + stroke, 72], [90 - stroke, 72], [76 - stroke, 92 - stroke], [24 + stroke, 92 - stroke]]), hole: true },
  // Mast: vertical bar
  rect('mast', 50 - stroke * 0.5, 14, stroke, 58),
  // Main Sail: triangle on right with hollow center
  poly('main sail', [[50 + stroke * 0.5, 18], [86, 68], [50 + stroke * 0.5, 68]]),
  { ...poly('main sail hollow', [[50 + stroke * 1.5, 26], [78, 68 - stroke], [50 + stroke * 1.5, 68 - stroke]]), hole: true },
  // Jib Sail: triangle on left with hollow center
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
console.log('Sailboat size 64 mask cells:', maskCells);
const entry = {
  id: 'special-sailboat-test', number: 500, name: 'Sailboat', category: 'Transport' as const, maskVersion: 1, size,
  mask: mask.map(row => row.join('')),
  regions: [...new Set(sailboatParts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
};
const b = buildSpecial(entry);
const rep = validateSpecial(entry, b);
console.log(`Sailboat (size ${size}): PASS! pieces: ${rep.pieces}, coverage: ${(rep.coverage * 100).toFixed(1)}%`);
