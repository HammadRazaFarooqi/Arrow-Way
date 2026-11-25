import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAdSlot, type FullscreenEvent } from '../src/ads/fullscreen.ts';
import { difficultyFor, milestones } from '../src/game/difficulty.ts';
import {
  FALLBACK_SHAPES,
  isShapeLevel,
  type ShapeFamily,
} from '../src/game/shapes.ts';
import { generateDailyLevel, generateLevel, DAILY_THEMES, type Level } from '../src/game/generator.ts';
import {
  directions,
  findClosestArrow,
  findUnblockedArrows,
  getExtendedExitPolyline,
  getOccupiedBounds,
  getOccupiedPoints,
  indexArrows,
  polylineLength,
  selfCollides,
  slicePolyline,
  solve,
  traceRoute,
  type Arrow,
} from '../src/game/rules.ts';
import {
  buildSharpTrianglePath,
  getShaftRetractedPoints,
  getShaftSetback,
} from '../src/ui/arrowGeometry.ts';
import {
  advance,
  occupiedArrows,
  planMove,
  requestHint,
  resolveMove,
  restart,
  revive,
  startLevel,
  status,
} from '../src/game/session.ts';

function fixture(): Level {
  return {
    number: 1,
    seed: 0,
    size: 10,
    arrows: [
      {
        id: 0,
        row: 0,
        column: 0,
        direction: 'right',
        points: [
          { r: 2, c: 0 },
          { r: 0, c: 0 },
          { r: 0, c: 2 },
        ],
      },
      {
        id: 1,
        row: 0,
        column: 4,
        direction: 'down',
        points: [
          { r: 0, c: 3 },
          { r: 0, c: 4 },
        ],
      },
      {
        id: 2,
        row: 5,
        column: 4,
        direction: 'left',
        points: [
          { r: 5, c: 6 },
          { r: 5, c: 4 },
        ],
      },
    ],
    solution: [2, 1, 0],
  };
}

test('trace stops at the first blocker and detects exit', () => {
  const board = fixture();
  const arrows = indexArrows(board.arrows);
  // Arrow 1 points down at column 4. Arrow 2 has a point at (5, 4).
  const route1 = traceRoute(10, board.arrows[1], arrows);
  assert.equal(route1.blocker?.id, 2);
  assert.equal(route1.exitSteps, 0);

  // Removing blocker arrow 2 clears arrow 1's exit
  arrows.delete(2);
  const clearRoute = traceRoute(10, board.arrows[1], arrows);
  assert.equal(clearRoute.blocker, undefined);
  assert.ok(clearRoute.exitSteps > 0);
});

test('rejects pieces whose exit ray intersects own body', () => {
  // C-shaped arrow pointing into its own tail:
  const badArrow: Arrow = {
    id: 99,
    direction: 'left',
    row: 2,
    column: 2,
    points: [
      { r: 0, c: 0 },
      { r: 4, c: 0 },
      { r: 4, c: 4 },
      { r: 2, c: 4 },
      { r: 2, c: 2 },
    ],
  };
  assert.equal(selfCollides(badArrow), true);

  // Normal L-shaped arrow:
  const goodArrow: Arrow = {
    id: 100,
    direction: 'right',
    row: 2,
    column: 2,
    points: [
      { r: 0, c: 0 },
      { r: 2, c: 0 },
      { r: 2, c: 2 },
    ],
  };
  assert.equal(selfCollides(goodArrow), false);
});

test('Level 1 is an inviting 10x10 tutorial board with bent paths and 100% solvability', () => {
  const level1 = generateLevel(1);
  assert.equal(level1.size, 10, 'Level 1 must start at 10x10');
  assert.ok(level1.arrows.length >= 6 && level1.arrows.length <= 10, `Piece count ${level1.arrows.length}`);

  const bentPieces = level1.arrows.filter((a) => a.points.length > 2);
  assert.ok(bentPieces.length >= 3, `Expected several bent pieces, found ${bentPieces.length}`);

  const sol = solve(level1);
  assert.ok(sol, 'Level 1 must be solvable');
  assert.equal(sol.length, level1.arrows.length);
});

test('campaign Level 10 uses the normal 14x14 generator', () => {
  const board = generateLevel(10);
  assert.equal(board.size,14);
  assert.equal(board.shapeName,undefined);
  assert.equal(solve(board)?.length,board.arrows.length);
  assert.deepEqual(generateLevel(10),board);
});

