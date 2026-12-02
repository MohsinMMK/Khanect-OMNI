import type { AnchorHTMLAttributes, ComponentType } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PlatformActivityItem, PlatformOverviewStats } from "../lib/server-fns/platform";

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return { ...actual, useSuspenseQuery: vi.fn() };
});

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
    useRouterState: () => ({ location: { pathname: "/platform" } }),
    Outlet: () => null,
    Link: ({ children, to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  };
});

vi.mock("../lib/server-fns/platform", () => ({
  platformOverviewQueryOptions: { queryKey: ["platform", "overview"] },
  recentPlatformActivityQueryOptions: { queryKey: ["platform", "activity"] },
}));

vi.mock("../components/tables/platform-hospitals-table", () => ({
  PlatformHospitalsTable: () => <div data-testid="hospitals-table" />,
}));

import { useSuspenseQuery } from "@tanstack/react-query";
import { Route } from "./_platform.platform.lazy";

const HEALTHY_STATS: PlatformOverviewStats = {
  totalHospitals: 6,
  activeHospitals: 6,
  totalUsers: 120,
  newThisMonth: 1,
  inactiveHospitals: 0,
  recentAuditFailures: 0,
  recentAuditDenials: 0,
  recentAuditEvents: 42,
};

const ACTIVITY: PlatformActivityItem[] = [
  {
    id: "e1",
    action: "update",
    resource: "tenants",
    resourceId: null,
    outcome: "success",
    actorName: "Asha Rao",
    actorRole: "super_admin",
    hospitalName: "Apollo Jubilee",
    createdAt: new Date().toISOString(),
  },
  {
    id: "e2",
    action: "delete",
    resource: "profiles",
    resourceId: null,
    outcome: "denied",
    actorName: "Ravi K",
    actorRole: "admin",
    hospitalName: "Care Banjara",
    createdAt: new Date().toISOString(),
  },
];

function renderOverview(stats: PlatformOverviewStats = HEALTHY_STATS) {
  vi.mocked(useSuspenseQuery).mockImplementation(((options: { queryKey: string[] }) => ({
    data: options.queryKey[1] === "overview" ? stats : { items: ACTIVITY },
  })) as unknown as typeof useSuspenseQuery);

  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

describe("platform overview on coss parts", () => {
  it("lists recent activity as panels of a coss Frame list", () => {
    renderOverview();

    const list = screen.getByRole("list", { name: "Recent activity" });
    expect(list).toHaveAttribute("data-slot", "frame");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    for (const item of items) expect(item).toHaveAttribute("data-slot", "frame-panel");
    expect(items[0]).toHaveTextContent("update");
    expect(items[0]).toHaveTextContent("Apollo Jubilee");
    expect(items[0]).toHaveTextContent("just now");
  });

  it("shows a coss Empty with a clear action when the filter matches nothing", async () => {
    const user = userEvent.setup();
    renderOverview();

    await user.click(screen.getByRole("button", { name: "failure" }));

    const empty = screen
      .getByText("No activity matches the selected filter.")
      .closest('[data-slot="empty"]');
    expect(empty).not.toBeNull();
    expect(screen.queryByRole("list", { name: "Recent activity" })).toBeNull();

    await user.click(within(empty as HTMLElement).getByRole("button", { name: "Clear filter" }));

    expect(within(screen.getByRole("list", { name: "Recent activity" })).getAllByRole("listitem")).toHaveLength(2);
  });

  it("filters recent activity by outcome", async () => {
    const user = userEvent.setup();
    renderOverview();

    await user.click(screen.getByRole("button", { name: "denied" }));

    const items = within(screen.getByRole("list", { name: "Recent activity" })).getAllByRole(
      "listitem",
    );
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent("Care Banjara");
  });

  it("summarises platform health in a coss Alert", () => {
    renderOverview();

    const summary = screen.getByText("All systems operational").closest('[data-slot="alert"]');
    expect(summary).not.toBeNull();
  });

  it("flags attention in the health Alert when indicators are raised", () => {
    renderOverview({ ...HEALTHY_STATS, recentAuditFailures: 2 });

    const summary = screen
      .getByText("Attention required — review indicators above")
      .closest('[data-slot="alert"]');
    expect(summary).not.toBeNull();
    expect(screen.getByText("Critical")).toHaveAttribute("data-slot", "badge");
  });

  it.each([
    ["View Hospitals", "/platform/hospitals"],
    ["View Users", "/platform/users"],
  ])("renders the %s quick action as a coss Button link", (name, to) => {
    renderOverview();

    const link = screen.getByRole("link", { name: new RegExp(`^${name}`) });
    expect(link).toHaveAttribute("data-slot", "button");
    expect(link).toHaveAttribute("href", to);
  });
});
