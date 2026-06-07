module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // This MUST be listed last in the plugins array
      'react-native-reanimated/plugin',
    ],
  };
};