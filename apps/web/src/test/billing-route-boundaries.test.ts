import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

function readSourceFile(relativePath: string) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("billing route boundaries", () => {
  it("keeps the billing route shell on the server", () => {
    expect(readSourceFile("src/app/(dashboard)/billing/page.tsx")).not.toMatch(/^\s*['"]use client['"]/m);
    expect(readSourceFile("src/features/billing/components/BillingPage.tsx")).not.toMatch(
      /^\s*['"]use client['"]/m,
    );
  });

  it("keeps the interactive billing islands client-side", () => {
    expect(readSourceFile("src/features/billing/components/RevenueDonut.tsx")).toMatch(
      /^\s*['"]use client['"]/m,
    );
    expect(readSourceFile("src/features/billing/components/InvoiceTable.tsx")).toMatch(
      /^\s*['"]use client['"]/m,
    );
  });

  it("lazy-loads the heavy billing islands from the server shell", () => {
    const billingPageSource = readSourceFile("src/features/billing/components/BillingPage.tsx");
    const billingClientIslandsSource = readSourceFile(
      "src/features/billing/components/BillingClientIslands.tsx",
    );

    expect(billingPageSource).toContain("BillingRevenueDonutPanel");
    expect(billingPageSource).toContain("BillingInvoiceTablePanel");
    expect(billingClientIslandsSource).toMatch(/^\s*['\"]use client['\"]/m);
    expect(billingClientIslandsSource).toContain("dynamic(");
    expect(billingClientIslandsSource).toContain("import('./RevenueDonut')");
    expect(billingClientIslandsSource).toContain("import('./InvoiceTable')");
    expect(billingClientIslandsSource).toContain("ssr: false");
  });
});
