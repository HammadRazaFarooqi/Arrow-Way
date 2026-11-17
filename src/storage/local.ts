import { restoreProgress } from './saveSchema.ts';
export { restoreProgress } from './saveSchema.ts';
import { normalizeSpecialProgress, type SpecialProgress } from '../specials/progress.ts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateLevel, generatorVersion, type Level } from '../game/generator.ts';
import { maxLives, startLevel, type Progress } from '../game/session.ts';

export type Settings = {
  sound: boolean;
  haptics: boolean;
  reduceMotion: boolean;
  adsDisabled: boolean;
  showDots: boolean;
  eyeComfort: boolean;
};

export const defaultSettings: Settings = {
  sound: true,
  haptics: true,
  reduceMotion: false,
  adsDisabled: false,
  showDots: true,
  eyeComfort: false,
};

const key = 'arrowway.save.v3';
let queuedWrite: Promise<void> = Promise.resolve();

function normalizeSettings(raw: Partial<Settings> | undefined): Settings {
  return {
    sound: typeof raw?.sound === 'boolean' ? raw.sound : defaultSettings.sound,
    haptics: typeof raw?.haptics === 'boolean' ? raw.haptics : defaultSettings.haptics,
    reduceMotion: typeof raw?.reduceMotion === 'boolean' ? raw.reduceMotion : defaultSettings.reduceMotion,
    adsDisabled: typeof raw?.adsDisabled === 'boolean' ? raw.adsDisabled : defaultSettings.adsDisabled,
    showDots: typeof raw?.showDots === 'boolean' ? raw.showDots : defaultSettings.showDots,
    eyeComfort: typeof raw?.eyeComfort === 'boolean' ? raw.eyeComfort : defaultSettings.eyeComfort,
  };
}

export async function loadSave() {
  let raw: { progress?: Partial<Progress>; settings?: Partial<Settings>; generator?: number; specials?: SpecialProgress } | null = null;
  let readFailed = false;
  try {
    const value = await AsyncStorage.getItem(key);
    if (value) raw = JSON.parse(value);
  } catch {
    readFailed = true;
  }
  const savedLevel = raw?.progress?.level;
  const number = typeof savedLevel === 'number' && Number.isSafeInteger(savedLevel) && savedLevel > 0 ? savedLevel : 1;
  const board = generateLevel(number);
  return {
    board,
    mode: 'regular' as const,
    regular: { board, progress: restoreProgress(board, raw?.progress, raw?.generator) },
    specials: normalizeSpecialProgress(raw?.specials),
    progress: restoreProgress(board, raw?.progress, raw?.generator),
    settings: normalizeSettings(raw?.settings),
    readFailed,
  };
}

export function save(progress: Progress, settings: Settings, specials?: SpecialProgress) {
  const data = JSON.stringify({ generator: generatorVersion, progress, settings, specials });
  queuedWrite = queuedWrite.catch(() => undefined).then(() => AsyncStorage.setItem(key, data));
  return queuedWrite;
}
