import type { ComponentType } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
    useRouterState: () => ({ location: { pathname: "/facilities" } }),
    Outlet: () => <div data-testid="outlet" />,
  };
});
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  // No backend jobs: the page falls back to its demo jobs.
  return { ...actual, useSuspenseQuery: () => ({ data: { jobs: [], warning: "Showing demo jobs" } }) };
});
vi.mock("../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

import { Route } from "./_authenticated._facilities.facilities.lazy";

function renderPage() {
  const user = userEvent.setup();
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  render(<Page />);
  return user;
}

function statCard(label: string) {
  const description = screen.getByText(label, { selector: "[data-slot=card-description]" });
  return description.closest("[data-slot=card]") as HTMLElement;
}

describe("facilities jobs page", () => {
  it("shows the job counts in coss stat cards, red only for overdue", () => {
    renderPage();

    expect(within(statCard("Total Jobs")).getByText("8")).toHaveAttribute("data-slot", "card-title");
    const overdue = within(statCard("Overdue")).getByText("1");
    expect(overdue.className).toContain("text-destructive");
    expect(within(statCard("In Progress")).getByText("2").className).not.toContain("destructive");
    expect(within(statCard("Done")).getByText("2").className).not.toContain("destructive");
  });

  it("filters by status with a coss ToggleGroup and clears with a coss Button", async () => {
    const user = renderPage();

    const filters = screen.getByRole("group", { name: "Filter jobs by status" });
    expect(filters).toHaveAttribute("data-slot", "toggle-group");
    const all = within(filters).getByRole("button", { name: /^All/ });
    expect(all).toHaveAttribute("aria-pressed", "true");

    const overdueCount = within(within(filters).getByRole("button", { name: /^Overdue/ })).getByText("1");
    expect(overdueCount).toHaveAttribute("data-slot", "badge");
    // The filter counts were never red; only the job badges carry overdue red.
    expect(overdueCount.className).not.toContain("destructive");

    await user.click(within(filters).getByRole("button", { name: /^Overdue/ }));
    expect(within(filters).getByRole("button", { name: /^Overdue/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Boiler Room Pressure Check")).toBeInTheDocument();
    expect(screen.queryByText("Lobby Floor Polishing")).toBeNull();

    const clear = screen.getByRole("button", { name: "Clear" });
    expect(clear).toHaveAttribute("data-slot", "button");
    await user.click(clear);
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Lobby Floor Polishing")).toBeInTheDocument();
  });

  it("keeps the active filter when its toggle is pressed again", async () => {
    const user = renderPage();

    const filters = screen.getByRole("group", { name: "Filter jobs by status" });
    await user.click(within(filters).getByRole("button", { name: /^Pending/ }));
    await user.click(within(filters).getByRole("button", { name: /^Pending/ }));
    expect(within(filters).getByRole("button", { name: /^Pending/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("groups jobs under collapsible coss Button triggers without uppercase micro-labels", async () => {
    const user = renderPage();

    const trigger = screen.getByRole("button", { name: /Urgent & Overdue/ });
    // CollapsibleTrigger rendered as a ghost coss Button: the trigger keeps its own data-slot.
    expect(trigger).toHaveAttribute("data-slot", "collapsible-trigger");
    expect(trigger.className).toContain("hover:bg-accent");
    expect(within(trigger).getByText("Urgent & Overdue").className).not.toMatch(/uppercase|tracking-/);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    // The status filter also has a "Completed" toggle; the section trigger is the one with aria-expanded.
    const completed = screen
      .getAllByRole("button", { name: /Completed/ })
      .find((button) => button.hasAttribute("aria-expanded")) as HTMLElement;
    expect(completed).toHaveAttribute("aria-expanded", "false");
    await user.click(completed);
    expect(completed).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("HVAC Filter Replacement — Ward 3")).toBeInTheDocument();
  });

  it("shows statuses and priorities as coss Badges, red only for overdue and urgent", () => {
    renderPage();

    const boiler = screen.getByText("Boiler Room Pressure Check").closest("[data-slot=card]") as HTMLElement;
    for (const label of ["Overdue", "Urgent"]) {
      const badge = within(boiler).getByText(label);
      expect(badge).toHaveAttribute("data-slot", "badge");
      expect(badge).toHaveClass("bg-destructive");
    }

    const security = screen.getByText("Security Patrol — Main Building Block C").closest("[data-slot=card]") as HTMLElement;
    for (const label of ["Pending", "Medium"]) {
      const badge = within(security).getByText(label);
      expect(badge).toHaveAttribute("data-slot", "badge");
      expect(badge.className).not.toMatch(/destructive|success|warning|info|\/10/);
    }
    expect(security.className).not.toMatch(/ring-/);
  });

  it("opens the job drawer with a coss Progress for the job's stage", async () => {
    const user = renderPage();

    const exitLights = screen.getByText("Emergency Exit Lights — Block B Floor 2 & 3").closest("[data-slot=card]") as HTMLElement;
    await user.click(within(exitLights).getByRole("button", { name: "Details" }));

    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByText("Emergency Exit Lights — Block B Floor 2 & 3")).toBeInTheDocument();
    const progress = within(drawer).getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "50");
    expect(within(drawer).getByText("Progress").className).not.toMatch(/uppercase|tracking-/);
  });

  it("shows the coss Empty state when the search matches nothing", async () => {
    const user = renderPage();

    await user.type(screen.getByPlaceholderText("Search jobs…"), "zzz");
    const title = screen.getByText("No jobs found");
    expect(title.closest("[data-slot=empty]")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Lobby Floor Polishing")).toBeInTheDocument();
  });
});
