import type { Board } from '../game/rules.ts';
import { buildSharpTrianglePath, getShaftRetractedPoints } from './arrowGeometry.ts';

/** Actual playable paths, using the same sharp head and shaft geometry as play. */
export function boardThumbnail(board: Board, color = '#14263D'): string {
  const cell = 48, headLength = 18, baseWidth = 16;
  const angles = { right: 0, down: 90, left: 180, up: 270 };
  const content = board.arrows.map(a => {
    const points = a.points.map(p => ({ x: (p.c + 0.5)*cell, y: (p.r+0.5)*cell }));
    const head = points.at(-1)!;
    const shaft = getShaftRetractedPoints(points, headLength, a.direction);
    const d = shaft.map((p,i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="7.68" stroke-linecap="round" stroke-linejoin="round"/><path d="${buildSharpTrianglePath(headLength,baseWidth)}" fill="${color}" transform="translate(${head.x} ${head.y}) rotate(${angles[a.direction]})"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${board.size*cell} ${board.size*cell}">${content}</svg>`;
}
