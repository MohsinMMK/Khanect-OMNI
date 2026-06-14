import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../..");

function readRepoFile(...segments: string[]) {
  return readFileSync(path.resolve(repoRoot, ...segments), "utf8");
}

describe("platform operations frontend coverage", () => {
  it("bridges supported tenant platform endpoints through TanStack server functions", () => {
    const source = readRepoFile("apps/web-vite/app/lib/server-fns/platform-operations.ts");

    for (const endpoint of [
      "/inpatient/platform-service-health",
      "/inpatient/platform-audit-logs",
      "/inpatient/platform-api-gateways",
      "/inpatient/platform-feature-flags",
      "/inpatient/platform-webhooks",
      "/inpatient/platform-rate-limits",
    ]) {
      expect(source).toContain(endpoint);
    }

    expect(source).toContain("createServerFn");
    expect(source).toContain("createAuthorizationMiddleware");
    expect(source).toContain('action: "platform.read"');
    expect(source).toContain("encoreFetch");
    expect(source).toContain("sanitizeWebhooks");
    expect(source).not.toContain("localhost:");
  });

  it("does not return webhook secrets to browser routes", () => {
    const source = readRepoFile("apps/web-vite/app/lib/server-fns/platform-operations.ts");
    const routeSource = readRepoFile(
      "apps/web-vite/app/routes/_authenticated._provider.platform.webhooks.lazy.tsx",
    );

    expect(source).toContain("secret?: string");
    expect(source).toContain("const { secret: _secret");
    expect(routeSource).not.toContain("secret");
  });

  it("replaces provider platform placeholders with data-backed worklists", () => {
    const routeFiles = [
      "apps/web-vite/app/routes/_authenticated._provider.platform.service-health.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.platform.audit-logs.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.platform.api-gateways.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.platform.feature-flags.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.platform.webhooks.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.platform.rate-limits.lazy.tsx",
    ];

    for (const routeFile of routeFiles) {
      const source = readRepoFile(routeFile);
      expect(source).toContain("PlatformOperationsWorklist");
      expect(source).toContain("useQuery");
      expect(source).not.toContain("// @ts-nocheck");
    }
  });
});
