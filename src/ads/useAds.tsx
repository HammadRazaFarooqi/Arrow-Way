import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useEffect, useReducer, useRef, useState } from 'react';
import { AppState, NativeModules, Platform, StyleSheet, Text, TurboModuleRegistry, View, useWindowDimensions } from 'react-native';
import config from './config.json';
import { createAdSlot, type FullscreenEvent, type AdResult } from './fullscreen.ts';

type NativeAds = typeof import('react-native-google-mobile-ads');
type Slot = ReturnType<typeof createAdSlot>;
type Slots = { interstitial?: Slot; rewarded?: Slot };
type Format = keyof Slots;

const sdkPlatform = Platform.OS === 'android' || Platform.OS === 'ios' ? Platform.OS : null;
const ids = sdkPlatform ? config.test[sdkPlatform] : null;

function checkNativeAvailable(): boolean {
  if (!sdkPlatform || config.mode !== 'test') return false;
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return false;
  try {
    const hasModule = Boolean(
      TurboModuleRegistry?.get?.('RNGoogleMobileAdsModule') ||
      NativeModules?.RNGoogleMobileAdsModule
    );
    if (!hasModule) return false;
    // Verify that the JS package and any required submodules can evaluate safely
    require('react-native-google-mobile-ads');
    return true;
  } catch {
    return false;
  }
}

function createSimulatedSlot(type: 'interstitial' | 'rewarded', changed: () => void): Slot {
  let ready = true;
  let disposed = false;
  return {
    get ready() {
      return ready && !disposed;
    },
    show(): Promise<AdResult> {
      if (!ready || disposed) return Promise.resolve('unavailable');
      ready = false;
      changed();
      return new Promise((resolve) => {
        setTimeout(() => {
          if (disposed) {
            resolve('unavailable');
          } else {
            ready = true;
            changed();
            resolve(type === 'rewarded' ? 'earned' : 'closed');
          }
        }, 1200);
      });
    },
    dispose() {
      disposed = true;
      ready = false;
    },
  };
}

const requestOptions = { requestNonPersonalizedAdsOnly: true };
let initialize: Promise<unknown> | undefined;

export function useAds(enabled: boolean) {
  const [native, setNative] = useState<NativeAds | null>(null);
  const [slots, setSlots] = useState<Slots>({});
  const [, refresh] = useReducer((value: number) => value + 1, 0);

  useEffect(() => {
    if (!enabled) return;
    const isNative = checkNativeAvailable();

    if (isNative && ids) {
      const unitIds = ids;
      let disposed = false;
      const liveSlots: Slots = {};

      const connect = async () => {
        try {
          const sdk: NativeAds = require('react-native-google-mobile-ads');
          initialize ??= sdk.default().initialize().catch((error) => {
            initialize = undefined;
            throw error;
          });
          await initialize;
          if (disposed) return;

          function makeSlot(format: Format) {
            const events: Record<string, FullscreenEvent> = {
              [sdk.AdEventType.LOADED]: 'ready',
              [sdk.RewardedAdEventType.LOADED]: 'ready',
              [sdk.AdEventType.OPENED]: 'opened',
              [sdk.RewardedAdEventType.EARNED_REWARD]: 'earned',
              [sdk.AdEventType.CLOSED]: 'closed',
              [sdk.AdEventType.ERROR]: 'error',
            };
            const adapt = (instance: Pick<ReturnType<NativeAds['InterstitialAd']['createForAdRequest']>, 'load' | 'show' | 'destroy'>,
              listen: (receive: (event: { type: string }) => void) => () => void) => createAdSlot({
              load: () => instance.load(),
              show: () => instance.show(),
              listen(notify) {
                const unsubscribe = listen(({ type }) => {
                  const event = events[type];
                  if (event) notify(event);
                });
                return () => {
                  unsubscribe();
                  instance.destroy();
                };
              },
            }, refresh);
            if (format === 'rewarded') {
              const rewarded = sdk.RewardedAd.createForAdRequest(unitIds.rewarded, requestOptions);
              return adapt(rewarded, (receive) => rewarded.addAdEventsListener(receive));
            }
            const interstitial = sdk.InterstitialAd.createForAdRequest(unitIds.interstitial, requestOptions);
            return adapt(interstitial, (receive) => interstitial.addAdEventsListener(receive));
          }

          liveSlots.interstitial = makeSlot('interstitial');
          liveSlots.rewarded = makeSlot('rewarded');
          setSlots({ ...liveSlots });
          setNative(sdk);
        } catch {
          if (disposed) return;
          setSlots({
            interstitial: createSimulatedSlot('interstitial', refresh),
            rewarded: createSimulatedSlot('rewarded', refresh),
          });
        }
      };

      void connect().catch(() => {
        setSlots({
          interstitial: createSimulatedSlot('interstitial', refresh),
          rewarded: createSimulatedSlot('rewarded', refresh),
        });
      });

      return () => {
        disposed = true;
        liveSlots.interstitial?.dispose();
        liveSlots.rewarded?.dispose();
        setSlots({});
        setNative(null);
      };
    } else {
      const simSlots: Slots = {
        interstitial: createSimulatedSlot('interstitial', refresh),
        rewarded: createSimulatedSlot('rewarded', refresh),
      };
      setSlots(simSlots);
      return () => {
        simSlots.interstitial?.dispose();
        simSlots.rewarded?.dispose();
        setSlots({});
      };
    }
  }, [enabled]);

  return {
    native: enabled ? native : null,
    interstitial: enabled ? slots.interstitial : undefined,
    rewarded: enabled ? slots.rewarded : undefined,
  };
}

