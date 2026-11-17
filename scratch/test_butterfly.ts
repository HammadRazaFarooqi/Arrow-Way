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

const size = 30;
// Test different wing/antenna configurations
for (const eyeR of [0, 8, 10]) {
  const parts: Primitive[] = [
    ellipse('left upper wing', 26, 32, 22, 24),
    ellipse('right upper wing', 74, 32, 22, 24),
    ellipse('left lower wing', 30, 70, 18, 20),
    ellipse('right lower wing', 70, 70, 18, 20),
    ...(eyeR > 0 ? [
      { ...ellipse('left upper eye', 26, 32, eyeR, eyeR), hole: true },
      { ...ellipse('right upper eye', 74, 32, eyeR, eyeR), hole: true },
    ] : []),
    rect('body', 44, 16, 12, 68),
    ellipse('antennae left', 34, 10, 8, 8),
    ellipse('antennae right', 66, 10, 8, 8),
  ];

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
  const entry = {
    id: `special-butterfly-${eyeR}`, number: 75, name: 'Butterfly', category: 'Insects' as const, maskVersion: 1, size,
    mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };
  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    console.log(`eyeR ${eyeR}: PASS! cov ${(rep.coverage * 100).toFixed(1)}%, pieces: ${rep.pieces}`);
  } catch (err: any) {
    console.log(`eyeR ${eyeR}: FAIL: ${err.message}`);
  }
}
