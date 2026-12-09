import type { NextConfig } from 'next'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, '') || undefined

const config: NextConfig = {
  basePath,
  reactStrictMode: true,
  pageExtensions: ['tsx', 'ts'],
  async redirects() {
    return [
      { source: '/recrutamento/racas', destination: '/recrutamento/racas/humano', permanent: false },
      { source: '/recrutamento/classes', destination: '/recrutamento/classes/fuzileiro', permanent: false },
    ]
  },
}

export default config
