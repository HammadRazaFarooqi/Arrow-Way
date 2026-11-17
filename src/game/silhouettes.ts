import {
  generateShapeSilhouette,
  getShapeFamilyForLevel,
  getShapeGridSize,
  isShapeLevel,
  type ShapeSilhouette,
} from './shapes.ts';

export type Silhouette = {
  name: string;
  size: number;
  mask: string[]; // array of strings where '#' is filled, '.' is empty
};

export const SILHOUETTES: Record<string, Silhouette> = {
  fish: {
    name: 'Fish',
    size: 10,
    mask: [
      '..........',
      '....##....',
      '.##.####..',
      '.#######..',
      '.########.',
      '.########.',
      '.#######..',
      '.##.####..',
      '....##....',
      '..........',
    ],
  },
  butterfly: {
    name: 'Butterfly',
    size: 12,
    mask: [
      '............',
      '....#..#....',
      '....####....',
      '..########..',
      '.##########.',
      '.##########.',
      '.##########.',
      '..########..',
      '..########..',
      '...######...',
      '............',
      '............',
    ],
  },
  turtle: {
    name: 'Turtle',
    size: 12,
    mask: [
      '............',
      '.....##.....',
      '.....##.....',
      '..##.##.##..',
      '..########..',
      '.##########.',
      '.##########.',
      '.##########.',
      '..########..',
      '..##.##.##..',
      '.....##.....',
      '............',
    ],
  },
  rocket: {
    name: 'Rocket',
    size: 14,
    mask: [
      '..............',
      '......##......',
      '.....####.....',
      '.....####.....',
      '.....####.....',
      '.....####.....',
      '.....####.....',
      '.....####.....',
      '.....####.....',
      '...########...',
      '..##########..',
      '.####.##.####.',
      '......##......',
      '..............',
    ],
  },
};

export function getSilhouetteForLevel(level: number): Silhouette | null {
  if (!isShapeLevel(level)) return null;

  const { family, displayName } = getShapeFamilyForLevel(level, level * 7919);
  const size = getShapeGridSize(level);
  const sil = generateShapeSilhouette(family, size, () => 0.5, level === 10);
  return {
    name: displayName,
    size: sil.size,
    mask: sil.mask,
  };
}
