import { defineConfig, loadEnv } from "vite-plus";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const sharedEnvDir = resolve(__dirname, "../..");
  const sharedEnv = loadEnv(mode, sharedEnvDir, "");
  const supabaseUrl = sharedEnv.VITE_SUPABASE_URL ?? sharedEnv.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    sharedEnv.VITE_SUPABASE_ANON_KEY ?? sharedEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
        server: {
          // Enable Nitro server routes for API endpoints
          scanDirs: ["./server"],
        },
      }),
      react(),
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
    server: {
      port: 3000,
    },
    envDir: sharedEnvDir,
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
      "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(supabaseAnonKey),
    },
    test: {
      globals: true,
      environment: "jsdom",
    },
  };
});
