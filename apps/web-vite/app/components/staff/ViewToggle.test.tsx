import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ViewToggle } from "./ViewToggle";

describe("ViewToggle", () => {
  it("renders table and grid buttons", () => {
    render(<ViewToggle value="table" onChange={vi.fn()} />);

    expect(screen.getByLabelText("Table view")).toBeInTheDocument();
    expect(screen.getByLabelText("Grid view")).toBeInTheDocument();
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

  it("table button has secondary variant when active", () => {
    const { rerender } = render(<ViewToggle value="table" onChange={vi.fn()} />);
    const tableBtn = screen.getByLabelText("Table view");
    const gridBtn = screen.getByLabelText("Grid view");
    expect(tableBtn.className).toContain("secondary");
    expect(gridBtn.className).not.toContain("secondary");

    rerender(<ViewToggle value="grid" onChange={vi.fn()} />);
    expect(tableBtn.className).not.toContain("secondary");
    expect(gridBtn.className).toContain("secondary");
  });
});
