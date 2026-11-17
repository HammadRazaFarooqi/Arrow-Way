import assert from 'node:assert/strict';
import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry } from '../src/specials/catalog.ts';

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

// Archetype generator functions
// Round fruit (e.g. apple, orange, peach, cherry)
function makeRoundFruit(name: string, category: Category, rx: number, ry: number, stemH: number, leafAngle: number, split = false): { name: string; category: Category; parts: Primitive[] } {
  const parts: Primitive[] = [];
  if (split) {
    parts.push(ellipse('fruit', 50 - rx*0.35, 56, rx*0.75, ry));
    parts.push(ellipse('fruit', 50 + rx*0.35, 56, rx*0.75, ry));
  } else {
    parts.push(ellipse('fruit', 50, 56, rx, ry));
  }
  parts.push(rect('stem', 46, Math.max(8, 56 - ry - stemH + 4), 8, stemH));
  const lx = 50 + (leafAngle > 0 ? 18 : -18);
  const ly = Math.max(12, 56 - ry - stemH*0.4);
  parts.push(ellipse('leaf', lx, ly, 16, 9));
  return { name, category, parts };
}

// Elongated fruit (e.g. banana, cucumber, chili, eggplant)
function makeElongatedFruit(name: string, category: Category, angle: number, w: number, h: number, curve: number): { name: string; category: Category; parts: Primitive[] } {
  const parts: Primitive[] = [
    poly('body', [
      [50 - w*0.5, 20],
      [50 + w*0.5, 20],
      [50 + w*0.5 + curve, 20 + h*0.5],
      [50 + w*0.4 + curve*1.3, 20 + h],
      [50 - w*0.4 + curve*1.3, 20 + h],
      [50 - w*0.5 + curve, 20 + h*0.5],
    ]),
    rect('stem', 46, 10, 8, 12),
  ];
  return { name, category, parts };
}

// Berry / tapered (e.g. strawberry, grape cluster)
function makeBerry(name: string, category: Category, topW: number, botW: number, h: number): { name: string; category: Category; parts: Primitive[] } {
  const parts: Primitive[] = [
    poly('fruit', [
      [50 - topW*0.5, 34],
      [50 + topW*0.5, 34],
      [50 + botW*0.5, 34 + h],
      [50 - botW*0.5, 34 + h],
    ]),
    ellipse('fruit', 50, 34, topW*0.5, 12),
    rect('stem', 47, 14, 6, 20),
    ellipse('leaf', 35, 26, 14, 8),
    ellipse('leaf', 65, 26, 14, 8),
  ];
  return { name, category, parts };
}

console.log('Archetypes defined.');