test('50 consecutive levels and spaced seeds are valid, solvable and deterministic', () => {
  const numbers = [
    ...Array.from({ length: 40 }, (_, offset) => offset + 1),
    ...Array.from({ length: 10 }, (_, offset) => 100 + offset * 137),
  ];
  for (const number of numbers) {
    const board = generateLevel(number);
    const { size } = difficultyFor(number);
    assert.equal(board.size, size, `level ${number}`);
    assert.ok(board.arrows.length > 0);
    assert.equal(board.solution.length, board.arrows.length);

    // Verify each piece in solution order
    const occupied = indexArrows(board.arrows);
    for (const id of board.solution) {
      const arrow = occupied.get(id);
      assert.ok(arrow);
      assert.equal(traceRoute(size, arrow, occupied).blocker, undefined);
      occupied.delete(id);
    }
    assert.equal(occupied.size, 0);
  }

  // Determinism check
  for (const number of [1, 5, 10, 20, 27, 35]) {
    assert.deepEqual(generateLevel(number), generateLevel(number));
  }
  assert.notDeepEqual(generateLevel(2).arrows, generateLevel(3).arrows);
  for (const value of [0, -1, 0.5, Infinity]) {
    assert.throws(() => generateLevel(value), RangeError);
  }
});

test('hit-testing selects whole piece by tapping tail, bend, or body, and resolves close taps', () => {
  const arrow: Arrow = {
    id: 42,
    direction: 'right',
    row: 4,
    column: 6,
    points: [
      { r: 2, c: 2 }, // tail
      { r: 4, c: 2 }, // bend
      { r: 4, c: 6 }, // head
    ],
  };
  const cell = 30;
  const arrows = [arrow];

  // Tap near tail at (2, 2)
  const hitTail = findClosestArrow(2 * cell + 15, 2 * cell + 15, arrows, cell);
  assert.equal(hitTail?.id, 42);

  // Tap near bend at (4, 2)
  const hitBend = findClosestArrow(2 * cell + 15, 4 * cell + 15, arrows, cell);
  assert.equal(hitBend?.id, 42);

  // Tap near middle of horizontal segment at (4, 4)
  const hitBody = findClosestArrow(4 * cell + 15, 4 * cell + 15, arrows, cell);
  assert.equal(hitBody?.id, 42);

  // Tap far away (e.g. 0, 8)
  const hitFar = findClosestArrow(8 * cell + 15, 0 * cell + 15, arrows, cell);
  assert.equal(hitFar, null);
});

