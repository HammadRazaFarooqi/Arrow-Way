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
for (let k = 1; k <= 5; k++) {
  const uRx = 16 + (k * 3 % 7);
  const uRy = 18 + (k * 5 % 7);
  const lRx = 12 + (k * 2 % 5);
  const lRy = 14 + (k * 3 % 5);
  const antSpread = 12 + (k % 4) * 2;

  const parts: Primitive[] = [
    ellipse('left upper wing', 28, 34, uRx, uRy),
    ellipse('right upper wing', 72, 34, uRx, uRy),
    ellipse('left lower wing', 32, 68, lRx, lRy),
    ellipse('right lower wing', 68, 68, lRx, lRy),
    rect('body', 45, 18, 10, 66),
    ellipse('antennae left', 50 - antSpread, 10, 8, 8),
    ellipse('antennae right', 50 + antSpread, 10, 8, 8),
    rect('stalk left', 45 - antSpread * 0.5, 10, 10, 10),
    rect('stalk right', 55, 10, 10, 10),
    // Interior holes for 2-3 cell wall thickness
    { ...ellipse('left upper eye', 28, 34, uRx * 0.55, uRy * 0.55), hole: true },
    { ...ellipse('right upper eye', 72, 34, uRx * 0.55, uRy * 0.55), hole: true },
    { ...ellipse('left lower eye', 32, 68, lRx * 0.5, lRy * 0.5), hole: true },
    { ...ellipse('right lower eye', 68, 68, lRx * 0.5, lRy * 0.5), hole: true },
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
    id: `special-insect-${k}`, number: 116 + k, name: `Insect ${k}`, category: 'Insects' as const, maskVersion: 1, size,
    mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };
  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    console.log(`Insect ${k}: PASS (${(rep.coverage * 100).toFixed(1)}%, ${rep.pieces} arrows)`);
  } catch (err: any) {
    console.log(`Insect ${k}: FAIL - ${err.message}`);
  }
}
