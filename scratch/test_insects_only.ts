import { buildSpecial, validateSpecial } from '../src/specials/build.ts';
import { generateAll500, buildCatalogEntries } from './build_all_500_boards.ts';

const catalog = buildCatalogEntries();
console.log('Testing all 50 Insects...');
const insects = catalog.filter(e => e.category === 'Insects');
console.log('Found insects:', insects.length);
let pass = 0, fail = 0;
for (const e of insects) {
  try {
    const b = buildSpecial(e);
    const rep = validateSpecial(e, b);
    pass++;
    console.log(`${e.name} (size ${e.size}): PASS (${(rep.coverage * 100).toFixed(1)}%, ${rep.pieces} arrows)`);
  } catch (err: any) {
    fail++;
    console.log(`${e.name} (size ${e.size}): FAIL - ${err.message}`);
  }
}
console.log(`Insects done: ${pass} passed, ${fail} failed`);
