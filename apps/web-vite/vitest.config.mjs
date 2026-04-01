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

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      "~": resolve(__dirname, "./app"),
      "@khanect/data-layer": resolve(__dirname, "../../packages/data-layer/src/index.ts"),
    },
  },
  test: {
    globals: true,
    environment: "happy-dom",
    pool: "threads",
    include: ["app/**/*.test.ts", "app/**/*.test.tsx", "src/**/*.test.ts", "src/**/*.test.tsx"],
    exclude: ["node_modules", "dist", ".vinxi", "build"],
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["src/**/*.{ts,tsx}", "app/**/*.{ts,tsx}"],
      exclude: [
        "src/test/**",
        "src/**/*.d.ts",
        "src/routeTree.gen.ts",
        "app/routeTree.gen.ts",
        "**/*.test.{ts,tsx}",
        "node_modules/**",
      ],
    },
  },
});
