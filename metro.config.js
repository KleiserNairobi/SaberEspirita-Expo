const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const defaultBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : config.resolver.blockList
    ? [config.resolver.blockList]
    : [];

config.resolver.blockList = [
  ...defaultBlockList,
  // Ignora diretórios temporários de build do Gradle/Android (evita crash ENOENT do FallbackWatcher no Windows)
  /[\\/]android[\\/](?:\.gradle|build|app[\\/]build)(?:[\\/]|$)/,
  /[\\/]node_modules[\\/].*[\\/]android[\\/].*[\\/]build(?:[\\/]|$)/,
];

module.exports = config;
