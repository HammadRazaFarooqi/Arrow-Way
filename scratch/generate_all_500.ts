import { writeFileSync } from 'node:fs';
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

export type RawSubject = { name: string; category: Category; parts: Primitive[] };

// Archetype helpers with normalized coords [0, 100]
// 1. Fruit Archetypes
function roundFruit(name: string, rx: number, ry: number, stemH: number, leafAngle: number, split = false): RawSubject {
  const parts: Primitive[] = [];
  if (split) {
    parts.push(ellipse('fruit', 50 - rx * 0.35, 56, rx * 0.75, ry));
    parts.push(ellipse('fruit', 50 + rx * 0.35, 56, rx * 0.75, ry));
  } else {
    parts.push(ellipse('fruit', 50, 56, rx, ry));
  }
  parts.push(rect('stem', 46, Math.max(8, 56 - ry - stemH + 4), 8, stemH));
  const lx = 50 + (leafAngle > 0 ? 18 : -18);
  const ly = Math.max(12, 56 - ry - stemH * 0.4);
  parts.push(ellipse('leaf', lx, ly, 16, 9));
  return { name, category: 'Fruits', parts };
}

function elongatedFruit(name: string, w: number, h: number, curve: number): RawSubject {
  const parts: Primitive[] = [
    poly('fruit', [
      [50 - w * 0.5, 20],
      [50 + w * 0.5, 20],
      [50 + w * 0.5 + curve, 20 + h * 0.5],
      [50 + w * 0.4 + curve * 1.3, 20 + h],
      [50 - w * 0.4 + curve * 1.3, 20 + h],
      [50 - w * 0.5 + curve, 20 + h * 0.5],
    ]),
    rect('stem', 46, 10, 8, 12),
    ellipse('leaf', 62, 14, 14, 8),
  ];
  return { name, category: 'Fruits', parts };
}

function berry(name: string, topW: number, botW: number, h: number): RawSubject {
  const parts: Primitive[] = [
    poly('fruit', [
      [50 - topW * 0.5, 34],
      [50 + topW * 0.5, 34],
      [50 + botW * 0.5, 34 + h],
      [50 - botW * 0.5, 34 + h],
    ]),
    ellipse('fruit', 50, 34, topW * 0.5, 12),
    rect('stem', 47, 14, 6, 20),
    ellipse('leaf', 35, 26, 14, 8),
    ellipse('leaf', 65, 26, 14, 8),
  ];
  return { name, category: 'Fruits', parts };
}

function clusterFruit(name: string, count: number, spread: number): RawSubject {
  const parts: Primitive[] = [
    rect('stem', 47, 10, 6, 20),
    ellipse('leaf', 66, 18, 18, 10),
  ];
  // 3-tier cluster
  const r = 13;
  parts.push(ellipse('fruit', 50, 42, r, r));
  parts.push(ellipse('fruit', 50 - spread * 0.6, 50, r, r));
  parts.push(ellipse('fruit', 50 + spread * 0.6, 50, r, r));
  parts.push(ellipse('fruit', 50 - spread * 0.35, 66, r, r));
  parts.push(ellipse('fruit', 50 + spread * 0.35, 66, r, r));
  parts.push(ellipse('fruit', 50, 80, r, r));
  return { name, category: 'Fruits', parts };
}

// 2. Vegetable Archetypes
function rootVeg(name: string, topW: number, botW: number, rootH: number, roundTop = false): RawSubject {
  const parts: Primitive[] = [
    poly('root', [
      [50 - topW * 0.5, 34],
      [50 + topW * 0.5, 34],
      [50 + botW * 0.5, 34 + rootH],
      [50 - botW * 0.5, 34 + rootH],
    ]),
  ];
  if (roundTop) parts.push(ellipse('root', 50, 34, topW * 0.5, 14));
  // foliage
  parts.push(rect('leaves', 45, 12, 10, 24));
  parts.push(ellipse('leaves', 32, 20, 16, 10));
  parts.push(ellipse('leaves', 68, 20, 16, 10));
  return { name, category: 'Vegetables', parts };
}

function headVeg(name: string, headR: number, stalkW: number, stalkH: number): RawSubject {
  const parts: Primitive[] = [
    rect('stalk', 50 - stalkW * 0.5, 52, stalkW, stalkH),
    ellipse('head', 50, 40, headR, headR * 0.8),
    ellipse('head', 50 - headR * 0.45, 46, headR * 0.65, headR * 0.6),
    ellipse('head', 50 + headR * 0.45, 46, headR * 0.65, headR * 0.6),
  ];
  return { name, category: 'Vegetables', parts };
}

