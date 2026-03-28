import { defineConfig, loadEnv } from 'vite-plus'
import react from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const sharedEnvDir = path.resolve(__dirname, '../web')
  const sharedEnv = loadEnv(mode, sharedEnvDir, '')
  const supabaseUrl = sharedEnv.VITE_SUPABASE_URL ?? sharedEnv.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey =
    sharedEnv.VITE_SUPABASE_ANON_KEY ?? sharedEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY

  return {
  plugins: [
    tanstackStart({
      srcDirectory: '.',
      client: {
        entry: './src/client.tsx',
      },
      router: {
        entry: './src/router.tsx',
        routesDirectory: './app/routes',
        generatedRouteTree: './app/routeTree.gen.ts',
        autoCodeSplitting: true,
        routeFileIgnorePattern:
          '(^|/)(__tests__/.*|.*\\.test\\.(ts|tsx|js|jsx)$|.*\\.js$)',
      },
      server: {
        // Enable Nitro server routes for API endpoints
        scanDirs: ['./server'],
      },
    }),
    react(),
  ],
  resolve: {
    extensions: ['.mts', '.ts', '.tsx', '.mjs', '.js', '.jsx', '.json'],
    alias: [
      { find: /^@\/(.*)$/, replacement: `${path.resolve(__dirname, './src')}/$1` },
      { find: /^~\/(.*)$/, replacement: `${path.resolve(__dirname, './app')}/$1` },
      {
        find: /^@khanect\/data-layer$/,
        replacement: path.resolve(__dirname, '../../packages/data-layer/src/index.ts'),
      },
      {
        find: /^@khanect\/data-layer\/(.*)$/,
        replacement: `${path.resolve(__dirname, '../../packages/data-layer/src')}/$1`,
      },
      {
        find: /^@khanect\/ui$/,
        replacement: path.resolve(__dirname, '../../packages/ui/src/index.ts'),
      },
      {
        find: /^@khanect\/ui\/(.*)$/,
        replacement: `${path.resolve(__dirname, '../../packages/ui')}/$1`,
      },
    ],
  },
  server: {
    port: 3000,
  },
  envDir: sharedEnvDir,
  define: {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
    'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabaseAnonKey),
  },
  // Vite+ unified tooling configuration
  test: {
    globals: true,
    environment: 'jsdom',
  },
  }
})
