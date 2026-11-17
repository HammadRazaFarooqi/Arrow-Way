import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry } from '../src/specials/catalog.ts';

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

const remainingVeg = [
  'Broccoli', 'Cauliflower', 'Corn', 'Eggplant', 'Tomato', 'Potato', 'Onion', 'Garlic', 'Pepper',
  'Bell Pepper', 'Chili', 'Cucumber', 'Zucchini', 'Pumpkin', 'Squash', 'Cabbage', 'Lettuce', 'Spinach', 'Celery',
  'Asparagus', 'Artichoke', 'Radish', 'Turnip', 'Beetroot', 'Sweet Potato', 'Yam', 'Parsnip', 'Leek', 'Scallion',
  'Shallot', 'Pea', 'Green Bean', 'Okra', 'Mushroom', 'Ginger', 'Horseradish', 'Fennel', 'Kale', 'Chard',
  'Watercress', 'Arugula', 'Bok Choy', 'Brussels Sprout', 'Rutabaga', 'Kohlrabi', 'Endive', 'Radicchio', 'Taro', 'Cassava'
];

let pass = 0, fail = 0;
for (let idx = 0; idx < remainingVeg.length; idx++) {
  const name = remainingVeg[idx];
  const num = 68 + idx;
  const size = gridSizeFor(num);
  const k = idx + 1;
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
    { ...ellipse('root core', 50, 34 + rootH * 0.45, topW * 0.3, rootH * 0.28), hole: true },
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
    id: `special-${name.toLowerCase().replaceAll(' ', '-')}`, number: num, name, category: 'Vegetables' as const,
    maskVersion: 1, size, mask: mask.map(row => row.join('')),
    regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))].map(name => ({ name, cells: regions.get(name) ?? [] }))
  };

  try {
    const b = buildSpecial(entry);
    const rep = validateSpecial(entry, b);
    pass++;
  } catch (err: any) {
    fail++;
    console.log(`${name} (#${num}, size ${size}): FAIL - ${err.message}`);
  }
}
console.log(`Vegetables results: ${pass} passed, ${fail} failed out of ${remainingVeg.length}`);
