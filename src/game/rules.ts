export const directions = ['up', 'right', 'down', 'left'] as const;
export type Direction = (typeof directions)[number];

export const vectors: Record<Direction, readonly [number, number]> = {
  up: [-1, 0],
  right: [0, 1],
  down: [1, 0],
  left: [0, -1],
};

export type Point = { r: number; c: number };

export type Arrow = {
  id: number;
  row: number; // head row
  column: number; // head column
  direction: Direction; // heading direction
  points: Point[]; // polyline vertices from tail [0] to head [len - 1]
  color?: string;
};

export type Board = {
  size: number;
  arrows: readonly Arrow[];
  shapeName?: string;
};

export type Route = {
  blocker: Arrow | undefined;
  cells: number[];
  exitSteps: number;
  exitPoint: Point;
};

export function getOccupiedPoints(arrow: Arrow): Point[] {
  if (!arrow.points || arrow.points.length === 0) {
    return [{ r: arrow.row, c: arrow.column }];
  }
  const pts: Point[] = [];
  for (let i = 0; i < arrow.points.length - 1; i++) {
    const p1 = arrow.points[i];
    const p2 = arrow.points[i + 1];
    const dr = Math.sign(p2.r - p1.r);
    const dc = Math.sign(p2.c - p1.c);
    let r = p1.r;
    let c = p1.c;
    while (r !== p2.r || c !== p2.c) {
      pts.push({ r, c });
      r += dr;
      c += dc;
    }
  }
  const last = arrow.points[arrow.points.length - 1];
  pts.push({ r: last.r, c: last.c });
  return pts;
}

export function selfCollides(arrow: Arrow): boolean {
  const [dr, dc] = vectors[arrow.direction];
  const head = arrow.points ? arrow.points[arrow.points.length - 1] : { r: arrow.row, c: arrow.column };
  const bodyPoints = new Set<string>();
  const pts = arrow.points || [{ r: arrow.row, c: arrow.column }];

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const sdr = Math.sign(p2.r - p1.r);
    const sdc = Math.sign(p2.c - p1.c);
    let r = p1.r;
    let c = p1.c;
    while (r !== p2.r || c !== p2.c) {
      bodyPoints.add(`${r},${c}`);
      r += sdr;
      c += sdc;
    }
  }

  // Test alignment directly; no arbitrary board-size ceiling.
  for (const key of bodyPoints) {
    const [r, c] = key.split(',').map(Number);
    if (dr === 0 && r === head.r && (c - head.c) * dc > 0) return true;
    if (dc === 0 && c === head.c && (r - head.r) * dr > 0) return true;
  }
  return false;
}

export function buildOccupancyMap(arrows: Iterable<Arrow>): Map<string, Arrow> {
  const map = new Map<string, Arrow>();
  for (const arrow of arrows) {
    for (const pt of getOccupiedPoints(arrow)) {
      map.set(`${pt.r},${pt.c}`, arrow);
    }
  }
  return map;
}

export function indexArrows(arrows: readonly Arrow[]): Map<number, Arrow> {
  return new Map(arrows.map((arrow) => [arrow.id, arrow]));
}

export function traceRoute(
  size: number,
  arrow: Arrow,
  occupied: ReadonlyMap<number, Arrow> | ReadonlyMap<string, Arrow>,
): Route {
  const occMap: ReadonlyMap<string, Arrow> =
    occupied.size > 0 && typeof occupied.keys().next().value === 'string'
      ? (occupied as ReadonlyMap<string, Arrow>)
      : buildOccupancyMap((occupied as ReadonlyMap<number, Arrow>).values());

  const [dr, dc] = vectors[arrow.direction];
  const cells: number[] = [];
  let row = arrow.row + dr;
  let column = arrow.column + dc;

  while (row >= 0 && row < size && column >= 0 && column < size) {
    const key = `${row},${column}`;
    const blocker = occMap.get(key);
    if (blocker && blocker.id !== arrow.id) {
      return {
        blocker,
        cells,
        exitSteps: 0,
        exitPoint: { r: row, c: column },
      };
    }
    cells.push(row * size + column);
    row += dr;
    column += dc;
  }

  // Outside board bounds
  return {
    blocker: undefined,
    cells,
    exitSteps: cells.length + 1,
    exitPoint: { r: row, c: column },
  };
}

export function findUnblockedArrows(size: number, occupied: ReadonlyMap<number, Arrow>): Arrow[] {
  const occMap = buildOccupancyMap(occupied.values());
  const free: Arrow[] = [];
  for (const arrow of occupied.values()) {
    if (!traceRoute(size, arrow, occMap).blocker) {
      free.push(arrow);
    }
  }
  return free;
}

