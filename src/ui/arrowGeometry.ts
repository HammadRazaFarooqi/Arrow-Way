import type { Direction, PixelPoint } from '../game/rules';

/**
 * Returns an SVG path for a solid isosceles triangle with a sharp apex.
 * The apex is located at (0, 0), with the base extending backwards along -X.
 * When rotated by angle θ, the apex points sharply in that direction.
 */
export function buildSharpTrianglePath(length: number, baseWidth: number): string {
  const l = length.toFixed(1);
  const halfW = (baseWidth / 2).toFixed(1);
  return `M 0 0 L -${l} -${halfW} L -${l} ${halfW} Z`;
}

/**
 * How far the shaft stroke should retract before the apex so that
 * the shaft line terminates cleanly inside the solid triangle without
 * its rounded strokeLinecap blunting or protruding beyond the sharp apex.
 */
export function getShaftSetback(headLen: number): number {
  return Math.max(4, Math.round(headLen * 0.45));
}

/**
 * Retracts the final endpoint of a shaft polyline slightly inside the arrowhead
 * so that the shaft and sharp triangle meet seamlessly with zero gap.
 */
export function getShaftRetractedPoints(
  pts: PixelPoint[],
  headLen: number,
  fallbackDir?: Direction,
): PixelPoint[] {
  if (pts.length < 1) return pts;
  if (pts.length === 1) {
    const p = pts[0];
    const setback = getShaftSetback(headLen);
    let dx = 1;
    let dy = 0;
    if (fallbackDir === 'left') {
      dx = -1;
      dy = 0;
    } else if (fallbackDir === 'down') {
      dx = 0;
      dy = 1;
    } else if (fallbackDir === 'up') {
      dx = 0;
      dy = -1;
    }
    return [
      { x: p.x - dx * setback * 1.5, y: p.y - dy * setback * 1.5 },
      { x: p.x - dx * setback, y: p.y - dy * setback },
    ];
  }

  const result = pts.map((p) => ({ ...p }));
  const last = result[result.length - 1];
  const prev = result[result.length - 2];
  const segLen = Math.hypot(last.x - prev.x, last.y - prev.y);
  if (segLen === 0) return result;

  const setback = Math.min(getShaftSetback(headLen), segLen * 0.7);
  const ux = (last.x - prev.x) / segLen;
  const uy = (last.y - prev.y) / segLen;

  result[result.length - 1] = {
    x: last.x - ux * setback,
    y: last.y - uy * setback,
  };

  return result;
}

