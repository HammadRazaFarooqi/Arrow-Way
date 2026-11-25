import { maximumZoom, screenToBoard } from './viewport.ts';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import {
  findClosestArrow,
  getExtendedExitPolyline,
  getOccupiedBounds,
  polylineLength,
  slicePolyline,
  vectors,
  type Arrow,
  type Direction,
  type PixelPoint,
  type Point,
} from '../game/rules.ts';
import type { Move } from '../game/session.ts';
import {
  getShaftRetractedPoints,
  getShaftSetback,
  SharpArrowHead,
} from './ArrowHead';
import { palette } from './theme';

export type PendingMove = Move & { token: number };
type ThemeColors = typeof palette.classic;

type Props = {
  size: number;
  arrows: ReadonlyMap<number, Arrow>;
  initialArrows?: readonly Arrow[];
  pending?: PendingMove | null;
  escapingList?: readonly PendingMove[];
  blockedMove?: PendingMove | null;
  hintArrowId: number | null;
  reduced: boolean;
  locked: boolean;
  showDots: boolean;
  theme: ThemeColors;
  onPick(id: number): void;
  onResolved?(token: number): void;
  onEscapeResolved?(token: number, id: number): void;
  onBlockedResolved?(token: number): void;
};

const angles: Record<Direction, number> = {
  right: 0,
  down: 90,
  left: 180,
  up: 270,
};

// Logical cell spacing in SVG coordinate space
const LOGICAL_CELL = 48;

function gridToPixels(pts: Point[], cell: number): PixelPoint[] {
  const half = cell / 2;
  return pts.map((p) => ({
    x: Number.isFinite(p.c * cell + half) ? p.c * cell + half : 0,
    y: Number.isFinite(p.r * cell + half) ? p.r * cell + half : 0,
  }));
}

function buildSvgPathD(coords: PixelPoint[]): string {
  if (!coords || coords.length === 0) return 'M 0 0';
  const getX = (p: PixelPoint) => (Number.isFinite(p?.x) ? p.x.toFixed(1) : '0');
  const getY = (p: PixelPoint) => (Number.isFinite(p?.y) ? p.y.toFixed(1) : '0');
  let d = `M ${getX(coords[0])} ${getY(coords[0])}`;
  for (let i = 1; i < coords.length; i++) {
    d += ` L ${getX(coords[i])} ${getY(coords[i])}`;
  }
  return d;
}

// Memoized static arrow — only re-renders when its own props change
const StaticArrow = memo(function StaticArrow({
  arrow,
  cell,
  strokeWidth,
  headLen,
  headBaseWidth,
  strokeColor,
  isHint,
  isBlocker,
  locked,
  onPick,
}: {
  arrow: Arrow;
  cell: number;
  strokeWidth: number;
  headLen: number;
  headBaseWidth: number;
  strokeColor: string;
  isHint: boolean;
  isBlocker: boolean;
  locked: boolean;
  onPick(id: number): void;
}) {
  const pts = arrow.points || [{ r: arrow.row, c: arrow.column }];
  const pixelPts = gridToPixels(pts, cell);
  const tip = pixelPts[pixelPts.length - 1];
  const rot = angles[arrow.direction];
  const shaftPts = getShaftRetractedPoints(pixelPts, headLen, arrow.direction);
  const pathD = buildSvgPathD(shaftPts);

  return (
    <G
      accessibilityLabel={`Arrow ${arrow.id}`}
      {...(Platform.OS === 'web' ? {} : {
        onAccessibilityTap: () => { if (!locked) onPick(arrow.id); },
        accessible: true, accessibilityRole: 'button' as const,
      })}
    >
      {/* Hint / Blocker Glow */}
      {(isHint || isBlocker) && (
        <G>
          <Path
            d={pathD}
            stroke={strokeColor}
            strokeWidth={strokeWidth + 8}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.35}
            fill="none"
          />
          <SharpArrowHead
            tipX={tip.x}
            tipY={tip.y}
            angle={rot}
            length={headLen}
            baseWidth={headBaseWidth}
            color={strokeColor}
            opacity={0.35}
            scale={1.35}
          />
        </G>
      )}

      {/* Arrow Polyline Shaft */}
      <Path
        d={pathD}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Sharp Pointed Arrowhead */}
      <SharpArrowHead
        tipX={tip.x}
        tipY={tip.y}
        angle={rot}
        length={headLen}
        baseWidth={headBaseWidth}
        color={strokeColor}
      />

      {/* Touch Target */}
      <Path
        d={pathD}
        stroke="transparent"
        strokeWidth={Math.max(40, cell * 0.95)}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx={tip.x} cy={tip.y} r={cell * 0.65} fill="transparent" />
    </G>
  );
});

