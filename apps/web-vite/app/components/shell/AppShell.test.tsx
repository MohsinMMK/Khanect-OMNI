import { beforeEach, describe, it, expect, vi } from "vite-plus/test";
import { screen } from "@testing-library/react";
import type React from "react";
import { renderWithProviders } from "@/test/utils";
import { AppShell } from "./AppShell";

const router = vi.hoisted(() => ({ pathname: "/dashboard" }));

// Mock the router hooks/components that AppShell and TopNav depend on
vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    useRouterState: () => ({
      location: { pathname: router.pathname },
      matches: [{ routeId: "/_authenticated/_admin/dashboard" }],
    }),
    Link: ({
      children,
      ...props
    }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { children: React.ReactNode }) => (
      <a {...props}>{children}</a>
    ),
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
  };
});

// Mock the UI utils
vi.mock("@khanect/ui", () => ({
  cn: (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" "),
}));

vi.mock("@khanect/ui/components/sidebar", () => ({
  SidebarProvider: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <div data-testid="sidebar-provider" className={className}>
      {children}
    </div>
  ),
  SidebarInset: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <div data-testid="sidebar-inset" className={className}>
      {children}
    </div>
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

vi.mock("./PlatformSidebar", () => ({
  PlatformSidebar: () => <aside data-testid="platform-sidebar">Platform Sidebar</aside>,
}));

vi.mock("./RightSidebarDrawer", () => ({
  RightSidebarDrawer: () => <aside data-testid="right-drawer">Right Sidebar Drawer</aside>,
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

// AppShell only provides the palette state; AppSidebar renders the palette.
vi.mock("@/components/command-palette", () => ({
  CommandPaletteProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/components/shortcuts", () => ({
  ShortcutsHelp: () => null,
}));


vi.mock("@/components/notifications", () => ({
  NotificationCenter: () => <button data-testid="notification-center">Notifications</button>,
}));

describe("AppShell", () => {
  beforeEach(() => {
    router.pathname = "/dashboard";
  });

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
    expect(screen.queryByTestId("right-drawer")).not.toBeInTheDocument();
  });

  it("renders with fulfillment persona", () => {
    renderWithProviders(<AppShell persona="fulfillment" />);

    expect(screen.getByTestId("fulfillment-sidebar")).toBeInTheDocument();
    expect(screen.queryByTestId("right-drawer")).not.toBeInTheDocument();
  });

  it("wraps content in drawer provider", () => {
    renderWithProviders(<AppShell persona="admin" />);

    expect(screen.getByTestId("drawer-provider")).toBeInTheDocument();
  });

  it("uses official inset chrome: sidebar outer frame + plain SidebarInset", () => {
    renderWithProviders(<AppShell persona="admin" />);

    // Outer frame is --sidebar (official inset wrapper).
    expect(screen.getByTestId("sidebar-provider")).toHaveClass("bg-sidebar");
    expect(screen.getByTestId("sidebar-inset")).toHaveClass("min-h-0", "overflow-hidden");
    // Custom non-official canvas treatments must stay off.
    expect(screen.getByTestId("sidebar-inset")).not.toHaveClass("md:rounded-4xl");
    expect(screen.getByTestId("sidebar-inset")).not.toHaveClass("app-main-canvas-shadow");
    expect(screen.getByTestId("sidebar-inset")).not.toHaveClass("md:shadow-xl");
  });

  /** The scrolling column under the header that holds the routed page. */
  const contentColumn = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('[class*="@container/main"]')!;

  it.each(["/dashboard", "/tasks", "/facilities/map"])(
    "keeps %s a fill-height route that does not scroll",
    (pathname) => {
      router.pathname = pathname;
      const { container } = renderWithProviders(<AppShell persona="admin" />);
      expect(contentColumn(container)).toHaveClass("overflow-hidden");
      expect(contentColumn(container)).not.toHaveClass("overflow-y-auto");
    },
  );

  describe("unknown persona guard", () => {
    // AppShell logs the misconfiguration; keep the test output quiet.
    const silenceConsoleError = () => vi.spyOn(console, "error").mockImplementation(() => {});
    const unknownPersona = "ghost" as unknown as React.ComponentProps<typeof AppShell>["persona"];

    it("shows a configuration error for an unknown persona", () => {
      const consoleError = silenceConsoleError();
      renderWithProviders(<AppShell persona={unknownPersona} />);

      expect(screen.getByText("Configuration Error")).toBeInTheDocument();
      expect(screen.getByText("Unknown persona: ghost")).toBeInTheDocument();
      expect(screen.queryByTestId("outlet")).not.toBeInTheDocument();
      consoleError.mockRestore();
    });

    it("runs the same hooks on every render, so switching to and from it never breaks", () => {
      const consoleError = silenceConsoleError();
      const { rerender } = renderWithProviders(<AppShell persona={unknownPersona} />);

      // Before the fix the hooks sat after the guard: this rerender threw
      // "Rendered more hooks than during the previous render".
      expect(() => rerender(<AppShell persona="admin" />)).not.toThrow();
      expect(screen.getByTestId("admin-sidebar")).toBeInTheDocument();

      expect(() => rerender(<AppShell persona={unknownPersona} />)).not.toThrow();
      expect(screen.getByText("Configuration Error")).toBeInTheDocument();

      expect(() => rerender(<AppShell persona="provider" />)).not.toThrow();
      expect(screen.getByTestId("provider-sidebar")).toBeInTheDocument();

      const hookErrors = consoleError.mock.calls.filter((args) =>
        args.some((arg) => typeof arg === "string" && /hooks|Hooks/.test(arg)),
      );
      expect(hookErrors).toEqual([]);
      consoleError.mockRestore();
    });
  });

  it.each(["/schedule", "/provider/schedule"])(
    "lets %s scroll, so the calendar below the header and stats stays reachable",
    (pathname) => {
      router.pathname = pathname;
      const { container } = renderWithProviders(<AppShell persona="admin" />);
      expect(contentColumn(container)).toHaveClass("overflow-y-auto");
      expect(contentColumn(container)).not.toHaveClass("overflow-hidden");
      expect(screen.getByTestId("outlet").parentElement).not.toHaveClass("overflow-hidden");
    },
  );
});
