import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { generateAll500, buildCatalogEntries } from './build_all_500_boards.ts';

// Test a few items from each category
const catalog = buildCatalogEntries();
console.log('Testing sample boards across all 8 categories...');

const categories = ['Fruits', 'Vegetables', 'Insects', 'Animals', 'Everyday objects', 'Trees and plants', 'Food and treats', 'Transport'];
for (const cat of categories) {
  const items = catalog.filter(e => e.category === cat);
  console.log(`\nCategory ${cat} (total ${items.length}):`);
  for (const idx of [0, Math.floor(items.length / 2), items.length - 1]) {
    const e = items[idx];
    try {
      const b = buildSpecial(e);
      const rep = validateSpecial(e, b);
      console.log(`  [#${e.number}] ${e.name} (size ${b.size}): PASS (${rep.pieces} arrows, cov ${(rep.coverage * 100).toFixed(1)}%)`);
    } catch (err: any) {
      console.log(`  [#${e.number}] ${e.name} (size ${e.size}): FAIL - ${err.message}`);
    }
  }
}
