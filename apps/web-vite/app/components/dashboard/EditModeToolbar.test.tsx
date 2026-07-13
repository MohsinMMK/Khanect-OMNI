import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

import {
  DONE_EDITING_LABEL,
  EDIT_LAYOUT_LABEL,
  EditModeToolbar,
  RESET_LAYOUT_LABEL,
} from "./EditModeToolbar";

function renderToolbar(
  overrides: Partial<{
    isEditing: boolean;
    onToggleEdit: () => void;
    onReset: () => void;
    onOpenPicker: () => void;
  }> = {},
) {
  const props = {
    isEditing: false,
    onToggleEdit: vi.fn(),
    onReset: vi.fn(),
    onOpenPicker: vi.fn(),
    ...overrides,
  };
  const result = render(<EditModeToolbar {...props} />);
  return { ...result, props };
}

/** Base UI tooltip popup uses data-slot, not always role="tooltip". */
async function findOpenTooltipContent(expectedText: string) {
  return waitFor(
    () => {
      const nodes = document.querySelectorAll("[data-slot='tooltip-content']");
      const match = [...nodes].find(
        (n) =>
          n.getAttribute("data-open") != null &&
          (n.textContent || "").replace(/\s+/g, " ").includes(expectedText),
      );
      expect(match).toBeTruthy();
      return match as HTMLElement;
    },
    { timeout: 2000 },
  );
}

describe("EditModeToolbar", () => {
  it("renders edit and reset as icon-only buttons with accessible names (no visible text)", () => {
    renderToolbar();

    const edit = screen.getByRole("button", { name: EDIT_LAYOUT_LABEL });
    const reset = screen.getByRole("button", { name: RESET_LAYOUT_LABEL });

    expect(edit).toBeInTheDocument();
    expect(reset).toBeInTheDocument();
    // Official icon-sm = size-8 (32px) hit target.
    expect(edit.className).toMatch(/size-8/);
    expect(reset.className).toMatch(/size-8/);

    // Visible labels removed — name comes from aria-label only (not title/visible text).
    expect(edit).toHaveAttribute("aria-label", EDIT_LAYOUT_LABEL);
    expect(reset).toHaveAttribute("aria-label", RESET_LAYOUT_LABEL);
    expect(edit).not.toHaveAttribute("title");
    expect(reset).not.toHaveAttribute("title");
    // No standalone visible text nodes for the action labels.
    expect(
      within(edit).queryByText(EDIT_LAYOUT_LABEL, { exact: true }),
    ).not.toBeInTheDocument();
    expect(
      within(reset).queryByText(RESET_LAYOUT_LABEL, { exact: true }),
    ).not.toBeInTheDocument();

    // Icons are present and decorative.
    expect(edit.querySelector("svg")).toBeTruthy();
    expect(reset.querySelector("svg")).toBeTruthy();
    expect(edit.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(reset.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("uses Done accessible name while editing (matches prior Done control)", () => {
    renderToolbar({ isEditing: true });

    const done = screen.getByRole("button", { name: DONE_EDITING_LABEL });
    expect(done).toBeInTheDocument();
    expect(done).toHaveAttribute("aria-label", DONE_EDITING_LABEL);
    expect(done).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: EDIT_LAYOUT_LABEL })).not.toBeInTheDocument();
    expect(
      within(done).queryByText(DONE_EDITING_LABEL, { exact: true }),
    ).not.toBeInTheDocument();
    // Add widget remains a labeled text control while editing.
    expect(screen.getByRole("button", { name: /add widget/i })).toBeInTheDocument();
  });

  it("toggles edit on pointer click", async () => {
    const user = userEvent.setup();
    const { props } = renderToolbar();

    await user.click(screen.getByRole("button", { name: EDIT_LAYOUT_LABEL }));
    expect(props.onToggleEdit).toHaveBeenCalledTimes(1);
  });

  it("calls reset action on pointer click", async () => {
    const user = userEvent.setup();
    const { props } = renderToolbar();

    await user.click(screen.getByRole("button", { name: RESET_LAYOUT_LABEL }));
    expect(props.onReset).toHaveBeenCalledTimes(1);
    expect(props.onToggleEdit).not.toHaveBeenCalled();
  });

  it("activates edit with keyboard focus + Enter", async () => {
    const user = userEvent.setup();
    const { props } = renderToolbar();

    const edit = screen.getByRole("button", { name: EDIT_LAYOUT_LABEL });
    edit.focus();
    expect(edit).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(props.onToggleEdit).toHaveBeenCalledTimes(1);
  });

  it("activates reset with keyboard Space", async () => {
    const user = userEvent.setup();
    const { props } = renderToolbar();

    const reset = screen.getByRole("button", { name: RESET_LAYOUT_LABEL });
    reset.focus();
    expect(reset).toHaveFocus();
    await user.keyboard(" ");
    expect(props.onReset).toHaveBeenCalledTimes(1);
  });

  it("shows Edit layout tooltip on pointer hover", async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.hover(screen.getByRole("button", { name: EDIT_LAYOUT_LABEL }));
    const tip = await findOpenTooltipContent(EDIT_LAYOUT_LABEL);
    expect(tip).toHaveTextContent(EDIT_LAYOUT_LABEL);
  });

  it("shows Reset layout tooltip on pointer hover", async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.hover(screen.getByRole("button", { name: RESET_LAYOUT_LABEL }));
    const tip = await findOpenTooltipContent(RESET_LAYOUT_LABEL);
    expect(tip).toHaveTextContent(RESET_LAYOUT_LABEL);
  });

  it("shows Done tooltip while editing on hover", async () => {
    const user = userEvent.setup();
    renderToolbar({ isEditing: true });

    await user.hover(screen.getByRole("button", { name: DONE_EDITING_LABEL }));
    const tip = await findOpenTooltipContent(DONE_EDITING_LABEL);
    expect(tip).toHaveTextContent(DONE_EDITING_LABEL);
  });

  it("shows tooltip content on keyboard focus", async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.tab();
    const edit = screen.getByRole("button", { name: EDIT_LAYOUT_LABEL });
    expect(edit).toHaveFocus();

    const tip = await findOpenTooltipContent(EDIT_LAYOUT_LABEL);
    expect(tip).toHaveTextContent(EDIT_LAYOUT_LABEL);
  });
});
