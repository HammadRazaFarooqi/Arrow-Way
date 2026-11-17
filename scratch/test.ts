import { writeFileSync } from 'node:fs';
import { gridSizeFor } from '../src/game/progression.ts';
import { buildSpecial, validateSpecial } from '../src/specials/build.ts';

// We will write the catalog generator script to test and refine all 500 subjects.
console.log('Scratch script initialized.');
