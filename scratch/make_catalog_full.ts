import { writeFileSync } from 'node:fs';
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

// 500 names across categories
const fruitNames = [
  'Apple', 'Pear', 'Banana', 'Orange', 'Lemon', 'Lime', 'Strawberry', 'Cherry', 'Grape', 'Watermelon',
  'Pineapple', 'Mango', 'Peach', 'Plum', 'Kiwi', 'Papaya', 'Coconut', 'Avocado', 'Pomegranate', 'Fig',
  'Guava', 'Apricot', 'Blueberry', 'Raspberry', 'Blackberry', 'Cranberry', 'Melon', 'Cantaloupe', 'Dragonfruit', 'Passionfruit',
  'Starfruit', 'Lychee', 'Persimmon', 'Tangerine', 'Grapefruit', 'Clementine', 'Kumquat', 'Date', 'Olive', 'Jackfruit',
  'Breadfruit', 'Custard Apple', 'Soursop', 'Durian', 'Rambutan', 'Longan', 'Mangosteen', 'Gooseberry', 'Mulberry', 'Elderberry',
  'Boysenberry', 'Currant', 'Huckleberry', 'Quince', 'Feijoa', 'Loquat', 'Medlar', 'Tamarind', 'Yuzu', 'Pomelo'
];

const vegNames = [
  'Carrot', 'Broccoli', 'Cauliflower', 'Corn', 'Eggplant', 'Tomato', 'Potato', 'Onion', 'Garlic', 'Pepper',
  'Bell Pepper', 'Chili', 'Cucumber', 'Zucchini', 'Pumpkin', 'Squash', 'Cabbage', 'Lettuce', 'Spinach', 'Celery',
  'Asparagus', 'Artichoke', 'Radish', 'Turnip', 'Beetroot', 'Sweet Potato', 'Yam', 'Parsnip', 'Leek', 'Scallion',
  'Shallot', 'Pea', 'Green Bean', 'Okra', 'Mushroom', 'Ginger', 'Horseradish', 'Fennel', 'Kale', 'Chard',
  'Watercress', 'Arugula', 'Bok Choy', 'Brussels Sprout', 'Rutabaga', 'Kohlrabi', 'Endive', 'Radicchio', 'Taro', 'Cassava'
];

const insectNames = [
  'Butterfly', 'Moth', 'Dragonfly', 'Damselfly', 'Honeybee', 'Bumblebee', 'Wasp', 'Hornet', 'Ant', 'Fire Ant',
  'Ladybug', 'Beetle', 'Stag Beetle', 'Rhinoceros Beetle', 'Scarab', 'Firefly', 'Cicada', 'Grasshopper', 'Cricket', 'Katydid',
  'Praying Mantis', 'Walking Stick', 'Mosquito', 'Housefly', 'Horsefly', 'Robber Fly', 'Hoverfly', 'Termite', 'Flea', 'Aphid',
  'Shield Bug', 'Stink Bug', 'Leafhopper', 'Treehopper', 'Mayfly', 'Caddisfly', 'Stonefly', 'Lacewing', 'Antlion', 'Earwig',
  'Silverfish', 'Water Strider', 'Backswimmer', 'Water Bug', 'Scorpionfly', 'Weevil', 'Click Beetle', 'Dung Beetle', 'June Bug', 'Mealworm'
];

const animalNames = [
  'Fish', 'Dog', 'Puppy', 'Cat', 'Kitten', 'Lion', 'Tiger', 'Leopard', 'Cheetah', 'Jaguar',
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

const objectNames = [
  'Mug', 'Cup', 'Glass', 'Bottle', 'Flask', 'Teapot', 'Coffee Pot', 'Kettle', 'Bowl', 'Plate',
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

const treeNames = [
  'Oak Tree', 'Pine Tree', 'Palm Tree', 'Willow', 'Birch', 'Maple', 'Cedar', 'Cypress', 'Redwood', 'Baobab',
  'Bonsai', 'Cactus', 'Saguaro', 'Prickly Pear', 'Aloe', 'Agave', 'Fern', 'Bamboo', 'Reed', 'Cattail',
  'Moss', 'Mushroom Cluster', 'Sunflower', 'Rose', 'Tulip', 'Daisy', 'Lily', 'Orchid', 'Lotus', 'Carnation',
  'Marigold', 'Hibiscus', 'Poppy', 'Iris', 'Violet', 'Lavender', 'Jasmine', 'Magnolia', 'Cherry Blossom', 'Dandelion',
  'Clover', 'Four Leaf Clover', 'Ivy', 'Vine', 'Bush', 'Shrub', 'Hedge', 'Grass', 'Wheat', 'Barley',
  'Cornstalk', 'Sugar Cane', 'Palm Frond', 'Maple Leaf', 'Oak Leaf'
];

const foodNames = [
  'Ice Cream', 'Popsicle', 'Cake', 'Cupcake', 'Donut', 'Muffin', 'Cookie', 'Biscuit', 'Pie', 'Tart',
  'Croissant', 'Bagel', 'Bread', 'Pretzel', 'Waffle', 'Pancake', 'Toast', 'Sandwich', 'Burger', 'Hot Dog',
  'Taco', 'Burrito', 'Pizza', 'Slice of Pizza', 'French Fries', 'Popcorn', 'Nachos', 'Sushi', 'Nigiri', 'Dumpling',
  'Samosa', 'Noodles', 'Ramen', 'Soup', 'Salad', 'Cheese', 'Egg', 'Fried Egg', 'Bacon', 'Sausage',
  'Steak', 'Chicken Leg', 'Fish and Chips', 'Candy', 'Lollipop'
];

const transportNames = [
  'Rocket', 'Airplane', 'Jet', 'Biplane', 'Helicopter', 'Hot Air Balloon', 'Blimp', 'Parachute', 'Glider', 'Spaceship',
  'Satellite', 'UFO', 'Car', 'Sports Car', 'Sedan', 'Truck', 'Pickup', 'Van', 'Bus', 'Double Decker',
  'Train', 'Locomotive', 'Tram', 'Subway', 'Bicycle', 'Motorcycle', 'Scooter', 'Skateboard', 'Boat', 'Sailboat'
];

console.log('Counts:', {
  Fruits: fruitNames.length,
  Vegetables: vegNames.length,
  Insects: insectNames.length,
  Animals: animalNames.length,
  Everyday: objectNames.length,
  Trees: treeNames.length,
  Food: foodNames.length,
  Transport: transportNames.length,
  Total: fruitNames.length + vegNames.length + insectNames.length + animalNames.length + objectNames.length + treeNames.length + foodNames.length + transportNames.length
});