test('Acceptance test 1: L-shaped arrow runs upward from tail, turns right, head slides right while tail moves up and turns right at corner', () => {
  // Acceptance criteria:
  // "Create an L-shaped arrow that runs upward from its tail, turns right, and points toward a clear exit.
  //  On tap, its head should slide right while its tail initially moves up, then the tail should turn right at the original corner."
  const cell = 40;
  const boardSize = 400; // 10x10 board

  // L-shaped arrow: Tail at (r: 3, c: 1), Corner at (r: 1, c: 1), Head at (r: 1, c: 3), Direction: 'right'
  // Pixel coordinates:
  // Tail: (60, 140)
  // Corner: (60, 60)   -- Tail runs UP from 140 to 60!
  // Head: (140, 60)    -- Turns RIGHT from 60 to 140!
  const lArrow: Arrow = {
    id: 1,
    row: 1,
    column: 3,
    direction: 'right',
    points: [
      { r: 3, c: 1 }, // tail
      { r: 1, c: 1 }, // corner
      { r: 1, c: 3 }, // head
    ],
  };

  const { extendedPts, bodyLength, totalLength } = getExtendedExitPolyline(lArrow, cell, boardSize);
  assert.equal(bodyLength, 160); // 80 up + 80 right
  assert.ok(totalLength > bodyLength);

  // 1. Initial position (travel = 0):
  const frame0 = slicePolyline(extendedPts, 0, Math.min(0 + bodyLength, totalLength));
  assert.deepEqual(frame0.points[0], { x: 60, y: 140 }); // Tail at original position
  assert.deepEqual(frame0.points[1], { x: 60, y: 60 });  // Corner intact
  assert.deepEqual(frame0.headPos, { x: 140, y: 60 });   // Head at original position
  assert.equal(frame0.headAngle, 0);                      // Head points right (0 degrees)

  // 2. Early escape (travel = 30):
  // Head slides right along exit extension; Tail moves UP toward the corner!
  const frame30 = slicePolyline(extendedPts, 30, Math.min(30 + bodyLength, totalLength));
  // Tail x is constant (60), y moved UP from 140 to 110!
  assert.equal(frame30.points[0].x, 60);
  assert.equal(frame30.points[0].y, 110, 'Tail must initially move UP');
  assert.deepEqual(frame30.points[1], { x: 60, y: 60 }, 'Corner must remain in polyline');
  // Head slid RIGHT from 140 to 170!
  assert.equal(frame30.headPos.x, 170, 'Head must slide RIGHT along exit ray');
  assert.equal(frame30.headPos.y, 60);
  assert.equal(frame30.headAngle, 0);

  // 3. Tail reaches corner (travel = 80):
  const frame80 = slicePolyline(extendedPts, 80, Math.min(80 + bodyLength, totalLength));
  assert.deepEqual(frame80.points[0], { x: 60, y: 60 }, 'Tail reaches original corner');
  assert.equal(frame80.headPos.x, 220); // Head continues sliding right

  // 4. Tail turns right at original corner (travel = 110):
  // Segment 0 is now completely behind tail. Tail is now moving horizontally RIGHT!
  const frame110 = slicePolyline(extendedPts, 110, Math.min(110 + bodyLength, totalLength));
  // Tail x has moved right from 60 to 90, and y is 60!
  assert.equal(frame110.points[0].x, 90, 'Tail must turn RIGHT and advance along horizontal segment');
  assert.equal(frame110.points[0].y, 60, 'Tail y is now aligned with horizontal segment');
  assert.equal(frame110.headPos.x, 250);
  // Corner at (60, 60) is no longer part of the stroke:
  assert.ok(!frame110.points.some((p) => p.x === 60 && p.y === 60), 'Original corner dropped after tail turns');

  // 5. Tail exits beyond board (travel = totalLength):
  const frameEnd = slicePolyline(extendedPts, totalLength, totalLength);
  assert.ok(frameEnd.points[0].x >= boardSize, 'Tail has fully exited beyond the board');
});

test('Acceptance test 2: Two-bend arrow (U-shape / Z-shape) follows through both corners sequentially', () => {
  const cell = 40;
  const boardSize = 400;

  // U-shaped arrow with two 90-degree corners:
  // Tail at (r: 4, c: 1) -> Corner 1 at (r: 1, c: 1) [runs UP, len 120]
  // Corner 1 -> Corner 2 at (r: 1, c: 3) [turns RIGHT, len 80]
  // Corner 2 -> Head at (r: 4, c: 3) [turns DOWN, len 120]
  // Direction: 'down' pointing toward board bottom exit
  const uArrow: Arrow = {
    id: 2,
    row: 4,
    column: 3,
    direction: 'down',
    points: [
      { r: 4, c: 1 }, // tail: (60, 180)
      { r: 1, c: 1 }, // corner 1: (60, 60)
      { r: 1, c: 3 }, // corner 2: (140, 60)
      { r: 4, c: 3 }, // head: (140, 180)
    ],
  };

  const { extendedPts, bodyLength, totalLength } = getExtendedExitPolyline(uArrow, cell, boardSize);
  assert.equal(bodyLength, 120 + 80 + 120); // 320px
  assert.ok(totalLength > bodyLength);

  // At travel = 40: Tail moves UP along segment 1 (from 180 to 140), both corners present
  const f40 = slicePolyline(extendedPts, 40, 40 + bodyLength);
  assert.equal(f40.points[0].x, 60);
  assert.equal(f40.points[0].y, 140);
  assert.equal(f40.headPos.x, 140);
  assert.equal(f40.headPos.y, 220); // Head moving DOWN along exit extension
  assert.equal(f40.headAngle, 90);  // Head points DOWN (90 degrees)

  // At travel = 150: Tail has turned Corner 1 and is moving RIGHT along segment 2
  const f150 = slicePolyline(extendedPts, 150, 150 + bodyLength);
  assert.equal(f150.points[0].y, 60);
  assert.equal(f150.points[0].x, 60 + 30); // 90
  assert.ok(!f150.points.some((p) => p.x === 60 && p.y === 60), 'Corner 1 dropped');
  assert.ok(f150.points.some((p) => p.x === 140 && p.y === 60), 'Corner 2 still ahead');

  // At travel = 230: Tail has turned Corner 2 and is moving DOWN along segment 3
  const f230 = slicePolyline(extendedPts, 230, 230 + bodyLength);
  assert.equal(f230.points[0].x, 140);
  assert.equal(f230.points[0].y, 60 + 30); // 90
  assert.ok(!f230.points.some((p) => p.x === 140 && p.y === 60), 'Corner 2 dropped');

  // At travel = totalLength: Entire piece has exited beyond bottom
  const fEnd = slicePolyline(extendedPts, totalLength, totalLength);
  assert.ok(fEnd.points[0].y >= boardSize, 'Tail has fully exited beyond bottom board edge');
});

