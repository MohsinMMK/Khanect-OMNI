import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * Call-site icon meaning contracts from the Stage 2 (Hugeicons → lucide-react) review:
 * the icon must say what the element next to it says.
 */
const appDir = resolve(import.meta.dirname, "..");
const source = (rel: string) => readFileSync(resolve(appDir, rel), "utf8");

/** Returns the source lines from the first line containing `anchor` through the next `span` lines. */
function near(rel: string, anchor: string, span = 4, before = 0): string {
  const lines = source(rel).split(/\r?\n/);
  const at = lines.findIndex((line) => line.includes(anchor));
  if (at === -1) throw new Error(`anchor "${anchor}" not found in ${rel}`);
  return lines.slice(Math.max(0, at - before), at + span + 1).join("\n");
}

describe("icon meaning at call sites", () => {
  it("ABDM tile shows a check shield only when the patient is linked", () => {
    const tile = near("components/patient/PatientRecordPageContent.tsx", ">ABDM<", 5);

    expect(tile).toMatch(/record\.abdm\.linked \? <ShieldCheckIcon \/> : <ShieldOffIcon \/>/);
  });

  it("operational risk metric uses a risk shield, not a verified one", () => {
    const metric = near("routes/_authenticated._admin.statistics.lazy.tsx", 'label: "Operational risk"', 1);

    expect(metric).toContain("icon: ShieldAlertIcon");
  });

  it("engagement nav group does not reuse the Staff badge", () => {
    const group = near("components/shell/admin-sidebar-config.ts", 'label: "Engagement"', 1);

    expect(group).toContain("icon: HeartHandshakeIcon");
  });

  it("provider Settings quick action uses the settings gear like the sidebar", () => {
    const action = near("routes/_authenticated._provider.provider.lazy.tsx", 'to: "/provider/settings"', 4);

    expect(action).toContain("icon: SettingsIcon");
  });

  it("platform 'Reset to defaults' uses the reset glyph, not a back arrow", () => {
    const button = near("routes/_platform.platform.settings.lazy.tsx", "Reset to defaults", 0, 1);

    expect(button).toContain("<RotateCcwIcon");
  });

  it("ICU RR vital uses a respiration icon, not a status check", () => {
    const vital = near("routes/_authenticated._provider.icu.nurse-station.lazy.tsx", 'label="RR"', 0, 1);

    expect(vital).toContain("<WindIcon");
  });

  it("anonymization 'New Request' uses the create icon, not the approve check", () => {
    const button = near("components/compliance/AnonymizationManager.tsx", "createJob.isPending ?", 4);

    expect(button).toContain("<PlusIcon");
    expect(button).not.toContain("<CircleCheckIcon");
  });

  it("payment ledger 'Immutable audit trail' hint uses a lock, not undo", () => {
    const hint = near("components/billing/PaymentLedgerTable.tsx", "Immutable audit trail", 0, 1);

    expect(hint).toContain("<LockIcon");
  });

  it("integration settings API Key card uses a key icon", () => {
    const card = near("components/settings/IntegrationSettings.tsx", "<CardTitle>API Key</CardTitle>", 0, 1);

    expect(card).toContain("<KeyRoundIcon");
  });

  it("fulfillment Low Stock alerts use a downward trend", () => {
    const alerts = source("routes/_authenticated._fulfillment.alerts.lazy.tsx");

    expect(near("routes/_authenticated._fulfillment.alerts.lazy.tsx", ">Low Stock<", 3)).toContain("<TrendingDownIcon");
    expect(near("routes/_authenticated._fulfillment.alerts.lazy.tsx", '{alert.type === "low_stock" && (', 1)).toContain(
      "<TrendingDownIcon",
    );
    expect(alerts).not.toContain("TrendingUpIcon");
  });

  it("patient filter 'Sort by' label uses the sort arrows used by table sort indicators", () => {
    const label = near("components/patient/PatientFilterSheet.tsx", 'htmlFor="filter-sort"', 1);

    expect(label).toContain("<ArrowUpDownIcon");
  });

  it("staff grid empty state matches the staff page tabs", () => {
    expect(source("components/staff/StaffGrid.tsx")).toContain("<UsersIcon");
    expect(source("components/staff/StaffStatusTabs.tsx")).toContain("<UsersIcon");
  });

  it("dashboard resize handle icon is legible (size-4 in the 20px handle)", () => {
    const handle = near("components/dashboard/DashboardGridItem.tsx", "react-resizable-handle", 1);

    expect(handle).toContain('<MoveDiagonal2Icon className="size-4" />');
  });
});
