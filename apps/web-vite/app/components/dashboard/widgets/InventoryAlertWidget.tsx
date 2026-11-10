import { ClockIcon, PackageIcon, ShoppingCartIcon, TriangleAlertIcon } from "lucide-react";
import { Button, cn } from "@khanect/ui";
import {
  DashboardCardShell,
  dashboardControlClass,
  dashboardListBodyClass,
} from "../DashboardCardShell";

type Severity = "low-stock" | "expiring-soon" | "reorder-required";

interface InventoryAlert {
  id: string;
  itemName: string;
  currentQty: number;
  threshold: number;
  severity: Severity;
  unit: string;
}

const severityConfig: Record<Severity, { label: string; className: string; icon: typeof PackageIcon }> =
  {
    "reorder-required": {
      label: "Reorder Required",
      className: "text-destructive bg-destructive/10",
      icon: TriangleAlertIcon,
    },
    "expiring-soon": {
      label: "Expiring Soon",
      className: "text-muted-foreground bg-muted",
      icon: ClockIcon,
    },
    "low-stock": {
      label: "Low Stock",
      className: "text-muted-foreground bg-secondary",
      icon: TriangleAlertIcon,
    },
  };

const mockAlerts: InventoryAlert[] = [
  {
    id: "1",
    itemName: "Paracetamol 500mg",
    currentQty: 12,
    threshold: 50,
    severity: "reorder-required",
    unit: "boxes",
  },
  {
    id: "2",
    itemName: "Surgical Masks (N95)",
    currentQty: 8,
    threshold: 30,
    severity: "reorder-required",
    unit: "packs",
  },
  {
    id: "3",
    itemName: "Insulin Glargine",
    currentQty: 5,
    threshold: 20,
    severity: "expiring-soon",
    unit: "vials",
  },
  {
    id: "4",
    itemName: "Amoxicillin 250mg",
    currentQty: 18,
    threshold: 25,
    severity: "low-stock",
    unit: "strips",
  },
  {
    id: "5",
    itemName: "Blood Pressure Cuffs",
    currentQty: 6,
    threshold: 15,
    severity: "low-stock",
    unit: "units",
  },
  {
    id: "6",
    itemName: "IV Saline 500ml",
    currentQty: 22,
    threshold: 40,
    severity: "expiring-soon",
    unit: "bags",
  },
  {
    id: "7",
    itemName: "Disposable Syringes 5ml",
    currentQty: 45,
    threshold: 100,
    severity: "low-stock",
    unit: "packs",
  },
  {
    id: "8",
    itemName: "O-negative Blood",
    currentQty: 2,
    threshold: 10,
    severity: "reorder-required",
    unit: "units",
  },
];

const severityOrder: Severity[] = ["reorder-required", "expiring-soon", "low-stock"];

function sortBySeverity(a: InventoryAlert, b: InventoryAlert): number {
  return severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity);
}

export function InventoryAlertWidget({ href }: { href?: string }) {
  const sortedAlerts = [...mockAlerts].sort(sortBySeverity);

  return (
    <DashboardCardShell title="Inventory Alerts" href={href} contentClassName="p-2">
        <div
          data-slot="dashboard-list-body"
          className={`${dashboardControlClass} ${dashboardListBodyClass} flex flex-col gap-0`}
        >
          {sortedAlerts.map((alert) => {
            const config = severityConfig[alert.severity];
            const Icon = config.icon;
            return (
              <div
                key={alert.id}
                className="flex items-center gap-3 border-b border-border/60 px-1 py-3 last:border-b-0 transition-colors hover:bg-muted/40"
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    config.className,
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1 gap-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate text-muted-foreground">{alert.itemName}</p>
                    <span
                      className={cn(
                        "text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0",
                        config.className,
                      )}
                    >
                      {config.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-muted-foreground">
                      {alert.currentQty} / {alert.threshold} {alert.unit}
                    </p>
                    <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs px-2">
                      <ShoppingCartIcon data-icon="inline-start" />
                      Reorder
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DashboardCardShell>
  );
}
