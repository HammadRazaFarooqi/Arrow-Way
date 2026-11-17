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

const size = 40;
const k = 55;
const bodyW = 36 + (k * 7 % 15);
const bodyH = 22 + (k * 5 % 9);
const legH = 22 + (k * 6 % 11);
const snoutLen = 12 + (k * 4 % 9);

const parts: Primitive[] = [
  rect('body', 26, 42, bodyW, bodyH),
  rect('front legs', 26 + bodyW - 14, 42 + bodyH, 12, legH),
  rect('back legs', 26, 42 + bodyH, 12, legH),
  rect('neck', 26 + bodyW - 14, 24, 16, 20),
  ellipse('head', 26 + bodyW - 2, 24, 15, 13),
  rect('snout', 26 + bodyW + 4, 24, snoutLen, 11),
  poly('ears', [[26 + bodyW - 8, 18], [26 + bodyW - 2, 6 + (k % 4) * 2], [26 + bodyW + 4, 18]]),
  poly('tail', [[26, 44], [14 - (k % 4) * 2, 28 + (k % 5) * 2], [20, 26], [28, 42]]),
  // Belly opening cutting up into the body
  { ...ellipse('belly', 26 + bodyW * 0.45, 42 + bodyH * 0.65, bodyW * 0.32, bodyH * 0.45), hole: true },
  { ...ellipse('body core', 26 + bodyW * 0.48, 42 + bodyH * 0.35, bodyW * 0.25, bodyH * 0.28), hole: true },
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
  id: 'special-pig', number: 220, name: 'Pig', category: 'Animals' as const, maskVersion: 1, size,
  mask: mask.map(row => row.join('')),
  regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
};
const b = buildSpecial(entry);
const rep = validateSpecial(entry, b);
console.log(`Pig: PASS! pieces: ${rep.pieces}, coverage: ${(rep.coverage * 100).toFixed(1)}%`);
