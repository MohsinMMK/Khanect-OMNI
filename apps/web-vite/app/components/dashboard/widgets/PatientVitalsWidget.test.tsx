import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";

import { PatientVitalsWidget } from "./PatientVitalsWidget";

describe("PatientVitalsWidget", () => {
  it("renders the four vitals as coss Cards inside the dashboard CardFrame", () => {
    const { container } = render(<PatientVitalsWidget />);

    const frame = container.querySelector('[data-kind="dashboard-card"]')!;
    expect(frame.getAttribute("data-slot")).toBe("card-frame");
    for (const label of ["Blood Pressure", "Heart Rate", "Temperature", "SpO2"]) {
      const tile = screen.getByText(label).closest('[data-slot="card"]');
      expect(tile, label).not.toBeNull();
      // Nested inside the shell's inner Card, not hand-made panels.
      expect(tile?.parentElement?.closest('[data-slot="card"]'), label).not.toBeNull();
    }
    // The hand-made dropdown popup is gone (coss Select renders its popup in a portal on open).
    expect(container.innerHTML).not.toMatch(/rounded-3xl/);
  });

  it("keeps the clinical abnormal tone on out-of-range vitals", async () => {
    const user = userEvent.setup();
    render(<PatientVitalsWidget />);

    // John Doe: all normal.
    expect(screen.getByText("Blood Pressure").closest('[data-slot="card"]')?.className).not.toContain(
      "bg-destructive/10",
    );

    await user.click(screen.getByRole("combobox", { name: "Select patient" }));
    await user.click(await screen.findByRole("option", { name: "Jane Smith" }));

    const bp = screen.getByText("Blood Pressure").closest<HTMLElement>('[data-slot="card"]')!;
    expect(bp.className).toContain("bg-destructive/10");
    expect(bp.className).toContain("border-destructive/25");
    expect(within(bp).getByText("135/88")).toHaveClass("text-destructive");
    const hr = screen.getByText("Heart Rate").closest<HTMLElement>('[data-slot="card"]')!;
    expect(hr.className).not.toContain("bg-destructive/10");
  });

  it("picks the patient with the coss Select, labelled 'Select patient'", async () => {
    const user = userEvent.setup();
    render(<PatientVitalsWidget />);

    const trigger = screen.getByRole("combobox", { name: "Select patient" });
    expect(trigger).toHaveTextContent("John Doe");
    expect(trigger.getAttribute("data-slot")).toBe("select-trigger");

    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    for (const name of ["John Doe", "Jane Smith", "Robert Brown", "Emily Davis", "Michael Wilson"]) {
      expect(within(listbox).getByRole("option", { name })).toBeInTheDocument();
    }
    await user.click(within(listbox).getByRole("option", { name: "Emily Davis" }));
    expect(trigger).toHaveTextContent("Emily Davis");
    expect(screen.getByText("142/92")).toBeInTheDocument();
  });
});
