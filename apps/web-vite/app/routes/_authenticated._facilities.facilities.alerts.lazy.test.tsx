import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const query = vi.hoisted(() => ({ data: { alerts: [] as unknown[], warning: undefined as string | undefined } }));

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })) };
});
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return { ...actual, useSuspenseQuery: () => ({ data: query.data }) };
});
vi.mock("../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

import { Route } from "./_authenticated._facilities.facilities.alerts.lazy";

function renderPage() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  render(<Page />);
}

const alert = (id: string, title: string, severity: string, resolved = false) => ({
  id,
  title,
  severity,
  resolved,
  created_at: "2026-11-10T08:00:00.000Z",
});

describe("facilities alerts page", () => {
  beforeEach(() => {
    query.data = { alerts: [], warning: undefined };
  });

  it("shows active alerts as coss Alerts, red only for critical", () => {
    query.data.alerts = [
      alert("1", "Boiler pressure high", "critical"),
      alert("2", "Lift 3 slow", "warning"),
      alert("3", "Drill scheduled", "info"),
    ];
    renderPage();

    const critical = screen.getByText("Boiler pressure high").closest("[data-slot=alert]") as HTMLElement;
    expect(critical).not.toBeNull();
    expect(critical.className).toContain("destructive");
    expect(screen.getByText("critical")).toHaveAttribute("data-slot", "badge");

    for (const title of ["Lift 3 slow", "Drill scheduled"]) {
      const item = screen.getByText(title).closest("[data-slot=alert]") as HTMLElement;
      expect(item).not.toBeNull();
      expect(item.className).not.toMatch(/destructive|success|warning|info\//);
    }
    expect(screen.getByText("Active Alerts (3)")).toBeInTheDocument();
  });

  it("lists resolved alerts with a Resolved badge", () => {
    query.data.alerts = [alert("4", "Leak fixed", "warning", true)];
    renderPage();

    expect(screen.getByText("Leak fixed").closest("[data-slot=alert]")).not.toBeNull();
    expect(screen.getByText("Resolved")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Resolved (1)")).toBeInTheDocument();
  });

  it("shows the coss Empty state when there are no alerts", () => {
    renderPage();

    expect(screen.getByText("All Clear").closest("[data-slot=empty]")).not.toBeNull();
    expect(screen.getByText("No active alerts at the moment.")).toBeInTheDocument();
  });

  it("shows the data warning", () => {
    query.data.warning = "Showing cached alerts";
    renderPage();

    expect(screen.getByText("Showing cached alerts").closest("[data-slot=alert]")).not.toBeNull();
  });
});
