import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

function readServerFnSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server-fns", filename), "utf8");
}

describe("platform overview recent activity source contract", () => {
  it("route imports recent activity query options", () => {
    const source = readRouteSource("_platform.platform.lazy.tsx");
    expect(source).toContain("recentPlatformActivityQueryOptions");
    expect(source).toContain("PlatformActivityItem");
  });

  it("route renders a Recent Activity card", () => {
    const source = readRouteSource("_platform.platform.lazy.tsx");
    expect(source).toContain("Recent Activity");
    expect(source).toContain("Platform-wide audit trail");
    expect(source).toContain("Last 10 events");
  });

  it("route has activity icon helper for common actions", () => {
    const source = readRouteSource("_platform.platform.lazy.tsx");
    expect(source).toContain("ActivityIcon");
    expect(source).toContain('case "view"');
    expect(source).toContain('case "create"');
    expect(source).toContain('case "update"');
    expect(source).toContain('case "delete"');
    expect(source).toContain('case "login"');
  });

  it("route formats time ago for activity timestamps", () => {
    const source = readRouteSource("_platform.platform.lazy.tsx");
    expect(source).toContain("formatTimeAgo");
    expect(source).toContain("just now");
    expect(source).toContain("ago");
  });

  it("route shows outcome dots with semantic colors", () => {
    const source = readRouteSource("_platform.platform.lazy.tsx");
    expect(source).toContain("ActivityOutcomeDot");
    expect(source).toContain('outcome === "success"');
    expect(source).toContain("bg-success");
    expect(source).toContain("bg-warning");
    expect(source).toContain("bg-destructive");
  });

  it("server function exports recent activity types and query options", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain("PlatformActivityItem");
    expect(source).toContain("PlatformActivityListResult");
    expect(source).toContain("getRecentPlatformActivityServerFn");
    expect(source).toContain("recentPlatformActivityQueryOptions");
  });

  it("server function queries audit_logs with limit 10", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain('.from("audit_logs")');
    expect(source).toContain(".limit(10)");
    expect(source).toContain('order("created_at", { ascending: false })');
  });

  it("server function joins profiles and tenants for names", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain('.from("profiles")');
    expect(source).toContain('.from("tenants")');
    expect(source).toContain("actorMap");
    expect(source).toContain("hospitalMap");
  });
});
