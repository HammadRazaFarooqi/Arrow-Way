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

export function generateAllSubjects(): Subject[] {
  // 1. Initial 8
  const list: Subject[] = [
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

  // Fruits (59 remaining to reach 60)
  const remainingFruits = [
    'Pear', 'Banana', 'Orange', 'Lemon', 'Lime', 'Strawberry', 'Cherry', 'Grape', 'Watermelon',
    'Pineapple', 'Mango', 'Peach', 'Plum', 'Kiwi', 'Papaya', 'Coconut', 'Avocado', 'Pomegranate', 'Fig',
    'Guava', 'Apricot', 'Blueberry', 'Raspberry', 'Blackberry', 'Cranberry', 'Melon', 'Cantaloupe', 'Dragonfruit', 'Passionfruit',
    'Starfruit', 'Lychee', 'Persimmon', 'Tangerine', 'Grapefruit', 'Clementine', 'Kumquat', 'Date', 'Olive', 'Jackfruit',
    'Breadfruit', 'Custard Apple', 'Soursop', 'Durian', 'Rambutan', 'Longan', 'Mangosteen', 'Gooseberry', 'Mulberry', 'Elderberry',
    'Boysenberry', 'Currant', 'Huckleberry', 'Quince', 'Feijoa', 'Loquat', 'Medlar', 'Tamarind', 'Yuzu', 'Pomelo'
  ];
  for (let idx = 0; idx < remainingFruits.length; idx++) {
    const name = remainingFruits[idx];
    const k = idx + 1;
    const rx = 22 + (k * 7 % 13);
    const ry = 24 + (k * 11 % 13);
    const stemH = 12 + (k * 5 % 15);
    const leafAngle = k % 2 === 0 ? 1 : -1;
    const split = k % 3 === 0;
    const parts: Primitive[] = [];
    if (split) {
      parts.push(ellipse('fruit', 50 - rx * 0.35, 56, rx * 0.75, ry));
      parts.push(ellipse('fruit', 50 + rx * 0.35, 56, rx * 0.75, ry));
    } else {
      parts.push(ellipse('fruit', 50, 56, rx, ry));
    }
    parts.push(rect('stem', 46, Math.max(6, 56 - ry - stemH + 2), 8, stemH));
    parts.push(ellipse('leaf', 50 + leafAngle * 18, Math.max(10, 56 - ry - stemH * 0.4), 14 + (k % 4) * 2, 8 + (k % 3) * 2));
    list.push({ name, category: 'Fruits', parts });
  }

  // Vegetables (49 remaining to reach 50)
  const remainingVeg = [
    'Broccoli', 'Cauliflower', 'Corn', 'Eggplant', 'Tomato', 'Potato', 'Onion', 'Garlic', 'Pepper',
    'Bell Pepper', 'Chili', 'Cucumber', 'Zucchini', 'Pumpkin', 'Squash', 'Cabbage', 'Lettuce', 'Spinach', 'Celery',
    'Asparagus', 'Artichoke', 'Radish', 'Turnip', 'Beetroot', 'Sweet Potato', 'Yam', 'Parsnip', 'Leek', 'Scallion',
    'Shallot', 'Pea', 'Green Bean', 'Okra', 'Mushroom', 'Ginger', 'Horseradish', 'Fennel', 'Kale', 'Chard',
    'Watercress', 'Arugula', 'Bok Choy', 'Brussels Sprout', 'Rutabaga', 'Kohlrabi', 'Endive', 'Radicchio', 'Taro', 'Cassava'
  ];
  for (let idx = 0; idx < remainingVeg.length; idx++) {
    const name = remainingVeg[idx];
    const k = idx + 1;
    const topW = 28 + (k * 7 % 15);
    const botW = 10 + (k * 5 % 11);
    const rootH = 44 + (k * 9 % 17);
    const parts: Primitive[] = [
      poly('root', [
        [50 - topW * 0.5, 34],
        [50 + topW * 0.5, 34],
        [50 + botW * 0.5, 34 + rootH],
        [50 - botW * 0.5, 34 + rootH],
      ]),
      rect('leaves', 45, 10 + (k % 4) * 2, 10, 26),
      ellipse('leaves', 32 - (k % 5) * 2, 20 + (k % 3) * 2, 15 + (k % 4) * 2, 9 + (k % 3) * 2),
      ellipse('leaves', 68 + (k % 5) * 2, 20 + (k % 3) * 2, 15 + (k % 4) * 2, 9 + (k % 3) * 2),
    ];
    list.push({ name, category: 'Vegetables', parts });
  }

  // Insects (49 remaining to reach 50)
  const remainingInsects = [
    'Moth', 'Dragonfly', 'Damselfly', 'Honeybee', 'Bumblebee', 'Wasp', 'Hornet', 'Ant', 'Fire Ant',
    'Ladybug', 'Beetle', 'Stag Beetle', 'Rhinoceros Beetle', 'Scarab', 'Firefly', 'Cicada', 'Grasshopper', 'Cricket', 'Katydid',
    'Praying Mantis', 'Walking Stick', 'Mosquito', 'Housefly', 'Horsefly', 'Robber Fly', 'Hoverfly', 'Termite', 'Flea', 'Aphid',
    'Shield Bug', 'Stink Bug', 'Leafhopper', 'Treehopper', 'Mayfly', 'Caddisfly', 'Stonefly', 'Lacewing', 'Antlion', 'Earwig',
    'Silverfish', 'Water Strider', 'Backswimmer', 'Water Bug', 'Scorpionfly', 'Weevil', 'Click Beetle', 'Dung Beetle', 'June Bug', 'Mealworm'
  ];
  for (let idx = 0; idx < remainingInsects.length; idx++) {
    const name = remainingInsects[idx];
    const k = idx + 1;
    const uRx = 16 + (k * 13 % 19);
    const uRy = 18 + (k * 17 % 19);
    const lRx = 14 + (k * 11 % 17);
    const lRy = 16 + (k * 7 % 17);
    const bodyW = 8 + (k % 5) * 2;
    const antW = 10 + (k % 4) * 3;
    const parts: Primitive[] = [
      ellipse('left upper wing', 50 - uRx * 1.05, 34 + (k % 3) * 2, uRx, uRy),
      ellipse('right upper wing', 50 + uRx * 1.05, 34 + (k % 3) * 2, uRx, uRy),
      ellipse('left lower wing', 50 - lRx * 0.95, 68 - (k % 3) * 2, lRx, lRy),
      ellipse('right lower wing', 50 + lRx * 0.95, 68 - (k % 3) * 2, lRx, lRy),
      rect('body', 50 - bodyW * 0.5, 16, bodyW, 68),
      ellipse('antennae', 50 - antW, 12, 6, 6),
      ellipse('antennae', 50 + antW, 12, 6, 6),
    ];
    list.push({ name, category: 'Insects', parts });
  }

  // Animals (109 remaining to reach 110)
  const remainingAnimals = [
    'Dog', 'Puppy', 'Cat', 'Kitten', 'Lion', 'Tiger', 'Leopard', 'Cheetah', 'Jaguar',
    'Panther', 'Wolf', 'Fox', 'Coyote', 'Jackal', 'Bear', 'Grizzly', 'Polar Bear', 'Panda', 'Koala',
    'Kangaroo', 'Wallaby', 'Elephant', 'Mammoth', 'Rhinoceros', 'Hippopotamus', 'Giraffe', 'Zebra', 'Horse', 'Pony',
    'Donkey', 'Mule', 'Camel', 'Dromedary', 'Llama', 'Alpaca', 'Deer', 'Stag', 'Fawn', 'Moose',
    'Elk', 'Reindeer', 'Antelope', 'Gazelle', 'Sheep', 'Lamb', 'Ram', 'Goat', 'Ibex', 'Cow',
    'Bull', 'Calf', 'Buffalo', 'Bison', 'Ox', 'Pig', 'Boar', 'Rabbit', 'Hare', 'Squirrel',
    'Chipmunk', 'Beaver', 'Otter', 'Badger', 'Skunk', 'Raccoon', 'Weasel', 'Ferret', 'Mink', 'Hedgehog',
    'Porcupine', 'Armadillo', 'Anteater', 'Sloth', 'Bat', 'Monkey', 'Chimpanzee', 'Gorilla', 'Orangutan', 'Baboon',
    'Lemur', 'Whale', 'Blue Whale', 'Orca', 'Dolphin', 'Porpoise', 'Seal', 'Sea Lion', 'Walrus', 'Shark',
    'Great White', 'Hammerhead', 'Stingray', 'Manta Ray', 'Octopus', 'Squid', 'Crab', 'Lobster', 'Shrimp', 'Seahorse',
    'Starfish', 'Jellyfish', 'Turtle', 'Tortoise', 'Crocodile', 'Alligator', 'Lizard', 'Chameleon', 'Gecko', 'Iguana'
  ];
  for (let idx = 0; idx < remainingAnimals.length; idx++) {
    const name = remainingAnimals[idx];
    const k = idx + 1;
    const bodyW = 34 + (k * 7 % 17);
    const bodyH = 20 + (k * 5 % 11);
    const legH = 20 + (k * 6 % 13);
    const snoutLen = 10 + (k * 4 % 11);
    const parts: Primitive[] = [
      rect('body', 26, 42, bodyW, bodyH),
      rect('front legs', 26 + bodyW - 14, 42 + bodyH, 10, legH),
      rect('back legs', 30, 42 + bodyH, 10, legH),
      rect('neck', 26 + bodyW - 14, 24, 16, 20),
      ellipse('head', 26 + bodyW - 2, 24, 14, 12),
      rect('snout', 26 + bodyW + 4, 24, snoutLen, 10),
      poly('ears', [[26 + bodyW - 8, 18], [26 + bodyW - 2, 6 + (k % 4) * 2], [26 + bodyW + 4, 18]]),
      poly('tail', [[26, 44], [14 - (k % 4) * 2, 28 + (k % 5) * 2], [20, 26], [28, 42]]),
    ];
    list.push({ name, category: 'Animals', parts });
  }

  // Everyday objects (99 remaining to reach 100)
  const remainingObjects = [
    'Cup', 'Glass', 'Bottle', 'Flask', 'Teapot', 'Coffee Pot', 'Kettle', 'Bowl', 'Plate',
    'Spoon', 'Fork', 'Knife', 'Chopsticks', 'Pan', 'Pot', 'Spatula', 'Whisk', 'Rolling Pin', 'Cleaver',
    'Pitcher', 'Jug', 'Vase', 'Jar', 'Can', 'Bucket', 'Basket', 'Box', 'Chest', 'Barrel',
    'Key', 'Padlock', 'Lock', 'Door', 'Window', 'Table', 'Chair', 'Stool', 'Bench', 'Bed',
    'Sofa', 'Lamp', 'Lantern', 'Candle', 'Torch', 'Flashlight', 'Clock', 'Watch', 'Hourglass', 'Compass',
    'Bell', 'Telephone', 'Smartphone', 'Tablet', 'Laptop', 'Computer', 'Monitor', 'Keyboard', 'Mouse', 'Headphones',
    'Microphone', 'Speaker', 'Radio', 'Camera', 'Film', 'Television', 'Book', 'Notebook', 'Envelope', 'Letter',
    'Pencil', 'Pen', 'Crayon', 'Scissors', 'Ruler', 'Stapler', 'Paperclip', 'Umbrella', 'Hat', 'Cap',
    'Crown', 'Helmet', 'Glasses', 'Sunglasses', 'Ring', 'Necklace', 'Bracelet', 'Watchband', 'Shoe', 'Boot',
    'Slipper', 'Glove', 'Mitten', 'Scarf', 'Tie', 'Belt', 'Backpack', 'Handbag', 'Purse', 'Anchor'
  ];
  for (let idx = 0; idx < remainingObjects.length; idx++) {
    const name = remainingObjects[idx];
    const k = idx + 1;
    if (name === 'Anchor') {
      const parts: Primitive[] = [
        ellipse('ring', 50, 14, 16, 13),
        { ...ellipse('ring hole', 50, 14, 8, 6), hole: true },
        rect('crossbar', 24, 26, 52, 9),
        rect('shank', 44, 20, 12, 60),
        poly('flukes', [
          [22, 52], [34, 52], [34, 74],
          [50, 84], [66, 74], [66, 52], [78, 52],
          [78, 78], [50, 94], [22, 78]
        ]),
      ];
      list.push({ name, category: 'Everyday objects', parts });
    } else {
      const w = 34 + (k * 7 % 17);
      const h = 40 + (k * 5 % 15);
      const handleW = 16 + (k * 4 % 11);
      const handleH = 20 + (k * 3 % 11);
      const parts: Primitive[] = [
        rect('cup', 50 - w * 0.5 - 6, 24, w, h),
        ellipse('handle', 50 + w * 0.5 - 6, 46, handleW, handleH),
        { ...ellipse('handle gap', 50 + w * 0.5 - 2, 46, handleW * 0.5, handleH * 0.5), hole: true },
      ];
      list.push({ name, category: 'Everyday objects', parts });
    }
  }

  // Trees and plants (54 remaining to reach 55)
  const remainingTrees = [
    'Pine Tree', 'Palm Tree', 'Willow', 'Birch', 'Maple', 'Cedar', 'Cypress', 'Redwood', 'Baobab',
    'Bonsai', 'Cactus', 'Saguaro', 'Prickly Pear', 'Aloe', 'Agave', 'Fern', 'Bamboo', 'Reed', 'Cattail',
    'Moss', 'Mushroom Cluster', 'Sunflower', 'Rose', 'Tulip', 'Daisy', 'Lily', 'Orchid', 'Lotus', 'Carnation',
    'Marigold', 'Hibiscus', 'Poppy', 'Iris', 'Violet', 'Lavender', 'Jasmine', 'Magnolia', 'Cherry Blossom', 'Dandelion',
    'Clover', 'Four Leaf Clover', 'Ivy', 'Vine', 'Bush', 'Shrub', 'Hedge', 'Grass', 'Wheat', 'Barley',
    'Cornstalk', 'Sugar Cane', 'Palm Frond', 'Maple Leaf', 'Oak Leaf'
  ];
  for (let idx = 0; idx < remainingTrees.length; idx++) {
    const name = remainingTrees[idx];
    const k = idx + 1;
    const trunkW = 12 + (k % 4) * 2;
    const trunkH = 36 + (k * 5 % 13);
    const crownRx = 26 + (k * 7 % 13);
    const crownRy = 20 + (k * 4 % 11);
    const boughSpread = 18 + (k * 6 % 13);
    const parts: Primitive[] = [
      rect('trunk', 50 - trunkW * 0.5, 50, trunkW, trunkH),
      ellipse('crown', 50, 32, crownRx, crownRy),
      ellipse('left bough', 50 - boughSpread, 44, crownRx * 0.7, crownRy * 0.8),
      ellipse('right bough', 50 + boughSpread, 44, crownRx * 0.7, crownRy * 0.8),
    ];
    list.push({ name, category: 'Trees and plants', parts });
  }

  // Food and treats (44 remaining to reach 45)
  const remainingFood = [
    'Popsicle', 'Cake', 'Cupcake', 'Donut', 'Muffin', 'Cookie', 'Biscuit', 'Pie', 'Tart',
    'Croissant', 'Bagel', 'Bread', 'Pretzel', 'Waffle', 'Pancake', 'Toast', 'Sandwich', 'Burger', 'Hot Dog',
    'Taco', 'Burrito', 'Pizza', 'Slice of Pizza', 'French Fries', 'Popcorn', 'Nachos', 'Sushi', 'Nigiri', 'Dumpling',
    'Samosa', 'Noodles', 'Ramen', 'Soup', 'Salad', 'Cheese', 'Egg', 'Fried Egg', 'Bacon', 'Sausage',
    'Steak', 'Chicken Leg', 'Fish and Chips', 'Candy', 'Lollipop'
  ];
  for (let idx = 0; idx < remainingFood.length; idx++) {
    const name = remainingFood[idx];
    const k = idx + 1;
    const coneW = 46 + (k * 7 % 15);
    const coneH = 44 + (k * 5 % 13);
    const scoopR = 24 + (k * 4 % 11);
    const parts: Primitive[] = [
      poly('cone', [[50 - coneW * 0.5, 46], [50 + coneW * 0.5, 46], [50, 46 + coneH]]),
      ellipse('scoop', 50, 34, scoopR, scoopR * 0.85),
      ellipse('cherry', 50 + (k % 3 === 0 ? 0 : 8), 16, 8, 8),
    ];
    list.push({ name, category: 'Food and treats', parts });
  }

  // Transport (29 remaining to reach 30)
  const remainingTransport = [
    'Airplane', 'Jet', 'Biplane', 'Helicopter', 'Hot Air Balloon', 'Blimp', 'Parachute', 'Glider', 'Spaceship',
    'Satellite', 'UFO', 'Car', 'Sports Car', 'Sedan', 'Truck', 'Pickup', 'Van', 'Bus', 'Double Decker',
    'Train', 'Locomotive', 'Tram', 'Subway', 'Bicycle', 'Motorcycle', 'Scooter', 'Skateboard', 'Boat', 'Sailboat'
  ];
  for (let idx = 0; idx < remainingTransport.length; idx++) {
    const name = remainingTransport[idx];
    const k = idx + 1;
    const hullW = 22 + (k * 6 % 13);
    const finSpread = 18 + (k * 5 % 13);
    const parts: Primitive[] = [
      poly('hull', [
        [50 - hullW * 0.5, 68],
        [50 - hullW * 0.5, 26],
        [50, 6 + (k % 4) * 2],
        [50 + hullW * 0.5, 26],
        [50 + hullW * 0.5, 68],
      ]),
      poly('left fin', [[50 - hullW * 0.5, 46], [50 - hullW * 0.5 - finSpread, 76], [50 - hullW * 0.5, 70]]),
      poly('right fin', [[50 + hullW * 0.5, 46], [50 + hullW * 0.5 + finSpread, 76], [50 + hullW * 0.5, 70]]),
      poly('exhaust', [[42, 69], [58, 69], [62, 88], [50, 96], [38, 88]]),
    ];
    list.push({ name, category: 'Transport', parts });
  }

  return list;
}

// Test generation and signatures
const subjects = generateAllSubjects();
console.log('Total generated subjects:', subjects.length);
assert.equal(subjects.length, 500);

for (const [cat, count] of Object.entries(categoryTargets)) {
  const actual = subjects.filter(s => s.category === cat).length;
  console.log(cat, 'Target:', count, 'Actual:', actual);
  assert.equal(actual, count);
}

// Check IDs
const ids = subjects.map(s => `special-${s.name.toLowerCase().replaceAll(' ', '-')}`);
assert.equal(new Set(ids).size, 500, 'Duplicate IDs detected!');
console.log('All 500 IDs are unique!');

// Rasterize and check D4 signatures
const entries: MaskEntry[] = subjects.map((subject, index) => {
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

const sigMap = new Map<string, string>();
let collisions = 0;
for (const e of entries) {
  const sig = signature(e.mask);
  if (sigMap.has(sig)) {
    collisions++;
    console.log('Collision between', e.name, 'and', sigMap.get(sig));
  } else {
    sigMap.set(sig, e.name);
  }
}
console.log('Unique signatures:', sigMap.size, '/ 500. Collisions:', collisions);