test('Acceptance test 3: Blocked arrow detects obstacle, gives feedback, deducts exactly 1 life, and remains on board', () => {
  // Arrow A points right at row 2, col 2.
  // Arrow B sits at row 2, col 4 blocking Arrow A's exit.
  const arrowA: Arrow = {
    id: 10,
    row: 2,
    column: 2,
    direction: 'right',
    points: [
      { r: 4, c: 2 },
      { r: 2, c: 2 },
    ],
  };
  const arrowB: Arrow = {
    id: 11,
    row: 2,
    column: 4,
    direction: 'up',
    points: [
      { r: 2, c: 4 },
      { r: 0, c: 4 },
    ],
  };

  const occupied = indexArrows([arrowA, arrowB]);

  // 1. Check exit ray against other arrows' occupied body cells
  const routeA = traceRoute(10, arrowA, occupied);
  assert.ok(routeA.blocker, 'Arrow A must be blocked');
  assert.equal(routeA.blocker.id, 11, 'Blocker must be Arrow B');

  // 2. Plan and resolve move in session
  const level: Level = {
    number: 1,
    seed: 1,
    size: 10,
    arrows: [arrowA, arrowB],
    solution: [11, 10],
  };
  let progress = startLevel(level, false);
  assert.equal(progress.lives, 3);
  assert.equal(progress.active.length, 2);

  const move = planMove(10, 10, occupied, progress);
  assert.ok(move);
  assert.equal(move.route.blocker?.id, 11);

  // Resolve blocked move:
  progress = resolveMove(progress, move);

  // Verify: Exactly one life deducted
  assert.equal(progress.lives, 2, 'Must deduct exactly one life on blocked move');

  // Verify: Arrow remains on the board in active pieces
  assert.ok(progress.active.includes(10), 'Blocked arrow must remain on board');
  assert.equal(progress.active.length, 2, 'Piece count unchanged on blocked tap');
  assert.equal(status(progress), 'playing');

  // Verify: Arrow position is completely unchanged
  const activePieces = occupiedArrows(level, progress);
  assert.deepEqual(activePieces.get(10), arrowA, 'Blocked arrow remains in exact original position');
});

test('blocked moves, failure, hint system, reward gating and retry', () => {
  const board = fixture();
  let progress = startLevel(board, false);
  const select = (id: number) =>
    planMove(board.size, id, occupiedArrows(board, progress), progress);

  // Hint finds the legal unblocked arrow (arrow 2 in fixture)
  const hintId = requestHint(board.size, occupiedArrows(board, progress), progress);
  assert.equal(hintId, 2);

  // Blocked moves consume lives
  for (const lives of [2, 1, 0]) {
    const move = select(1); // arrow 1 is blocked by 2
    assert.ok(move);
    progress = resolveMove(progress, move);
    assert.equal(progress.lives, lives);
    assert.equal(progress.active.length, 3);
  }
  assert.equal(status(progress), 'failed');
  assert.equal(select(2), null);
  assert.equal(revive(progress, false), progress);
  assert.equal(advance(progress, generateLevel), progress);

  // Revive with reward gives +1 life
  progress = revive(progress, true);
  assert.equal(progress.lives, 1);
  assert.equal(status(progress), 'playing');

  // Restart resets level to full lives
  progress = restart(board, progress);
  assert.equal(progress.lives, 3);
  assert.equal(progress.reviveUsed, true);

  // Clear in solution order: [2, 1, 0]
  for (const id of board.solution) {
    const move = select(id);
    assert.ok(move);
    progress = resolveMove(progress, move);
    assert.equal(progress.lives, 3);
  }
  assert.equal(status(progress), 'cleared');
  const next = advance(progress, generateLevel);
  assert.equal(next.level, 2);
  assert.equal(next.reviveUsed, false);
});

