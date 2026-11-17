import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { generateAll500, buildCatalogEntries } from './build_all_500_boards.ts';

const catalog = buildCatalogEntries();
const fruits = catalog.filter(e => e.category === 'Fruits');
console.log(`Testing all ${fruits.length} Fruits...`);

let pass = 0, fail = 0;
for (const e of fruits) {
  try {
    const b = buildSpecial(e);
    const rep = validateSpecial(e, b);
    pass++;
    // console.log(`${e.name} (#${e.number}, size ${e.size}): PASS (${rep.pieces} arrows, cov ${(rep.coverage * 100).toFixed(1)}%)`);
  } catch (err: any) {
    fail++;
    console.log(`${e.name} (#${e.number}, size ${e.size}): FAIL - ${err.message}`);
  }
}
console.log(`Fruits results: ${pass} passed, ${fail} failed out of ${fruits.length}`);
