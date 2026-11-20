import { StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

/**
 * App Icon: Rounded white square with interlocking bent arrows (Image 1)
 */
export function InterlockingAppIcon({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect width="100" height="100" rx="22" fill="#FFFFFF" />

      {/* Bent Arrow 1: Top Navy Left-facing arrow */}
      <Path
        d="M 45 32 L 45 22 L 28 22"
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M 22 22 L 31 16 L 31 28 Z" fill="#0F172A" />

      {/* Bent Arrow 2: Top-left Navy L-bend */}
      <Path
        d="M 26 42 L 26 32 L 42 32"
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Bent Arrow 3: Center Blue Escaping Arrow */}
      <Path
        d="M 54 22 L 54 52 L 72 52"
        stroke="#007AFF"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M 78 52 L 69 46 L 69 58 Z" fill="#007AFF" />

      {/* Bent Arrow 4: Top-right Navy U-turn */}
      <Path
        d="M 72 42 L 72 22 L 63 22 L 63 38"
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M 63 44 L 57 35 L 69 35 Z" fill="#0F172A" />

      {/* Bent Arrow 5: Left Navy U-turn */}
      <Path
        d="M 26 72 L 26 52 L 35 52 L 35 44"
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M 35 38 L 29 47 L 41 47 Z" fill="#0F172A" />

      {/* Bent Arrow 6: Bottom Navy L-turn */}
      <Path
        d="M 45 42 L 45 62 L 72 62 L 72 72 L 48 72"
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M 42 72 L 51 66 L 51 78 Z" fill="#0F172A" />
    </Svg>
  );
}

/**
 * Sunburst background for Level Completed celebration (Image 5)
 */
export function SunburstBackground({ width = 400, height = 700 }: { width?: number; height?: number }) {
  const cx = width / 2;
  const cy = height * 0.35;
  const numRays = 16;
  const radius = Math.max(width, height) * 1.2;

  const rays = Array.from({ length: numRays }, (_, i) => {
    const angle1 = (i * 2 * Math.PI) / numRays;
    const angle2 = ((i + 0.5) * 2 * Math.PI) / numRays;
    const x1 = cx + Math.cos(angle1) * radius;
    const y1 = cy + Math.sin(angle1) * radius;
    const x2 = cx + Math.cos(angle2) * radius;
    const y2 = cy + Math.sin(angle2) * radius;
    return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
  });

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#0084FF" />
          <Stop offset="100%" stopColor="#0284C7" />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#skyGrad)" />
      {rays.map((d, idx) => (
        <Path key={idx} d={d} fill="#FFFFFF" opacity={0.07} />
      ))}
    </Svg>
  );
}

/**
 * 3 Red Hearts for Lives (Image 3) - Completely separated and safe for Android PathParser
 */
