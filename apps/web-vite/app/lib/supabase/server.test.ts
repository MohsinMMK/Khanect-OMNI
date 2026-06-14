import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

const mockCreateServerClient = vi.fn();
const mockCreateClient = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: (...args: unknown[]) => mockCreateClient(...args),
}));

import { createSupabaseServiceClient } from "./server";

const testDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(testDir, "../../../../..");

describe("createSupabaseServiceClient", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    import.meta.env.VITE_SUPABASE_URL = "https://supabase.example.test";
    import.meta.env.VITE_SUPABASE_ANON_KEY = "anon-key";
    import.meta.env.VITE_SUPABASE_URL_SSR = "";
    mockCreateClient.mockReturnValue({ from: vi.fn() });
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("creates the server-only service role client from process.env", () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";

    const client = createSupabaseServiceClient();

    expect(client).toEqual({ from: expect.any(Function) });
    expect(mockCreateClient).toHaveBeenCalledWith(
      "https://supabase.example.test",
      "service-role-key",
      expect.objectContaining({
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }),
    );
  });

  it("throws a safe server-only configuration error when the service key is missing", () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    expect(() => createSupabaseServiceClient()).toThrow(
      "Supabase service role configuration missing",
    );
    expect(mockCreateClient).not.toHaveBeenCalled();
  });
});

describe("web server env loading", () => {
  it("loads unprefixed server-only env values in Vite config without a public service key", () => {
    const viteConfig = readFileSync(resolve(repoRoot, "apps/web-vite/vite.config.ts"), "utf8");
    const runtimeConfig = readFileSync(resolve(repoRoot, "apps/web-vite/app/routes/api.config.ts"), "utf8");

    expect(viteConfig).toContain("loadEnv");
    expect(viteConfig).toContain("process.env[key]");
    expect(`${viteConfig}\n${runtimeConfig}`).not.toContain("VITE_SUPABASE_SERVICE_ROLE_KEY");
  });

  it("configures SPA shell prerender retries under the documented spa.prerender option", () => {
    const viteConfig = readFileSync(resolve(repoRoot, "apps/web-vite/vite.config.ts"), "utf8");

    expect(viteConfig).toMatch(/spa:\s*{\s*enabled:\s*true,\s*prerender:\s*{/s);
    expect(viteConfig).toContain("retryCount: 3");
    expect(viteConfig).toContain("crawlLinks: false");
  });
});
