import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../..");

function readRepoFile(...segments: string[]) {
  return readFileSync(path.resolve(repoRoot, ...segments), "utf8");
}

describe("supply-chain frontend coverage", () => {
  it("bridges supported supply-chain read endpoints through TanStack server functions", () => {
    const source = readRepoFile("apps/web-vite/app/lib/server-fns/supply-chain.ts");

    for (const endpoint of [
      "/inpatient/supply-chain/inventory",
      "/inpatient/supply-chain/purchase-requisitions",
      "/inpatient/supply-chain/reorder-rules",
      "/inpatient/supply-chain/vendors",
    ]) {
      expect(source).toContain(endpoint);
    }

    expect(source).toContain("createServerFn");
    expect(source).toContain("createAuthorizationMiddleware");
    expect(source).toContain('action: "supply_chain.read"');
    expect(source).toContain("encoreFetch");
    expect(source).not.toContain("localhost:");
  });

  it("replaces provider supply-chain placeholders with data-backed worklists", () => {
    const routeFiles = [
      "apps/web-vite/app/routes/_authenticated._provider.supply-chain.inventory.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.supply-chain.purchase.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.supply-chain.reorder.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.supply-chain.vendors.lazy.tsx",
    ];

    for (const routeFile of routeFiles) {
      const source = readRepoFile(routeFile);
      expect(source).toContain("SupplyChainWorklist");
      expect(source).toContain("useQuery");
      expect(source).not.toContain("Supply chain management.");
    }
  });
});
