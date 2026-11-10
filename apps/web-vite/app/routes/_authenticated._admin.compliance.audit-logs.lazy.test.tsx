import type { ComponentType } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

import { Route } from "./_authenticated._admin.compliance.audit-logs.lazy";

function renderPage() {
  const user = userEvent.setup();
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  render(<Page />);
  return user;
}

function rowFor(text: string) {
  return screen.getByRole("row", { name: new RegExp(text) });
}

describe("audit logs page", () => {
  it("renders the entries in a coss card table titled with the entry count", () => {
    renderPage();

    const table = screen.getByRole("table");
    expect(table.closest("[data-slot=table-container]")).toHaveAttribute("data-variant", "card");
    const frame = table.closest("[data-slot=card-frame]");
    expect(frame).not.toBeNull();
    expect(within(frame as HTMLElement).getByText("10 entries")).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(11);
  });

  it("shows actions as coss Badges, keeping red only for deletes", () => {
    renderPage();

    const deleteBadge = within(rowFor("Draft Report #R-3301")).getByText("delete");
    expect(deleteBadge).toHaveAttribute("data-slot", "badge");
    expect(deleteBadge.className).toContain("text-destructive");

    for (const [resource, action] of [
      ["Staff Account #S-4412", "create"],
      ["Medication Chart #M-8821", "update"],
      ["Bed Board #B-1205", "view"],
    ]) {
      const badge = within(rowFor(resource)).getByText(action);
      expect(badge).toHaveAttribute("data-slot", "badge");
      expect(badge.className).not.toContain("destructive");
      expect(badge.className).not.toMatch(/\b(success|warning|info)\b/);
    }
  });

  it("puts the filters in a coss Card and filters by search text", async () => {
    const user = renderPage();

    const search = screen.getByPlaceholderText("Search by user or resource...");
    expect(search.closest("[data-slot=card]")).not.toBeNull();
    await user.type(search, "Priya");

    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(3);
    expect(screen.getByText("2 entries")).toBeInTheDocument();
  });

  it("shows a coss Empty state with a clear action when nothing matches", async () => {
    const user = renderPage();

    await user.type(screen.getByPlaceholderText("Search by user or resource..."), "zzz-no-match");

    expect(screen.queryByRole("table")).toBeNull();
    const message = screen.getByText("No audit entries match the current filters.");
    expect(message.closest("[data-slot=empty]")).not.toBeNull();
    expect(screen.getByText("0 entries")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(11);
    expect(screen.queryByRole("button", { name: "Reset" })).toBeNull();
  });

  it("resets every filter from the filter card", async () => {
    const user = renderPage();

    await user.type(screen.getByPlaceholderText("Search by user or resource..."), "Nurse");
    expect(screen.getByText("3 entries")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset" }));

    expect(screen.getByPlaceholderText("Search by user or resource...")).toHaveValue("");
    expect(screen.getByText("10 entries")).toBeInTheDocument();
  });
});
