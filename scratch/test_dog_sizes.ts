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

const dogParts: Primitive[] = [
  rect('body', 24, 42, 46, 22),
  rect('front legs', 58, 64, 12, 28),
  rect('back legs', 24, 64, 12, 28),
  rect('neck', 56, 24, 14, 20),
  ellipse('head', 66, 22, 14, 12),
  rect('snout', 72, 22, 16, 10),
  poly('ears', [[60, 16], [66, 4], [72, 16]]),
  poly('tail', [[24, 46], [10, 26], [16, 24], [26, 42]]),
  { ...ellipse('belly', 47, 53, 14, 6), hole: true },
];

for (const [number, size] of [[75, 30], [180, 40], [250, 48], [350, 56], [450, 64]]) {
  const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
  const regions = new Map<string, number[]>();
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
    if (dogParts.some(p => p.hole && p.contains(x, y))) continue;
    const active = dogParts.filter(p => !p.hole && p.contains(x, y));
    if (active.length) {
      mask[r][c] = '#';
      for (const p of active) {
        if (!regions.has(p.region)) regions.set(p.region, []);
        regions.get(p.region)!.push(r * size + c);
      }
    }
  }
  const entry = {
    id: `special-dog-${size}`, number, name: 'Dog', category: 'Animals' as const, maskVersion: 1, size,
    mask: mask.map(row => row.join('')),
    regions: [...new Set(dogParts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };
  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    console.log(`Dog size ${size}: PASS (${rep.pieces} arrows, cov ${(rep.coverage * 100).toFixed(1)}%)`);
  } catch (err: any) {
    console.log(`Dog size ${size}: FAIL - ${err.message}`);
  }
}
