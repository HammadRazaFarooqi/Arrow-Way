import React from 'react';
import { Path } from 'react-native-svg';
import {
  buildSharpTrianglePath,
  getShaftRetractedPoints,
  getShaftSetback,
} from './arrowGeometry';

export {
  buildSharpTrianglePath,
  getShaftRetractedPoints,
  getShaftSetback,
};

export type SharpArrowHeadProps = {
  tipX: number;
  tipY: number;
  angle: number;
  length: number;
  baseWidth: number;
  color: string;
  opacity?: number;
  scale?: number;
};

/**
 * Shared arrowhead renderer used across normal, selected, hinted, blocked,
 * and escaping animated arrows.
 * Renders a solid triangle with a needle-sharp apex.
 */
export function SharpArrowHead({
  tipX,
  tipY,
  angle,
  length,
  baseWidth,
  color,
  opacity = 1,
  scale = 1,
}: SharpArrowHeadProps) {
  const d = buildSharpTrianglePath(length, baseWidth);
  const tx = tipX.toFixed(1);
  const ty = tipY.toFixed(1);
  const rot = angle.toFixed(1);
  const transform =
    scale !== 1
      ? `translate(${tx}, ${ty}) rotate(${rot}) scale(${scale})`
      : `translate(${tx}, ${ty}) rotate(${rot})`;

  return <Path d={d} transform={transform} fill={color} opacity={opacity} />;
}
