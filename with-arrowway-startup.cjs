const { withGradleProperties, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');
const brand = require('./assets/arrowway-startup/brand.json');

const assets = './assets/arrowway-startup';
const icon = `${assets}/app-icon.png`;
const splashImage = `${assets}/splash-mark.png`;

const splashPlugin = [
  'expo-splash-screen',
  {
    backgroundColor: brand.backgroundColor,
    image: splashImage,
    imageWidth: brand.splashImageWidth,
    resizeMode: 'contain',
  },
];

const PROGUARD_RULES = `
# ----------------------------------------------------
# Arrow Way Release Stability & Keep Rules
# ----------------------------------------------------

# React Native & TurboModules
-keep class com.facebook.react.** { *; }
-keep interface com.facebook.react.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }
-keep interface com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.jni.** { *; }

# React Native Reanimated
-keep class com.swmansion.reanimated.** { *; }

# Expo Modules Core & Architecture
-keep class expo.modules.** { *; }
-keep interface expo.modules.** { *; }
-keep class * extends expo.modules.kotlin.modules.Module { *; }
-keep class * extends expo.modules.core.ExportedModule { *; }

# Expo Audio
-keep class expo.modules.audio.** { *; }

# Expo Font
-keep class expo.modules.font.** { *; }

# Expo SplashScreen
-keep class expo.modules.splashscreen.** { *; }

# Expo Haptics
-keep class expo.modules.haptics.** { *; }

# Google Mobile Ads / AdMob SDK & TurboModules
-keep class com.google.android.gms.ads.** { *; }
-keep interface com.google.android.gms.ads.** { *; }
-keep class com.google.ads.** { *; }
-keep interface com.google.ads.** { *; }
-keep class io.invertase.googlemobileads.** { *; }
-keep interface io.invertase.googlemobileads.** { *; }
-dontwarn com.google.android.gms.ads.**
-dontwarn io.invertase.googlemobileads.**
`;

function withAndroidReleaseFix(config) {
  config = withGradleProperties(config, (config) => {
    config.modResults = config.modResults.filter(
      (item) =>
        item.key !== 'android.enableMinifyInReleaseBuilds' &&
        item.key !== 'android.enableShrinkResourcesInReleaseBuilds'
    );
    config.modResults.push({
      type: 'property',
      key: 'android.enableMinifyInReleaseBuilds',
      value: 'false',
    });
    config.modResults.push({
      type: 'property',
      key: 'android.enableShrinkResourcesInReleaseBuilds',
      value: 'false',
    });
    return config;
  });

  config = withDangerousMod(config, [
    'android',
    async (config) => {
      const proguardPath = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'proguard-rules.pro'
      );
      if (fs.existsSync(proguardPath)) {
        let content = fs.readFileSync(proguardPath, 'utf8');
        if (!content.includes('io.invertase.googlemobileads.**')) {
          content += '\n' + PROGUARD_RULES;
          fs.writeFileSync(proguardPath, content, 'utf8');
        }
      }
      return config;
    },
  ]);

  return config;
}

function pluginName(plugin) {
  return Array.isArray(plugin) ? plugin[0] : plugin;
}

module.exports = function withArrowwayStartup(config) {
  const plugins = (config.plugins ?? []).filter((plugin) => pluginName(plugin) !== splashPlugin[0]);
  const baseConfig = {
    ...config,
    name: brand.displayName,
    icon,
    splash: {
      image: splashImage,
      resizeMode: 'contain',
      backgroundColor: brand.backgroundColor,
    },
    android: {
      ...config.android,
      icon,
      splash: {
        image: splashImage,
        resizeMode: 'contain',
        backgroundColor: brand.backgroundColor,
      },
      adaptiveIcon: {
        foregroundImage: `${assets}/adaptive-foreground.png`,
        monochromeImage: `${assets}/adaptive-monochrome.png`,
        backgroundColor: brand.backgroundColor,
      },
    },
    ios: {
      ...config.ios,
      icon,
      splash: {
        image: splashImage,
        resizeMode: 'contain',
        backgroundColor: brand.backgroundColor,
      },
    },
    plugins: [...plugins, splashPlugin],
  };

  return withAndroidReleaseFix(baseConfig);
};
