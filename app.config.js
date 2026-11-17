const { test } = require('./src/ads/config.json');
const withArrowwayStartup = require('./with-arrowway-startup.cjs');

module.exports = withArrowwayStartup({
  name: 'Arrow Way',
  slug: 'arrow-way',
  version: '1.0.0',
  orientation: 'portrait',
  platforms: ['android', 'ios', 'web'],
  scheme: 'arrowway',
  userInterfaceStyle: 'light',
  android: {
    package: 'com.arrowway.puzzle',
    versionCode: 1,
  },
  ios: {
    bundleIdentifier: 'com.arrowway.puzzle',
    supportsTablet: true,
  },
  plugins: [
    ['expo-audio', {
      microphonePermission: false,
      recordAudioAndroid: false,
      enableBackgroundPlayback: false,
      enableBackgroundRecording: false,
    }],
    ['react-native-google-mobile-ads', {
      androidAppId: test.android.appId,
      iosAppId: test.ios.appId,
      delayAppMeasurementInit: true,
    }],
  ],
});
