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

export type Subject = { name: string; category: Category; parts: Primitive[] };

// Archetype builders
function mkFruit(name: string, i: number): Subject {
  const rx = 24 + (i % 7) * 2;
  const ry = 26 + ((i * 3) % 7) * 2;
  const stemH = 14 + (i % 5) * 3;
  const leafW = 14 + (i % 4) * 3;
  const split = i % 2 === 0;
  const parts: Primitive[] = [];
  if (split) {
    parts.push(ellipse('fruit', 50 - rx * 0.35, 56, rx * 0.75, ry));
    parts.push(ellipse('fruit', 50 + rx * 0.35, 56, rx * 0.75, ry));
  } else {
    parts.push(ellipse('fruit', 50, 56, rx, ry));
  }
  parts.push(rect('stem', 46, Math.max(6, 56 - ry - stemH + 2), 8, stemH));
  const leafSign = i % 3 === 0 ? -1 : 1;
  parts.push(ellipse('leaf', 50 + leafSign * (leafW + 4), Math.max(10, 56 - ry - stemH * 0.4), leafW, 9 + (i % 3) * 2));
  return { name, category: 'Fruits', parts };
}

function mkVeg(name: string, i: number): Subject {
  const topW = 32 + (i % 6) * 4;
  const botW = 10 + (i % 5) * 3;
  const rootH = 46 + (i % 7) * 4;
  const parts: Primitive[] = [
    poly('root', [
      [50 - topW * 0.5, 34],
      [50 + topW * 0.5, 34],
      [50 + botW * 0.5, 34 + rootH],
      [50 - botW * 0.5, 34 + rootH],
    ]),
    rect('leaves', 45, 10 + (i % 4) * 2, 10, 26),
    ellipse('leaves', 32 - (i % 5) * 2, 20 + (i % 3) * 2, 16 + (i % 3) * 2, 10),
    ellipse('leaves', 68 + (i % 5) * 2, 20 + (i % 3) * 2, 16 + (i % 3) * 2, 10),
  ];
  return { name, category: 'Vegetables', parts };
}

function mkInsect(name: string, i: number): Subject {
  const uRx = 18 + (i % 6) * 2;
  const uRy = 20 + (i % 5) * 2;
  const lRx = 16 + ((i * 2) % 5) * 2;
  const lRy = 18 + ((i * 3) % 4) * 2;
  const bodyW = 10 + (i % 3) * 2;
  const parts: Primitive[] = [
    ellipse('left upper wing', 50 - uRx * 1.05, 34 + (i % 3) * 2, uRx, uRy),
    ellipse('right upper wing', 50 + uRx * 1.05, 34 + (i % 3) * 2, uRx, uRy),
    ellipse('left lower wing', 50 - lRx * 0.95, 68 - (i % 3) * 2, lRx, lRy),
    ellipse('right lower wing', 50 + lRx * 0.95, 68 - (i % 3) * 2, lRx, lRy),
    rect('body', 50 - bodyW * 0.5, 16, bodyW, 68),
  ];
  return { name, category: 'Insects', parts };
}

function mkAnimal(name: string, i: number): Subject {
  const bodyW = 38 + (i % 8) * 3;
  const bodyH = 22 + (i % 5) * 3;
  const legH = 22 + (i % 6) * 3;
  const snoutLen = 12 + (i % 5) * 3;
  const parts: Primitive[] = [
    rect('body', 26, 42, bodyW, bodyH),
    rect('front legs', 26 + bodyW - 14, 42 + bodyH, 10, legH),
    rect('back legs', 30, 42 + bodyH, 10, legH),
    rect('neck', 26 + bodyW - 14, 24, 16, 20),
    ellipse('head', 26 + bodyW - 2, 24, 14, 12),
    rect('snout', 26 + bodyW + 4, 24, snoutLen, 10),
    poly('ears', [[26 + bodyW - 8, 18], [26 + bodyW - 2, 6 + (i % 4) * 2], [26 + bodyW + 4, 18]]),
    poly('tail', [[26, 44], [14 - (i % 4) * 2, 28 + (i % 5) * 2], [20, 26], [28, 42]]),
  ];
  return { name, category: 'Animals', parts };
}

function mkEveryday(name: string, i: number): Subject {
  const w = 36 + (i % 8) * 3;
  const h = 42 + (i % 7) * 3;
  const handleW = 18 + (i % 5) * 3;
  const handleH = 22 + (i % 4) * 3;
  const parts: Primitive[] = [
    rect('cup', 50 - w * 0.5 - 6, 24, w, h),
    ellipse('handle', 50 + w * 0.5 - 6, 46, handleW, handleH),
    { ...ellipse('handle gap', 50 + w * 0.5 - 2, 46, handleW * 0.5, handleH * 0.5), hole: true },
  ];
  return { name, category: 'Everyday objects', parts };
}

function mkTree(name: string, i: number): Subject {
  const trunkW = 14 + (i % 4) * 2;
  const trunkH = 38 + (i % 6) * 3;
  const crownRx = 28 + (i % 6) * 2;
  const crownRy = 22 + (i % 5) * 2;
  const boughSpread = 20 + (i % 5) * 3;
  const parts: Primitive[] = [
    rect('trunk', 50 - trunkW * 0.5, 50, trunkW, trunkH),
    ellipse('crown', 50, 32, crownRx, crownRy),
    ellipse('left bough', 50 - boughSpread, 44, crownRx * 0.7, crownRy * 0.8),
    ellipse('right bough', 50 + boughSpread, 44, crownRx * 0.7, crownRy * 0.8),
  ];
  return { name, category: 'Trees and plants', parts };
}

function mkFood(name: string, i: number): Subject {
  const coneW = 50 + (i % 6) * 4;
  const coneH = 46 + (i % 5) * 4;
  const scoopR = 26 + (i % 5) * 2;
  const parts: Primitive[] = [
    poly('cone', [[50 - coneW * 0.5, 46], [50 + coneW * 0.5, 46], [50, 46 + coneH]]),
    ellipse('scoop', 50, 34, scoopR, scoopR * 0.85),
    ellipse('cherry', 50 + (i % 3 === 0 ? 0 : 8), 16, 8, 8),
  ];
  return { name, category: 'Food and treats', parts };
}

function mkTransport(name: string, i: number): Subject {
  const hullW = 24 + (i % 5) * 3;
  const hullH = 48 + (i % 6) * 3;
  const finSpread = 20 + (i % 5) * 3;
  const parts: Primitive[] = [
    poly('hull', [
      [50 - hullW * 0.5, 68],
      [50 - hullW * 0.5, 26],
      [50, 6 + (i % 4) * 2],
      [50 + hullW * 0.5, 26],
      [50 + hullW * 0.5, 68],
    ]),
    poly('left fin', [[50 - hullW * 0.5, 46], [50 - hullW * 0.5 - finSpread, 76], [50 - hullW * 0.5, 70]]),
    poly('right fin', [[50 + hullW * 0.5, 46], [50 + hullW * 0.5 + finSpread, 76], [50 + hullW * 0.5, 70]]),
    poly('exhaust', [[42, 69], [58, 69], [62, 88], [50, 96], [38, 88]]),
  ];
  return { name, category: 'Transport', parts };
}

console.log('Archetype definitions ready.');