export function solve(board: Board): number[] | null {
  const remaining = indexArrows(board.arrows);
  if (remaining.size !== board.arrows.length) return null;
  const sequence: number[] = [];
  while (remaining.size) {
    const occMap = buildOccupancyMap(remaining.values());
    const before = remaining.size;
    for (const arrow of remaining.values()) {
      if (traceRoute(board.size, arrow, occMap).blocker) continue;
      sequence.push(arrow.id);
      remaining.delete(arrow.id);
    }
    if (remaining.size === before) return null;
  }
  return sequence;
}

export function measure(board: Board) {
  const remaining = indexArrows(board.arrows);
  const countFree = () => {
    const occMap = buildOccupancyMap(remaining.values());
    return Array.from(remaining.values()).filter(
      (arrow) => !traceRoute(board.size, arrow, occMap).blocker,
    );
  };
  let rounds = 0;
  const openingMoves = countFree().length;
  while (remaining.size) {
    const free = countFree();
    if (free.length === 0) return { openingMoves, rounds: Infinity };
    rounds += 1;
    free.forEach(({ id }) => remaining.delete(id));
  }
  return { openingMoves, rounds };
}

// -------------------------------------------------------------------
// Geometric calculation helpers for hit-testing and head-first escape
// -------------------------------------------------------------------

export function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

export function findClosestArrow(
  touchX: number,
  touchY: number,
  arrows: readonly Arrow[],
  cell: number,
  threshold: number = cell * 1.2,
): Arrow | null {
  let closest: Arrow | null = null;
  let minDistance = Infinity;
  const half = cell / 2;

  for (const arrow of arrows) {
    const pts = arrow.points && arrow.points.length > 0 ? arrow.points : [{ r: arrow.row, c: arrow.column }];
    let arrowMinDist = Infinity;

    for (let i = 0; i < pts.length - 1; i++) {
      const x1 = pts[i].c * cell + half;
      const y1 = pts[i].r * cell + half;
      const x2 = pts[i + 1].c * cell + half;
      const y2 = pts[i + 1].r * cell + half;
      const d = distanceToSegment(touchX, touchY, x1, y1, x2, y2);
      if (d < arrowMinDist) arrowMinDist = d;
    }

    if (pts.length === 1) {
      const cx = pts[0].c * cell + half;
      const cy = pts[0].r * cell + half;
      arrowMinDist = Math.hypot(touchX - cx, touchY - cy);
    }

    if (arrowMinDist < minDistance) {
      minDistance = arrowMinDist;
      closest = arrow;
    }
  }

  return minDistance <= threshold ? closest : null;
}

export type PixelPoint = { x: number; y: number };

export function polylineLength(pts: PixelPoint[]): number {
  let len = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    len += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  }
  return len;
}

/**
 * Extracts a visible sub-polyline between startDist and endDist along an extended polyline.
 * This powers the head-first escape animation where the head travels along the exit ray
 * while the tail follows along original bends!
 */
export function slicePolyline(
  pts: PixelPoint[],
  startDist: number,
  endDist: number,
): { points: PixelPoint[]; headPos: PixelPoint; headAngle: number } {
  if (pts.length < 2) {
    const p = pts[0] || { x: 0, y: 0 };
    return { points: [p], headPos: p, headAngle: 0 };
  }

  const clampedStart = Math.max(0, startDist);
  const clampedEnd = Math.max(clampedStart, endDist);

  const result: PixelPoint[] = [];
  let accumulated = 0;
  let headTangent = { dx: 1, dy: 0 };
  let headPos = pts[pts.length - 1];

  function pushPt(p: PixelPoint) {
    if (result.length === 0) {
      result.push({ x: p.x, y: p.y });
    } else {
      const last = result[result.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) > 0.001) {
        result.push({ x: p.x, y: p.y });
      }
    }
  }

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (segLen === 0) continue;
    const segStart = accumulated;
    const segEnd = accumulated + segLen;

    if (clampedEnd >= segStart && clampedStart <= segEnd) {
      const segDx = (p2.x - p1.x) / segLen;
      const segDy = (p2.y - p1.y) / segLen;
      headTangent = { dx: segDx, dy: segDy };

      if (clampedStart >= segStart && clampedStart <= segEnd) {
        const t = (clampedStart - segStart) / segLen;
        pushPt({ x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) });
      } else if (result.length === 0) {
        pushPt(p1);
      }

      if (clampedEnd >= segStart && clampedEnd <= segEnd) {
        const t = (clampedEnd - segStart) / segLen;
        const pt = { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
        pushPt(pt);
        headPos = pt;
        break;
      } else {
        pushPt(p2);
        headPos = p2;
      }
    }
    accumulated = segEnd;
  }

  if (result.length === 0 && pts.length > 0) {
    result.push({ ...pts[pts.length - 1] });
    headPos = result[0];
  }

  const headAngle = Math.atan2(headTangent.dy, headTangent.dx) * (180 / Math.PI);
  return { points: result, headPos, headAngle };
}

