import assert from 'node:assert/strict';
import { gridSizeFor } from '../src/game/progression.ts';
import { type Category, categoryTargets, type MaskEntry } from '../src/specials/catalog.ts';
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

export function generateAll500(): { name: string; category: Category; getParts(size: number): Primitive[] }[] {
  const list: { name: string; category: Category; getParts(size: number): Primitive[] }[] = [
    { name: 'Apple', category: 'Fruits', getParts: () => [
      ellipse('fruit', 38, 57, 29, 32), ellipse('fruit', 62, 57, 29, 32),
      rect('stem', 46, 9, 12, 26), ellipse('leaf', 66, 21, 20, 11),
    ] },
    { name: 'Fish', category: 'Animals', getParts: () => [
      ellipse('body', 58, 50, 35, 29),
      poly('tail', [[8,18],[40,43],[40,57],[8,82]]),
      poly('dorsal fin', [[42,30],[52,9],[73,32]]),
    ] },
    { name: 'Butterfly', category: 'Insects', getParts: () => [
      ellipse('left upper wing', 26, 33, 23, 25), ellipse('right upper wing', 74, 33, 23, 25),
      ellipse('left lower wing', 30, 70, 20, 22), ellipse('right lower wing', 70, 70, 20, 22),
      rect('body', 44, 19, 12, 65),
    ] },
    { name: 'Carrot', category: 'Vegetables', getParts: () => [
      poly('root', [[24,29],[76,29],[64,66],[43,94],[28,62]]),
      poly('leaves', [[37,36],[13,12],[38,13],[49,31],[48,5],[63,5],[61,31],[80,10],[88,25],[65,42]]),
    ] },
    { name: 'Rocket', category: 'Transport', getParts: () => [
      poly('hull', [[36,68],[36,28],[50,5],[64,28],[64,68]]),
      poly('left fin', [[36,45],[14,77],[36,71]]),
      poly('right fin', [[64,45],[86,77],[64,71]]),
      poly('exhaust', [[39,69],[61,69],[65,86],[50,96],[35,86]]),
    ] },
    { name: 'Oak Tree', category: 'Trees and plants', getParts: () => [
      rect('trunk', 42, 48, 16, 44), ellipse('crown', 50, 32, 33, 25),
      ellipse('left bough', 26, 46, 23, 22), ellipse('right bough', 74, 46, 23, 22),
    ] },
    { name: 'Mug', category: 'Everyday objects', getParts: () => [
      rect('cup', 12, 18, 51, 67), ellipse('handle', 65, 49, 29, 29),
      { ...ellipse('handle gap', 69, 49, 13, 14), hole: true },
    ] },
    { name: 'Ice Cream', category: 'Food and treats', getParts: () => [
      poly('cone', [[22,46],[78,46],[51,96]]), ellipse('scoop', 50, 33, 34, 27),
    ] },
  ];

  // 1. Remaining Fruits (59)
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
    list.push({
      name, category: 'Fruits',
      getParts(size: number) {
        const rx = 24 + ((k * 7) % 59) * 0.18;
        const ry = 26 + ((k * 13) % 59) * 0.18;
        const stemH = 16 + ((k * 11) % 59) * 0.2;
        const leafAngle = k % 2 === 0 ? 1 : -1;
        const split = k % 3 === 0;
        const parts: Primitive[] = [];
        if (split) {
          parts.push(ellipse('fruit', 50 - rx * 0.35, 56, rx * 0.75, ry));
          parts.push(ellipse('fruit', 50 + rx * 0.35, 56, rx * 0.75, ry));
          if (size >= 20) {
            parts.push({ ...ellipse('left core', 50 - rx * 0.35, 56, rx * 0.35, ry * 0.45), hole: true });
            parts.push({ ...ellipse('right core', 50 + rx * 0.35, 56, rx * 0.35, ry * 0.45), hole: true });
          }
        } else {
          parts.push(ellipse('fruit', 50, 56, rx, ry));
          if (size >= 20) {
            parts.push({ ...ellipse('core', 50, 56, rx * 0.55, ry * 0.55), hole: true });
          }
        }
        parts.push(rect('stem', 44, Math.max(6, 56 - ry - stemH + 4), 12, stemH + 6));
        parts.push(ellipse('leaf', 50 + leafAngle * 18, Math.max(10, 56 - ry - stemH * 0.4), 16 + (k % 4) * 2, 10 + (k % 3) * 2));
        return parts;
      }
    });
  }

  // 2. Remaining Vegetables (49)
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
    list.push({
      name, category: 'Vegetables',
      getParts(size: number) {
        const topW = 32 + ((k * 11) % 49) * 0.25;
        const botW = 12 + ((k * 17) % 49) * 0.2;
        const rootH = 40 + ((k * 23) % 49) * 0.25;
        const stroke = Math.max(8, 2.5 * (100 / size));
        const parts: Primitive[] = [
          poly('root', [
            [50 - topW * 0.5, 34],
            [50 + topW * 0.5, 34],
            [50 + botW * 0.5, 34 + rootH],
            [50 - botW * 0.5, 34 + rootH],
          ]),
          rect('leaves', 44, 10 + (k % 4) * 2, 12, 26),
          ellipse('leaves', 50 + (k % 2 === 0 ? 18 : -18), 20 + (k % 3) * 2, 16, 10),
        ];
        if (size >= 20) {
          const holeW = Math.max(6, topW * 0.5 - stroke * 0.6);
          const holeH = Math.max(8, rootH * 0.5 - stroke * 0.6);
          parts.push({ ...ellipse('root core', 50, 34 + rootH * 0.45, holeW, holeH), hole: true });
        }
        return parts;
      }
    });
  }

  // 3. Remaining Insects (49)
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
    list.push({
      name, category: 'Insects',
      getParts(size: number) {
        const stroke = Math.max(7, 2.5 * (100 / size));
        const uRx = 18 + ((k * 13) % 49) * 0.18;
        const uRy = 14 + ((k * 19) % 49) * 0.12;
        const lRx = 15 + ((k * 23) % 49) * 0.15;
        const lRy = 13 + ((k * 29) % 49) * 0.12;
        const bodyW = 10;
        const antSpread = 16 + (k % 4) * 2;
        const parts: Primitive[] = [
          ellipse('left upper wing', 26, 30, uRx, uRy),
          ellipse('right upper wing', 74, 30, uRx, uRy),
          ellipse('left lower wing', 28, 66, lRx, lRy),
          ellipse('right lower wing', 72, 66, lRx, lRy),
          { ...ellipse('left upper eye', 26, 30, Math.max(4, uRx - stroke), Math.max(3, uRy - stroke * 0.7)), hole: true },
          { ...ellipse('right upper eye', 74, 30, Math.max(4, uRx - stroke), Math.max(3, uRy - stroke * 0.7)), hole: true },
          { ...ellipse('left lower eye', 28, 66, Math.max(4, lRx - stroke), Math.max(3, lRy - stroke * 0.7)), hole: true },
          { ...ellipse('right lower eye', 72, 66, Math.max(4, lRx - stroke), Math.max(3, lRy - stroke * 0.7)), hole: true },
          rect('body', 50 - bodyW * 0.5, 26, bodyW, 46),
          ellipse('antennae', 50 - antSpread, 16, 9, 8),
          ellipse('antennae', 50 + antSpread, 16, 9, 8),
        ];
        return parts;
      }
    });
  }

  // 4. Remaining Animals (109)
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
    list.push({
      name, category: 'Animals',
      getParts(size: number) {
        const stroke = 3.0 * (100 / size);
        const legW = stroke;
        const legH = 24 + ((k * 17) % 109) * 0.05;
        const bodyH = stroke * 1.5;
        const neckW = stroke * 1.2;
        const bodyW = 42 + ((k * 13) % 109) * 0.1;
        const snoutL = stroke * (1.2 + ((k * 23) % 109) * 0.005);
        const parts: Primitive[] = [
          rect('body', 24, 44, bodyW, bodyH),
          rect('front legs', 24 + bodyW - legW, 44 + bodyH, legW, legH),
          rect('back legs', 24, 44 + bodyH, legW, legH),
          rect('neck', 24 + bodyW - neckW, 26, neckW, 20),
          ellipse('head', 24 + bodyW, 24, stroke * 1.4, stroke * 1.2),
          rect('snout', 24 + bodyW + stroke * 0.5, 24 - stroke * 0.4, snoutL, stroke * 0.9),
          poly('ears', [[24 + bodyW - stroke * 0.6, 20], [24 + bodyW, 10 + (k % 4) * 2], [24 + bodyW + stroke * 0.6, 20]]),
          poly('tail', [[24, 46], [12 - (k % 4) * 2, 28 + (k % 5) * 2], [18, 26], [26, 44]]),
        ];
        return parts;
      }
    });
  }

  // 5. Remaining Everyday objects (99)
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
    list.push({
      name, category: 'Everyday objects',
      getParts(size: number) {
        const stroke = 3.0 * (100 / size);
        const w = 42 + ((k * 13) % 99) * 0.12;
        const h = 46 + ((k * 19) % 99) * 0.12;
        const handleW = stroke * (2.0 + ((k * 23) % 99) * 0.005);
        const parts: Primitive[] = [
          rect('cup', 50 - w * 0.5 - 6, 24, w, h),
          { ...rect('cup hollow', 50 - w * 0.5 - 6 + stroke, 24, w - stroke * 2, h - stroke), hole: true },
          ellipse('handle', 50 + w * 0.5 - 6, 46, handleW, stroke * 2.6),
          { ...ellipse('handle gap', 50 + w * 0.5 - 6, 46, handleW - stroke, stroke * 1.6), hole: true },
        ];
        return parts;
      }
    });
  }

  // 6. Remaining Trees and plants (54)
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
    list.push({
      name, category: 'Trees and plants',
      getParts(size: number) {
        const stroke = 3.0 * (100 / size);
        const crx = 32 + ((k * 11) % 54) * 0.15;
        const cry = 24 + ((k * 17) % 54) * 0.12;
        const trunkW = stroke * 1.4;
        const parts: Primitive[] = [
          rect('trunk', 50 - trunkW * 0.5, 48, trunkW, 46),
          ellipse('crown', 50, 30, crx, cry),
          { ...ellipse('crown hole', 50, 30, crx - stroke, cry - stroke), hole: true },
          ellipse('left bough', 50 - crx * 0.65, 42, stroke * 2.2, stroke * 2.0),
          { ...ellipse('lb hole', 50 - crx * 0.65, 42, stroke * 1.2, stroke * 1.0), hole: true },
          ellipse('right bough', 50 + crx * 0.65, 42, stroke * 2.2, stroke * 2.0),
          { ...ellipse('rb hole', 50 + crx * 0.65, 42, stroke * 1.2, stroke * 1.0), hole: true },
        ];
        return parts;
      }
    });
  }

  // 7. Remaining Food and treats (44)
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
    list.push({
      name, category: 'Food and treats',
      getParts(size: number) {
        const stroke = 3.0 * (100 / size);
        const coneW = 46 + ((k * 13) % 44) * 0.18;
        const coneH = 44 + ((k * 17) % 44) * 0.18;
        const scoopR = 24 + ((k * 23) % 44) * 0.15;
        const parts: Primitive[] = [
          poly('cone', [[50 - coneW * 0.5, 46], [50 + coneW * 0.5, 46], [50, 46 + coneH]]),
          { ...poly('cone hollow', [[50 - coneW * 0.5 + stroke, 46], [50 + coneW * 0.5 - stroke, 46], [50, 46 + coneH - stroke * 1.8]]), hole: true },
          ellipse('scoop', 50, 34, scoopR, scoopR * 0.8),
          { ...ellipse('scoop hole', 50, 34, scoopR - stroke, (scoopR - stroke) * 0.8), hole: true },
          ellipse('cherry', 50 + (k % 3 === 0 ? 0 : 8), 16, stroke * 1.3, stroke * 1.3),
        ];
        return parts;
      }
    });
  }

  // 8. Remaining Transport (29)
  const remainingTransport = [
    'Airplane', 'Jet', 'Biplane', 'Helicopter', 'Hot Air Balloon', 'Blimp', 'Parachute', 'Glider', 'Spaceship',
    'Satellite', 'UFO', 'Car', 'Sports Car', 'Sedan', 'Truck', 'Pickup', 'Van', 'Bus', 'Double Decker',
    'Train', 'Locomotive', 'Tram', 'Subway', 'Bicycle', 'Motorcycle', 'Scooter', 'Skateboard', 'Boat', 'Sailboat'
  ];
  for (let idx = 0; idx < remainingTransport.length; idx++) {
    const name = remainingTransport[idx];
    const k = idx + 1;
    list.push({
      name, category: 'Transport',
      getParts(size: number) {
        const stroke = 3.0 * (100 / size);
        const hw = 20 + ((k * 7) % 29) * 0.35;
        const finSpread = stroke * (2.0 + ((k * 13) % 29) * 0.05);
        const noseY = 6 + ((k * 11) % 29) * 0.25;
        const parts: Primitive[] = [
          poly('hull', [[50 - hw * 0.5, 68], [50 - hw * 0.5, 26], [50, noseY], [50 + hw * 0.5, 26], [50 + hw * 0.5, 68]]),
          { ...poly('hull hollow', [[50 - hw * 0.5 + stroke, 68 - stroke], [50 - hw * 0.5 + stroke, 28], [50, noseY + stroke * 1.2], [50 + hw * 0.5 - stroke, 28], [50 + hw * 0.5 - stroke, 68 - stroke]]), hole: true },
          poly('left fin', [[50 - hw * 0.5, 46], [50 - hw * 0.5 - finSpread, 76], [50 - hw * 0.5, 70]]),
          poly('right fin', [[50 + hw * 0.5, 46], [50 + hw * 0.5 + finSpread, 76], [50 + hw * 0.5, 70]]),
          poly('exhaust', [[44, 69], [56, 69], [58, 86], [50, 94], [42, 86]]),
          { ...ellipse('exhaust hole', 50, 80, stroke, stroke * 1.2), hole: true },
        ];
        return parts;
      }
    });
  }

  return list;
}

export function buildCatalogEntries(): MaskEntry[] {
  const subjects = generateAll500();
  return subjects.map((subject, index) => {
    const number = index + 1;
    const size = gridSizeFor(number);
    const parts = subject.getParts(size);
    const mask = Array.from({ length: size }, () => Array<string>(size).fill('.'));
    const regions = new Map<string, number[]>();
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      const x = (c + 0.5) / size * 100, y = (r + 0.5) / size * 100;
      if (parts.some(p => p.hole && p.contains(x, y))) continue;
      const active = parts.filter(p => !p.hole && p.contains(x, y));
      if (!active.length) continue;
      mask[r][c] = '#';
      for (const p of active) {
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
      regions: [...new Set(parts.filter(p => !p.hole).map(p => p.region))]
        .map(name => ({ name, cells: regions.get(name) ?? [] })),
    };
  });
}
