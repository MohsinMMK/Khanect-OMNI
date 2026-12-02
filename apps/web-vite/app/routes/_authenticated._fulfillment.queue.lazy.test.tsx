import { Suspense, type ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { FulfillmentQueueItem } from "@khanect/data-layer";
import { toastManager } from "@khanect/ui";

const { queueState, mutate } = vi.hoisted(() => ({
  queueState: { items: [] as FulfillmentQueueItem[] },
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

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    useTenantSessionQuery: () => ({ data: { tenantId: "tenant-1" } }),
    fulfillmentQueueQueryOptions: (_runtime: unknown, tenantId: string) => ({
      queryKey: ["fulfillment-queue", tenantId],
      queryFn: async () => ({
        items: queueState.items,
        pageInfo: { hasMore: false, total: queueState.items.length, limit: 100, offset: 0 },
      }),
    }),
    useUpdateQueueItemStatusMutation: () => ({ mutate }),
  };
});

vi.mock("../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

import { Route } from "./_authenticated._fulfillment.queue.lazy";

const minutesAgo = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();

const ITEMS: FulfillmentQueueItem[] = [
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
    source_type: "prescription",
  },
  {
    id: "q-3",
    type: "service",
    patient_name: "Ward C — Bed 3",
    description: "Wheelchair transport",
    status: "completed",
    priority: "routine",
    created_at: minutesAgo(40),
  },
];

function renderQueuePage() {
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

describe("fulfillment queue page", () => {
  beforeEach(() => {
    queueState.items = ITEMS;
    mutate.mockReset();
  });

  it("shows the KPI tiles as coss Cards with a card-description label", async () => {
    renderQueuePage();
    await row("Asha Rao");

    for (const label of ["Total", "Pending", "In Progress", "Completed Today"]) {
      const tile = screen.getAllByText(label).find((el) => el.closest('[data-slot="card"]'));
      expect(tile, label).toHaveAttribute("data-slot", "card-description");
    }
  });

  it("filters by status through a coss ToggleGroup", async () => {
    const user = renderQueuePage();
    await row("Asha Rao");

    const group = screen.getByRole("group", { name: "Filter by status" });
    expect(within(group).getByRole("button", { name: "All 3" })).toHaveAttribute("aria-pressed", "true");

    const completed = within(group).getByRole("button", { name: "Completed 1" });
    await user.click(completed);

    expect(completed).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Ward C — Bed 3/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Asha Rao/ })).toBeNull();
  });

  it("filters by type through a coss ToggleGroup", async () => {
    const user = renderQueuePage();
    await row("Asha Rao");

    const group = screen.getByRole("group", { name: "Filter by type" });
    await user.click(within(group).getByRole("button", { name: "Lab 1" }));

    expect(screen.getByRole("button", { name: /Vikram Shah/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Asha Rao/ })).toBeNull();
  });

  it("filters by the search field", async () => {
    const user = renderQueuePage();
    await row("Asha Rao");

    await user.type(screen.getByPlaceholderText("Search patients, orders…"), "vikram");

    expect(screen.getByRole("button", { name: /Vikram Shah/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Asha Rao/ })).toBeNull();
  });

  it("lists queue items as keyboard-operable coss Frame panels, most urgent first", async () => {
    renderQueuePage();
    const first = await row("Asha Rao");

    expect(first).toHaveAttribute("data-slot", "frame-panel");
    expect(first).toHaveAttribute("tabindex", "0");
    expect(first.closest('[data-slot="frame"]')).not.toBeNull();

    const rows = screen
      .getAllByRole("button")
      .filter((el) => el.getAttribute("data-slot") === "frame-panel")
      .map((el) => el.textContent);
    expect(rows[0]).toContain("Asha Rao");
    expect(rows[1]).toContain("Vikram Shah");
    expect(rows[2]).toContain("Ward C — Bed 3");
  });

  it("opens the item drawer from the keyboard with Enter and with Space", async () => {
    const user = renderQueuePage();
    (await row("Asha Rao")).focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("dialog", { name: "Asha Rao" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    screen.getByRole("button", { name: /Vikram Shah/ }).focus();
    await user.keyboard(" ");
    expect(await screen.findByRole("dialog", { name: "Vikram Shah" })).toBeInTheDocument();
  });

  it("shows item details as a description list and processes a pending order", async () => {
    const user = renderQueuePage();
    await user.click(await row("Asha Rao"));

    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });
    for (const term of ["Type", "Status", "Priority", "Received"]) {
      expect(within(dialog).getByText(term).tagName).toBe("DT");
    }
    expect(within(dialog).getByText("STAT")).toHaveAttribute("data-slot", "badge");

    await user.click(within(dialog).getByRole("button", { name: "Process Order" }));
    expect(mutate).toHaveBeenCalledWith({ id: "q-1", status: "in_progress" }, expect.any(Object));
  });

  it("marks an in-progress item complete", async () => {
    const user = renderQueuePage();
    await user.click(await row("Vikram Shah"));

    const dialog = await screen.findByRole("dialog", { name: "Vikram Shah" });
    await user.click(within(dialog).getByRole("button", { name: "Mark Complete" }));
    expect(mutate).toHaveBeenCalledWith({ id: "q-2", status: "completed" }, expect.any(Object));
  });

  it("shows a coss Empty state when no item matches the filters", async () => {
    const user = renderQueuePage();
    await row("Asha Rao");

    await user.type(screen.getByPlaceholderText("Search patients, orders…"), "no such patient");

    expect(screen.getByText("No items match").closest('[data-slot="empty"]')).not.toBeNull();
  });

  it("shows the real empty state for an empty tenant queue — never demo patients", async () => {
    queueState.items = [];
    renderQueuePage();

    const title = await screen.findByText("Queue is empty", undefined, { timeout: 5000 });
    expect(title.closest('[data-slot="empty"]')).not.toBeNull();
    expect(screen.queryByText("No items match")).toBeNull();
    for (const demoPatient of ["Raza Ahmed Khan", "Omar Sharif", "Fatima Malik"]) {
      expect(screen.queryByText(new RegExp(demoPatient))).toBeNull();
    }
    const group = screen.getByRole("group", { name: "Filter by status" });
    expect(within(group).getByRole("button", { name: "All 0" })).toBeInTheDocument();
  });

  it("toasts a fixed error and keeps the drawer open when a status update fails", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const user = renderQueuePage();
    await user.click(await row("Asha Rao"));
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });
    await user.click(within(dialog).getByRole("button", { name: "Process Order" }));

    const [, callbacks] = mutate.mock.calls[0] as [unknown, { onError: (e: Error) => void }];
    callbacks.onError(new Error("relation fulfillment_queue does not exist"));

    expect(addToast).toHaveBeenCalledWith({
      type: "error",
      title: "Couldn't update the status. Try again.",
    });
    expect(JSON.stringify(addToast.mock.calls)).not.toContain("fulfillment_queue");
    expect(screen.getByRole("dialog", { name: "Asha Rao" })).toBeInTheDocument();
    addToast.mockRestore();
  });

  it("no longer ships demo queue data in the route", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const source = readFileSync(
      resolve(import.meta.dirname, "_authenticated._fulfillment.queue.lazy.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/DEMO_QUEUE|demo-q\d/);
  });
});
