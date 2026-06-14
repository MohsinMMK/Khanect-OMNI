import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("runtime config route source contract", () => {
  it("passes Vite env values to the runtime config builder", () => {
    const source = readFileSync(path.resolve(__dirname, "../api.config.ts"), "utf8");

    expect(source).toContain("buildRuntimeConfigFromEnv({");
    expect(source).toContain("VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL");
    expect(source).toContain("VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY");
  });
});
