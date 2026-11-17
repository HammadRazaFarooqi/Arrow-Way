import assert from 'node:assert/strict';
import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry } from '../src/specials/catalog.ts';
import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { generateAll500 } from './build_all_500_boards.ts';

function signature(mask: string[]): string {
  const forms: string[] = [];
  let grid = mask.map(row => [...row]);
  for (let i=0; i<4; i++) {
    forms.push(grid.map(row=>row.join('')).join('/'));
    forms.push(grid.map(row=>[...row].reverse().join('')).join('/'));
    grid = grid[0].map((_, c) => grid.map(row=>row[c]).reverse());
  }
  return forms.sort()[0];
}

const subjects = generateAll500();
const catalog: MaskEntry[] = subjects.map((subject, index) => {
  const number = index + 1, size = gridSizeFor(number);
  const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
  const regions = new Map<string, number[]>();
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
    if (subject.parts.some(p => p.hole && p.contains(x, y))) continue;
    const parts = subject.parts.filter(p => !p.hole && p.contains(x, y));
    if (!parts.length) continue;
    mask[r][c] = '#';
    for (const p of parts) {
      if (!regions.has(p.region)) regions.set(p.region, []);
      regions.get(p.region)!.push(r * size + c);
    }
  }
  return {
    id: `special-${subject.name.toLowerCase().replaceAll(' ', '-')}`,
    number,
    name: subject.name,
    category: subject.category,
    maskVersion: 1,
    size,
    mask: mask.map(row => row.join('')),
    regions: [...new Set(subject.parts.filter(p => !p.hole).map(p => p.region))]
      .map(name => ({ name, cells: regions.get(name) ?? [] })),
  };
});

console.log(`Generated ${catalog.length} catalog entries.`);
let passed = 0;
const failed: { id: string; error: string; size: number }[] = [];

for (let i = 0; i < catalog.length; i++) {
  const e = catalog[i];
  try {
    const b = buildSpecial(e);
    validateSpecial(e, b);
    passed++;
    if (i % 25 === 0 || i === catalog.length - 1) {
      console.log(`[${i+1}/500] ${e.name} (size ${e.size}): PASS with ${b.arrows.length} arrows`);
    }
  } catch (err: any) {
    failed.push({ id: e.id, error: err.message, size: e.size });
    console.error(`FAIL [${i+1}/500] ${e.name} (size ${e.size}): ${err.message}`);
  }
}

console.log(`Done. Passed: ${passed}/500, Failed: ${failed.length}`);
if (failed.length) {
  console.log('Failures:', failed.slice(0, 10));
}
