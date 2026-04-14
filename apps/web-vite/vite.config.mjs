import { defineConfig, loadEnv } from "vite-plus";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { compression } from "vite-plugin-compression2";
import { visualizer } from "rollup-plugin-visualizer";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const normalizeId = (id) => id.replaceAll("\\", "/");
const packageUiDir = normalizeId(resolve(__dirname, "../../packages/ui"));
const webSrcDir = normalizeId(resolve(__dirname, "./src"));

function isUiRuntimeModule(id) {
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

function isLiveKitRuntimeModule(id) {
  const normalizedId = normalizeId(id);

  return (
    normalizedId.startsWith(`${webSrcDir}/components/voice/`) ||
    normalizedId.startsWith(`${webSrcDir}/lib/livekit/`) ||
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

  return {
    plugins: [
      tanstackStart({
        srcDirectory: "./src",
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
          exclude: [
            /src\/test\//,
            /src\/routeTree\.gen\.ts$/,
            /\.test\.(ts|tsx|js|jsx)$/,
          ],
        },
      }),
      react(),
      ...(mode === "production"
        ? [
            compression({ algorithm: "gzip", threshold: 1024 }),
            compression({ algorithm: "brotliCompress", threshold: 1024 }),
          ]
        : []),
      ...(mode === "analyze"
        ? [visualizer({ open: true, gzipSize: true, brotliSize: true })]
        : []),
    ],
    resolve: {
      extensions: [".mts", ".ts", ".tsx", ".mjs", ".js", ".jsx", ".json"],
      extensionAlias: {
        ".js": [".ts", ".tsx", ".js"],
        ".mjs": [".mts", ".mjs"],
      },
      alias: [
        { find: /^@\/(.*)$/, replacement: `${resolve(__dirname, "./src")}/$1` },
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
      environment: "jsdom",
    },
  };
});
