const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const { applyMonorepoResolver } = require('../../scripts/metro-monorepo-resolver');

const config = getDefaultConfig(__dirname);

config.resolver.useWatchman = false;

applyMonorepoResolver(config, {
  webEmptyModules: ['better-sqlite3', '@livekit/react-native'],
});

module.exports = withNativeWind(config, { input: './src/global.css' });
