import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    tanstackStart({
      router: {
        routesDirectory: './app/routes',
        generatedRouteTree: './app/routeTree.gen.ts',
        autoCodeSplitting: true,
      },
    }),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '~': path.resolve(__dirname, './app'),
      '@khanect/data-layer': path.resolve(__dirname, '../../packages/data-layer/src/index.ts'),
      '@khanect/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
    },
  },
  server: {
    port: 3000,
  },
  // Vite+ unified tooling configuration
  test: {
    globals: true,
    environment: 'jsdom',
  },
})
