import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../src/test/utils";
import { AppShell } from "./AppShell";

// Mock the router
vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useRouterState: () => ({
      location: {
        pathname: "/dashboard",
      },
    }),
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
  };
});

// Mock the UI utils
vi.mock("@khanect/ui", () => ({
  cn: (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" "),
}));

// Mock the sidebar components
vi.mock("./AdminSidebar", () => ({
  AdminSidebar: () => <aside data-testid="admin-sidebar">Admin Sidebar</aside>,
}));

vi.mock("./ProviderSidebar", () => ({
  ProviderSidebar: () => <aside data-testid="provider-sidebar">Provider Sidebar</aside>,
}));

vi.mock("./FacilitiesSidebar", () => ({
  FacilitiesSidebar: () => <aside data-testid="facilities-sidebar">Facilities Sidebar</aside>,
}));

vi.mock("./FulfillmentSidebar", () => ({
  FulfillmentSidebar: () => <aside data-testid="fulfillment-sidebar">Fulfillment Sidebar</aside>,
}));

vi.mock("./TopNavBar", () => ({
  TopNavBar: ({ persona }: { persona: string }) => (
    <nav data-testid="top-navbar" data-persona={persona}>
      Top Navbar
    </nav>
  ),
}));

vi.mock("./RightSidebarDrawer", () => ({
  RightSidebarDrawer: ({ persona }: { persona: string }) => (
    <aside data-testid="right-drawer" data-persona={persona}>
      Right Sidebar Drawer
    </aside>
  ),
  RightSidebarDrawerProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="drawer-provider">{children}</div>
  ),
}));

describe("AppShell", () => {
  it("renders with admin persona", () => {
    renderWithProviders(<AppShell persona="admin" />);

    expect(screen.getByTestId("admin-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("top-navbar")).toBeInTheDocument();
    expect(screen.getByTestId("top-navbar")).toHaveAttribute("data-persona", "admin");
    expect(screen.getByTestId("outlet")).toBeInTheDocument();
    expect(screen.getByTestId("right-drawer")).toBeInTheDocument();
  });

  it("renders with provider persona", () => {
    renderWithProviders(<AppShell persona="provider" />);

    expect(screen.getByTestId("provider-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("top-navbar")).toHaveAttribute("data-persona", "provider");
    expect(screen.getByTestId("right-drawer")).toBeInTheDocument();
  });

  it("renders with facilities persona", () => {
    renderWithProviders(<AppShell persona="facilities" />);

    expect(screen.getByTestId("facilities-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("top-navbar")).toHaveAttribute("data-persona", "facilities");
    // Facilities don't have right drawer
    expect(screen.queryByTestId("right-drawer")).not.toBeInTheDocument();
  });

  it("renders with fulfillment persona", () => {
    renderWithProviders(<AppShell persona="fulfillment" />);

    expect(screen.getByTestId("fulfillment-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("top-navbar")).toHaveAttribute("data-persona", "fulfillment");
    // Fulfillment don't have right drawer
    expect(screen.queryByTestId("right-drawer")).not.toBeInTheDocument();
  });

  it("wraps content in drawer provider", () => {
    renderWithProviders(<AppShell persona="admin" />);

    expect(screen.getByTestId("drawer-provider")).toBeInTheDocument();
  });
});
