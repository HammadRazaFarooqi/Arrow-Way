import { generateLevel } from '../src/game/generator.ts';
import { getOccupiedPoints, measure } from '../src/game/rules.ts';

const number = Number(process.argv[2] ?? 1);
const board = generateLevel(number);
const { openingMoves, rounds } = measure(board);
const glyph = { up: '↑', right: '→', down: '↓', left: '←' };

const grid = Array.from({ length: board.size }, () =>
  Array.from({ length: board.size }, () => '·'),
);

let bentCount = 0;
let straightCount = 0;

for (const arrow of board.arrows) {
  if (arrow.points && arrow.points.length > 2) {
    bentCount++;
  } else {
    straightCount++;
  }

  const occ = getOccupiedPoints(arrow);
  for (const pt of occ) {
    if (pt.r === arrow.row && pt.c === arrow.column) {
      grid[pt.r][pt.c] = glyph[arrow.direction];
    } else {
      grid[pt.r][pt.c] = '━';
    }
  }
}

const rows = grid.map((r) => r.join(' '));

console.log('='.repeat(60));
console.log(
  `LEVEL ${number} | Seed: ${board.seed} | Grid: ${board.size} × ${board.size} | Total Pieces: ${board.arrows.length}${
    board.shapeName ? ` | Silhouette: ${board.shapeName}` : ''
  }`,
);
console.log(`Bent Pieces: ${bentCount} | Straight Pieces: ${straightCount}`);
console.log('='.repeat(60));
console.log(rows.join('\n'));
console.log('='.repeat(60));
console.log(`Opening Moves: ${openingMoves} | Dependency Rounds: ${rounds}`);
console.log(
  'Solution Order:\n' +
    board.solution
      .map((id, idx) => {
        const a = board.arrows.find((arr) => arr.id === id);
        return a
          ? `${idx + 1}. Piece #${id} (${glyph[a.direction]} at R${a.row + 1}C${a.column + 1}, len=${a.points.length})`
          : `${idx + 1}. #${id}`;
      })
      .join('\n'),
);
console.log('='.repeat(60));
