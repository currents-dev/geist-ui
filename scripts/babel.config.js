module.exports = {
  presets: [
    [
      '@babel/env',
      {
        bugfixes: true,
        modules: false,
      },
    ],
    '@babel/react',
    '@babel/typescript',
  ],
  plugins: ['styled-jsx/babel'],
  ignore: [/@babel[\\|/]runtime/],
}
