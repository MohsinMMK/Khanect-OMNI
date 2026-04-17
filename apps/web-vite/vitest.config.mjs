/**
 * Vitest config for web-vite.
 *
 * Uses a minimal Vite config without the tanstackStart router plugin
 * so that tests can run without needing a running router context.
 * The @khanect/data-layer alias points directly to source so no build step is needed.
 */

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load env vars from root .env.local so server-only tests that create
// Supabase clients do not fail due to missing configuration.
const rootEnv = loadEnv("", resolve(__dirname, "../.."), "VITE_");
for (const [key, value] of Object.entries(rootEnv)) {
  if (!process.env[key]) process.env[key] = value;
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      "@khanect/data-layer": resolve(__dirname, "../../packages/data-layer/src/index.ts"),
    },
  },
  test: {
    globals: true,
    environment: "happy-dom",
    execArgv: ["--no-webstorage"],
    pool: "threads",
    singleThread: false,
    maxWorkers: 4,
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    exclude: ["node_modules", "dist", ".vinxi", "build"],
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/test/**",
        "src/**/*.d.ts",
        "src/routeTree.gen.ts",
        "**/*.test.{ts,tsx}",
        "node_modules/**",
      ],
    },
  },
});
