import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import type { Settings } from '../storage/local';

export type Feedback = 'exit' | 'blocked' | 'clear';

export function useFeedback(settings: Settings) {
  const exit = useAudioPlayer(require('../../assets/exit.wav'));
  const blocked = useAudioPlayer(require('../../assets/blocked.wav'));
  const clear = useAudioPlayer(require('../../assets/clear.wav'));
  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => undefined);
  }, []);

  return (type: Feedback) => {
    if (settings.sound) {
      const player = { exit, blocked, clear }[type];
      void player.seekTo(0).then(() => player.play()).catch(() => undefined);
    }
    if (settings.haptics) {
      const effect = type === 'clear'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(type === 'blocked'
          ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
      void effect.catch(() => undefined);
    }
  };
}