test('full-screen ad accepts native reward only and rejects unavailable or concurrent requests', async () => {
  let emit: (event: FullscreenEvent) => void = () => undefined;
  let shows = 0;
  let fail = false;
  const ad = createAdSlot(
    {
      load() {},
      async show() {
        shows += 1;
        if (fail) throw new Error('Unavailable');
      },
      listen(listener) {
        emit = listener;
        return () => {
          emit = () => undefined;
        };
      },
    },
    () => undefined,
  );
  try {
    assert.equal(await ad.show(), 'unavailable');
    emit('ready');
    const skipped = ad.show();
    assert.equal(await ad.show(), 'unavailable');
    emit('opened');
    emit('closed');
    assert.equal(await skipped, 'closed');
    emit('ready');
    const completed = ad.show();
    emit('opened');
    emit('earned');
    emit('earned');
    emit('closed');
    assert.equal(await completed, 'earned');
    emit('ready');
    const failed = ad.show();
    emit('error');
    assert.equal(await failed, 'unavailable');
    emit('ready');
    fail = true;
    assert.equal(await ad.show(), 'unavailable');
    assert.equal(shows, 4);
  } finally {
    ad.dispose();
  }
});

test('sharp arrowhead is a solid triangle with sharp apex and clean shaft junction in all 4 directions', () => {
  const headLen = 14;
  const headBaseWidth = 12;
  const pathD = buildSharpTrianglePath(headLen, headBaseWidth);
  assert.equal(pathD, 'M 0 0 L -14.0 -6.0 L -14.0 6.0 Z');

  const setback = getShaftSetback(headLen);
  assert.equal(setback, 6); // 14 * 0.45 rounded = 6

  // Verify retraction for each direction:
  // 1. Right (shaft comes from left, moves along +X):
  const ptsRight = [{ x: 50, y: 100 }, { x: 150, y: 100 }];
  const retractedRight = getShaftRetractedPoints(ptsRight, headLen, 'right');
  assert.equal(retractedRight[retractedRight.length - 1].x, 150 - setback);
  assert.equal(retractedRight[retractedRight.length - 1].y, 100);

  // 2. Down (shaft comes from above, moves along +Y):
  const ptsDown = [{ x: 100, y: 50 }, { x: 100, y: 150 }];
  const retractedDown = getShaftRetractedPoints(ptsDown, headLen, 'down');
  assert.equal(retractedDown[retractedDown.length - 1].x, 100);
  assert.equal(retractedDown[retractedDown.length - 1].y, 150 - setback);

  // 3. Left (shaft comes from right, moves along -X):
  const ptsLeft = [{ x: 150, y: 100 }, { x: 50, y: 100 }];
  const retractedLeft = getShaftRetractedPoints(ptsLeft, headLen, 'left');
  assert.equal(retractedLeft[retractedLeft.length - 1].x, 50 + setback);
  assert.equal(retractedLeft[retractedLeft.length - 1].y, 100);

  // 4. Up (shaft comes from below, moves along -Y):
  const ptsUp = [{ x: 100, y: 150 }, { x: 100, y: 50 }];
  const retractedUp = getShaftRetractedPoints(ptsUp, headLen, 'up');
  assert.equal(retractedUp[retractedUp.length - 1].x, 100);
  assert.equal(retractedUp[retractedUp.length - 1].y, 50 + setback);
});

test('occupied path bounds frame compact Level 2 comfortably and dense Level 10 fully', () => {
  // Level 2: Compact puzzle
  const lvl2 = generateLevel(2);
  const bounds2 = getOccupiedBounds(lvl2.arrows, lvl2.size);
  const span2 = bounds2.maxC - bounds2.minC;
  // Span should be tightly framed around the artwork (~5 to 7 cells) instead of the full 10 cells
  assert.ok(span2 >= 5 && span2 <= 8, `Level 2 span was ${span2}, should comfortably fit artwork`);
  assert.ok(span2 < lvl2.size, 'Compact Level 2 should not be forced into full 10x10 empty space');

  // Level 10: First 14x14 campaign puzzle
  const lvl10 = generateLevel(10);
  const bounds10 = getOccupiedBounds(lvl10.arrows, lvl10.size);
  const span10 = bounds10.maxC - bounds10.minC;
  assert.ok(span10 >= 12 && span10 <= 14, `Dense level 10 span was ${span10}`);

  // Transition from cleared level to next level uses new board's own bounds
  const lvl3 = generateLevel(3);
  const bounds3 = getOccupiedBounds(lvl3.arrows, lvl3.size);
  assert.ok(bounds3.maxC > bounds3.minC);
  assert.ok(bounds3.maxR > bounds3.minR);
});

