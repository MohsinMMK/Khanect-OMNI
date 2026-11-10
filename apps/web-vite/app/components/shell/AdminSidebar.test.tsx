import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import React from "react";

const mockSidebarState = vi.hoisted(() => ({
  value: "expanded" as "expanded" | "collapsed",
}));

// Mock router before importing sidebar
vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => ({
    location: { pathname: "/dashboard" },
  }),
  useNavigate: () => vi.fn(),
  useRouter: () => ({ navigate: vi.fn() }),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to} data-to={to}>
      {children}
    </a>
  ),
}));

// Mock Supabase client to avoid env-dependent initialization
vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { signOut: vi.fn() },
  }),
}));

vi.mock("@khanect/ui", () => ({
  cn: (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" "),
  SidebarProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-provider">{children}</div>
  ),
  Sidebar: ({
    children,
    variant,
    className,
  }: {
    children: React.ReactNode;
    variant?: "sidebar" | "floating" | "inset";
    className?: string;
  }) => (
    <div data-testid="sidebar" data-variant={variant} className={className}>
      {children}
    </div>
  ),
  SidebarHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-header">{children}</div>
  ),
  SidebarContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-content">{children}</div>
  ),
  SidebarFooter: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-footer">{children}</div>
  ),
  SidebarGroup: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <div data-testid="sidebar-group" className={className}>
      {children}
    </div>
  ),
  SidebarGroupContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-group-content">{children}</div>
  ),
  SidebarGroupLabel: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-group-label">{children}</div>
  ),
  SidebarMenu: ({ children }: { children: React.ReactNode }) => (
    <ul data-testid="sidebar-menu">{children}</ul>
  ),
  SidebarMenuItem: ({ children }: { children: React.ReactNode }) => (
    <li data-testid="sidebar-menu-item">{children}</li>
  ),
  SidebarMenuButton: ({
    children,
    isActive,
    render,
    className,
  }: {
    children: React.ReactNode;
    isActive?: boolean;
    render?: React.ReactElement;
    className?: string;
  }) => {
    const content = render ? React.cloneElement(render, {}, children) : children;
    return (
      <button
        data-active={isActive ? "true" : "false"}
        data-testid="sidebar-menu-button"
        className={className}
      >
        {content}
      </button>
    );
  },
  SidebarMenuAction: ({ render }: { render?: React.ReactElement }) => (
    <div data-testid="sidebar-menu-action">{render}</div>
  ),
  SidebarRail: ({ className }: { className?: string }) => (
    <div data-testid="sidebar-rail" className={className} />
  ),
  SidebarSeparator: () => <div data-testid="sidebar-separator" />,
  SidebarTrigger: () => <button data-testid="sidebar-trigger" />,
  SidebarMenuSub: ({ children }: { children: React.ReactNode }) => (
    <ul data-testid="sidebar-menu-sub">{children}</ul>
  ),
  SidebarMenuSubButton: ({
    children,
    isActive,
    render,
  }: {
    children: React.ReactNode;
    isActive?: boolean;
    render?: React.ReactElement;
  }) => {
    const content = render ? React.cloneElement(render, {}, children) : children;
    return (
      <button data-active={isActive ? "true" : "false"} data-testid="sidebar-menu-sub-button">
        {content}
      </button>
    );
  },
  SidebarMenuSubItem: ({ children }: { children: React.ReactNode }) => (
    <li data-testid="sidebar-menu-sub-item">{children}</li>
  ),
  SidebarMenuBadge: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="sidebar-menu-badge">{children}</span>
  ),
  Collapsible: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="collapsible">{children}</div>
  ),
  CollapsibleTrigger: ({ render }: { render: React.ReactElement }) => (
    <div data-testid="collapsible-trigger">{render}</div>
  ),
  CollapsiblePanel: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="collapsible-content">{children}</div>
  ),
  useSidebar: () => ({ state: mockSidebarState.value }),
  Menu: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-menu">{children}</div>
  ),
  MenuTrigger: ({
    render,
    children,
  }: {
    render: React.ReactElement;
    children?: React.ReactNode;
  }) => <div data-testid="dropdown-trigger">{React.cloneElement(render, {}, children)}</div>,
  MenuPopup: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-content">{children}</div>
  ),
  MenuGroup: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-group">{children}</div>
  ),
  MenuItem: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-item">{children}</div>
  ),
  MenuSeparator: () => <div data-testid="dropdown-separator" />,
  Avatar: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="avatar">{children}</div>
  ),
  AvatarFallback: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="avatar-fallback">{children}</span>
  ),
}));

// The palette itself is covered by CommandPalette.test.tsx; here we only assert
// which groups/items AppSidebar feeds it.
vi.mock("../command-palette/CommandPalette", () => ({
  CommandMenuDialog: ({
    open,
    groups,
  }: {
    open: boolean;
    groups: { value: string; label?: string; items: { value: string; label: string }[] }[];
  }) => (
    <div data-testid="command-dialog" data-open={String(open)}>
      {groups.map((group) => (
        <section key={group.value} data-testid="command-group" data-label={group.label ?? ""}>
          {group.items.map((item) => (
            <span key={item.value} data-testid="command-item">
              {item.label}
            </span>
          ))}
        </section>
      ))}
    </div>
  ),
}));

import { AdminSidebar } from "./AdminSidebar";
import { adminSidebarConfig } from "./admin-sidebar-config";

