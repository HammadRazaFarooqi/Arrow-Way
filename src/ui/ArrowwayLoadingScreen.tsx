import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import brand from '../../assets/arrowway-startup/brand.json';

const mark = require('../../assets/arrowway-startup/splash-mark.png');

type Props = {
  status?: string;
  reduceMotion?: boolean;
  onReady?: () => void;
};

export function ArrowwayLoadingScreen({
  status = 'Loading puzzle…',
  reduceMotion = false,
  onReady,
}: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const shortEdge = Math.min(width - insets.left - insets.right, height - insets.top - insets.bottom);
  const markSize = Math.min(brand.splashImageWidth, Math.max(48, Math.floor(shortEdge * 0.45)));

  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const [laidOut, setLaidOut] = useState(false);
  const [imageSettled, setImageSettled] = useState(false);
  const signalled = useRef(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setSystemReduceMotion(enabled);
    }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReduceMotion);
    const safetyTimer = setTimeout(() => {
      if (active) setImageSettled(true);
    }, 250);
    return () => {
      active = false;
      subscription.remove();
      clearTimeout(safetyTimer);
    };
  }, []);

  useEffect(() => {
    if (!laidOut || !imageSettled || !onReady || signalled.current) return;
    signalled.current = true;
    onReady();
  }, [imageSettled, laidOut, onReady]);

  return (
    <SafeAreaView style={styles.root} onLayout={() => setLaidOut(true)}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brand}>
          <Image
            source={mark}
            style={{ width: markSize, height: markSize }}
            resizeMode="contain"
            fadeDuration={0}
            accessibilityElementsHidden
            importantForAccessibility="no"
            onLoadEnd={() => setImageSettled(true)}
          />
          <Text accessibilityRole="header" style={[styles.title, shortEdge < 340 && styles.smallTitle]}>
            {brand.displayName}
          </Text>
        </View>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={status}
          accessibilityLiveRegion="polite"
          accessibilityState={{ busy: true }}
          style={styles.status}
        >
          {reduceMotion || systemReduceMotion
            ? <View style={styles.indicatorDot} />
            : <ActivityIndicator color={brand.accentColor} size="small" />}
          <Text style={styles.statusText}>{status}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brand.backgroundColor },
  scroll: { flex: 1 },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    gap: 28,
  },
  brand: { width: '100%', maxWidth: 480, alignItems: 'center' },
  title: {
    color: brand.foregroundColor,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1.8,
    textAlign: 'center',
  },
  smallTitle: { fontSize: 38, letterSpacing: -1.4 },
  status: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    maxWidth: 400,
  },
  statusText: {
    color: brand.secondaryColor,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    flexShrink: 1,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: brand.accentColor,
  },
});