/**
 * Animated moving section of a successfully escaping arrow.
 * Slices the extended polyline on each frame:
 * - The sharp arrowhead triangle is anchored to the leading endpoint
 * - The shaft ends cleanly inside the triangle base
 * - The tail follows through original bends and corners
 */
const AnimatedEscapePiece = memo(function AnimatedEscapePiece({
  arrow,
  cell,
  boardSize,
  strokeWidth,
  headLen,
  headBaseWidth,
  color,
  onComplete,
}: {
  arrow: Arrow;
  cell: number;
  boardSize: number;
  strokeWidth: number;
  headLen: number;
  headBaseWidth: number;
  color: string;
  onComplete(): void;
}) {
  const { extendedPts, bodyLength, totalLength } = useMemo(
    () => getExtendedExitPolyline(arrow, cell, boardSize),
    [arrow, cell, boardSize],
  );

  const [slice, setSlice] = useState(() =>
    slicePolyline(extendedPts, 0, bodyLength),
  );

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const finishedRef = useRef(false);

  useEffect(() => {
    let frameId: number;
    const duration = Math.min(380, Math.max(300, totalLength * 0.7));
    const startTime = performance.now();

    const loop = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Quadratic ease-in acceleration
      const eased = progress * progress;
      const travel = eased * totalLength;
      const startDist = travel;
      const endDist = Math.min(travel + bodyLength, totalLength);

      const nextSlice = slicePolyline(extendedPts, startDist, endDist);
      setSlice(nextSlice);

      if (progress < 1) {
        frameId = requestAnimationFrame(loop);
      } else {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onCompleteRef.current();
        }
      }
    };

    frameId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [extendedPts, bodyLength, totalLength]);

  const shaftSlice = useMemo(() => {
    if (slice.points.length < 2) return slice.points;
    return getShaftRetractedPoints(slice.points, headLen, arrow.direction);
  }, [slice.points, headLen, arrow.direction]);

  const pathD = buildSvgPathD(shaftSlice);
  const { headPos, headAngle } = slice;

  return (
    <G>
      <Path
        d={pathD}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <SharpArrowHead
        tipX={headPos.x}
        tipY={headPos.y}
        angle={headAngle}
        length={headLen}
        baseWidth={headBaseWidth}
        color={color}
      />
    </G>
  );
});

/**
 * Blocked arrow animation (clear gap):
 * Reuses the SAME path-slicing renderer as a successful escape!
 * Animates forward along original bends and straight extension from head up to stopDistance,
 * stops just before touching blocker, then animates the same travel value back to zero.
 * Tail follows original corners in BOTH directions. Pointed head attached throughout.
 */
