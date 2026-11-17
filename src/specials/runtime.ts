import catalogData from './generated/catalog.json' with { type: 'json' };
import { loaders } from './generated/index.ts';
import type { MaskEntry } from './catalog.ts';
import { isSpecialUnlocked, type SpecialProgress } from './progress.ts';

export const specialCatalog = catalogData as MaskEntry[];
export function loadSpecial(number: number, state: SpecialProgress) {
  if (!isSpecialUnlocked(state,number)) throw new Error('Special is locked');
  const entry = specialCatalog[number-1];
  if (!entry || !loaders[entry.id]) throw new Error('Special has not passed catalog validation');
  return loaders[entry.id]();
}
