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

// Test across all milestone sizes
const milestones = [
  { num: 1, size: 10 },
  { num: 10, size: 14 },
  { num: 25, size: 20 },
  { num: 50, size: 24 },
  { num: 75, size: 30 },
  { num: 120, size: 36 },
  { num: 180, size: 40 },
  { num: 250, size: 48 },
  { num: 350, size: 56 },
  { num: 450, size: 64 },
];

for (const m of milestones) {
  const size = m.size;
  const stroke = Math.max(3.2, 3.0 * (100 / size));
  const rx = 32, ry = 34;
  const innerRx = size >= 20 ? rx - stroke : 0;
  const innerRy = size >= 20 ? ry - stroke : 0;
  const stemW = Math.max(8, stroke * 1.2);
  const stemH = Math.max(14, stroke * 2.2);

  const parts: Primitive[] = [
    ellipse('fruit', 50, 56, rx, ry),
    ...(innerRx > 4 ? [{ ...ellipse('core', 50, 56, innerRx, innerRy), hole: true }] : []),
    rect('stem', 50 - stemW * 0.5, 56 - ry - stemH + 2, stemW, stemH + 4),
    ellipse('leaf', 50 + stroke * 1.6, 56 - ry - stroke * 0.5, stroke * 1.8, stroke * 1.1),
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
    id: `special-test-size-${size}`, number: m.num, name: `Test Size ${size}`, category: 'Fruits' as const,
    maskVersion: 1, size, mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };

  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    console.log(`Size ${size} (${b.arrows.length} arrows): PASS in ${Date.now() - t0}ms, cov ${(rep.coverage * 100).toFixed(1)}%`);
  } catch (err: any) {
    const b = buildSpecial(entry);
    const occ = new Set(b.arrows.flatMap(a => a.points).map(p => p.r * size + p.c));
    const total = mask.flat().filter(c => c === '#').length;
    console.log(`Size ${size}: FAIL - ${err.message}. Actual cov: ${occ.size}/${total} = ${(occ.size / total * 100).toFixed(1)}%`);
  }
}