const AnimatedBlockedPiece = memo(function AnimatedBlockedPiece({
  arrow,
  stopDistance,
  cell,
  boardSize,
  strokeWidth,
  headLen,
  headBaseWidth,
  color,
  onComplete,
}: {
  arrow: Arrow;
  stopDistance: number;
  cell: number;
  boardSize: number;
  strokeWidth: number;
  headLen: number;
  headBaseWidth: number;
  color: string;
  onComplete(): void;
}) {
  const { extendedPts, bodyLength } = useMemo(
    () => getExtendedExitPolyline(arrow, cell, boardSize),
    [arrow, cell, boardSize],
  );

  const [travel, setTravel] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const finishedRef = useRef(false);

  useEffect(() => {
    let frameId: number;
    // Total duration: 320ms (forward ~150ms, return ~170ms)
    const duration = 320;
    const startTime = performance.now();

    const loop = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);

      let currentTravel = 0;
      if (progress <= 0.45) {
        // Forward phase (0 -> stopDistance) with ease-out
        const pForward = progress / 0.45;
        const eased = 1 - (1 - pForward) * (1 - pForward);
        currentTravel = eased * stopDistance;
      } else {
        // Return phase (stopDistance -> 0) with smooth return
        const pReturn = (progress - 0.45) / 0.55;
        const eased = (1 - pReturn) * (1 - pReturn);
        currentTravel = eased * stopDistance;
      }

      setTravel(currentTravel);

      if (progress < 1) {
        frameId = requestAnimationFrame(loop);
      } else {
        setTravel(0);
        if (!finishedRef.current) {
          finishedRef.current = true;
          onCompleteRef.current();
        }
      }
    };

    frameId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frameId);
      // Guarantee arrow is never left displaced if cancelled or paused
      setTravel(0);
    };
  }, [stopDistance]);

  const slice = useMemo(
    () => slicePolyline(extendedPts, travel, travel + bodyLength),
    [extendedPts, travel, bodyLength],
  );

  const shaftSlice = useMemo(() => {
    if (slice.points.length < 2) return slice.points;
    return getShaftRetractedPoints(slice.points, headLen, arrow.direction);
  }, [slice.points, headLen, arrow.direction]);

  const pathD = buildSvgPathD(shaftSlice);
  const { headPos, headAngle } = slice;

  return (
    <G>
      {/* High-visibility Blocked Glow */}
      <Path
        d={pathD}
        stroke={color}
        strokeWidth={strokeWidth + 8}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.35}
        fill="none"
      />
      <SharpArrowHead
        tipX={headPos.x}
        tipY={headPos.y}
        angle={headAngle}
        length={headLen}
        baseWidth={headBaseWidth}
        color={color}
        opacity={0.35}
        scale={1.35}
      />

      {/* Sliced moving polyline shaft (follows bends forward and backward) */}
      <Path
        d={pathD}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Sharp solid triangle arrowhead anchored to leading endpoint */}
      <SharpArrowHead
        tipX={headPos.x}
        tipY={headPos.y}
        angle={headAngle}
        length={headLen}
        baseWidth={headBaseWidth}
        color={color}
      />
    </G>
  );
});

/**
 * Immediately adjacent blocker:
 * Too little room to move forward!
 * Briefly highlights the selected arrow and the blocking piece in red.
 */
const AdjacentBlockedPiece = memo(function AdjacentBlockedPiece({
  arrow,
  cell,
  strokeWidth,
  headLen,
  headBaseWidth,
  color,
  onComplete,
}: {
  arrow: Arrow;
  cell: number;
  strokeWidth: number;
  headLen: number;
  headBaseWidth: number;
  color: string;
  onComplete(): void;
}) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const finishedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onCompleteRef.current();
      }
    }, 220);
    return () => clearTimeout(timer);
  }, []);

  const pts = arrow.points || [{ r: arrow.row, c: arrow.column }];
  const pixelPts = gridToPixels(pts, cell);
  const tip = pixelPts[pixelPts.length - 1];
  const rot = angles[arrow.direction];
  const shaftPts = getShaftRetractedPoints(pixelPts, headLen, arrow.direction);
  const pathD = buildSvgPathD(shaftPts);

  return (
    <G>
      <Path
        d={pathD}
        stroke={color}
        strokeWidth={strokeWidth + 10}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.4}
        fill="none"
      />
      <SharpArrowHead
        tipX={tip.x}
        tipY={tip.y}
        angle={rot}
        length={headLen}
        baseWidth={headBaseWidth}
        color={color}
        opacity={0.4}
        scale={1.4}
      />
      <Path
        d={pathD}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <SharpArrowHead
        tipX={tip.x}
        tipY={tip.y}
        angle={rot}
        length={headLen}
        baseWidth={headBaseWidth}
        color={color}
      />
    </G>
  );
});

