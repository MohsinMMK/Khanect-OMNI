import { describe, expect, it } from "vite-plus/test";
import { buildSignupMetadata, getInitialSelectedTenant } from "./signup";

const tenantA = { id: "tenant-a", name: "Alpha Health", slug: "alpha-health" };
const tenantB = { id: "tenant-b", name: "Beta Health", slug: "beta-health" };

describe("getInitialSelectedTenant", () => {
  it("returns null when no signup tenants are available", () => {
    expect(getInitialSelectedTenant([])).toBeNull();
  });

  it("auto-selects the only available signup tenant", () => {
    expect(getInitialSelectedTenant([tenantA])).toEqual(tenantA);
  });

  it("requires an explicit choice when multiple signup tenants are available", () => {
    expect(getInitialSelectedTenant([tenantA, tenantB])).toBeNull();
  });
});

describe("buildSignupMetadata", () => {
  it("builds public signup metadata without a client-controlled role", () => {
    expect(
      buildSignupMetadata({
        fullName: "Patient Zero",
        tenantId: tenantA.id,
      }),
    ).toEqual({
      full_name: "Patient Zero",
      tenant_id: tenantA.id,
    });
  });
});
