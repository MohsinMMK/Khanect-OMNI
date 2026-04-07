import { defineConfig, loadEnv } from "vite-plus";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { compression } from "vite-plugin-compression2";
import { visualizer } from "rollup-plugin-visualizer";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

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
        srcDirectory: ".",
        spa: {
          enabled: true,
        },
        client: {
          entry: "./src/client.tsx",
        },
        router: {
          entry: "./src/router.tsx",
          routesDirectory: "./app/routes",
          generatedRouteTree: "./app/routeTree.gen.ts",
          autoCodeSplitting: true,
          routeFileIgnorePattern: "(^|/)(__tests__/.*|.*\\.test\\.(ts|tsx|js|jsx)$|.*\\.js$)",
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
      alias: [
        { find: /^@\/(.*)$/, replacement: `${resolve(__dirname, "./src")}/$1` },
        { find: /^~\/(.*)$/, replacement: `${resolve(__dirname, "./app")}/$1` },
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
          replacement: `${resolve(__dirname, "../../packages/ui")}/$1`,
        },
      ],
    },
    build: {
      target: "esnext",
      cssCodeSplit: true,
      sourcemap: "hidden",
      assetsInlineLimit: 4096,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/")) {
              return "vendor-react";
            }
            if (id.includes("node_modules/@tanstack/")) {
              return "vendor-tanstack";
            }
            if (id.includes("node_modules/@base-ui/")) {
              return "vendor-base-ui";
            }
            if (id.includes("node_modules/recharts") || id.includes("node_modules/d3-")) {
              return "vendor-recharts";
            }
            if (id.includes("node_modules/@phosphor-icons/")) {
              return "vendor-phosphor";
            }
            if (id.includes("node_modules/livekit-client") || id.includes("node_modules/@livekit/")) {
              return "vendor-livekit";
            }
            if (id.includes("node_modules/@supabase/")) {
              return "vendor-supabase";
            }
          },
        },
      },
    },
    server: {
      port: 3000,
    },
    envDir: sharedEnvDir,
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
      "import.meta.env.VITE_SUPABASE_URL_SSR": JSON.stringify(supabaseUrlSSR),
      "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(supabaseAnonKey),
    },
    test: {
      globals: true,
      environment: "jsdom",
    },
  };
});
