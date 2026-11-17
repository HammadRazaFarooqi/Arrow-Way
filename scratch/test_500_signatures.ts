import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry } from '../src/specials/catalog.ts';

// We will construct the 500 subject definitions
export type Primitive = { region: string; contains(x: number, y: number): boolean; hole?: boolean };
export type Subject = { name: string; category: Category; parts: Primitive[] };

export function signature(mask: string[]): string {
  const forms: string[] = [];
  let grid = mask.map(row => [...row]);
  for (let i=0; i<4; i++) {
    forms.push(grid.map(row=>row.join('')).join('/'));
    forms.push(grid.map(row=>[...row].reverse().join('')).join('/'));
    grid = grid[0].map((_, c) => grid.map(row=>row[c]).reverse());
  }
  return forms.sort()[0];
}

console.log('Signature helper defined.');
