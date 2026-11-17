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

type Subject = { name: string; category: Category; parts: Primitive[] };

// First 8 preserved
const subjects: Subject[] = [
  { name: 'Apple', category: 'Fruits', parts: [
    ellipse('fruit', 38, 57, 29, 32), ellipse('fruit', 62, 57, 29, 32),
    rect('stem', 46, 9, 12, 26), ellipse('leaf', 66, 21, 20, 11),
  ] },
  { name: 'Fish', category: 'Animals', parts: [
    ellipse('body', 58, 50, 35, 29),
    poly('tail', [[8,18],[40,43],[40,57],[8,82]]),
    poly('dorsal fin', [[42,30],[52,9],[73,32]]),
  ] },
  { name: 'Butterfly', category: 'Insects', parts: [
    ellipse('left upper wing', 26, 33, 23, 25), ellipse('right upper wing', 74, 33, 23, 25),
    ellipse('left lower wing', 30, 70, 20, 22), ellipse('right lower wing', 70, 70, 20, 22),
    rect('body', 44, 19, 12, 65),
  ] },
  { name: 'Carrot', category: 'Vegetables', parts: [
    poly('root', [[24,29],[76,29],[64,66],[43,94],[28,62]]),
    poly('leaves', [[37,36],[13,12],[38,13],[49,31],[48,5],[63,5],[61,31],[80,10],[88,25],[65,42]]),
  ] },
  { name: 'Rocket', category: 'Transport', parts: [
    poly('hull', [[36,68],[36,28],[50,5],[64,28],[64,68]]),
    poly('left fin', [[36,45],[14,77],[36,71]]),
    poly('right fin', [[64,45],[86,77],[64,71]]),
    poly('exhaust', [[39,69],[61,69],[65,86],[50,96],[35,86]]),
  ] },
  { name: 'Oak Tree', category: 'Trees and plants', parts: [
    rect('trunk', 42, 48, 16, 44), ellipse('crown', 50, 32, 33, 25),
    ellipse('left bough', 26, 46, 23, 22), ellipse('right bough', 74, 46, 23, 22),
  ] },
  { name: 'Mug', category: 'Everyday objects', parts: [
    rect('cup', 12, 18, 51, 67), ellipse('handle', 65, 49, 29, 29),
    { ...ellipse('handle gap', 69, 49, 13, 14), hole: true },
  ] },
  { name: 'Ice Cream', category: 'Food and treats', parts: [
    poly('cone', [[22,46],[78,46],[51,96]]), ellipse('scoop', 50, 33, 34, 27),
  ] },
];

console.log('Testing subject uniqueness setup');
