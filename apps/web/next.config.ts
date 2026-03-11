import path from 'node:path'
import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs'

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname, '../..'),
  },
  reactCompiler: true,
  // cacheComponents: true, // Disabled - requires fixing Date.now()/new Date() in client components
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      },
    ],
  },
}

const sentryWebpackPluginOptions = {
  silent: true,
  disableLogger: true,
}

const configWithSentry =
  process.env.SENTRY_DSN
    ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
    : nextConfig

export default configWithSentry
// Deployment test: 2026-03-11 22:08:48

// Vercel deployment fix verified

// Deployment fix: build shared packages

// Final deployment test