function mushroom(name: string, capW: number, capH: number, stalkW: number, stalkH: number): RawSubject {
  const parts: Primitive[] = [
    rect('stalk', 50 - stalkW * 0.5, 45, stalkW, stalkH),
    ellipse('cap', 50, 42, capW, capH),
    rect('cap base', 50 - capW, 42, capW * 2, 8),
  ];
  return { name, category: 'Vegetables', parts };
}

// 3. Insect Archetypes
function wingedInsect(name: string, upperRx: number, upperRy: number, lowerRx: number, lowerRy: number, bodyW: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('left upper wing', 50 - upperRx * 0.95, 34, upperRx, upperRy),
    ellipse('right upper wing', 50 + upperRx * 0.95, 34, upperRx, upperRy),
    ellipse('left lower wing', 50 - lowerRx * 0.9, 68, lowerRx, lowerRy),
    ellipse('right lower wing', 50 + lowerRx * 0.9, 68, lowerRx, lowerRy),
    rect('body', 50 - bodyW * 0.5, 18, bodyW, 64),
    ellipse('head', 50, 16, bodyW * 0.9, bodyW * 0.8),
  ];
  return { name, category: 'Insects', parts };
}

function beetleInsect(name: string, shellRx: number, shellRy: number, thoraxH: number, hornLen: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('elytra', 50, 58, shellRx, shellRy),
    rect('thorax', 50 - shellRx * 0.7, 34, shellRx * 1.4, thoraxH),
    ellipse('head', 50, 32, shellRx * 0.5, 10),
  ];
  if (hornLen > 0) {
    parts.push(rect('horn', 47, 32 - hornLen, 6, hornLen));
  }
  // Legs
  parts.push(rect('legs', 50 - shellRx - 8, 45, shellRx * 2 + 16, 6));
  parts.push(rect('legs', 50 - shellRx - 8, 65, shellRx * 2 + 16, 6));
  return { name, category: 'Insects', parts };
}

// 4. Animal Archetypes
function quadruped(name: string, bodyW: number, bodyH: number, legH: number, earType: 'pointed' | 'round' | 'long', snoutLen: number, tailType: 'up' | 'curled' | 'down'): RawSubject {
  const parts: Primitive[] = [
    // Torso
    rect('body', 28, 44, bodyW, bodyH),
    // Front legs
    rect('front legs', 28 + bodyW - 14, 44 + bodyH, 10, legH),
    // Back legs
    rect('back legs', 32, 44 + bodyH, 10, legH),
    // Neck / Head
    rect('neck', 28 + bodyW - 16, 26, 16, 22),
    ellipse('head', 28 + bodyW - 2, 26, 14, 12),
    // Snout
    rect('snout', 28 + bodyW + 4, 26, snoutLen, 10),
  ];
  // Ears
  if (earType === 'pointed') {
    parts.push(poly('ears', [[28 + bodyW - 8, 20], [28 + bodyW - 2, 8], [28 + bodyW + 2, 20]]));
  } else if (earType === 'round') {
    parts.push(ellipse('ears', 28 + bodyW - 6, 14, 8, 8));
  } else {
    parts.push(rect('ears', 28 + bodyW - 12, 24, 8, 22)); // floppy
  }
  // Tail
  if (tailType === 'up') {
    parts.push(poly('tail', [[28, 48], [16, 32], [22, 30], [30, 46]]));
  } else if (tailType === 'curled') {
    parts.push(ellipse('tail', 22, 42, 10, 10));
  } else {
    parts.push(rect('tail', 20, 52, 10, 24));
  }
  return { name, category: 'Animals', parts };
}

function aquatic(name: string, bodyLen: number, bodyH: number, dorsalH: number, tailSpan: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('body', 56, 50, bodyLen, bodyH),
    poly('tail', [[56 - bodyLen + 6, 50 - tailSpan * 0.5], [56 - bodyLen + 22, 46], [56 - bodyLen + 22, 54], [56 - bodyLen + 6, 50 + tailSpan * 0.5]]),
  ];
  if (dorsalH > 0) {
    parts.push(poly('dorsal fin', [[52, 50 - bodyH], [62, 50 - bodyH - dorsalH], [74, 50 - bodyH]]));
  }
  parts.push(poly('pectoral fin', [[58, 52], [68, 68], [76, 54]]));
  return { name, category: 'Animals', parts };
}

function bird(name: string, wingSpan: number, wingH: number, beakLen: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('body', 50, 52, 16, 26),
    ellipse('head', 50, 24, 14, 14),
    poly('beak', [[50, 20], [50 + beakLen, 24], [50, 28]]),
    poly('left wing', [[44, 40], [50 - wingSpan * 0.5, 30 - wingH * 0.5], [38, 62]]),
    poly('right wing', [[56, 40], [50 + wingSpan * 0.5, 30 - wingH * 0.5], [62, 62]]),
    poly('tail', [[44, 76], [50, 92], [56, 76]]),
  ];
  return { name, category: 'Animals', parts };
}

