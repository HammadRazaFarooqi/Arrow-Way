import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { gridSizeFor } from '../src/game/progression.ts';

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

for (const holeFactor of [0.5, 0.55, 0.6, 0.65, 0.7]) {
  const k = 42;
  const rx = 24 + (k * 7 % 11);
  const ry = 26 + (k * 9 % 11);
  const stemH = 16 + (k * 5 % 13);
  const leafAngle = 1;
  const parts: Primitive[] = [
    ellipse('fruit', 50 - rx * 0.35, 56, rx * 0.75, ry),
    ellipse('fruit', 50 + rx * 0.35, 56, rx * 0.75, ry),
    { ...ellipse('core', 50, 56, rx * holeFactor, ry * holeFactor), hole: true },
    rect('stem', 44, Math.max(6, 56 - ry - stemH + 4), 12, stemH + 6),
    ellipse('leaf', 50 + leafAngle * 18, Math.max(10, 56 - ry - stemH * 0.4), 18 + (k % 4) * 2, 11 + (k % 3) * 2),
  ];
  const size = 24;
  const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
  const regions = new Map<string, number[]>();
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
    if (parts.some(p => p.hole && p.contains(x, y))) continue;
    const activeParts = parts.filter(p => !p.hole && p.contains(x, y));
    if (!activeParts.length) continue;
    mask[r][c] = '#';
    for (const p of activeParts) {
      if (!regions.has(p.region)) regions.set(p.region, []);
      regions.get(p.region)!.push(r * size + c);
    }
  }
  const entry = {
    id: 'special-soursop', number: 50, name: 'Soursop', category: 'Fruits' as const,
    maskVersion: 1, size, mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };
  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    console.log(`Hole factor ${holeFactor}: PASS! cov ${(rep.coverage * 100).toFixed(1)}%, pieces: ${rep.pieces}`);
  } catch (err: any) {
    console.log(`Hole factor ${holeFactor}: FAIL: ${err.message}`);
  }
}
