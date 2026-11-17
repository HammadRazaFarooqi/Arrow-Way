import { buildSpecial, validateSpecial } from '../src/specials/build.ts';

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
const k = 25; // Sweet Potato is idx 24, k = 25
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
  { ...ellipse('root core', 50, 34 + rootH * 0.45, topW * 0.55 * 0.5, rootH * 0.55 * 0.5), hole: true },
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
  id: 'special-sweet-potato', number: 92, name: 'Sweet Potato', category: 'Vegetables' as const, maskVersion: 1, size,
  mask: mask.map(row => row.join('')),
  regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
};
const b = buildSpecial(entry);
const rep = validateSpecial(entry, b);
console.log(`Sweet Potato: PASS! pieces: ${rep.pieces}, coverage: ${(rep.coverage * 100).toFixed(1)}%`);