// 5. Everyday Object Archetypes
function anchorObj(name: string, ringR: number, barW: number, shankH: number, flukeR: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('ring', 50, 14, ringR, ringR * 0.8),
    { ...ellipse('ring hole', 50, 14, ringR * 0.5, ringR * 0.4), hole: true },
    rect('crossbar', 50 - barW * 0.5, 26, barW, 9),
    rect('shank', 44, 20, 12, shankH),
    poly('flukes', [
      [50 - flukeR, 52], [50 - flukeR + 12, 52], [50 - flukeR + 12, 74],
      [50, 84], [50 + flukeR - 12, 74], [50 + flukeR - 12, 52], [50 + flukeR, 52],
      [50 + flukeR, 78], [50, 94], [50 - flukeR, 78]
    ]),
  ];
  return { name, category: 'Everyday objects', parts };
}

function trophyObj(name: string, cupW: number, cupH: number, handleSpread: number, baseW: number): RawSubject {
  const parts: Primitive[] = [
    // Cup
    poly('cup', [[50 - cupW * 0.5, 20], [50 + cupW * 0.5, 20], [50 + cupW * 0.4, 20 + cupH], [50 - cupW * 0.4, 20 + cupH]]),
    ellipse('cup top', 50, 20, cupW * 0.5, 8),
    // Stem
    rect('stem', 44, 20 + cupH, 12, 22),
    // Base
    rect('base', 50 - baseW * 0.5, 20 + cupH + 20, baseW, 14),
    // Left handle
    ellipse('left handle', 50 - cupW * 0.5 - 8, 32, handleSpread, 16),
    { ...ellipse('left handle hole', 50 - cupW * 0.5 - 8, 32, handleSpread * 0.5, 10), hole: true },
    // Right handle
    ellipse('right handle', 50 + cupW * 0.5 + 8, 32, handleSpread, 16),
    { ...ellipse('right handle hole', 50 + cupW * 0.5 + 8, 32, handleSpread * 0.5, 10), hole: true },
  ];
  return { name, category: 'Everyday objects', parts };
}

function mugObj(name: string, cupW: number, cupH: number, handleW: number, handleH: number): RawSubject {
  const parts: Primitive[] = [
    rect('cup', 50 - cupW * 0.5 - 8, 22, cupW, cupH),
    ellipse('handle', 50 + cupW * 0.5, 48, handleW, handleH),
    { ...ellipse('handle gap', 50 + cupW * 0.5 + 4, 48, handleW * 0.5, handleH * 0.5), hole: true },
  ];
  return { name, category: 'Everyday objects', parts };
}

function toolKey(name: string, headR: number, shaftLen: number, toothCount: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('bow', 28, 50, headR, headR),
    { ...ellipse('bow hole', 28, 50, headR * 0.5, headR * 0.5), hole: true },
    rect('shaft', 28 + headR - 2, 45, shaftLen, 10),
  ];
  for (let i = 0; i < toothCount; i++) {
    parts.push(rect('bit', 28 + headR + shaftLen - 16 - i * 10, 55, 6, 12));
  }
  return { name, category: 'Everyday objects', parts };
}

function clockObj(name: string, faceR: number, hasStand = false): RawSubject {
  const parts: Primitive[] = [
    ellipse('case', 50, 48, faceR, faceR),
    rect('hand vertical', 48, 48 - faceR * 0.6, 4, faceR * 0.6),
    rect('hand horizontal', 48, 48, faceR * 0.5, 4),
  ];
  if (hasStand) {
    parts.push(poly('left leg', [[50 - faceR * 0.7, 48 + faceR * 0.7], [32, 90], [40, 90]]));
    parts.push(poly('right leg', [[50 + faceR * 0.7, 48 + faceR * 0.7], [68, 90], [60, 90]]));
  }
  return { name, category: 'Everyday objects', parts };
}

// 6. Tree & Plant Archetypes
function treePlant(name: string, trunkW: number, trunkH: number, crownRx: number, crownRy: number, boughSpread: number): RawSubject {
  const parts: Primitive[] = [
    rect('trunk', 50 - trunkW * 0.5, 46, trunkW, trunkH),
    ellipse('crown', 50, 32, crownRx, crownRy),
    ellipse('left bough', 50 - boughSpread, 42, crownRx * 0.7, crownRy * 0.8),
    ellipse('right bough', 50 + boughSpread, 42, crownRx * 0.7, crownRy * 0.8),
  ];
  return { name, category: 'Trees and plants', parts };
}

