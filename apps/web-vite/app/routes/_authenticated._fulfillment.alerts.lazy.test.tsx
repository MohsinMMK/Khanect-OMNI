import { Suspense, type ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { FulfillmentAlert, InventoryItem } from "@khanect/data-layer";
import { toastManager } from "@khanect/ui";

const { alertsState, mutate } = vi.hoisted(() => ({
  alertsState: { alerts: [] as FulfillmentAlert[], inventory: [] as InventoryItem[] },
  mutate: vi.fn(),
}));

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

const pageInfo = { hasMore: false, total: 0, limit: 100, offset: 0 };

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    useTenantSessionQuery: () => ({ data: { tenantId: "tenant-1" } }),
    fulfillmentAlertsQueryOptions: (_runtime: unknown, tenantId: string) => ({
      queryKey: ["fulfillment-alerts", tenantId],
      queryFn: async () => ({ items: alertsState.alerts, pageInfo }),
    }),
    fulfillmentInventoryQueryOptions: (_runtime: unknown, tenantId: string) => ({
      queryKey: ["fulfillment-inventory", tenantId],
      queryFn: async () => ({ items: alertsState.inventory, pageInfo }),
    }),
    useAcknowledgeAlertMutation: () => ({ mutate }),
  };
});

vi.mock("../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

vi.mock("../components/fulfillment/AdjustStockDialog", () => ({
  AdjustStockDialog: ({ open, item }: { open: boolean; item: InventoryItem | null }) =>
    open ? <div data-testid="adjust-stock-dialog">{item?.name}</div> : null,
}));

import { Route } from "./_authenticated._fulfillment.alerts.lazy";

const GAUZE: InventoryItem = {
  id: "inv-1",
  name: "Sterile gauze",
  category: "Consumables",
  quantity: 4,
  min_quantity: 20,
  unit: "packs",
};

const ALERTS: FulfillmentAlert[] = [
  { id: "low-inv-1", title: "Sterile gauze below reorder point", type: "low_stock", created_at: "2026-11-01T10:00:00Z", resolved: false },
  { id: "exp-inv-2", title: "Saline expiring", type: "expiring_soon", created_at: "2026-11-02T10:00:00Z", resolved: false },
  { id: "exp-inv-3", title: "Amoxicillin expired", type: "expired", created_at: "2026-11-03T10:00:00Z", resolved: false },
];

function renderAlertsPage() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <Page />
      </Suspense>
    </QueryClientProvider>,
  );
  return user;
}

describe("fulfillment alerts page", () => {
  beforeEach(() => {
    alertsState.alerts = ALERTS;
    alertsState.inventory = [GAUZE];
    mutate.mockReset();
  });

  it.each([
    ["Low Stock", "Below reorder point"],
    ["Expiring Soon", "Within 30 days"],
    ["Expired", "Past expiry date"],
  ])("shows the %s count as a coss Card header with its hint in the footer", async (label, hint) => {
    renderAlertsPage();
    await screen.findByText("Sterile gauze below reorder point", undefined, { timeout: 5000 });

    const description = screen
      .getAllByText(label)
      .find((el) => el.getAttribute("data-slot") === "card-description");
    expect(description, label).toBeDefined();
    const card = description?.closest('[data-slot="card"]') as HTMLElement;
    expect(within(card).getByText("1")).toHaveAttribute("data-slot", "card-title");
    expect(within(card).getByText(hint)).toHaveAttribute("data-slot", "card-footer");
  });

  it("lists every alert as a coss Frame panel under an All Alerts heading", async () => {
    renderAlertsPage();
    await screen.findByText("Sterile gauze below reorder point", undefined, { timeout: 5000 });

    const heading = screen.getByRole("heading", { level: 2, name: "All Alerts" });
    const frame = heading.closest('[data-slot="frame"]') as HTMLElement;
    expect(frame).not.toBeNull();

    for (const alert of ALERTS) {
      expect(within(frame).getByText(alert.title).closest('[data-slot="frame-panel"]')).not.toBeNull();
    }
  });

  it("acknowledges an alert", async () => {
    const user = renderAlertsPage();
    const title = await screen.findByText("Amoxicillin expired", undefined, { timeout: 5000 });
    const panel = title.closest('[data-slot="frame-panel"]') as HTMLElement;

    await user.click(within(panel).getByRole("button", { name: "Acknowledge" }));
    expect(mutate).toHaveBeenCalledWith({ id: "exp-inv-3", status: "acknowledged" }, expect.any(Object));
  });

  it("opens Adjust stock for the alert's inventory item", async () => {
    const user = renderAlertsPage();
    const title = await screen.findByText("Sterile gauze below reorder point", undefined, { timeout: 5000 });
    const panel = title.closest('[data-slot="frame-panel"]') as HTMLElement;

    await user.click(within(panel).getByRole("button", { name: "Adjust stock" }));
    expect(screen.getByTestId("adjust-stock-dialog")).toHaveTextContent("Sterile gauze");
  });

  it("shows a coss Empty state when there are no alerts", async () => {
    alertsState.alerts = [];
    renderAlertsPage();

    const title = await screen.findByText("All Clear", undefined, { timeout: 5000 });
    expect(title.closest('[data-slot="empty"]')).not.toBeNull();
  });

  it.each([
    ["success", "onSuccess", { type: "success", title: "Alert acknowledged" }],
    ["failure", "onError", { type: "error", title: "Couldn't acknowledge the alert. Try again." }],
  ] as const)("toasts the acknowledge %s", async (_label, callback, toast) => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const user = renderAlertsPage();
    const title = await screen.findByText("Amoxicillin expired", undefined, { timeout: 5000 });
    const panel = title.closest('[data-slot="frame-panel"]') as HTMLElement;
    await user.click(within(panel).getByRole("button", { name: "Acknowledge" }));

    const [, callbacks] = mutate.mock.calls[0] as [unknown, Record<string, (e?: Error) => void>];
    callbacks[callback](new Error("permission denied for table fulfillment_alerts"));

    expect(addToast).toHaveBeenCalledWith(toast);
    expect(JSON.stringify(addToast.mock.calls)).not.toContain("permission denied");
    addToast.mockRestore();
  });
});
