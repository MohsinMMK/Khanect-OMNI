import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { DentalChart } from "./DentalChart";

describe("DentalChart", () => {
  it("draws all 32 teeth on a coss Card with SVG-sized numbers", () => {
    const { container } = render(<DentalChart />);

    const svg = container.querySelector("svg");
    expect(svg?.closest('[data-slot="card"]')).not.toBeNull();
    const numbers = container.querySelectorAll("svg text");
    expect(numbers).toHaveLength(32);
    // the SVG font-size attribute replaces the arbitrary text-[8px] class
    expect(numbers[0]).toHaveAttribute("font-size", "8");
    expect(numbers[0].getAttribute("class") ?? "").not.toMatch(/text-\[/);
  });

  it("selects a tooth and describes it", async () => {
    const user = userEvent.setup();
    const onToothClick = vi.fn();
    render(<DentalChart onToothClick={onToothClick} />);

    await user.click(screen.getByText("22"));

    expect(onToothClick).toHaveBeenCalledWith(22);
    expect(screen.getByText("#22")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Mandibular Left First Molar")).toBeInTheDocument();
    expect(screen.getByText("Advanced Decay")).toBeInTheDocument();
  });

  it("ignores clicks when read-only", async () => {
    const user = userEvent.setup();
    const onToothClick = vi.fn();
    render(<DentalChart onToothClick={onToothClick} readOnly />);

    await user.click(screen.getByText("5"));

    expect(onToothClick).not.toHaveBeenCalled();
    expect(screen.queryByText("#5")).not.toBeInTheDocument();
  });
});
