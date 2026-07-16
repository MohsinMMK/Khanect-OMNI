/// <reference types="vite/client" />

import { defineConfig, loadEnv } from "vite-plus";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { compression } from "vite-plugin-compression2";
import { visualizer } from "rollup-plugin-visualizer";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envDir = resolve(__dirname, "../..");
const normalizeId = (id: string) => id.replaceAll("\\", "/");
const packageUiDir = normalizeId(resolve(__dirname, "../../packages/ui"));
const webAppDir = normalizeId(resolve(__dirname, "./app"));

function loadServerEnv(mode: string) {
  const env = loadEnv(mode, envDir, "");

  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function isUiRuntimeModule(id: string) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.startsWith(`${packageUiDir}/src/components/`) ||
    normalizedId === `${packageUiDir}/src/index.ts` ||
    normalizedId === `${packageUiDir}/src/lib/utils.ts` ||
    // NOTE: @base-ui/react, @floating-ui, and tabbable have internal
    // circular imports. When forced into a single chunk, the bundler
    // linearizes the cycle and const bindings get accessed before
    // initialization (TDZ). Let rolldown auto-chunk them instead.
    // See https://github.com/huntabyte/bits-ui/issues/1972
    normalizedId.includes("class-variance-authority") ||
    normalizedId.includes("clsx") ||
    normalizedId.includes("tailwind-merge")
  );
}

function isLiveKitRuntimeModule(id: string) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.startsWith(`${webAppDir}/components/voice/`) ||
    normalizedId.startsWith(`${webAppDir}/lib/livekit/`) ||
    normalizedId.includes("livekit-client") ||
    normalizedId.includes("@livekit/components-react")
  );
}

function isReactRuntimeModule(id: string) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.includes("/node_modules/react/") ||
    normalizedId.includes("/node_modules/react-dom/") ||
    normalizedId.includes("/node_modules/scheduler/")
  );
}

function isTanStackRuntimeModule(id: string) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.includes("/node_modules/@tanstack/react-router") ||
    normalizedId.includes("/node_modules/@tanstack/react-start") ||
    normalizedId.includes("/node_modules/@tanstack/react-query") ||
    normalizedId.includes("/node_modules/@tanstack/router-core") ||
    normalizedId.includes("/node_modules/@tanstack/query-core") ||
    normalizedId.includes("/node_modules/@tanstack/history") ||
    normalizedId.includes("/node_modules/@tanstack/store")
  );
}

export default defineConfig(({ mode }) => {
  loadServerEnv(mode);

  // Conditionally skip tanstackStart in test mode so tests run without
  // needing a generated route tree or SSR context.
  const isTest = process.env.VITEST === "true";
  const shouldCompressAssets =
    mode === "production" && process.env.KHANECT_SKIP_ASSET_COMPRESSION !== "true";
  const shouldUseQuietBuildLogs = process.env.KHANECT_QUIET_BUILD_LOGS === "true";

  return {
    logLevel: shouldUseQuietBuildLogs ? "warn" : "info",
    plugins: [
      ...(isTest
        ? []
        : [
            tanstackStart({
              srcDirectory: "./app",
              spa: {
                enabled: true,
                prerender: {
                  // TanStack Start SPA mode always prerenders a shell. Keep
                  // link crawling off and retry shell generation to absorb
                  // short-lived preview-server startup races in CI.
                  crawlLinks: false,
                  retryCount: 3,
                },
              },
              prerender: {
                enabled: false,
                // Disable additional static page discovery. SPA shell
                // prerendering is configured under spa.prerender above.
                autoStaticPathsDiscovery: false,
                pages: [],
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
      react(
        isTest
          ? {}
          : {
              babel: {
                plugins: [["babel-plugin-react-compiler", { target: "19" }]],
              },
            },
      ),
      ...(shouldCompressAssets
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
      reportCompressedSize: !shouldUseQuietBuildLogs,
      sourcemap: process.env.SOURCEMAP === "true" ? "hidden" : false,
      assetsInlineLimit: 4096,
      emptyOutDir: true,
      rolldownOptions: {
        checks: {
          pluginTimings: false,
        },
        output: {
          codeSplitting: {
            groups: [
              {
                // @base-ui/react + @floating-ui + tabbable have internal
                // circular imports. Force a single dedicated chunk at
                // higher priority than livekit / ui so they cannot claim
                // it. maxSize=0 keeps all base-ui modules in one chunk
                // (otherwise size-based splitting re-introduces the
                // TDZ by separating interdependent modules).
                name: "base-ui",
                test: (id: string) => {
                  const n = normalizeId(id);
                  return (
                    n.includes("@base-ui") || n.includes("@floating-ui") || n.includes("tabbable")
                  );
                },
                priority: 30,
                entriesAware: false,
                minSize: 0,
                maxSize: 0,
              },
              {
                name: "react",
                test: isReactRuntimeModule,
                priority: 25,
                entriesAware: false,
                minSize: 32 * 1024,
                maxSize: 256 * 1024,
              },
              {
                name: "livekit",
                test: isLiveKitRuntimeModule,
                priority: 20,
                entriesAware: true,
                minSize: 32 * 1024,
                maxSize: 256 * 1024,
              },
              {
                name: "tanstack",
                test: isTanStackRuntimeModule,
                priority: 15,
                entriesAware: false,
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
    envDir,
    test: {
      globals: true,
      environment: "happy-dom",
      // --no-webstorage is invalid for worker_threads (ERR_WORKER_INVALID_EXEC_ARGV
      // on Node 24). Use forks so the flag applies to child processes instead.
      // See https://vitest.dev/config/pool and Node worker execArgv restrictions.
      execArgv: ["--no-webstorage"],
      pool: "forks",
      maxWorkers: 4,
      // Hardening: increase timeout for heavy component tests
      testTimeout: 15000,
      hookTimeout: 10000,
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
