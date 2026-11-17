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

function pluginName(plugin) {
  return Array.isArray(plugin) ? plugin[0] : plugin;
}

module.exports = function withArrowwayStartup(config) {
  const plugins = (config.plugins ?? []).filter((plugin) => pluginName(plugin) !== splashPlugin[0]);
  return {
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
};
