import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../..");

function readRepoFile(...segments: string[]) {
  return readFileSync(path.resolve(repoRoot, ...segments), "utf8");
}

describe("backend/frontend coverage audit", () => {
  it("documents supported workflows with frontend coverage or an explicit deferral", () => {
    const matrix = readRepoFile("docs/40-plans/backend-frontend-coverage.md");

    for (const workflow of [
      "Patient administration",
      "Appointments and schedule",
      "Insurance / TPA",
      "Bed and facilities turnover",
      "Ward requisitions and inventory",
      "Audit, consent, and compliance",
      "Network oversight",
      "Provider clinical workspace",
      "ABDM readiness",
      "Specialty inpatient modules",
    ]) {
      expect(matrix).toContain(workflow);
    }

    for (const status of ["ready", "partial", "backend-only", "frontend-only", "defer"]) {
      expect(matrix).toContain(`\`${status}\``);
    }

    expect(matrix).toContain("Every public website claim must map to `ready` or `partial`.");
    expect(matrix).toContain("Do not expose every backend endpoint just because it exists.");
  });

  it("keeps public website claims aligned to ready or partial workflows", () => {
    const matrix = readRepoFile("docs/40-plans/backend-frontend-coverage.md");
    const publicWebsite = readRepoFile("apps/web-vite/app/components/landing/WebsitePages.tsx");

    for (const claimedTerm of [
      "claims pre-auth",
      "bed turnover",
      "ward requisitions",
      "audit logs",
      "consents",
      "Network occupancy",
      "Provider workspace",
    ]) {
      expect(publicWebsite).toContain(claimedTerm);
      expect(matrix).toMatch(
        new RegExp(`${escapeRegExp(claimedTerm)}[\\s\\S]*\`(?:ready|partial)\``),
      );
    }

    expect(publicWebsite).not.toContain("live ABDM");
    expect(publicWebsite).not.toContain("deployed ABDM");
  });

  it("ships an inventory script for regenerating the matrix from source", () => {
    const script = readRepoFile("scripts/audit/backend-frontend-coverage.mjs");

    expect(script).toContain("encore:api");
    expect(script).toContain("createFileRoute");
    expect(script).toContain("createServerFn");
    expect(script).toContain("backend_endpoints");
    expect(script).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
  });
});

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
