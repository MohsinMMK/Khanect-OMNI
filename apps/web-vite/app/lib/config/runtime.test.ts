import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const originalEnv = process.env;
const originalWindow = globalThis.window;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("getRuntimeConfig", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
    delete (globalThis as { window?: Window }).window;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();

    if (originalWindow) {
      globalThis.window = originalWindow;
    } else {
      delete (globalThis as { window?: Window }).window;
    }
  });

  it("reads runtime config from the server environment during SSR", async () => {
    process.env.SUPABASE_URL = "https://supabase.example.co";
    process.env.SUPABASE_ANON_KEY = "anon-key";
    process.env.API_URL = "https://api.example.co";
    process.env.SITE_URL = "https://app.example.co";
    process.env.LIVEKIT_URL = "wss://livekit.example.co";
    process.env.NODE_ENV = "development";

    const fetchSpy = vi.fn(async () => {
      throw new Error("fetch should not run during SSR");
    });
    vi.stubGlobal("fetch", fetchSpy);

    const { getRuntimeConfig } = await import("./runtime");

    await expect(getRuntimeConfig()).resolves.toEqual({
      supabase: {
        url: "https://supabase.example.co",
        anonKey: "anon-key",
      },
      api: {
        url: "https://api.example.co",
      },
      site: {
        url: "https://app.example.co",
      },
      livekit: {
        url: "wss://livekit.example.co",
      },
      environment: "development",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("merges Vite env values into SSR runtime config", () => {
    const source = readFileSync(path.resolve(__dirname, "./runtime.ts"), "utf8");

    expect(source).toContain("buildRuntimeConfigFromViteEnv(process.env)");
    expect(source).toContain("VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL");
    expect(source).toContain("VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY");
  });

  it("supports the documented NEXT_PUBLIC env names during SSR", async () => {
    // Clear higher-priority env vars so NEXT_PUBLIC_* are read
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.VITE_SUPABASE_URL;
    delete process.env.VITE_SUPABASE_ANON_KEY;
    delete process.env.LIVEKIT_URL;
    delete process.env.VITE_LIVEKIT_URL;
    delete process.env.VITE_LIVEKIT_WS_URL;

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://public-supabase.example.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-anon-key";
    process.env.NEXT_PUBLIC_SITE_URL = "https://production.example.co";
    process.env.VITE_LIVEKIT_WS_URL = "wss://livekit.example.co";
    process.env.NODE_ENV = "production";

    const fetchSpy = vi.fn(async () => {
      throw new Error("fetch should not run during SSR");
    });
    vi.stubGlobal("fetch", fetchSpy);

    const { getRuntimeConfig } = await import("./runtime");

    await expect(getRuntimeConfig()).resolves.toEqual({
      supabase: {
        url: "https://public-supabase.example.co",
        anonKey: "public-anon-key",
      },
      api: {
        url: null,
      },
      site: {
        url: "https://production.example.co",
      },
      livekit: {
        url: "wss://livekit.example.co",
      },
      environment: "production",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
