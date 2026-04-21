/// <reference types="vite/client" />

import { defineConfig, loadEnv } from "vite-plus";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { compression } from "vite-plugin-compression2";
import { visualizer } from "rollup-plugin-visualizer";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const normalizeId = (id: string) => id.replaceAll("\\", "/");
const packageUiDir = normalizeId(resolve(__dirname, "../../packages/ui"));
const webAppDir = normalizeId(resolve(__dirname, "./app"));

function isUiRuntimeModule(id: string) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.startsWith(`${packageUiDir}/src/components/`) ||
    normalizedId === `${packageUiDir}/src/index.ts` ||
    normalizedId === `${packageUiDir}/src/lib/utils.ts` ||
    normalizedId.includes("/node_modules/.pnpm/@base-ui+") ||
    normalizedId.includes("/node_modules/.pnpm/@floating-ui+") ||
    normalizedId.includes("/node_modules/.pnpm/tabbable@") ||
    normalizedId.includes("/node_modules/.pnpm/class-variance-authority@") ||
    normalizedId.includes("/node_modules/.pnpm/clsx@") ||
    normalizedId.includes("/node_modules/.pnpm/tailwind-merge@")
  );
}

function isLiveKitRuntimeModule(id: string) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.startsWith(`${webAppDir}/components/voice/`) ||
    normalizedId.startsWith(`${webAppDir}/lib/livekit/`) ||
    normalizedId.includes("/node_modules/.pnpm/livekit-client@") ||
    normalizedId.includes("/node_modules/.pnpm/@livekit+components-react@")
  );
}

export default defineConfig(({ mode }) => {
  const sharedEnvDir = resolve(__dirname, "../..");
  const sharedEnv = loadEnv(mode, sharedEnvDir, "");
  const supabaseUrl = sharedEnv.VITE_SUPABASE_URL ?? sharedEnv.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    sharedEnv.VITE_SUPABASE_ANON_KEY ?? sharedEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Use the same Supabase URL for SSR (requires hosts file entry for local dev)
  // Windows: Add "152.42.157.165 db.khanect.com" to C:\Windows\System32\drivers\etc\hosts
  // VPS: Add "152.42.157.165 db.khanect.com" to /etc/hosts
  const supabaseUrlSSR = supabaseUrl;

  // Conditionally skip tanstackStart in test mode so tests run without
  // needing a generated route tree or SSR context.
  const isTest = process.env.VITEST === "true";

  return {
    plugins: [
      ...(isTest
        ? []
        : [
            tanstackStart({
              srcDirectory: "./app",
              spa: {
                enabled: true,
              },
              client: {
                entry: "./client.tsx",
              },
              router: {
                entry: "./router.tsx",
                routesDirectory: "./routes",
                generatedRouteTree: "./routeTree.gen.ts",
                autoCodeSplitting: true,
                routeFileIgnorePattern: "(^|/)(__tests__/.*|.*\\.test\\.(ts|tsx|js|jsx)$|.*\\.js$)",
              },
              importProtection: {
                exclude: [/app\/test\//, /app\/routeTree\.gen\.ts$/, /\.test\.(ts|tsx|js|jsx)$/],
              },
            }),
          ]),
      react(),
      ...(mode === "production"
        ? [
            compression({ algorithm: "gzip", threshold: 1024 }),
            compression({ algorithm: "brotliCompress", threshold: 1024 }),
          ]
        : []),
      ...(mode === "analyze" ? [visualizer({ open: true, gzipSize: true, brotliSize: true })] : []),
    ],
    resolve: {
      extensions: [".mts", ".ts", ".tsx", ".mjs", ".js", ".jsx", ".json"],
      extensionAlias: {
        ".js": [".ts", ".tsx", ".js"],
        ".mjs": [".mts", ".mjs"],
      },
      tsconfigPaths: true,
      alias: [
        { find: /^@\/(.*)$/, replacement: `${resolve(__dirname, "./app")}/$1` },
        {
          find: /^@khanect\/data-layer$/,
          replacement: resolve(__dirname, "../../packages/data-layer/src/index.ts"),
        },
        {
          find: /^@khanect\/data-layer\/(.*)$/,
          replacement: `${resolve(__dirname, "../../packages/data-layer/src")}/$1`,
        },
        {
          find: /^@khanect\/ui$/,
          replacement: resolve(__dirname, "../../packages/ui/src/index.ts"),
        },
        {
          find: /^@khanect\/ui\/(.*)$/,
          replacement: `${resolve(__dirname, "../../packages/ui/src")}/$1`,
        },
      ],
    },
    build: {
      target: "esnext",
      cssCodeSplit: true,
      sourcemap: "hidden",
      assetsInlineLimit: 4096,
      rolldownOptions: {
        checks: {
          pluginTimings: false,
        },
        output: {
          codeSplitting: {
            groups: [
              {
                name: "livekit",
                test: isLiveKitRuntimeModule,
                priority: 20,
                entriesAware: true,
                minSize: 32 * 1024,
                maxSize: 256 * 1024,
              },
              {
                name: "ui",
                test: isUiRuntimeModule,
                priority: 10,
                entriesAware: true,
                minSize: 64 * 1024,
                maxSize: 256 * 1024,
              },
            ],
          },
        },
      },
    },
    server: {
      port: 3000,
    },
    envDir: sharedEnvDir,
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl ?? ""),
      "import.meta.env.VITE_SUPABASE_URL_SSR": JSON.stringify(supabaseUrlSSR ?? ""),
      "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(supabaseAnonKey ?? ""),
    },
    test: {
      globals: true,
      environment: "happy-dom",
      execArgv: ["--no-webstorage"],
      pool: "threads",
      singleThread: false,
      maxWorkers: 4,
      // Hardening: increase timeout for heavy component tests
      testTimeout: 30000,
      hookTimeout: 30000,
      // Hardening: CI sharding support (VITEST_SHARD / VITEST_SHARD_TOTAL)
      shard: process.env.VITEST_SHARD
        ? `${process.env.VITEST_SHARD}/${process.env.VITEST_SHARD_TOTAL}`
        : undefined,
      include: ["app/**/*.test.ts", "app/**/*.test.tsx"],
      exclude: ["node_modules", "dist", ".vinxi", "build"],
      setupFiles: ["./app/test/setup.ts"],
      coverage: {
        provider: "v8",
        reporter: ["text", "json", "html"],
        include: ["app/**/*.{ts,tsx}"],
        exclude: [
          "app/test/**",
          "app/**/*.d.ts",
          "app/routeTree.gen.ts",
          "**/*.test.{ts,tsx}",
          "node_modules/**",
        ],
      },
    },
    staged: {
      "*.{ts,tsx}": "vp check --fix",
    },
  };
});
