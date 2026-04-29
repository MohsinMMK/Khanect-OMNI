import { describe, it, expect, vi } from "vite-plus/test";
import { screen } from "@testing-library/react";
import type React from "react";
import { renderWithProviders } from "@/test/utils";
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
  SidebarProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-provider">{children}</div>
  ),
  SidebarInset: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-inset">{children}</div>
  ),
  useSidebar: () => ({ toggleSidebar: vi.fn(), isMobile: false }),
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

vi.mock("./RightSidebarDrawer", () => ({
  RightSidebarDrawer: () => (
    <aside data-testid="right-drawer">
      Right Sidebar Drawer
    </aside>
  ),
  RightSidebarDrawerProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="drawer-provider">{children}</div>
  ),
  useRightSidebarDrawer: () => ({
    state: { isOpen: false, panel: "calendar" },
    toggleCalendar: vi.fn(),
    toggleAssistant: vi.fn(),
    openCalendar: vi.fn(),
    openAssistant: vi.fn(),
    closeDrawer: vi.fn(),
  }),
}));

describe("AppShell", () => {
  it("renders with admin persona", () => {
    renderWithProviders(<AppShell persona="admin" />);

    expect(screen.getByTestId("admin-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("outlet")).toBeInTheDocument();
    expect(screen.getByTestId("right-drawer")).toBeInTheDocument();
  });

  it("renders with provider persona", () => {
    renderWithProviders(<AppShell persona="provider" />);

    expect(screen.getByTestId("provider-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("right-drawer")).toBeInTheDocument();
  });

  it("renders with facilities persona", () => {
    renderWithProviders(<AppShell persona="facilities" />);

    expect(screen.getByTestId("facilities-sidebar")).toBeInTheDocument();
    // Facilities don't have right drawer
    expect(screen.queryByTestId("right-drawer")).not.toBeInTheDocument();
  });

  it("renders with fulfillment persona", () => {
    renderWithProviders(<AppShell persona="fulfillment" />);

    expect(screen.getByTestId("fulfillment-sidebar")).toBeInTheDocument();
    // Fulfillment don't have right drawer
    expect(screen.queryByTestId("right-drawer")).not.toBeInTheDocument();
  });

  it("wraps content in drawer provider", () => {
    renderWithProviders(<AppShell persona="admin" />);

    expect(screen.getByTestId("drawer-provider")).toBeInTheDocument();
  });
});
