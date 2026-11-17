// Native ad SDK has no browser implementation. Keep previews offline/ad-free.
import type { useAds as useNativeAds } from './useAds.tsx';
export function useAds(_enabled: boolean): ReturnType<typeof useNativeAds> {
  return { native: null, interstitial: undefined, rewarded: undefined };
}
export function wantsInterstitial(_level: number) { return false; }
export function MenuBanner(_props: { native: unknown }) { return null; }