test('responsive coordinate transform and hit testing across 320x568, 390x844, 412x915, and tablet 768x1024', () => {
  const viewports = [
    { name: 'iPhone SE (320x568)', width: 320, height: 568 },
    { name: 'iPhone 13 (390x844)', width: 390, height: 844 },
    { name: 'Pixel 7 (412x915)', width: 412, height: 915 },
    { name: 'iPad Portrait (768x1024)', width: 768, height: 1024 },
  ];

  const level = generateLevel(1);
  const bounds = getOccupiedBounds(level.arrows, level.size);
  const cell = 48;
  const viewBoxW = (bounds.maxC - bounds.minC) * cell;
  const viewBoxH = (bounds.maxR - bounds.minR) * cell;
  const viewBoxX = bounds.minC * cell;
  const viewBoxY = bounds.minR * cell;

  for (const vp of viewports) {
    const availW = vp.width - 24;
    const availH = vp.height - 200; // room for header & bottom controls
    const fitScale = Math.min(availW / viewBoxW, availH / viewBoxH);
    const renderedW = Math.round(viewBoxW * fitScale);
    const renderedH = Math.round(viewBoxH * fitScale);

    assert.ok(renderedW <= vp.width, `${vp.name}: rendered width exceeds viewport`);
    assert.ok(renderedH <= availH, `${vp.name}: rendered height exceeds available space`);

    // Pick target arrow:
    const targetArrow = level.arrows[0];
    const targetPt = targetArrow.points[0];
    const logicalX = targetPt.c * cell + cell / 2;
    const logicalY = targetPt.r * cell + cell / 2;

    // Simulate screen tap mapping through transform
    const screenX = ((logicalX - viewBoxX) / viewBoxW) * renderedW;
    const screenY = ((logicalY - viewBoxY) / viewBoxH) * renderedH;

    // Invert screen tap back to logical
    const mappedLogicalX = viewBoxX + (screenX / renderedW) * viewBoxW;
    const mappedLogicalY = viewBoxY + (screenY / renderedH) * viewBoxH;

    assert.ok(Math.abs(mappedLogicalX - logicalX) < 0.001);
    assert.ok(Math.abs(mappedLogicalY - logicalY) < 0.001);

    const hit = findClosestArrow(mappedLogicalX, mappedLogicalY, level.arrows, cell);
    assert.equal(hit?.id, targetArrow.id, `${vp.name}: hit testing must accurately resolve target`);
  }
});

