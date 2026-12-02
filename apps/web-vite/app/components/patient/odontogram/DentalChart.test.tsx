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

describe("DentalChart colours", () => {
  /** The rect and number of one tooth, found by its number. */
  function tooth(container: HTMLElement, number: string) {
    const text = Array.from(container.querySelectorAll("svg text")).find(
      (el) => el.textContent === number,
    )!;
    const rect = text.parentElement!.querySelector("rect")!;
    return { rect: rect.getAttribute("class") ?? "", text: text.getAttribute("class") ?? "" };
  }

  it("draws a finding (caries) with theme chart tokens, not raw palette colours", () => {
    const { container } = render(<DentalChart />);
    // Tooth 22 is a demo caries finding.
    const caries = tooth(container, "22");
    expect(caries.rect).toContain("fill-chart-2/30");
    expect(caries.rect).toContain("stroke-chart-2");
    expect(caries.text).toContain("fill-foreground");
  });

  it("draws a root canal with its own chart token", () => {
    const { container } = render(
      <DentalChart teeth={[{ number: 3, condition: "root_canal" }]} />,
    );
    const rootCanal = tooth(container, "3");
    expect(rootCanal.rect).toContain("fill-chart-4/30");
    expect(rootCanal.rect).toContain("stroke-chart-4");
  });

  it("uses no raw palette colour anywhere in the chart", () => {
    const { container } = render(
      <DentalChart
        teeth={[
          { number: 1, condition: "healthy" },
          { number: 2, condition: "filled" },
          { number: 3, condition: "root_canal" },
          { number: 4, condition: "missing" },
        ]}
      />,
    );
    const classes = Array.from(container.querySelectorAll("svg *")).map(
      (el) => el.getAttribute("class") ?? "",
    );
    for (const cls of classes) {
      expect(cls).not.toMatch(/(?:fill|stroke)-(?:white|black|blue|purple|gray)/);
    }
  });
});