/**
 * Computes the extended exit polyline for an escaping arrow by projecting
 * a ray from its head in its final direction beyond the board boundary.
 */
export function getExtendedExitPolyline(
  arrow: Arrow,
  cell: number,
  boardSize: number,
): { extendedPts: PixelPoint[]; bodyLength: number; totalLength: number } {
  const pts =
    arrow.points && arrow.points.length > 0
      ? arrow.points
      : [{ r: arrow.row, c: arrow.column }];
  const half = cell / 2;
  const pixelPts: PixelPoint[] = pts.map((p) => ({
    x: p.c * cell + half,
    y: p.r * cell + half,
  }));
  const head = pixelPts[pixelPts.length - 1];
  const [dr, dc] = vectors[arrow.direction];

  const margin = cell * 2.5;
  let exitX = head.x;
  let exitY = head.y;

  if (dc > 0) {
    exitX = boardSize + margin;
  } else if (dc < 0) {
    exitX = -margin;
  }

  if (dr > 0) {
    exitY = boardSize + margin;
  } else if (dr < 0) {
    exitY = -margin;
  }

  const exitPt: PixelPoint = { x: exitX, y: exitY };
  const extendedPts: PixelPoint[] = [...pixelPts, exitPt];
  const bodyLength = polylineLength(pixelPts);
  const totalLength = polylineLength(extendedPts);

  return { extendedPts, bodyLength, totalLength };
}

export type RectBounds = {
  minC: number;
  maxC: number;
  minR: number;
  maxR: number;
};

/**
 * Calculates occupied path bounds with consistent padding so compact puzzles
 * (e.g. Level 2) fill the screen comfortably instead of appearing as a tiny cluster.
 */
export function getOccupiedBounds(
  arrows: readonly Arrow[] | ReadonlyMap<number, Arrow>,
  boardSize: number,
): RectBounds {
  const list: Arrow[] = Array.isArray(arrows)
    ? (arrows as Arrow[])
    : Array.from(arrows.values());
  if (list.length === 0) {
    return { minC: 0, maxC: boardSize, minR: 0, maxR: boardSize };
  }

  let minC = Infinity;
  let maxC = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;

  for (const arrow of list) {
    const pts =
      arrow.points && arrow.points.length > 0
        ? arrow.points
        : [{ r: arrow.row, c: arrow.column }];
    for (const p of pts) {
      if (p.c < minC) minC = p.c;
      if (p.c > maxC) maxC = p.c;
      if (p.r < minR) minR = p.r;
      if (p.r > maxR) maxR = p.r;
    }
  }

  // Consistent padding: 0.8 grid cell on each side for breathing room and arrowheads
  const pad = 0.8;
  let framedMinC = Math.max(0, minC - pad);
  let framedMaxC = Math.min(boardSize, maxC + 1 + pad);
  let framedMinR = Math.max(0, minR - pad);
  let framedMaxR = Math.min(boardSize, maxR + 1 + pad);

  // Minimum span so tiny 1-2 piece boards have balanced margins
  const minSpan = 5;
  const spanC = framedMaxC - framedMinC;
  const spanR = framedMaxR - framedMinR;

  if (spanC < minSpan) {
    const diff = (minSpan - spanC) / 2;
    framedMinC = Math.max(0, framedMinC - diff);
    framedMaxC = Math.min(boardSize, framedMinC + minSpan);
  }
  if (spanR < minSpan) {
    const diff = (minSpan - spanR) / 2;
    framedMinR = Math.max(0, framedMinR - diff);
    framedMaxR = Math.min(boardSize, framedMinR + minSpan);
  }

  // Square aspect ratio to prevent grid cell distortion
  const finalSpanC = framedMaxC - framedMinC;
  const finalSpanR = framedMaxR - framedMinR;
  const maxSpan = Math.max(finalSpanC, finalSpanR);

  if (finalSpanC < maxSpan) {
    const diff = (maxSpan - finalSpanC) / 2;
    framedMinC = Math.max(0, framedMinC - diff);
    framedMaxC = Math.min(boardSize, framedMinC + maxSpan);
  }
  if (finalSpanR < maxSpan) {
    const diff = (maxSpan - finalSpanR) / 2;
    framedMinR = Math.max(0, framedMinR - diff);
    framedMaxR = Math.min(boardSize, framedMinR + maxSpan);
  }

  return {
    minC: framedMinC,
    maxC: framedMaxC,
    minR: framedMinR,
    maxR: framedMaxR,
  };
}