export function PlayBoard({
  size,
  arrows,
  initialArrows,
  pending,
  escapingList,
  blockedMove,
  hintArrowId,
  reduced,
  locked,
  showDots,
  theme,
  onPick,
  onResolved,
  onEscapeResolved,
  onBlockedResolved,
}: Props) {
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const resolution = useRef(onResolved);
  resolution.current = onResolved;
  const escapeResolution = useRef(onEscapeResolved);
  escapeResolution.current = onEscapeResolved;
  const blockedResolution = useRef(onBlockedResolved);
  blockedResolution.current = onBlockedResolved;

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const panRef = useRef({ x: 0, y: 0 });
  panRef.current = pan;

  // Compute occupied bounds with consistent padding for initial framing
  const bounds = useMemo(() => {
    const list = initialArrows || Array.from(arrows.values());
    return getOccupiedBounds(list, size);
  }, [initialArrows, arrows, size]);

  // Reset zoom & pan when level bounds change
  const resetToFit = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    resetToFit();
  }, [bounds, resetToFit, containerSize.width, containerSize.height]);

  // Logical grid coordinates
  const cell = LOGICAL_CELL;
  const boardSize = cell * size;
  const halfCell = cell / 2;

  // Frame viewBox based on occupied path bounds
  const baseViewBoxX = bounds.minC * cell;
  const baseViewBoxY = bounds.minR * cell;
  const baseViewBoxW = (bounds.maxC - bounds.minC) * cell;
  const baseViewBoxH = (bounds.maxR - bounds.minR) * cell;

  // Fit inside measured container proportionally
  const availableWidth = Math.max(1, (containerSize.width || 340) - 20);
  const availableHeight = Math.max(1, (containerSize.height || 340) - 20);
  const fitScale = Math.min(availableWidth / baseViewBoxW, availableHeight / baseViewBoxH);

  const maxZoom = maximumZoom(cell * fitScale);
  const renderedWidth = baseViewBoxW * fitScale;
  const renderedHeight = baseViewBoxH * fitScale;

  // Scaled stroke and arrowhead dimensions relative to grid spacing
  const strokeWidth = Math.max(5.5, Math.min(8.5, cell * 0.16));
  const headLen = Math.max(12, Math.min(18, strokeWidth * 2.35));
  const headBaseWidth = Math.max(11, Math.min(16, strokeWidth * 2.15));

  // Current viewBox with zoom and pan applied
  const curViewBoxW = baseViewBoxW / zoom;
  const curViewBoxH = baseViewBoxH / zoom;
  const curViewBoxX = baseViewBoxX + (baseViewBoxW - curViewBoxW) / 2 - pan.x;
  const curViewBoxY = baseViewBoxY + (baseViewBoxH - curViewBoxH) / 2 - pan.y;

  const arrowList = useMemo(() => Array.from(arrows.values()), [arrows]);

  // Concurrent escapes support
  const activeEscapes = useMemo(() => {
    if (escapingList && escapingList.length > 0) return escapingList;
    if (pending && !pending.route.blocker) return [pending];
    return [];
  }, [escapingList, pending]);

  // Selected & blocker pieces (blocked move)
  const activeBlocked = blockedMove ?? (pending?.route.blocker ? pending : null);
  const selectedArrow = activeBlocked?.arrow;
  const blockerArrow = activeBlocked?.route.blocker;
  const isBlocked = Boolean(blockerArrow);
  const exitPoint = activeBlocked?.route.exitPoint;
  const gapCells = activeBlocked?.route.cells.length ?? 0;

  // Set of all arrow IDs currently animating
  const animatingArrowIds = useMemo(() => {
    const set = new Set<number>();
    for (const m of activeEscapes) set.add(m.arrow.id);
    if (activeBlocked) set.add(activeBlocked.arrow.id);
    return set;
  }, [activeEscapes, activeBlocked]);

  // Calculate stop distance for blocked arrow animation
  const stopDistance = useMemo(() => {
    if (!selectedArrow || !blockerArrow || !exitPoint) return 0;
    const pts = selectedArrow.points || [{ r: selectedArrow.row, c: selectedArrow.column }];
    const pixelPts = gridToPixels(pts, cell);
    const headPos = pixelPts[pixelPts.length - 1];
    const blockerCenter = { x: exitPoint.c * cell + halfCell, y: exitPoint.r * cell + halfCell };
    const centerDist = Math.hypot(blockerCenter.x - headPos.x, blockerCenter.y - headPos.y);
    const clearance = Math.max(3, cell * 0.08);
    return Math.max(0, centerDist - (strokeWidth / 2 + clearance));
  }, [selectedArrow, blockerArrow, exitPoint, cell, halfCell, strokeWidth]);

  // Handle reduced motion for active moves
  useEffect(() => {
    if (!reduced) return;
    for (const move of activeEscapes) {
      const timer = setTimeout(() => {
        escapeResolution.current?.(move.token, move.arrow.id);
        resolution.current?.(move.token);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeEscapes, reduced]);

  useEffect(() => {
    if (!reduced || !activeBlocked) return;
    const token = activeBlocked.token;
    const timer = setTimeout(() => {
      blockedResolution.current?.(token);
      resolution.current?.(token);
    }, 180);
    return () => clearTimeout(timer);
  }, [activeBlocked, reduced]);

  // Stable references for gesture handling to prevent PanResponder rebuilds
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const arrowListRef = useRef(arrowList);
  arrowListRef.current = arrowList;
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  const layoutRef = useRef({
    baseW: baseViewBoxW,
    baseH: baseViewBoxH,
    baseX: baseViewBoxX,
    baseY: baseViewBoxY,
    rendW: renderedWidth,
    rendH: renderedHeight,
    maxZoom,
    cell,
  });
  layoutRef.current = {
    baseW: baseViewBoxW,
    baseH: baseViewBoxH,
    baseX: baseViewBoxX,
    baseY: baseViewBoxY,
    rendW: renderedWidth,
    rendH: renderedHeight,
    maxZoom,
    cell,
  };

  const touchStart = useRef<{ x: number; y: number; time: number }>({ x: 0, y: 0, time: 0 });
  const isGesture = useRef(false);
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef(1);
  const pinchAnchorLogical = useRef<{ x: number; y: number } | null>(null);
  const lastDrag = useRef({ x: 0, y: 0 });

  const clampPanCalc = (z: number, pX: number, pY: number) => {
    if (z <= 1.01) return { x: 0, y: 0 };
    const { baseW, baseH } = layoutRef.current;
    const maxPanX = ((z - 1) * baseW) / (2 * z) + baseW * 0.15;
    const maxPanY = ((z - 1) * baseH) / (2 * z) + baseH * 0.15;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, pX)),
      y: Math.max(-maxPanY, Math.min(maxPanY, pY)),
    };
  };

  const screenToLogicalCalc = (screenX: number, screenY: number, z = zoomRef.current, p = panRef.current) => {
    const { baseW, baseH, baseX, baseY, rendW, rendH } = layoutRef.current;
    const curW = baseW / z;
    const curH = baseH / z;
    const curX = baseX + (baseW - curW) / 2 - p.x;
    const curY = baseY + (baseH - curH) / 2 - p.y;
    return screenToBoard(screenX, screenY, rendW, rendH, { x: curX, y: curY, width: curW, height: curH });
  };

  // High-performance stable PanResponder: never torn down mid-gesture
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.hypot(gesture.dx, gesture.dy) > 8 || gesture.numberActiveTouches > 1,
        onPanResponderGrant: (evt) => {
          const touches = evt.nativeEvent.touches;
          touchStart.current = {
            x: evt.nativeEvent.locationX,
            y: evt.nativeEvent.locationY,
            time: Date.now(),
          };
          isGesture.current = touches.length > 1;
          lastDrag.current = { x: 0, y: 0 };
          pinchStartDist.current = null;
          pinchAnchorLogical.current = null;

          if (touches.length === 2) {
            isGesture.current = true;
            const [t1, t2] = touches;
            const dist = Math.hypot(t1.pageX - t2.pageX, t1.pageY - t2.pageY);
            pinchStartDist.current = dist;
            pinchStartZoom.current = zoomRef.current;

            const midX = (t1.locationX + t2.locationX) / 2;
            const midY = (t1.locationY + t2.locationY) / 2;
            pinchAnchorLogical.current = screenToLogicalCalc(midX, midY);
          }
        },
        onPanResponderMove: (evt, gesture) => {
          const touches = evt.nativeEvent.touches;
          if (touches.length >= 2 && !pinchStartDist.current) {
            isGesture.current = true;
            const [a, b] = touches;
            pinchStartDist.current = Math.max(1, Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY));
            pinchStartZoom.current = zoomRef.current;
            pinchAnchorLogical.current = screenToLogicalCalc(
              (a.locationX + b.locationX) / 2,
              (a.locationY + b.locationY) / 2,
            );
          }
          if (touches.length >= 2 && pinchStartDist.current && pinchAnchorLogical.current) {
            isGesture.current = true;
            const [t1, t2] = touches;
            const currentDist = Math.hypot(t1.pageX - t2.pageX, t1.pageY - t2.pageY);
            const factor = currentDist / pinchStartDist.current;
            const newZoom = Math.min(layoutRef.current.maxZoom, Math.max(1, pinchStartZoom.current * factor));

            const midX = (t1.locationX + t2.locationX) / 2;
            const midY = (t1.locationY + t2.locationY) / 2;
            const { baseW, baseH, baseX, baseY, rendW, rendH } = layoutRef.current;
            const newW = baseW / newZoom;
            const newH = baseH / newZoom;
            const anchor = pinchAnchorLogical.current;

            const neededViewBoxX = anchor.x - (midX / (rendW || 1)) * newW;
            const neededViewBoxY = anchor.y - (midY / (rendH || 1)) * newH;
            const baseCenterX = baseX + baseW / 2;
            const baseCenterY = baseY + baseH / 2;
            const rawPanX = baseCenterX - newW / 2 - neededViewBoxX;
            const rawPanY = baseCenterY - newH / 2 - neededViewBoxY;

            const clamped = clampPanCalc(newZoom, rawPanX, rawPanY);
            zoomRef.current = newZoom;
            panRef.current = clamped;
            setZoom(newZoom);
            setPan(clamped);
          } else if (touches.length === 1) {
            const dist = Math.hypot(gesture.dx, gesture.dy);
            if (dist > 14) {
              isGesture.current = true;
            }
            if (zoomRef.current > 1.02) {
              const { baseW, baseH, rendW, rendH } = layoutRef.current;
              const curW = baseW / zoomRef.current;
              const curH = baseH / zoomRef.current;
              const scaleX = curW / (rendW || 1);
              const scaleY = curH / (rendH || 1);
              const dPanX = (gesture.dx - lastDrag.current.x) * scaleX;
              const dPanY = (gesture.dy - lastDrag.current.y) * scaleY;

              const nextPan = clampPanCalc(zoomRef.current, panRef.current.x + dPanX, panRef.current.y + dPanY);
              panRef.current = nextPan;
              setPan(nextPan);
            }
          }
          lastDrag.current = { x: gesture.dx, y: gesture.dy };
        },
        onPanResponderTerminate: () => {
          isGesture.current = true;
          pinchStartDist.current = null;
          pinchAnchorLogical.current = null;
        },
        onPanResponderRelease: (evt, gesture) => {
          const dist = Math.hypot(gesture.dx, gesture.dy);
          const elapsed = Date.now() - touchStart.current.time;

          // Generous touch slop (dist > 16) so quick successive finger taps are not dropped as gestures
          if (isGesture.current || dist > 16) {
            isGesture.current = false;
            pinchStartDist.current = null;
            pinchAnchorLogical.current = null;
            return;
          }

          // Single tap: hit test in active SVG coordinate space
          if (elapsed < 380 && !lockedRef.current) {
            const { x, y } = screenToLogicalCalc(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
            const hit = findClosestArrow(x, y, arrowListRef.current, layoutRef.current.cell, layoutRef.current.cell * 0.48);
            if (hit) {
              onPickRef.current(hit.id);
            }
          }

          isGesture.current = false;
          pinchStartDist.current = null;
          pinchAnchorLogical.current = null;
        },
      }),
    [],
  );

  // Guide dots SVG path memoized so it is not rebuilt on every render
  const dotsPathD = useMemo(() => {
    if (!showDots) return '';
    const parts: string[] = [];
    const minR = Math.max(0, Math.floor(bounds.minR));
    const maxR = Math.min(size - 1, Math.ceil(bounds.maxR));
    const minC = Math.max(0, Math.floor(bounds.minC));
    const maxC = Math.min(size - 1, Math.ceil(bounds.maxC));

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        parts.push(`M ${c * cell + halfCell} ${r * cell + halfCell} h 0.01`);
      }
    }
    return parts.join(' ');
  }, [bounds, size, cell, halfCell, showDots]);

  const stableOnPick = useCallback((id: number) => onPickRef.current(id), []);

  return (
    <View
      style={styles.container}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setContainerSize({ width, height });
      }}
    >
      <View
        style={[
          styles.boardWrapper,
          { width: renderedWidth, height: renderedHeight },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Background Layer: Guide Dots */}
        <Svg
          width={renderedWidth}
          height={renderedHeight}
          viewBox={`${curViewBoxX} ${curViewBoxY} ${curViewBoxW} ${curViewBoxH}`}
          style={StyleSheet.absoluteFill}
        >
          {showDots && dotsPathD.length > 0 && (
            <Path d={dotsPathD} stroke={theme.dot} strokeWidth={4} strokeLinecap="round" />
          )}
        </Svg>

        {/* Static Arrows Layer */}
        <Svg
          width={renderedWidth}
          height={renderedHeight}
          viewBox={`${curViewBoxX} ${curViewBoxY} ${curViewBoxW} ${curViewBoxH}`}
        >
          <Defs>
            <ClipPath id="boardClip">
              <Rect
                x={curViewBoxX}
                y={curViewBoxY}
                width={curViewBoxW}
                height={curViewBoxH}
              />
            </ClipPath>
          </Defs>

          {arrowList.map((arrow) => {
            if (animatingArrowIds.has(arrow.id)) return null;
            const isBlocker = blockerArrow?.id === arrow.id;
            const isHint = hintArrowId === arrow.id;
            const strokeColor = isBlocker
              ? theme.arrowBlocked
              : isHint
              ? theme.arrowActive
              : theme.arrowDefault;

            return (
              <StaticArrow
                key={arrow.id}
                arrow={arrow}
                cell={cell}
                strokeWidth={strokeWidth}
                headLen={headLen}
                headBaseWidth={headBaseWidth}
                strokeColor={strokeColor}
                isHint={isHint}
                isBlocker={isBlocker}
                locked={locked}
                onPick={stableOnPick}
              />
            );
          })}

          {/* Legal Moves: Polyline Slicing Head-First Escape Animations (concurrent escapes supported!) */}
          {!reduced &&
            activeEscapes.map((m) => (
              <G key={m.token} clipPath="url(#boardClip)">
                <AnimatedEscapePiece
                  arrow={m.arrow}
                  cell={cell}
                  boardSize={boardSize}
                  strokeWidth={strokeWidth}
                  headLen={headLen}
                  headBaseWidth={headBaseWidth}
                  color={theme.arrowActive}
                  onComplete={() => {
                    escapeResolution.current?.(m.token, m.arrow.id);
                    resolution.current?.(m.token);
                  }}
                />
              </G>
            ))}

          {/* Blocked Move with Clear Gap: Slices forward to blocker and returns back to zero */}
          {activeBlocked && selectedArrow && isBlocked && !reduced && gapCells > 0 && stopDistance >= 6 && (
            <G clipPath="url(#boardClip)">
              <AnimatedBlockedPiece
                key={activeBlocked.token}
                arrow={selectedArrow}
                stopDistance={stopDistance}
                cell={cell}
                boardSize={boardSize}
                strokeWidth={strokeWidth}
                headLen={headLen}
                headBaseWidth={headBaseWidth}
                color={theme.arrowBlocked}
                onComplete={() => {
                  blockedResolution.current?.(activeBlocked.token);
                  resolution.current?.(activeBlocked.token);
                }}
              />
            </G>
          )}

          {/* Blocked Move Immediately Adjacent (too little room to move): Highlights selected and blocker */}
          {activeBlocked && selectedArrow && isBlocked && !reduced && (gapCells === 0 || stopDistance < 6) && (
            <G>
              <AdjacentBlockedPiece
                key={activeBlocked.token}
                arrow={selectedArrow}
                cell={cell}
                strokeWidth={strokeWidth}
                headLen={headLen}
                headBaseWidth={headBaseWidth}
                color={theme.arrowBlocked}
                onComplete={() => {
                  blockedResolution.current?.(activeBlocked.token);
                  resolution.current?.(activeBlocked.token);
                }}
              />
            </G>
          )}
        </Svg>

        {/* Quick Reset to Fit Floating Button (visible when zoomed) */}
        {zoom > 1.05 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset zoom to fit"
            onPress={resetToFit}
            style={[styles.resetFitBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Text style={[styles.resetFitBtnText, { color: theme.accent }]}>Fit Board</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  boardWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 8,
  },
  resetFitBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  resetFitBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