export function HeartIcon({
  size = 24,
  filled = true,
  tint = '#EF4444',
}: {
  size?: number;
  filled?: boolean;
  tint?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M 12 21.35 L 10.55 20.03 C 5.4 15.36 2 12.28 2 8.5 C 2 5.42 4.42 3 7.5 3 C 9.24 3 10.91 3.81 12 5.09 C 13.09 3.81 14.76 3 16.5 3 C 19.58 3 22 5.42 22 8.5 C 22 12.28 18.6 15.36 13.45 20.04 L 12 21.35 Z"
        fill={filled ? tint : 'none'}
        stroke={tint}
        strokeWidth={filled ? '0' : '2'}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Lightbulb for Hint Tool (Image 3)
 */
export function BulbIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <LinearGradient id="bulbGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FDE047" />
          <Stop offset="100%" stopColor="#F59E0B" />
        </LinearGradient>
      </Defs>
      <Path
        d="M 16 4 C 10.48 4 6 8.48 6 14 C 6 17.48 7.8 20.54 10.5 22.32 L 10.5 25 C 10.5 26.1 11.4 27 12.5 27 L 19.5 27 C 20.6 27 21.5 26.1 21.5 25 L 21.5 22.32 C 24.2 20.54 26 17.48 26 14 C 26 8.48 21.52 4 16 4 Z"
        fill="url(#bulbGrad)"
      />
      <Path d="M 12 27 L 20 27 L 20 28 C 20 29.1 19.1 30 18 30 L 14 30 C 12.9 30 12 29.1 12 28 Z" fill="#94A3B8" />
      <Path d="M 12 25 L 20 25 M 13 23 L 19 23" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Ruler / Grid toggle icon (Image 3)
 */
export function RulerIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <LinearGradient id="rulerGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#818CF8" />
          <Stop offset="100%" stopColor="#6366F1" />
        </LinearGradient>
      </Defs>
      <Rect
        x="6"
        y="12"
        width="20"
        height="10"
        rx="2"
        transform="rotate(-45 16 16)"
        fill="url(#rulerGrad)"
      />
      <Path
        d="M 11 11 L 13 13 M 15 9 L 17 11 M 17 5 L 19 7 M 19 1 L 21 3"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/**
 * Calendar Icon for Daily Challenge (Image 2)
 */
export function CalendarCardIcon({ size = 36 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Defs>
        <LinearGradient id="calGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FDBA74" />
          <Stop offset="100%" stopColor="#F97316" />
        </LinearGradient>
      </Defs>
      <Rect x="4" y="6" width="28" height="26" rx="6" fill="url(#calGrad)" />
      <Path d="M 4 14 L 32 14" stroke="#FFFFFF" strokeWidth="2" opacity={0.6} />
      <Circle cx="12" cy="6" r="1.5" fill="#FFFFFF" />
      <Circle cx="24" cy="6" r="1.5" fill="#FFFFFF" />
      <Path
        d="M 18 17 L 19.5 20.1 L 22.9 20.6 L 20.4 23 L 21 26.4 L 18 24.8 L 15 26.4 L 15.6 23 L 13.1 20.6 L 16.5 20.1 Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

/**
 * Navigation Tab Icons (Image 2)
 */
export function HomeTabIcon({ active = false, size = 24 }: { active?: boolean; size?: number }) {
  const tint = active ? '#007AFF' : '#94A3B8';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M 3 10.5 L 12 3 L 21 7.5 L 21 20 C 21 20.6 20.6 21 20 21 L 15 21 L 15 15 L 9 15 L 9 21 L 4 21 C 3.4 21 3 20.6 3 20 Z"
        fill={active ? tint : 'none'}
        stroke={tint}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CalendarTabIcon({ active = false, size = 24 }: { active?: boolean; size?: number }) {
  const tint = active ? '#007AFF' : '#94A3B8';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect
        x="3"
        y="4"
        width="18"
        height="18"
        rx="4"
        fill={active ? '#E0F2FE' : 'none'}
        stroke={tint}
        strokeWidth="2"
      />
      <Path d="M 3 10 L 21 10 M 8 2 L 8 6 M 16 2 L 16 6" stroke={tint} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="12" cy="15" r="2" fill={tint} />
    </Svg>
  );
}

const cogPath =
  'M 19.4 15 A 1.65 1.65 0 0 0 19.73 16.82 L 20.1 17.2 A 2 2 0 0 1 17.27 20.03 L 16.9 19.66 A 1.65 1.65 0 0 0 15.08 19.33 A 1.65 1.65 0 0 0 14 20.88 L 14 21.4 A 2 2 0 0 1 10 21.4 L 10 20.88 A 1.65 1.65 0 0 0 8.92 19.33 A 1.65 1.65 0 0 0 7.1 19.66 L 6.73 20.03 A 2 2 0 0 1 3.9 17.2 L 4.27 16.83 A 1.65 1.65 0 0 0 4.6 15.01 A 1.65 1.65 0 0 0 3.05 13.93 L 2.53 13.93 A 2 2 0 0 1 2.53 9.93 L 3.05 9.93 A 1.65 1.65 0 0 0 4.6 8.85 A 1.65 1.65 0 0 0 4.27 7.03 L 3.9 6.66 A 2 2 0 0 1 6.73 3.83 L 7.1 4.2 A 1.65 1.65 0 0 0 8.92 4.53 A 1.65 1.65 0 0 0 10 2.98 L 10 2.46 A 2 2 0 0 1 14 2.46 L 14 2.98 A 1.65 1.65 0 0 0 15.08 4.53 A 1.65 1.65 0 0 0 16.9 4.2 L 17.27 3.83 A 2 2 0 0 1 20.1 6.66 L 19.73 7.03 A 1.65 1.65 0 0 0 19.4 8.85 A 1.65 1.65 0 0 0 20.95 9.93 L 21.47 9.93 A 2 2 0 0 1 21.47 13.93 L 20.95 13.93 A 1.65 1.65 0 0 0 19.4 15 Z';

export function SettingsTabIcon({ active = false, size = 24 }: { active?: boolean; size?: number }) {
  const tint = active ? '#007AFF' : '#94A3B8';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={cogPath}
        stroke={tint}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? '#E0F2FE' : 'none'}
      />
      <Circle cx="12" cy="12" r="3" stroke={tint} strokeWidth="2" fill="none" />
    </Svg>
  );
}

export function BackChevronIcon({ size = 24, tint = '#007AFF' }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M 15 19 L 8 12 L 15 5" stroke={tint} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function SettingsGearIcon({ size = 24, tint = '#007AFF' }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={cogPath}
        stroke={tint}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx="12" cy="12" r="3" stroke={tint} strokeWidth="2" fill="none" />
    </Svg>
  );
}

export function HelpIcon({ size = 22, tint = '#007AFF' }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9.5" stroke={tint} strokeWidth="2" fill="none" />
      <Path
        d="M 9.5 9 C 9.5 7.6 10.6 6.5 12 6.5 C 13.4 6.5 14.5 7.6 14.5 9 C 14.5 10.5 12 11.5 12 13"
        stroke={tint}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="12" cy="16.5" r="1.2" fill={tint} />
    </Svg>
  );
}

export function CalendarHeaderIcon({ size = 22, tint = '#007AFF' }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="3" y="4" width="18" height="17" rx="4" stroke={tint} strokeWidth="2" fill="none" />
      <Path d="M 3 9 L 21 9 M 8 2 L 8 5 M 16 2 L 16 5" stroke={tint} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="12" cy="14.5" r="2.2" fill={tint} />
    </Svg>
  );
}

const genericPaths = {
  settings: cogPath,
  pause: 'M 9 6 L 9 18 M 15 6 L 15 18',
  next: 'M 5 12 L 19 12 M 14 7 L 19 12 L 14 17',
  back: 'M 15 19 L 8 12 L 15 5',
  check: 'M 5 12 L 9 16 L 19 6',
  cross: 'M 6 6 L 18 18 M 6 18 L 18 6',
  play: 'M 8 5 L 19 12 L 8 19 Z',
  refresh: 'M 20 11 A 8 8 0 0 0 4.5 9 M 4 5 L 4 9 L 8 9 M 4 13 A 8 8 0 0 0 19.5 15 M 20 19 L 20 15 L 16 15',
} as const;

export type IconName = keyof typeof genericPaths;

export function Icon({
  name,
  size = 22,
  tint = '#0F172A',
}: {
  name: IconName;
  size?: number;
  tint?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={genericPaths[name]}
        stroke={tint}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={name === 'play' ? tint : 'none'}
      />
    </Svg>
  );
}
