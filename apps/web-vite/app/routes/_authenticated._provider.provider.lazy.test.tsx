import type { AnchorHTMLAttributes, ComponentType } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { render, screen } from "@testing-library/react";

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
    Link: ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...props}>{children}</a>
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
  alerts: { data: [] },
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
    ["Urgent", "0"],
  ])("shows the %s task metric as its own coss Card", (label, value) => {
    renderProviderDashboard();

    const metricLabel = screen.getByText(label, { selector: "span" });
    const metric = metricLabel.parentElement;
    expect(metric).toHaveAttribute("data-slot", "card");
    expect(metric).toHaveTextContent(value);
  });
});