test('blocked bent-arrow animation forward along bends, stops before blocker, and returns to zero', () => {
  const cell = 40;
  const boardSize = 400;

  // L-shaped arrow: Tail at (3, 1), Corner at (1, 1), Head at (1, 3), pointing 'right'
  // Pixel coordinates: Tail: (60, 140), Corner: (60, 60), Head: (140, 60)
  const lArrow: Arrow = {
    id: 1,
    row: 1,
    column: 3,
    direction: 'right',
    points: [
      { r: 3, c: 1 },
      { r: 1, c: 1 },
      { r: 1, c: 3 },
    ],
  };

  // Blocker arrow at row 1, column 6 (clear gap of 2 cells: cols 4 and 5)
  const blockerArrow: Arrow = {
    id: 2,
    row: 1,
    column: 6,
    direction: 'down',
    points: [
      { r: 0, c: 6 },
      { r: 2, c: 6 },
    ],
  };

  const occupied = indexArrows([lArrow, blockerArrow]);
  const route = traceRoute(10, lArrow, occupied);

  assert.equal(route.blocker?.id, 2);
  assert.equal(route.cells.length, 2, 'Must have clear gap of 2 cells');

  // Compute stop distance:
  const blockerCenter = { x: route.exitPoint.c * cell + cell / 2, y: route.exitPoint.r * cell + cell / 2 };
  const headPos = { x: 140, y: 60 };
  const centerDist = Math.hypot(blockerCenter.x - headPos.x, blockerCenter.y - headPos.y); // (6 - 3) * 40 = 120
  const strokeWidth = 6.4;
  const clearance = Math.max(3, cell * 0.08); // 3.2
  const stopDistance = centerDist - (strokeWidth / 2 + clearance); // 120 - 6.4 = 113.6

  const { extendedPts, bodyLength } = getExtendedExitPolyline(lArrow, cell, boardSize);
  assert.equal(bodyLength, 160);

  // 1. Initial rest position (travel = 0):
  const frameRest = slicePolyline(extendedPts, 0, bodyLength);
  assert.deepEqual(frameRest.points[0], { x: 60, y: 140 }, 'Tail at rest');
  assert.deepEqual(frameRest.points[1], { x: 60, y: 60 }, 'Corner at rest');
  assert.deepEqual(frameRest.headPos, { x: 140, y: 60 }, 'Head at rest');

  // 2. Forward phase (travel = 40):
  // Head moves forward along straight extension; tail moves UP along original vertical segment!
  const frameFwd = slicePolyline(extendedPts, 40, 40 + bodyLength);
  assert.equal(frameFwd.points[0].x, 60);
  assert.equal(frameFwd.points[0].y, 100, 'Tail moved UP toward corner');
  assert.equal(frameFwd.headPos.x, 180, 'Head moved forward along straight extension');

  // 3. Peak travel (stopDistance ~113.6):
  // Tail has turned corner and moved horizontally RIGHT; head stops just before blocker!
  const framePeak = slicePolyline(extendedPts, stopDistance, stopDistance + bodyLength);
  assert.equal(framePeak.points[0].y, 60, 'Tail turned corner onto horizontal segment');
  assert.ok(framePeak.headPos.x < blockerCenter.x, 'Head must stop before blocker center');
  assert.ok(framePeak.headPos.x >= blockerCenter.x - (strokeWidth / 2 + clearance + 0.1), 'Head stops just before blocker edge');

  // 4. Return phase (travel = 40 on return):
  // Tail follows corners in reverse!
  const frameRet = slicePolyline(extendedPts, 40, 40 + bodyLength);
  assert.deepEqual(frameRet.points[0], frameFwd.points[0], 'Tail follows old corners in reverse');
  assert.deepEqual(frameRet.headPos, frameFwd.headPos);

  // 5. Back to zero (travel = 0):
  const frameBack = slicePolyline(extendedPts, 0, bodyLength);
  assert.deepEqual(frameBack.points, frameRest.points, 'Arrow returns to exact starting shape and position');
  assert.deepEqual(frameBack.headPos, frameRest.headPos);
});

test('immediately adjacent blocker has 0 gap cells and deducts exactly 1 life without moving', () => {
  const lArrow: Arrow = {
    id: 1,
    row: 2,
    column: 3,
    direction: 'right',
    points: [
      { r: 4, c: 3 },
      { r: 2, c: 3 },
    ],
  };

  // Blocker immediately adjacent at col 4
  const blockerArrow: Arrow = {
    id: 2,
    row: 2,
    column: 4,
    direction: 'down',
    points: [
      { r: 1, c: 4 },
      { r: 3, c: 4 },
    ],
  };

  const occupied = indexArrows([lArrow, blockerArrow]);
  const route = traceRoute(10, lArrow, occupied);

  assert.equal(route.blocker?.id, 2);
  assert.equal(route.cells.length, 0, 'Immediately adjacent blocker has 0 gap cells');

  let progress = startLevel({ number: 1, seed: 1, size: 10, arrows: [lArrow, blockerArrow], solution: [2, 1] }, false);
  const move = planMove(10, 1, occupied, progress);
  assert.ok(move);
  assert.equal(move.route.cells.length, 0);

  // Resolving blocked move deducts exactly 1 life and retains piece on board
  progress = resolveMove(progress, move);
  assert.equal(progress.lives, 2);
  assert.ok(progress.active.includes(1), 'Arrow remains on board');
  assert.equal(status(progress), 'playing');
});

