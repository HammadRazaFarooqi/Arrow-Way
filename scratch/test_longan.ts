import { buildSpecial, validateSpecial } from '../src/specials/build.ts';

type Primitive = { region: string; contains(x: number, y: number): boolean; hole?: boolean };
const ellipse = (region: string, x: number, y: number, rx: number, ry: number): Primitive => ({
  region, contains: (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 <= 1
});
const rect = (region: string, x: number, y: number, w: number, h: number): Primitive =>
  ({
    region, contains: (a, b) => a >= x && a <= x + w && b >= y && b <= y + h
  });

for (const [k, name] of [[45, 'Longan'], [51, 'Currant']]) {
  const size = 24;
  const rx = 24 + ((k as number) * 7 % 11);
  const ry = 26 + ((k as number) * 9 % 11);
  const stemH = 16 + ((k as number) * 5 % 13);
  const leafAngle = (k as number) % 2 === 0 ? 1 : -1;

  const parts: Primitive[] = [
    ellipse('fruit', 50 - rx * 0.35, 56, rx * 0.75, ry),
    ellipse('fruit', 50 + rx * 0.35, 56, rx * 0.75, ry),
    { ...ellipse('left core', 50 - rx * 0.35, 56, rx * 0.35, ry * 0.45), hole: true },
    { ...ellipse('right core', 50 + rx * 0.35, 56, rx * 0.35, ry * 0.45), hole: true },
    rect('stem', 44, Math.max(6, 56 - ry - stemH + 4), 12, stemH + 6),
    ellipse('leaf', 50 + leafAngle * 18, Math.max(10, 56 - ry - stemH * 0.4), 18 + ((k as number) % 4) * 2, 11 + ((k as number) % 3) * 2),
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
    id: `special-${name.toString().toLowerCase()}`, number: (k as number) + 8, name: name.toString(), category: 'Fruits' as const,
    maskVersion: 1, size, mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };

  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    console.log(`${name}: PASS! (${rep.pieces} arrows, cov ${(rep.coverage * 100).toFixed(1)}%)`);
  } catch (err: any) {
    console.log(`${name}: FAIL - ${err.message}`);
  }
}
