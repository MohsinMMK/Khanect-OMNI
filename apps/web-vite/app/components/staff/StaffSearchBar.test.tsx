import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffSearchBar } from "./StaffSearchBar";

describe("StaffSearchBar", () => {
  it("renders with default placeholder", () => {
    render(<StaffSearchBar value="" onChange={vi.fn()} />);

    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
  });

  it("renders with custom placeholder", () => {
    render(
      <StaffSearchBar value="" onChange={vi.fn()} placeholder="Find staff..." />
    );

    expect(screen.getByPlaceholderText("Find staff...")).toBeInTheDocument();
  });

  it("displays the current value", () => {
    render(<StaffSearchBar value="Dr. Smith" onChange={vi.fn()} />);

    expect(screen.getByDisplayValue("Dr. Smith")).toBeInTheDocument();
  });

  it("calls onChange when typing", async () => {
    const user = userEvent.setup({ delay: null });
    const onChange = vi.fn();
    const { rerender } = render(<StaffSearchBar value="" onChange={onChange} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "Jane");

    expect(onChange).toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith(expect.any(String));

    // Simulate controlled update
    rerender(<StaffSearchBar value="Jane" onChange={onChange} />);
    expect(screen.getByDisplayValue("Jane")).toBeInTheDocument();
  });
});
