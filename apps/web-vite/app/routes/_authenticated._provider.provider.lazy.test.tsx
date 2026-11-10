import type { AnchorHTMLAttributes, ComponentType } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { render, screen, within } from "@testing-library/react";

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
    Link: ({ children, to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  };
});

vi.mock("@khanect/data-layer", () => ({
  scheduleWindowQueryOptions: () => ({ queryKey: ["schedule"] }),
  tasksListQueryOptions: () => ({ queryKey: ["tasks"] }),
  alertsListQueryOptions: () => ({ queryKey: ["alerts"] }),
  useTenantSessionQuery: () => ({ data: undefined }),
}));

vi.mock("../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

import { useSuspenseQuery } from "@tanstack/react-query";
import { Route } from "./_authenticated._provider.provider.lazy";

const QUERY_DATA: Record<string, unknown> = {
  schedule: { events: [], warning: null },
  tasks: {
    data: [
      { id: "t1", title: "Review labs", status: "completed", priority: "normal" },
      { id: "t2", title: "Sign notes", status: "pending", priority: "normal" },
      { id: "t3", title: "Call patient", status: "completed", priority: "normal" },
      { id: "t4", title: "Discharge summary", status: "pending", priority: "normal" },
    ],
  },
  alerts: {
    data: [
      {
        id: "a1",
        title: "Sepsis risk",
        description: "Lactate rising",
        severity: "urgent",
        createdAt: "2026-11-10T08:00:00.000Z",
      },
      {
        id: "a2",
        title: "Consent expiring",
        description: "Renew consent",
        severity: "high",
        createdAt: "2026-11-10T09:00:00.000Z",
      },
    ],
  },
};

function renderProviderDashboard() {
  vi.mocked(useSuspenseQuery).mockImplementation(((options: { queryKey: string[] }) => ({
    data: QUERY_DATA[options.queryKey[0]],
  })) as unknown as typeof useSuspenseQuery);

  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

describe("provider dashboard shift progress", () => {
  it("draws the progress bar under the 'Tasks completed' label", () => {
    renderProviderDashboard();

    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "50");
    expect(progress).toHaveTextContent("Tasks completed");
    expect(progress).toHaveTextContent("50%");

    // coss Progress renders children INSTEAD of its default track, so the
    // track + indicator must be composed explicitly next to the label row.
    const track = progress.querySelector('[data-slot="progress-track"]');
    expect(track).not.toBeNull();
    expect(track?.querySelector('[data-slot="progress-indicator"]')).not.toBeNull();
  });

  it("names the progressbar with its label", () => {
    renderProviderDashboard();

    expect(screen.getByRole("progressbar", { name: "Tasks completed" })).toBeInTheDocument();
  });

  it.each([
    ["Open", "2"],
    ["Done", "2"],
    ["Urgent", "2"],
  ])("shows the %s task metric as its own coss Card", (label, value) => {
    renderProviderDashboard();

    const metricLabel = screen.getByText(label, { selector: "span" });
    const metric = metricLabel.parentElement;
    expect(metric).toHaveAttribute("data-slot", "card");
    expect(metric).toHaveTextContent(value);
  });
});

describe("provider dashboard on coss parts", () => {
  it("shows the shift summary as panels of one coss Frame", () => {
    renderProviderDashboard();

    const hero = screen.getByText("Provider workbench").closest('[data-slot="frame"]');
    expect(hero).not.toBeNull();
    const panels = hero!.querySelectorAll('[data-slot="frame-panel"]');
    expect(panels).toHaveLength(3);
    expect(panels[0]).toHaveTextContent("Appointments");
    expect(panels[1]).toHaveTextContent("Open tasks");
    expect(panels[1]).toHaveTextContent("2");
    expect(panels[2]).toHaveTextContent("Smart alerts");
    expect(panels[2]).toHaveTextContent("Needs review");
  });

  it.each([
    ["Patients", "/provider/patients"],
    ["Schedule", "/provider/schedule"],
    ["Settings", "/provider/settings"],
  ])("renders the %s quick action as a coss Card link", (label, to) => {
    renderProviderDashboard();

    const link = screen.getByRole("link", { name: new RegExp(`^${label}`) });
    expect(link).toHaveAttribute("data-slot", "card");
    expect(link).toHaveAttribute("href", to);
  });

  it("keeps urgent smart alerts red and gives high alerts the plain coss Alert", async () => {
    const user = (await import("@testing-library/user-event")).default.setup();
    renderProviderDashboard();

    await user.click(screen.getByRole("tab", { name: "Smart alerts" }));

    const alerts = screen.getAllByRole("alert");
    const urgent = alerts.find((alert) => within(alert).queryByText("Sepsis risk"));
    const high = alerts.find((alert) => within(alert).queryByText("Consent expiring"));
    expect(urgent?.className).toContain("border-destructive");
    expect(high?.className).not.toMatch(/bg-muted|border-border\//);
  });

  it("shows empty states as plain coss Empty without a hand-drawn border", () => {
    renderProviderDashboard();

    const empty = screen.getByText("No appointments scheduled").closest('[data-slot="empty"]');
    expect(empty).not.toBeNull();
    expect(empty!.className).not.toMatch(/(^|\s)border(\s|$)/);
  });
});
