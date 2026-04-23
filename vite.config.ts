import { defineConfig } from "vite-plus";
import { resolve } from "node:path";

export default defineConfig({
  run: {
    cache: true,
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "apps/web-vite/app"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    setupFiles: ["./tests/setup.ts"],
  },
});
