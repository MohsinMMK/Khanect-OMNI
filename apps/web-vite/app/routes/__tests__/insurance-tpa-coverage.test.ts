import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../..");

function readRepoFile(...segments: string[]) {
  return readFileSync(path.resolve(repoRoot, ...segments), "utf8");
}

describe("insurance TPA frontend coverage", () => {
  it("bridges supported TPA read endpoints through TanStack server functions", () => {
    const source = readRepoFile("apps/web-vite/app/lib/server-fns/insurance-tpa.ts");

    for (const endpoint of [
      "/inpatient/insurance-tpa-preauth",
      "/inpatient/insurance-tpa-claims",
      "/inpatient/insurance-tpa-settlements",
      "/inpatient/insurance-tpa-reconciliation",
    ]) {
      expect(source).toContain(endpoint);
    }

    expect(source).toContain("createServerFn");
    expect(source).toContain("createAuthorizationMiddleware");
    expect(source).toContain('action: "insurance_tpa.read"');
    expect(source).toContain("encoreFetch");
    expect(source).not.toContain("localhost:");
  });

  it("replaces Insurance/TPA placeholder routes with data-backed worklists", () => {
    const routeFiles = [
      "apps/web-vite/app/routes/_authenticated._provider.insurance-tpa.preauth.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.insurance-tpa.claims.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.insurance-tpa.settlements.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.insurance-tpa.reconciliation.lazy.tsx",
    ];

    for (const routeFile of routeFiles) {
      const source = readRepoFile(routeFile);
      expect(source).toContain("InsuranceTPAWorklist");
      expect(source).toContain("useQuery");
      expect(source).not.toContain("// @ts-nocheck");
      expect(source).not.toContain("mt-2\">");
    }
  });
});
