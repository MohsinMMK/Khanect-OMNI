import { Suspense, type ComponentType, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { FulfillmentBoardResult } from "@khanect/data-layer";

const { boardState } = vi.hoisted(() => ({
  boardState: { board: null as unknown as FulfillmentBoardResult },
}));

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
    useRouterState: () => ({ location: { pathname: "/fulfillment" } }),
    Outlet: () => null,
    Link: ({ to, children, ...props }: { to: string; children?: ReactNode }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  };
});

vi.mock("../lib/server-fns/fulfillment", () => ({
  fulfillmentBoardQueryOptions: {
    queryKey: ["fulfillment-board"],
    queryFn: async () => boardState.board,
  },
}));

import { Route } from "./_authenticated._fulfillment.fulfillment.lazy";

const minutesAgo = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();

const BOARD: FulfillmentBoardResult = {
  stats: { queue_count: 3, alert_count: 2, completed_today: 4 },
  recent_queue: [
    {
      id: "q-1",
      type: "pharmacy",
      patient_name: "Asha Rao",
      description: "Paracetamol 500mg × 10",
      status: "pending",
      priority: "stat",
      created_at: minutesAgo(5),
    },
    {
      id: "q-2",
      type: "lab",
      patient_name: "Vikram Shah",
      description: "CBC with differential",
      status: "in_progress",
      priority: "urgent",
      created_at: minutesAgo(15),
    },
  ],
  recent_alerts: [
    {
      id: "a-1",
      title: "Insulin — Urgent ICU Order",
      type: "urgent_order",
      created_at: minutesAgo(8),
      resolved: false,
    },
    {
      id: "a-2",
      title: "Gauze — Low Stock",
      type: "low_stock",
      created_at: minutesAgo(20),
      resolved: false,
    },
  ],
};

function renderBoard() {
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

// Generous timeout: the first render resolves a Suspense query, which is slow on a loaded runner.
const row = (name: string) =>
  screen.findByRole("button", { name: new RegExp(name) }, { timeout: 5000 });

describe("fulfillment board page", () => {
  beforeEach(() => {
    boardState.board = BOARD;
  });

  it("renders each KPI tile as a coss Card that is itself the link", async () => {
    renderBoard();

    const pending = await screen.findByRole("link", { name: /Pending Queue/ }, { timeout: 5000 });
    expect(pending).toHaveAttribute("data-slot", "card");
    expect(pending).toHaveAttribute("href", "/queue");
    expect(screen.getByRole("link", { name: /Active Alerts/ })).toHaveAttribute("href", "/alerts");
    expect(screen.getByRole("link", { name: /Completed Today/ })).toHaveAttribute(
      "href",
      "/fulfillment/schedule",
    );
  });

  it("keeps the active-alert count red while alerts are open", async () => {
    renderBoard();

    const alerts = await screen.findByRole("link", { name: /Active Alerts/ }, { timeout: 5000 });
    expect(within(alerts).getByText("2")).toHaveClass("text-destructive");
  });

  it("filters the recent queue by type through a coss ToggleGroup", async () => {
    const user = renderBoard();
    await row("Asha Rao");

    const group = screen.getByRole("group", { name: "Filter by type" });
    expect(within(group).getByRole("button", { name: "All 2" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(group).getByRole("button", { name: "Lab 1" }));
    expect(screen.getByRole("button", { name: /Vikram Shah/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Asha Rao/ })).toBeNull();

    await user.click(within(group).getByRole("button", { name: "Service 0" }));
    expect(screen.getByText("No Service items").closest('[data-slot="empty"]')).not.toBeNull();
  });

  it("shows the queue and alert panels as coss Frames with a footer link", async () => {
    renderBoard();
    await row("Asha Rao");

    const queuePanel = screen.getByText("Recent Queue Items").closest('[data-slot="frame"]');
    expect(queuePanel).not.toBeNull();
    expect(within(queuePanel as HTMLElement).getByRole("link", { name: "View all queue" })).toHaveAttribute(
      "href",
      "/queue",
    );

    const alertPanel = screen.getByText("Active Alerts", { selector: '[data-slot="frame-panel-title"]' })
      .closest('[data-slot="frame"]') as HTMLElement;
    expect(within(alertPanel).getByText("Gauze — Low Stock").closest('[data-slot="frame-panel"]')).not.toBeNull();
    expect(within(alertPanel).getByRole("link", { name: "View all alerts" })).toHaveAttribute("href", "/alerts");
  });

  it("opens a queue item from the keyboard with Enter and with Space", async () => {
    const user = renderBoard();
    const first = await row("Asha Rao");
    expect(first).toHaveAttribute("data-slot", "frame-panel");

    first.focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("dialog", { name: "Asha Rao" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    screen.getByRole("button", { name: /Vikram Shah/ }).focus();
    await user.keyboard(" ");
    const dialog = await screen.findByRole("dialog", { name: "Vikram Shah" });
    for (const term of ["Type", "Status", "Priority", "Received"]) {
      expect(within(dialog).getByText(term).tagName).toBe("DT");
    }
    expect(within(dialog).getByRole("button", { name: "Mark Complete" })).toBeInTheDocument();
  });

  it("falls back to the demo board when the backend board is empty", async () => {
    boardState.board = {
      stats: { queue_count: 0, alert_count: 0, completed_today: 0 },
      recent_queue: [],
      recent_alerts: [],
    };
    renderBoard();

    expect(await row("Raza Ahmed Khan")).toBeInTheDocument();
  });
});