function flowerPlant(name: string, petalCount: number, petalLen: number, centerR: number): RawSubject {
  const parts: Primitive[] = [
    rect('stem', 47, 48, 6, 44),
    ellipse('left leaf', 34, 68, 14, 8),
    ellipse('right leaf', 66, 76, 14, 8),
    ellipse('center', 50, 36, centerR, centerR),
  ];
  for (let i = 0; i < petalCount; i++) {
    const angle = (i * 2 * Math.PI) / petalCount;
    const px = 50 + Math.cos(angle) * (centerR + petalLen * 0.5);
    const py = 36 + Math.sin(angle) * (centerR + petalLen * 0.5);
    parts.push(ellipse('petals', px, py, 11, 11));
  }
  return { name, category: 'Trees and plants', parts };
}

// 7. Food & Treats Archetypes
function iceCreamTreat(name: string, scoopCount: number, scoopR: number): RawSubject {
  const parts: Primitive[] = [
    poly('cone', [[24, 46], [76, 46], [50, 94]]),
    ellipse('scoop 1', 50, 36, scoopR, scoopR * 0.85),
  ];
  if (scoopCount > 1) {
    parts.push(ellipse('scoop 2', 50, 22, scoopR * 0.85, scoopR * 0.7));
  }
  return { name, category: 'Food and treats', parts };
}

function burgerFood(name: string, bunW: number, bunH: number, layerCount: number): RawSubject {
  const parts: Primitive[] = [
    ellipse('top bun', 50, 32, bunW * 0.5, bunH * 0.6),
    rect('patty', 50 - bunW * 0.48, 44, bunW * 0.96, 10),
    rect('cheese', 50 - bunW * 0.45, 54, bunW * 0.9, 6),
    rect('bottom bun', 50 - bunW * 0.48, 62, bunW * 0.96, 12),
  ];
  return { name, category: 'Food and treats', parts };
}

function sliceFood(name: string, tipY: number, baseW: number): RawSubject {
  const parts: Primitive[] = [
    poly('slice', [[50 - baseW * 0.5, 24], [50 + baseW * 0.5, 24], [50, tipY]]),
    ellipse('crust', 50, 24, baseW * 0.5, 8),
    ellipse('topping 1', 44, 42, 6, 6),
    ellipse('topping 2', 56, 52, 6, 6),
  ];
  return { name, category: 'Food and treats', parts };
}

// 8. Transport Archetypes
function rocketVehicle(name: string, hullW: number, hullH: number, finSpread: number): RawSubject {
  const parts: Primitive[] = [
    poly('hull', [
      [50 - hullW * 0.5, 68],
      [50 - hullW * 0.5, 28],
      [50, 8],
      [50 + hullW * 0.5, 28],
      [50 + hullW * 0.5, 68],
    ]),
    poly('left fin', [[50 - hullW * 0.5, 45], [50 - hullW * 0.5 - finSpread, 75], [50 - hullW * 0.5, 70]]),
    poly('right fin', [[50 + hullW * 0.5, 45], [50 + hullW * 0.5 + finSpread, 75], [50 + hullW * 0.5, 70]]),
    poly('exhaust', [[42, 69], [58, 69], [62, 86], [50, 96], [38, 86]]),
  ];
  return { name, category: 'Transport', parts };
}

function carVehicle(name: string, bodyLen: number, bodyH: number, cabLen: number, cabH: number): RawSubject {
  const parts: Primitive[] = [
    // Chassis
    rect('body', 50 - bodyLen * 0.5, 46, bodyLen, bodyH),
    // Cabin
    poly('cabin', [
      [50 - cabLen * 0.4, 46 - cabH],
      [50 + cabLen * 0.4, 46 - cabH],
      [50 + cabLen * 0.55, 46],
      [50 - cabLen * 0.55, 46],
    ]),
    // Wheels
    ellipse('front wheel', 50 + bodyLen * 0.3, 46 + bodyH, 10, 10),
    ellipse('back wheel', 50 - bodyLen * 0.3, 46 + bodyH, 10, 10),
  ];
  return { name, category: 'Transport', parts };
}

function boatVehicle(name: string, hullLen: number, hullH: number, mastH: number, sailW: number): RawSubject {
  const parts: Primitive[] = [
    poly('hull', [
      [50 - hullLen * 0.5, 62],
      [50 + hullLen * 0.5, 62],
      [50 + hullLen * 0.38, 62 + hullH],
      [50 - hullLen * 0.38, 62 + hullH],
    ]),
    rect('mast', 48, 62 - mastH, 4, mastH),
    poly('sail', [[52, 62 - mastH + 4], [52 + sailW, 58], [52, 58]]),
  ];
  return { name, category: 'Transport', parts };
}

console.log('Archetype library loaded.');
