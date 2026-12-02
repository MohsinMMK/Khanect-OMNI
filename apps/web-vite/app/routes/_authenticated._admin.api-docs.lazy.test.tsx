import type { ComponentType } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

import { Route } from "./_authenticated._admin.api-docs.lazy";

function renderPage() {
  // After setup: userEvent installs its own clipboard stub on navigator.
  const user = userEvent.setup();
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  render(<Page />);
  return { user, writeText };
}

describe("API docs page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the auth header and base URL as read-only coss fields in a Frame", () => {
    renderPage();

    const header = screen.getByLabelText("Authorization header");
    expect(header).toHaveAttribute("readonly");
    expect(header).toHaveValue("Authorization: Bearer <your-jwt-token>");
    const baseUrl = screen.getByLabelText("Base URL");
    expect(baseUrl).toHaveAttribute("readonly");
    expect(baseUrl).toHaveValue("https://api.khanect.com/v1");
    expect(baseUrl.closest("[data-slot=frame]")).not.toBeNull();
  });

  it("copies the base URL", async () => {
    const { user, writeText } = renderPage();

    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(writeText).toHaveBeenCalledWith("https://api.khanect.com/v1");
  });

  it("lists every endpoint in a coss card table", () => {
    renderPage();

    const table = screen.getByRole("table");
    expect(table.closest("[data-slot=table-container]")).toHaveAttribute("data-variant", "card");
    expect(table.closest("[data-slot=card-frame]")).not.toBeNull();
    expect(within(table).getAllByRole("columnheader").map((th) => th.textContent)).toEqual([
      "Method",
      "Path",
      "Description",
      "Actions",
    ]);
    // 12 endpoints plus the header row.
    expect(within(table).getAllByRole("row")).toHaveLength(13);
    const firstRow = within(table).getAllByRole("row")[1];
    expect(within(firstRow).getByText("GET")).toHaveAttribute("data-slot", "badge");
    expect(firstRow).toHaveTextContent("/patients");
    expect(firstRow).toHaveTextContent("List all patients");
  });

  it("copies an endpoint path from its row", async () => {
    const { user, writeText } = renderPage();

    const row = screen.getByRole("row", { name: /Create referral/ });
    await user.click(within(row).getByRole("button", { name: "Copy path" }));

    expect(writeText).toHaveBeenCalledWith("/referrals");
  });

  it("filters endpoints and shows an empty state when nothing matches", async () => {
    const { user } = renderPage();
    const search = screen.getByPlaceholderText("Search endpoints...");

    await user.type(search, "invoices");
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(2);

    await user.clear(search);
    await user.type(search, "nothing-here");
    await waitFor(() => expect(screen.queryByRole("table")).toBeNull());
    const message = screen.getByText('No endpoints match "nothing-here".');
    expect(message.closest("[data-slot=empty]")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(13);
  });
});
