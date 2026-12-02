import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

const { layoutState } = vi.hoisted(() => ({
  layoutState: { fetchError: null as string | null, saveError: null as string | null },
}));

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options (and a session context) so the page component renders directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({
      options,
      useRouteContext: () => ({ session: { userId: "user-1" } }),
    })),
  };
});

vi.mock("../lib/server-fns/statistics", () => ({
  statisticsOverviewQueryOptions: { queryKey: ["statistics-overview"], queryFn: async () => null },
}));

vi.mock("../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

vi.mock("../lib/dashboard/useDashboardLayout", () => ({
  useDashboardLayout: () => ({
    layout: { layouts: { lg: [] }, visibleWidgets: [] },
    saveLayout: vi.fn(),
    resetToDefault: vi.fn(),
    fetchError: layoutState.fetchError,
    saveError: layoutState.saveError,
  }),
}));

vi.mock("../components/dashboard/DashboardGrid", () => ({ DashboardGrid: () => null }));
vi.mock("../components/dashboard/EditModeToolbar", () => ({ EditModeToolbar: () => null }));
vi.mock("../components/dashboard/WidgetPicker", () => ({ WidgetPicker: () => null }));

import { Route } from "./_authenticated._admin.dashboard.lazy";

function renderPage() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <Page />
    </QueryClientProvider>,
  );
}

describe("admin dashboard layout status", () => {
  it("shows a layout error as a coss error Alert", () => {
    layoutState.fetchError = "Could not load your dashboard layout.";
    layoutState.saveError = null;
    renderPage();

    const alert = screen.getByTestId("dashboard-layout-error");
    expect(alert).toHaveRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Could not load your dashboard layout.");
  });

  it("renders no alert when the layout loads and saves cleanly", () => {
    layoutState.fetchError = null;
    layoutState.saveError = null;
    renderPage();

    expect(screen.queryByTestId("dashboard-layout-error")).toBeNull();
    expect(screen.getByRole("heading", { name: "Admin Dashboard" })).toBeInTheDocument();
  });
});
