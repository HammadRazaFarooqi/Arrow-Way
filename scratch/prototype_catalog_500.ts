import assert from 'node:assert/strict';
import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry, type Region } from '../src/specials/catalog.ts';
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

type SubjectBuilder = (number: number, size: number) => { name: string; category: Category; parts: Primitive[] };

// Build the 500 subject builders
export function createSubjectBuilders(): SubjectBuilder[] {
  const builders: SubjectBuilder[] = [];

  // 1..8: The required canonical batch
  builders.push((num, size) => ({
    name: 'Apple', category: 'Fruits', parts: [
      ellipse('fruit', 38, 57, 29, 32), ellipse('fruit', 62, 57, 29, 32),
      ...(size >= 20 ? [{ ...ellipse('core', 50, 57, 14, 15), hole: true }] : []),
      rect('stem', 46, 9, 12, 26), ellipse('leaf', 66, 21, 20, 11),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Fish', category: 'Animals', parts: [
      ellipse('body', 58, 50, 35, 29),
      ...(size >= 20 ? [{ ...ellipse('body core', 58, 50, 16, 13), hole: true }] : []),
      poly('tail', [[8,18],[40,43],[40,57],[8,82]]),
      poly('dorsal fin', [[42,30],[52,9],[73,32]]),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Butterfly', category: 'Insects', parts: [
      ellipse('left upper wing', 26, 33, 23, 25), ellipse('right upper wing', 74, 33, 23, 25),
      ellipse('left lower wing', 30, 70, 20, 22), ellipse('right lower wing', 70, 70, 20, 22),
      ...(size >= 20 ? [
        { ...ellipse('left eye', 26, 33, 10, 11), hole: true },
        { ...ellipse('right eye', 74, 33, 10, 11), hole: true },
      ] : []),
      rect('body', 44, 19, 12, 65),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Carrot', category: 'Vegetables', parts: [
      poly('root', [[24,29],[76,29],[64,66],[43,94],[28,62]]),
      ...(size >= 20 ? [{ ...ellipse('root core', 50, 50, 12, 16), hole: true }] : []),
      poly('leaves', [[37,36],[13,12],[38,13],[49,31],[48,5],[63,5],[61,31],[80,10],[88,25],[65,42]]),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Rocket', category: 'Transport', parts: [
      poly('hull', [[36,68],[36,28],[50,5],[64,28],[64,68]]),
      poly('left fin', [[36,45],[14,77],[36,71]]),
      poly('right fin', [[64,45],[86,77],[64,71]]),
      poly('exhaust', [[39,69],[61,69],[65,86],[50,96],[35,86]]),
      ...(size >= 20 ? [{ ...ellipse('window', 50, 38, 8, 8), hole: true }] : []),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Oak Tree', category: 'Trees and plants', parts: [
      rect('trunk', 42, 48, 16, 44), ellipse('crown', 50, 32, 33, 25),
      ellipse('left bough', 26, 46, 23, 22), ellipse('right bough', 74, 46, 23, 22),
      ...(size >= 20 ? [{ ...ellipse('crown hole', 50, 32, 14, 11), hole: true }] : []),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Mug', category: 'Everyday objects', parts: [
      rect('cup', 12, 18, 51, 67), ellipse('handle', 65, 49, 29, 29),
      { ...ellipse('handle gap', 69, 49, 13, 14), hole: true },
      ...(size >= 20 ? [{ ...ellipse('cup interior', 37, 51, 15, 20), hole: true }] : []),
    ]
  }));

  builders.push((num, size) => ({
    name: 'Ice Cream', category: 'Food and treats', parts: [
      poly('cone', [[22,46],[78,46],[51,96]]), ellipse('scoop', 50, 33, 34, 27),
      ...(size >= 20 ? [
        { ...ellipse('cone center', 50, 68, 14, 14), hole: true },
        { ...ellipse('scoop center', 50, 33, 14, 11), hole: true }
      ] : []),
    ]
  }));

  return builders;
}

console.log('Subject builders loaded');
