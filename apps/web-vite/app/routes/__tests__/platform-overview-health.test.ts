import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("platform overview health card source contract", () => {
  const source = readRouteSource("_platform.platform.lazy.tsx");

  it("renders a Platform Health card instead of fake System Status", () => {
    expect(source).toContain("Platform Health");
    expect(source).toContain("Real-time system indicators");
    // The old fake card had a hardcoded green dot and static text
    expect(source).not.toContain("Platform running normally across all regions");
    expect(source).not.toContain('className="size-2 rounded-full bg-primary"');
    // Real health indicators must be present
    expect(source).toContain("PlatformHealthBadge");
    expect(source).toContain("HealthIndicator");
  });

  it("uses real health indicators from stats", () => {
    expect(source).toContain("stats.inactiveHospitals");
    expect(source).toContain("stats.recentAuditFailures");
    expect(source).toContain("stats.recentAuditDenials");
    expect(source).toContain("stats.recentAuditEvents");
  });

  it("imports health-related lucide icons", () => {
    expect(source).toContain("HeartPulseIcon");
    expect(source).toContain("CircleCheckIcon");
    expect(source).toContain("CircleAlertIcon");
    expect(source).toContain("CircleXIcon");
  });

  it("renders conditional health status badges", () => {
    expect(source).toContain("PlatformHealthBadge");
    expect(source).toContain('variant="destructive"');
    expect(source).toContain('variant="outline"');
    expect(source).toContain('variant="secondary"');
  });

  it("shows contextual attention message when issues exist", () => {
    expect(source).toContain("Attention required");
  });
});