describe("AdminSidebar", () => {
  beforeEach(() => {
    mockSidebarState.value = "expanded";
  });

  it("renders sidebar structure", () => {
    render(<AdminSidebar />);

    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("sidebar-header")).toBeInTheDocument();
    expect(screen.getByTestId("sidebar-content")).toBeInTheDocument();
    expect(screen.getByTestId("sidebar-footer")).toBeInTheDocument();
  });

  it("uses official inset sidebar variant for dashboard-01 chrome", () => {
    render(<AdminSidebar />);

    // Official dashboard-01: AppSidebar variant="inset" drives SidebarInset peer styles.
    expect(screen.getByTestId("sidebar")).toHaveAttribute("data-variant", "inset");
    expect(screen.getByTestId("sidebar")).not.toHaveClass("!border-r-0");
    expect(screen.getByTestId("sidebar-rail")).toHaveClass(
      "after:bg-transparent",
      "hover:after:bg-transparent",
    );
  });

  it("keeps collapsed rail items centered with the standard shadcn icon sizing", () => {
    mockSidebarState.value = "collapsed";

    render(<AdminSidebar />);

    expect(screen.getAllByTestId("sidebar-group")[0]).toHaveClass(
      "group-data-[collapsible=icon]:px-2",
    );
    screen.getAllByTestId("sidebar-menu-button").forEach((button) => {
      expect(button).not.toHaveClass(
        "group-data-[collapsible=icon]:w-full!",
        "group-data-[collapsible=icon]:justify-start",
        "group-data-[collapsible=icon]:pl-1!",
        "group-data-[collapsible=icon]:pr-0!",
      );
    });
  });

  it("renders all navigation groups from config", () => {
    render(<AdminSidebar />);

    const groupLabels = screen.getAllByTestId("sidebar-group-label");
    const labelTexts = groupLabels.map((el) => el.textContent);

    // Only groups with non-empty labels render SidebarGroupLabel
    adminSidebarConfig.groups.forEach((group) => {
      if (group.label) {
        expect(labelTexts).toContain(group.label);
      }
    });
  });

  it("renders all navigation items from config", () => {
    render(<AdminSidebar />);

    const sidebarContent = screen.getByTestId("sidebar-content");
    adminSidebarConfig.groups.forEach((group) => {
      group.items.forEach((item) => {
        if ("type" in item && item.type === "dropdown") {
          // Dropdown parent label
          expect(within(sidebarContent).getAllByText(item.label).length).toBeGreaterThanOrEqual(1);
          // Sub-items
          item.items.forEach((sub) => {
            expect(within(sidebarContent).getAllByText(sub.label).length).toBeGreaterThanOrEqual(1);
          });
        } else {
          // Flat item label
          expect(within(sidebarContent).getAllByText(item.label).length).toBeGreaterThanOrEqual(1);
        }
      });
    });
  });

  it("renders dropdown groups with collapsible structure", () => {
    render(<AdminSidebar />);

    const collapsibles = screen.getAllByTestId("collapsible");
    // Admin has 3 dropdown groups: Engagement, Compliance, AI & Tools
    expect(collapsibles.length).toBe(3);

    // Each dropdown should have a trigger and content
    collapsibles.forEach((collapsible) => {
      expect(within(collapsible).getByTestId("collapsible-trigger")).toBeInTheDocument();
      expect(within(collapsible).getByTestId("collapsible-content")).toBeInTheDocument();
    });
  });

  it("renders sub-items inside dropdowns", () => {
    render(<AdminSidebar />);

    const subItems = screen.getAllByTestId("sidebar-menu-sub-item");
    // Engagement(4) + Compliance(4) + AI & Tools(4) = 12 sub-items
    expect(subItems.length).toBe(12);
  });

  it("renders account info in footer", () => {
    render(<AdminSidebar />);

    const footer = screen.getByTestId("sidebar-footer");
    // Account name/email appear in both the trigger button and dropdown content
    expect(
      within(footer).getAllByText(adminSidebarConfig.account.name).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      within(footer).getAllByText(adminSidebarConfig.account.email).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      within(footer).getAllByText(adminSidebarConfig.account.initialsFallback).length,
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders search trigger", () => {
    render(<AdminSidebar />);

    expect(screen.getByText("Search")).toBeInTheDocument();
  });

  it("renders command palette dialog closed by default", () => {
    render(<AdminSidebar />);

    expect(screen.getByTestId("command-dialog")).toHaveAttribute("data-open", "false");
  });

  it("feeds the command palette every nav route plus persona switches", () => {
    render(<AdminSidebar />);

    const dialog = screen.getByTestId("command-dialog");
    const itemLabels = within(dialog)
      .getAllByTestId("command-item")
      .map((el) => el.textContent);

    adminSidebarConfig.groups.forEach((group) => {
      group.items.forEach((item) => {
        if ("type" in item && item.type === "dropdown") {
          // Dropdown parents are flattened: only their sub-items are commands.
          item.items.forEach((sub) => expect(itemLabels).toContain(sub.label));
        } else {
          expect(itemLabels).toContain(item.label);
        }
      });
    });

    const groups = within(dialog).getAllByTestId("command-group");
    const personaGroup = groups[groups.length - 1];
    expect(personaGroup).toHaveAttribute("data-label", "Personas");
    expect(within(personaGroup).getByText("Switch to Admin")).toBeInTheDocument();
    expect(within(personaGroup).getAllByTestId("command-item")).toHaveLength(5);
  });
});
