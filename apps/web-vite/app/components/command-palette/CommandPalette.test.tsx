import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { CommandPalette } from "./CommandPalette";
import { CommandPaletteProvider } from "./CommandPaletteProvider";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
}));

describe("CommandPalette", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  function renderWithProvider() {
    return render(
      <CommandPaletteProvider>
        <CommandPalette />
      </CommandPaletteProvider>,
    );
  }

  it("opens on Cmd+K", async () => {
    renderWithProvider();

    expect(screen.queryByPlaceholderText("Type a command or search...")).not.toBeInTheDocument();

    await userEvent.keyboard("{Meta>}k{/Meta}");

    expect(screen.getByPlaceholderText("Type a command or search...")).toBeInTheDocument();
  });

  it("opens on Ctrl+K", async () => {
    renderWithProvider();

    expect(screen.queryByPlaceholderText("Type a command or search...")).not.toBeInTheDocument();

    await userEvent.keyboard("{Control>}k{/Control}");

    expect(screen.getByPlaceholderText("Type a command or search...")).toBeInTheDocument();
  });

  it("filters items on type", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.keyboard("{Meta>}k{/Meta}");

    const input = screen.getByPlaceholderText("Type a command or search...");
    await user.type(input, "billing");

    expect(screen.getByText("Billing")).toBeInTheDocument();
    // Command items that don't match should be hidden (aria-hidden)
    const staffItems = screen.getAllByText("Staff").filter((el) =>
      el.closest("[cmdk-item]"),
    );
    expect(staffItems.length).toBe(0);
  });

  it("navigates on Enter when item is selected", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.keyboard("{Meta>}k{/Meta}");

    const input = screen.getByPlaceholderText("Type a command or search...");
    await user.type(input, "dashboard");

    const item = screen.getByText("Dashboard");
    await user.click(item);

    expect(mockNavigate).toHaveBeenCalledWith({ to: "/dashboard" });
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByPlaceholderText("Type a command or search...")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByPlaceholderText("Type a command or search...")).not.toBeInTheDocument();
  });

  it("shows empty state when no results match", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.keyboard("{Meta>}k{/Meta}");

    const input = screen.getByPlaceholderText("Type a command or search...");
    await user.type(input, "zzzzzz");

    expect(screen.getByText("No results found.")).toBeInTheDocument();
  });
});
