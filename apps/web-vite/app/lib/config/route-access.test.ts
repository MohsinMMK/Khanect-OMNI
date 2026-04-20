import { describe, expect, it } from "vite-plus/test";
import { canRenderWithoutRuntimeConfig, hasRequiredRuntimeConfig } from "./route-access";

describe("route-access runtime gating", () => {
  it("treats auth routes as renderable without runtime config", () => {
    expect(canRenderWithoutRuntimeConfig("/login")).toBe(true);
    expect(canRenderWithoutRuntimeConfig("/signup")).toBe(true);
    expect(canRenderWithoutRuntimeConfig("/unauthorized")).toBe(true);
    expect(canRenderWithoutRuntimeConfig("/consent/123")).toBe(true);
  });

  it("keeps protected routes blocked without runtime config", () => {
    expect(canRenderWithoutRuntimeConfig("/dashboard")).toBe(false);
    expect(canRenderWithoutRuntimeConfig("/platform")).toBe(false);
    expect(canRenderWithoutRuntimeConfig("/patients")).toBe(false);
  });

  it("requires both Supabase URL and anon key", () => {
    expect(
      hasRequiredRuntimeConfig({
        supabase: { url: "https://db.example.co", anonKey: "anon-key" },
        api: { url: null },
        site: { url: null },
        livekit: { url: null },
        environment: "development",
      }),
    ).toBe(true);

    expect(
      hasRequiredRuntimeConfig({
        supabase: { url: "https://db.example.co", anonKey: "" },
        api: { url: null },
        site: { url: null },
        livekit: { url: null },
        environment: "development",
      }),
    ).toBe(false);
  });
});
