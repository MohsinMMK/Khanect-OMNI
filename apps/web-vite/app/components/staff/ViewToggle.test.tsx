import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ViewToggle } from "./ViewToggle";

describe("ViewToggle", () => {
  it("renders table and grid toggles in a coss toggle group", () => {
    render(<ViewToggle value="table" onChange={vi.fn()} />);

    const group = screen.getByRole("group", { name: "View" });
    expect(group).toHaveAttribute("data-slot", "toggle-group");
    expect(screen.getByLabelText("Table view")).toHaveAttribute("data-slot", "toggle");
    expect(screen.getByLabelText("Grid view")).toHaveAttribute("data-slot", "toggle");
  });

  it("calls onChange with 'table' when table button is clicked", async () => {
    const user = userEvent.setup({ delay: null });
    const onChange = vi.fn();
    render(<ViewToggle value="grid" onChange={onChange} />);

    await user.click(screen.getByLabelText("Table view"));
    expect(onChange).toHaveBeenCalledWith("table");
  });

  it("calls onChange with 'grid' when grid button is clicked", async () => {
    const user = userEvent.setup({ delay: null });
    const onChange = vi.fn();
    render(<ViewToggle value="table" onChange={onChange} />);

    await user.click(screen.getByLabelText("Grid view"));
    expect(onChange).toHaveBeenCalledWith("grid");
  });

  it("does not clear the view when the active toggle is clicked again", async () => {
    const user = userEvent.setup({ delay: null });
    const onChange = vi.fn();
    render(<ViewToggle value="table" onChange={onChange} />);

    await user.click(screen.getByLabelText("Table view"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Table view")).toHaveAttribute("aria-pressed", "true");
  });

  it("marks the active view as pressed", () => {
    const { rerender } = render(<ViewToggle value="table" onChange={vi.fn()} />);
    const tableBtn = screen.getByLabelText("Table view");
    const gridBtn = screen.getByLabelText("Grid view");
    expect(tableBtn).toHaveAttribute("aria-pressed", "true");
    expect(gridBtn).toHaveAttribute("aria-pressed", "false");

    rerender(<ViewToggle value="grid" onChange={vi.fn()} />);
    expect(tableBtn).toHaveAttribute("aria-pressed", "false");
    expect(gridBtn).toHaveAttribute("aria-pressed", "true");
  });
});
