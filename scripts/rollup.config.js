import babel from '@rollup/plugin-babel'
import { globSync } from 'glob'
import nodeResolve from '@rollup/plugin-node-resolve'
import fs from 'fs-extra'
import path from 'path'
import postcss from 'rollup-plugin-postcss'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const root = path.join(__dirname, '../')
const componentsPath = path.join(root, 'components')
const distPath = path.join(root, 'dist')
const esmPath = path.join(root, 'esm')

const extensions = ['.js', '.jsx', '.ts', '.tsx']

const plugins = [
  babel({
    exclude: 'node_modules/**',
    extensions,
    babelHelpers: 'inline',
    presets: [
      [
        '@babel/preset-env',
        {
          bugfixes: true,
          modules: false,
          targets: {
            browsers: [
              'last 2 Chrome versions',
              'last 2 Firefox versions',
              'last 2 Safari versions',
              'last 2 Edge versions',
            ],
          },
        },
      ],
      ['@babel/preset-react', { useBuiltIns: true }],
      '@babel/preset-typescript',
    ],
    plugins: ['styled-jsx/babel'],
    babelrc: false,
    sourcemap: false,
  }),
  nodeResolve({
    browser: true,
    extensions,
  }),
  postcss({
    // Only treat *.module.css files as CSS Modules
    modules: {
      generateScopedName: '[local]__[hash:base64:5]',
    },
    // Let the plugin auto-detect *.module.css as modules
    autoModules: true,
    // Inject CSS into JS bundles for simplicity
    extract: false,
    minimize: false,
    sourceMap: false,
  }),
]

const globals = {
  react: 'React',
  'react-dom': 'ReactDOM',
}

const external = (id, parent) => typeof parent !== 'undefined'

const esmOutput = {
  format: 'es',
  // Preserve nested directory structure under esm output
  // Example: components/utils/format/date.ts -> esm/utils/format/date.js
  entryFileNames: chunkInfo =>
    `${path
      .relative(componentsPath, chunkInfo.facadeModuleId)
      .replace(path.extname(chunkInfo.facadeModuleId), '')}.js`,
  dir: esmPath,
  chunkFileNames: '[name].js',
  // Fix import paths for shared utilities
  paths: id => {
    if (id === 'styled-jsx/style') {
      return '../utils/styled-jsx'
    }
    return !path.isAbsolute(id) ? id : path.relative(componentsPath, id)
  },
  globals,
}

export default (async () => {
  await fs.remove(distPath)
  await fs.remove(esmPath)

  const componentDirectories = await fs.readdir(componentsPath)
  const components = (
    await Promise.all(
      componentDirectories.map(async name => {
        return globSync(`components/${name}/**/!(*.test).{ts,tsx}`).map(file => {
          return { name, url: file }
        })
      }),
    )
  ).flat()

  console.log(`Building ${Object.keys(components).length} components`)

  return [
    // Bundle components separately
    ...components
      .flat()
      .filter(r => !!r)
      .map(({ name, url }) => ({
        input: { [name]: url },
        output: [esmOutput],
        external,
        plugins,
      })),

    // Bundle index.ts
    {
      input: { index: path.join(componentsPath, 'index.ts') },
      output: [
        {
          ...esmOutput,
          entryFileNames: 'index.js',
        },
      ],
      external: (_id, parent) => {
        return typeof parent !== 'undefined'
      },
      plugins,
    },
  ]
})()
