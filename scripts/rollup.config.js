import babel from '@rollup/plugin-babel'
import { globSync } from 'glob'
import commonjs from '@rollup/plugin-commonjs'
import nodeResolve from '@rollup/plugin-node-resolve'
import fs from 'fs-extra'
import path from 'path'
import localResolve from 'rollup-plugin-local-resolve'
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
  localResolve(),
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
  // commonjs(),
]

const globals = {
  react: 'React',
  'react-dom': 'ReactDOM',
}

const external = (id, parent) => {
  // Bundle relative imports (starting with . or ..)
  if (id.startsWith('./') || id.startsWith('/')) {
    return false
  }

  // Bundle files from the same component directory
  if (parent && id.includes(`/components/`)) {
    const parentComponent = parent.match(/\/components\/([^/]+)/)
    const idComponent = id.match(/\/components\/([^/]+)/)
    if (parentComponent && idComponent && parentComponent[1] === idComponent[1]) {
      return false
    }
  }

  // Mark everything else as external (node_modules, other packages)
  return true
}

const cjsOutput = {
  format: 'cjs',
  exports: 'named',
  entryFileNames: '[name]/index.js',
  dir: distPath,
  manualChunks: id => {
    if (id.includes('node_modules/styled-jsx')) {
      return 'styled-jsx.cjs'
    }
  },
  chunkFileNames: '[name].js',
  globals,
  sourcemap: false,
}

const esmOutput = {
  format: 'es',
  entryFileNames: '[name]/index.js',
  dir: esmPath,
  manualChunks: id => {
    if (id.includes('node_modules/styled-jsx/server')) {
      return 'styled-jsx-server.es'
    }
    if (id.includes('node_modules/styled-jsx')) {
      return 'styled-jsx.es'
    }
  },
  chunkFileNames: '[name].js',
  globals,
}

export default (async () => {
  await fs.remove(distPath)
  await fs.remove(esmPath)
  const componentDirectories = await fs.readdir(componentsPath)

  const components = await Promise.all(
    componentDirectories.map(async name => {
      const unitPath = path.join(componentsPath, name)
      const entry = path.join(unitPath, 'index.ts')
      const stat = await fs.stat(unitPath)
      if (!stat.isDirectory()) return null

      const hasFile = await fs.pathExists(entry)
      if (!hasFile) return null
      return { name, url: entry }
    }),
  )

  const sharedUtils = (
    await Promise.all(
      ['utils', 'shared'].flatMap(async name => {
        return globSync(`components/${name}/**/!(*.test).{ts,tsx}`).map(file => {
          // `file` is a path like "components/<name>/.../someFile.tsx".
          // Build an entry name that includes the nested path under the shared folder
          const subPath = file
            .replace(new RegExp(`^components/${name}/`), '')
            .replace(/\.(ts|tsx)$/i, '')
            .replace(/\\/g, '/')

          const entryName = `${name}/${subPath}`

          return {
            // Use an object input with the nested entry name so Rollup will emit folders accordingly
            input: { [entryName]: path.join(root, file) },
            output: [
              {
                ...esmOutput,
                // Preserve nested directory structure under esm output
                // Example: components/utils/format/date.ts -> esm/utils/format/date.js
                entryFileNames: '[name].js',
              },
            ],
            external,
            plugins,
          }
        })
      }),
    )
  ).flat()

  console.log(`${Object.keys(components).length} Components in total have been collected`)
  console.log(
    `${Object.keys(sharedUtils).length} Shared Utils in total have been collected`,
  )

  return [
    ...sharedUtils,
    // Bundle each component separately
    ...components
      .filter(r => !!r)
      .map(({ name, url }) => ({
        input: { [name]: url },
        // output: [esmOutput, cjsOutput],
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
      external: (id, parent) => {
        console.log(id, parent)
        return typeof parent !== 'undefined'
      },
      plugins,
    },
  ]
})()
