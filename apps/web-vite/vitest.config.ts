/**
 * Vitest config for web-vite.
 *
 * Uses a minimal Vite config without the tanstackStart router plugin
 * so that tests can run without needing a running router context.
 * The @khanect/data-layer alias points directly to source so no build step is needed.
 */

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '~': path.resolve(__dirname, './app'),
      '@khanect/data-layer': path.resolve(__dirname, '../../packages/data-layer/src/index.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['app/**/*.test.ts', 'app/**/*.test.tsx', 'src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
})