export function wantsInterstitial(level: number) {
  return level % config.placements.interstitialEveryClears === 0;
}

export function MenuBanner({ native }: { native: NativeAds | null }) {
  const { width } = useWindowDimensions();
  const [adFailed, setAdFailed] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const countdownRef = useRef(30);
  const unitId = ids?.banner ?? ids?.smallBanner;

  // Auto-refresh banner every 30 seconds when app is active.
  // The countdown ref avoids a setState-per-second in the parent tree;
  // only the BannerAd remount (refreshKey) and the debug text (secondsLeft)
  // trigger renders — and only inside this component.
  useEffect(() => {
    const timer = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      countdownRef.current -= 1;
      if (countdownRef.current <= 0) {
        countdownRef.current = 30;
        setRefreshKey((k) => {
          const nextKey = k + 1;
          console.log(`[AdMob Banner] Auto-refresh triggered! Cycle #${nextKey}`);
          return nextKey;
        });
        setAdFailed(false);
        setSecondsLeft(30);
      } else {
        setSecondsLeft(countdownRef.current);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (native?.BannerAd && unitId && width >= config.placements.minimumBannerWidth && !adFailed) {
    try {
      return (
        <View style={bannerStyles.slot}>
          <native.BannerAd
            key={refreshKey}
            size={native.BannerAdSize.BANNER}
            unitId={unitId}
            requestOptions={requestOptions}
            onAdLoaded={() => {
              console.log(`[AdMob Banner] New Ad loaded successfully (Refresh #${refreshKey})`);
            }}
            onAdFailedToLoad={(err) => {
              console.log(`[AdMob Banner] Ad failed to load:`, err);
              setAdFailed(true);
            }}
          />
        </View>
      );
    } catch {
      // Fall through to placeholder banner
    }
  }

  return (
    <View style={bannerStyles.slot}>
      <View style={bannerStyles.testBannerBox}>
        <View style={bannerStyles.testAdBadge}>
          <Text style={bannerStyles.testAdBadgeText}>Ad</Text>
        </View>
        <View style={bannerStyles.testAdTextCol}>
          <Text style={bannerStyles.testAdTitle}>Google AdMob Test Banner</Text>
          <Text style={bannerStyles.testAdSub}>
            Refreshed {refreshKey}x • Next in {secondsLeft}s
          </Text>
        </View>
      </View>
    </View>
  );
}

const bannerStyles = StyleSheet.create({
  slot: {
    height: 50,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  testBannerBox: {
    width: 320,
    height: 50,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
  },
  testAdBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  testAdBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  testAdTextCol: {
    flex: 1,
  },
  testAdTitle: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '700',
  },
  testAdSub: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '500',
  },
});