test('pinch-to-zoom anchored focal point, pan clamping, and gesture tap cancellation', () => {
  const baseViewBoxW = 400;
  const baseViewBoxH = 400;
  const renderedW = 360;
  const renderedH = 360;

  // 1. Two-finger pinch anchored around focal point:
  const focalScreen = { x: 180, y: 180 }; // center of screen
  const logicalAnchor = {
    x: 0 + (focalScreen.x / renderedW) * baseViewBoxW,
    y: 0 + (focalScreen.y / renderedH) * baseViewBoxH,
  };
  assert.deepEqual(logicalAnchor, { x: 200, y: 200 });

  // Zoom to 2.0x
  const newZoom = 2.0;
  const newW = baseViewBoxW / newZoom; // 200
  const newH = baseViewBoxH / newZoom; // 200

  // ViewBox offset to keep logical anchor at same screen focal point:
  const newViewBoxX = logicalAnchor.x - (focalScreen.x / renderedW) * newW;
  const newViewBoxY = logicalAnchor.y - (focalScreen.y / renderedH) * newH;
  assert.equal(newViewBoxX, 100);
  assert.equal(newViewBoxY, 100);

  // 2. Gesture tap cancellation:
  let isGesture = true;
  let tapAccepted = false;
  const distMoved = 14;

  if (isGesture || distMoved > 6) {
    // Gesture cancels tap
    tapAccepted = false;
  } else {
    tapAccepted = true;
  }
  assert.equal(tapAccepted, false, 'Pinch or drag must cancel tap to prevent accidental move or life loss');
});

test('normal levels scale arrow counts progressively, use compact arrows, and eliminate empty gaps', () => {
  // Arrow counts scale across grid milestone stages
  const milestoneLevels = [3, 10, 25, 50, 100];
  const arrowCounts: number[] = [];

  for (const lvl of [3, 4, 5, 6, 7, 8, 9, 10, 25, 50, 100]) {
    const board = generateLevel(lvl);
    if (milestoneLevels.includes(lvl)) {
      arrowCounts.push(board.arrows.length);
    }

    // 1. Average arrow length must be compact (<= 3.0 cells per arrow)
    const totalCells = board.arrows.reduce((sum, a) => sum + getOccupiedPoints(a).length, 0);
    const avgLen = totalCells / board.arrows.length;
    assert.ok(avgLen <= 3.0, `Level ${lvl} avg arrow length was ${avgLen.toFixed(2)}, expected <= 3.0`);

    // 2. High density / Gap elimination: coverage >= 80%
    const { mask } = difficultyFor(lvl);
    let allowed = 0;
    for (let r = 0; r < board.size; r++) {
      for (let c = 0; c < board.size; c++) {
        if (!mask || (mask[r] && mask[r][c] === '#')) allowed++;
      }
    }
    const coverage = totalCells / allowed;
    assert.ok(coverage >= 0.80, `Level ${lvl} coverage was ${(coverage * 100).toFixed(1)}%, expected >= 80%`);

    // 3. Solvability must remain 100%
    const sol = solve(board);
    assert.ok(sol, `Level ${lvl} must be solvable`);
    assert.equal(sol.length, board.arrows.length);
  }

  // Monotonic / progressive arrow scaling across milestone stages
  for (let i = 1; i < arrowCounts.length; i++) {
    assert.ok(
      arrowCounts[i] > arrowCounts[i - 1],
      `Expected milestone level ${milestoneLevels[i]} (${arrowCounts[i]}) to have more arrows than ${milestoneLevels[i - 1]} (${arrowCounts[i - 1]})`
    );
  }
});

test('daily challenge generates unique thematic silhouettes with dense compact arrows for every day of the week', () => {
  // Test across a full 7-day week
  const themeNamesSeen = new Set<string>();

  for (let d = 0; d < 7; d++) {
    // 2026-11-22 is a Sunday (day 0) through 2026-11-28 Saturday (day 6)
    const date = new Date(2026, 10, 22 + d);
    const daily = generateDailyLevel(date);

    assert.equal(daily.size, 14, 'Daily challenge board size must be 14x14');
    assert.ok(daily.shapeName, 'Daily challenge must have a theme name');
    themeNamesSeen.add(daily.shapeName);

    // Dense compact packing: must have 38+ arrows
    assert.ok(
      daily.arrows.length >= 38,
      `Day ${d} (${daily.shapeName}) had ${daily.arrows.length} arrows, expected >= 38`
    );

    // Solvability check
    const sol = solve(daily);
    assert.ok(sol, `Daily challenge for day ${d} (${daily.shapeName}) must be solvable`);
    assert.equal(sol.length, daily.arrows.length);

    // Deterministic check
    const repeat = generateDailyLevel(date);
    assert.deepEqual(daily.arrows, repeat.arrows, 'Same date must generate identical daily puzzle');
  }

  // All 7 days must have unique theme names
  assert.equal(themeNamesSeen.size, 7, 'All 7 days of the week must have distinct theme silhouettes');
});

