import { specialSeed } from '../src/specials/build.ts';
import { randomFrom } from '../src/game/generator.ts';
import { buildOccupancyMap, getOccupiedPoints, selfCollides, traceRoute, vectors, type Arrow, type Direction, type Point } from '../src/game/rules.ts';
import { readFileSync } from 'node:fs';

// Let us inspect the Honeybee board from debug_honeybee.ts
import './debug_honeybee.ts';
