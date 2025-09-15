import nextMDX from '@next/mdx'
import version from './package.json' with { type: 'json' }

const withMDX = nextMDX({
  extension: /\.(md|mdx)?$/,
  options: {
    remarkPlugins: ['remark-gfm'],
    rehypePlugins: ['@mapbox/rehype-prism', 'rehype-join-line'],
  },
})

const nextConfig = {
  generateEtags: false,

  poweredByHeader: false,

  eslint: {
    ignoreDuringBuilds: true,
  },

  pageExtensions: ['jsx', 'js', 'mdx', 'md', 'ts', 'tsx'],

  // cssModules: true,

  // cssLoaderOptions: {
  //   importLoaders: 1,
  //   localIdentName: '[local]___[hash:base64:5]',
  // },

  env: {
    VERSION: version.version,
  },

  trailingSlash: false,

  async redirects() {
    return [
      {
        source: '/',
        permanent: true,
        destination: '/en-us',
      },
      {
        source: '/icons',
        permanent: true,
        destination: '/en-us/components/icons',
      },
      {
        source: '/en-us/customization',
        destination: '/en-us',
        permanent: true,
      },
      {
        source: '/zh-cn/customization',
        destination: '/zh-cn',
        permanent: true,
      },
      {
        source: '/en-us/guide/scaleable',
        destination: '/en-us/guide/scale',
        permanent: true,
      },
      {
        source: '/zh-cn/guide/scaleable',
        destination: '/zh-cn/guide/scale',
        permanent: true,
      },
    ]
  },
}

export default withMDX(nextConfig)
