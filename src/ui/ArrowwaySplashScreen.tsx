import { Image, StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import brand from '../../assets/arrowway-startup/brand.json';

const splashMark = require('../../assets/arrowway-startup/splash-mark.png');

export function ArrowwaySplashScreen() {
  const { width, height } = useWindowDimensions();
  const shortEdge = Math.min(width, height);
  const markSize = Math.min(brand.splashImageWidth, Math.max(80, Math.floor(shortEdge * 0.35)));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Image
        source={splashMark}
        style={{ width: markSize, height: markSize }}
        resizeMode="contain"
        fadeDuration={0}
        accessibilityRole="image"
        accessibilityLabel="Arrow Way"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: brand.backgroundColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
