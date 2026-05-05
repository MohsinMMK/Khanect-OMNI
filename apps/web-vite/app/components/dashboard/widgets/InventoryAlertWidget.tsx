import { Package, Warning, Clock, ShoppingCart } from "@/components/icons/phosphor";
import { Card, CardContent, CardHeader, CardTitle, Button, cn } from "@khanect/ui";

type Severity = "low-stock" | "expiring-soon" | "reorder-required";

interface InventoryAlert {
  id: string;
  itemName: string;
  currentQty: number;
  threshold: number;
  severity: Severity;
  unit: string;
}

const severityConfig: Record<
  Severity,
  { label: string; className: string; icon: typeof Package }
> = {
  "reorder-required": {
    label: "Reorder Required",
    className: "text-destructive bg-destructive/10",
    icon: Warning,
  },
  "expiring-soon": {
    label: "Expiring Soon",
    className: "text-orange-600 bg-orange-500/10 dark:text-orange-400 dark:bg-orange-500/10",
    icon: Clock,
  },
  "low-stock": {
    label: "Low Stock",
    className: "text-amber-600 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-500/10",
    icon: Warning,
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

export function InventoryAlertWidget() {
  const sortedAlerts = [...mockAlerts].sort(sortBySeverity);

  return (
    <Card className="h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardHeader className="flex flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Inventory Alerts</CardTitle>
        <Package className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card px-4 pb-4 pt-4">
        <div className="flex-1 gap-y-2 overflow-y-auto py-1">
          {sortedAlerts.map((alert) => {
            const config = severityConfig[alert.severity];
            const Icon = config.icon;
            return (
              <div
                key={alert.id}
                className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/50 p-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    config.className,
                  )}
                >
                  <Icon className="size-4" weight="fill" />
                </div>
                <div className="min-w-0 flex-1 gap-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate">{alert.itemName}</p>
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
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 gap-1 text-xs px-2"
                    >
                      <ShoppingCart className="size-3" />
                      Reorder
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
