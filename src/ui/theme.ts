import { Platform } from 'react-native';

export const palette = {
  // Matches Easybrain Arrow Puzzle screenshots: Clean white, deep navy, electric blue
  classic: {
    background: '#FFFFFF',
    canvas: '#FFFFFF',
    surface: '#F8FAFC',
    card: '#FFFFFF',
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    dot: '#CBD5E1',
    // Arrows
    arrowDefault: '#0F172A',
    arrowActive: '#007AFF', // Vibrant electric blue from screenshot 4
    arrowBlocked: '#EF4444', // Red collision
    arrowHint: '#007AFF',
    // Hearts & Progress
    heart: '#EF4444',
    heartEmpty: '#E2E8F0',
    progressTrack: '#E2E8F0',
    progressBar: '#F97316', // Orange / blue progress bar from screenshots
    accent: '#007AFF',
    accentLight: '#E0F2FE',
    badgeText: '#FFFFFF',
  },
  eyeComfort: {
    background: '#F6F0E6',
    canvas: '#F6F0E6',
    surface: '#EFE7DA',
    card: '#FAF6EE',
    textPrimary: '#2D2724',
    textSecondary: '#7C7267',
    textMuted: '#A89F93',
    border: '#E0D6C6',
    dot: '#C9BEAD',
    arrowDefault: '#2B2421',
    arrowActive: '#2563EB',
    arrowBlocked: '#DC2626',
    arrowHint: '#D97706',
    heart: '#DC2626',
    heartEmpty: '#D8CEBF',
    progressTrack: '#E0D6C6',
    progressBar: '#D97706',
    accent: '#9A3412',
    accentLight: '#FFEDD5',
    badgeText: '#FFFFFF',
  },
};

export function getTheme(eyeComfort: boolean) {
  return eyeComfort ? palette.eyeComfort : palette.classic;
}

export const color = {
  background: '#FFFFFF',
  ink: '#0F172A',
  white: '#FFFFFF',
  blue: '#007AFF',
  red: '#EF4444',
  dot: '#CBD5E1',
  border: '#E2E8F0',
  secondary: '#64748B',
};

export const mono = Platform.OS === 'ios' ? 'Menlo' : 'monospace';

export const type = {
  bold: 'DMSans-Bold',
  body: 'DMSans-Medium',
};
