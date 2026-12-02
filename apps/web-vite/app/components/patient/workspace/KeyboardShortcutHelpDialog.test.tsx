import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { KeyboardShortcutHelpDialog } from "./KeyboardShortcutHelpDialog";

describe("KeyboardShortcutHelpDialog", () => {
  it("puts the shortcut list in DialogPanel (coss DialogPopup has no padding)", () => {
    render(<KeyboardShortcutHelpDialog open onOpenChange={() => {}} />);

    expect(screen.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeInTheDocument();
    const shortcut = screen.getByText("Open command palette");
    expect(shortcut.closest('[data-slot="dialog-panel"]')).not.toBeNull();
  });

  it("shows each key as a coss Kbd", () => {
    render(<KeyboardShortcutHelpDialog open onOpenChange={() => {}} />);

    expect(screen.getByText("Cmd/Ctrl+K")).toHaveAttribute("data-slot", "kbd");
    expect(screen.getByText("Esc")).toHaveAttribute("data-slot", "kbd");
  });
});
