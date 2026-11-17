import { writeFileSync } from 'node:fs';
import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry } from '../src/specials/catalog.ts';

type Primitive = { region: string; contains(x: number, y: number): boolean; hole?: boolean };
function ellipse(region: string, x: number, y: number, rx: number, ry: number): Primitive {
  return { region, contains: (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 <= 1 };
}
function poly(region: string, points: number[][]): Primitive {
  return { region, contains(x, y) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i], [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  } };
}
function rect(region: string, x: number, y: number, w: number, h: number) {
  return poly(region, [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
}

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

// Generate the subjects
export type Subject = { name: string; category: Category; parts: Primitive[] };

// Test loading and signature checking
console.log('Script ready');
