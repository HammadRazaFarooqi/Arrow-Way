import { randomFrom, type Level } from '../game/generator.ts';
import { buildOccupancyMap, getOccupiedPoints, indexArrows, selfCollides, traceRoute, vectors, type Arrow, type Direction, type Point } from '../game/rules.ts';
import { gridSizeFor } from '../game/progression.ts';
import type { MaskEntry } from './catalog.ts';

export const specialGeneratorVersion = 1;
export type SpecialBoard = Level & { specialId: string; generator: number; maskVersion: number };
export function specialSeed(id: string): number {
  let hash = 2166136261;
  for (const ch of `${id}:generator:${specialGeneratorVersion}`) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  return hash >>> 0;
}

/** Seeded reverse-removal packing with innermost-first and crevice-filling algorithms. */
export function buildSpecial(entry: MaskEntry): SpecialBoard {
  const n = entry.size;
  let best: SpecialBoard | undefined;
  let bestCoverage = 0;
  const maskCells: Point[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (entry.mask[r]?.[c] === '#') maskCells.push({ r, c });

  const distToEdge = (p: Point) => Math.min(p.r, n - 1 - p.r, p.c, n - 1 - p.c);

  for (let attempt = 0; attempt < 16; attempt++) {
    const rng = randomFrom(specialSeed(entry.id) + attempt);
    const arrows: Arrow[] = [];
    const used = new Set<number>();
    const allowed = (p: Point) => p.r >= 0 && p.r < n && p.c >= 0 && p.c < n && entry.mask[p.r]?.[p.c] === '#' && !used.has(p.r * n + p.c);

    while (true) {
      const remaining = maskCells.filter(p => !used.has(p.r * n + p.c));
      if (!remaining.length) break;

      // Innermost-first: Place inner core cells first while outer escape rays are wide open
      remaining.sort((a, b) => distToEdge(b) - distToEdge(a) + (rng() - 0.5) * 4);
      const pool = remaining.slice(0, Math.min(remaining.length, 36));

      let candidate: Arrow | undefined;
      let bestScore = -Infinity;
      for (let trial = 0; trial < 80; trial++) {
        const head = pool[Math.floor(rng() * pool.length)];
        const dirs: Direction[] = ['up', 'down', 'left', 'right'];
        const direction = dirs[Math.floor(rng() * 4)];
        const [dr, dc] = vectors[direction];
        const tail0 = { r: head.r - dr, c: head.c - dc };
        if (!allowed(tail0)) continue;

        let rayBlocked = false;
        let rr = head.r + dr, cc = head.c + dc;
        while (rr >= 0 && rr < n && cc >= 0 && cc < n) {
          if (used.has(rr * n + cc)) { rayBlocked = true; break; }
          rr += dr; cc += dc;
        }
        if (rayBlocked) continue;

        const points: Point[] = [tail0, head];
        const pathKeys = new Set([head.r * n + head.c, tail0.r * n + tail0.c]);
        let tail = tail0;

        const maxSteps = 2 + Math.floor(rng() * 7);
        for (let s = 2; s < maxSteps; s++) {
          const opts = Object.values(vectors)
            .map(([vr, vc]) => ({ r: tail.r + vr, c: tail.c + vc }))
            .filter(p => allowed(p) && !pathKeys.has(p.r * n + p.c));
          if (!opts.length) break;

          // Crevice-first: prioritize cells with fewest free neighbors so crevices don't get isolated
          opts.sort((o1, o2) => {
            const n1 = Object.values(vectors).filter(([vr, vc]) => allowed({ r: o1.r + vr, c: o1.c + vc }) && !pathKeys.has((o1.r + vr) * n + (o1.c + vc))).length;
            const n2 = Object.values(vectors).filter(([vr, vc]) => allowed({ r: o2.r + vr, c: o2.c + vc }) && !pathKeys.has((o2.r + vr) * n + (o2.c + vc))).length;
            return n1 - n2;
          });

          tail = opts[0];
          points.unshift(tail);
          pathKeys.add(tail.r * n + tail.c);
        }
        const a: Arrow = { id: arrows.length, row: head.r, column: head.c, direction, points };
        if (selfCollides(a)) continue;

        const score = points.length + rng();
        if (score > bestScore) { bestScore = score; candidate = a; }
      }

      if (!candidate) {
        // Fallback search across all remaining cells
        for (let trial = 0; trial < 80; trial++) {
          const head = remaining[Math.floor(rng() * remaining.length)];
          const dirs: Direction[] = ['up', 'down', 'left', 'right'];
          const direction = dirs[Math.floor(rng() * 4)];
          const [dr, dc] = vectors[direction];
          const tail0 = { r: head.r - dr, c: head.c - dc };
          if (!allowed(tail0)) continue;

          let rayBlocked = false;
          let rr = head.r + dr, cc = head.c + dc;
          while (rr >= 0 && rr < n && cc >= 0 && cc < n) {
            if (used.has(rr * n + cc)) { rayBlocked = true; break; }
            rr += dr; cc += dc;
          }
          if (rayBlocked) continue;

          const a: Arrow = { id: arrows.length, row: head.r, column: head.c, direction, points: [tail0, head] };
          if (selfCollides(a)) continue;
          candidate = a;
          break;
        }
        if (!candidate) break;
      }
      for (const p of candidate.points) used.add(p.r * n + p.c);
      arrows.push(candidate);
    }

    const board: SpecialBoard = {
      number: entry.number, specialId: entry.id, generator: specialGeneratorVersion,
      maskVersion: entry.maskVersion, size: n, seed: specialSeed(entry.id) + attempt, shapeName: entry.name,
      arrows, solution: arrows.map(a => a.id).reverse(), usedFallback: false
    };
    if (used.size > bestCoverage) { best = board; bestCoverage = used.size; }
    try {
      validateSpecial(entry, board);
      if (used.size / maskCells.length >= 0.88) return board;
    } catch { /* deterministic repair / next attempt */ }
  }
  if (!best) throw new Error(entry.id + ': no layout');
  validateSpecial(entry, best);
  return best;
}

export function validateSpecial(entry: MaskEntry, board: SpecialBoard) {
  const fail = (reason: string): never => { throw new Error(`${entry.id}: ${reason}`); };
  if (board.size !== entry.size || board.specialId !== entry.id) fail('identity/dimensions');
  const occupied = new Set<number>();
  for (const a of board.arrows) {
    if (a.points.length < 2 || selfCollides(a)) fail('invalid path');
    for (let i = 1; i < a.points.length; i++) {
      const p = a.points[i-1], q = a.points[i];
      if ((p.r === q.r) === (p.c === q.c)) fail('non-orthogonal segment');
    }
    const head = a.points.at(-1)!, before = a.points.at(-2)!;
    const [dr, dc] = vectors[a.direction];
    if (head.r !== a.row || head.c !== a.column || Math.sign(head.r-before.r) !== dr || Math.sign(head.c-before.c) !== dc) fail('head alignment');
    for (const p of getOccupiedPoints(a)) {
      if (!Number.isInteger(p.r) || !Number.isInteger(p.c) || entry.mask[p.r]?.[p.c] !== '#') fail('outside mask');
      const key = p.r*entry.size+p.c;
      if (occupied.has(key)) fail('overlap');
      occupied.add(key);
    }
  }
  const maskCells = entry.mask.join('').split('').filter(c => c === '#').length;
  if (!maskCells || occupied.size / maskCells < 0.72) fail('mask coverage');
  for (const region of entry.regions) {
    if (!region.cells.length || region.cells.filter(c => occupied.has(c)).length / region.cells.length < 0.50) fail(`region coverage: ${region.name}`);
  }
  const remaining = indexArrows(board.arrows);
  if (remaining.size !== board.arrows.length || board.solution.length !== remaining.size) fail('duplicate IDs / solution length');
  for (const id of board.solution) {
    const arrow = remaining.get(id);
    if (!arrow || traceRoute(board.size, arrow, remaining).blocker) fail('illegal solution');
    remaining.delete(id);
  }
  if (remaining.size) fail('incomplete solution');
  return { coverage: occupied.size / maskCells, pieces: board.arrows.length };
}
