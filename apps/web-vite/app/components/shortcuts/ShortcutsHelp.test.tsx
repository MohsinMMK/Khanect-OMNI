import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { ShortcutsHelp } from "./ShortcutsHelp";

describe("ShortcutsHelp", () => {
  it("puts the search and the shortcut list in DialogPanel (coss DialogPopup has no padding)", () => {
    render(<ShortcutsHelp open onOpenChange={() => {}} />);

    const search = screen.getByPlaceholderText("Search shortcuts...");
    expect(search.closest('[data-slot="dialog-panel"]')).not.toBeNull();
    expect(
      screen.getByText("Command Palette").closest('[data-slot="dialog-panel"]'),
    ).not.toBeNull();
  });

  it("filters shortcuts and shows an empty message when nothing matches", async () => {
    const user = userEvent.setup();
    render(<ShortcutsHelp open onOpenChange={() => {}} />);

    await user.type(screen.getByPlaceholderText("Search shortcuts..."), "palette");
    expect(screen.getByText("Command Palette")).toBeInTheDocument();
    expect(screen.queryByText("Close dialogs")).not.toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText("Search shortcuts..."));
    await user.type(screen.getByPlaceholderText("Search shortcuts..."), "zzz");
    expect(screen.getByText("No shortcuts match your search.")).toBeInTheDocument();
  });
});
