import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { CommandMenuDialog, CommandPalette, type CommandMenuGroup } from "./CommandPalette";
import { CommandPaletteProvider } from "./CommandPaletteProvider";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
}));


const PLACEHOLDER = "Type a command or search...";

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

  async function openPalette(user: ReturnType<typeof userEvent.setup>) {
    await user.keyboard("{Meta>}k{/Meta}");
    return screen.findByPlaceholderText(PLACEHOLDER);
  }

  it("opens on Cmd+K", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument();

    await openPalette(user);

    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
  });

  it("opens on Ctrl+K", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument();

    await user.keyboard("{Control>}k{/Control}");

    expect(await screen.findByPlaceholderText(PLACEHOLDER)).toBeInTheDocument();
  });

  it("renders every group label with its items and shortcuts", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await openPalette(user);

    for (const label of [
      "Navigate",
      "Actions",
      "Patients",
      "Staff",
      "Engagement",
      "Compliance",
      "AI & Tools",
    ]) {
      expect(screen.getByRole("group", { name: label })).toBeInTheDocument();
    }
    const dashboard = screen.getByRole("option", { name: /Dashboard/ });
    expect(dashboard).toHaveTextContent("G");
    expect(dashboard).toHaveTextContent("D");
    expect(screen.getByRole("option", { name: /API Docs/ })).toBeInTheDocument();
  });

  it("filters items on type", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const input = await openPalette(user);
    await user.type(input, "billing");

    expect(screen.getByRole("option", { name: /Billing/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /^Staff/ })).not.toBeInTheDocument();
    // Groups without a match are dropped entirely.
    expect(screen.queryByRole("group", { name: "Compliance" })).not.toBeInTheDocument();
  });

  it("navigates when an item is clicked", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const input = await openPalette(user);
    await user.type(input, "dashboard");
    await user.click(screen.getByRole("option", { name: /Dashboard/ }));

    expect(mockNavigate).toHaveBeenCalledWith({ to: "/dashboard" });
    await waitFor(() =>
      expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument(),
    );
  });

  it("navigates on Enter for the highlighted item", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const input = await openPalette(user);
    await user.type(input, "audit");
    await user.keyboard("{Enter}");

    expect(mockNavigate).toHaveBeenCalledWith({ to: "/compliance/audit-logs" });
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await openPalette(user);

    await user.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument(),
    );
  });

  it("shows empty state when no results match", async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const input = await openPalette(user);
    await user.type(input, "zzzzzz");

    expect(screen.getByText("No results found.")).toBeInTheDocument();
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });
});

describe("CommandMenuDialog", () => {
  it("renders unlabeled groups without a heading and calls onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const groups: CommandMenuGroup[] = [
      { value: "unlabeled", items: [{ value: "a", label: "Alpha", onSelect }] },
      {
        value: "labeled",
        label: "Second",
        items: [{ value: "b", label: "Beta", shortcut: "⌘B", onSelect: vi.fn() }],
      },
    ];

    render(<CommandMenuDialog open onOpenChange={vi.fn()} groups={groups} />);

    expect(await screen.findByRole("group", { name: "Second" })).toBeInTheDocument();
    const dialog = screen.getByRole("dialog");
    expect(dialog.querySelectorAll('[data-slot="command-group"]')).toHaveLength(2);
    expect(dialog.querySelectorAll('[data-slot="command-group-label"]')).toHaveLength(1);
    expect(screen.getByRole("option", { name: /Beta/ })).toHaveTextContent("⌘B");

    await user.click(screen.getByRole("option", { name: "Alpha" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("uses a custom placeholder", async () => {
    render(
      <CommandMenuDialog open onOpenChange={vi.fn()} groups={[]} placeholder="Jump to..." />,
    );

    expect(await screen.findByPlaceholderText("Jump to...")).toBeInTheDocument();
  });
});
