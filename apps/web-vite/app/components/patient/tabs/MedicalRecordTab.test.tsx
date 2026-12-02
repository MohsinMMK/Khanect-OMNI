import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("../odontogram/DentalChart", () => ({
  DentalChart: () => <div data-testid="dental-chart" />,
}));

import { MedicalRecordTab } from "./MedicalRecordTab";
import type { PatientWithUI } from "../types";

const patient = { id: "p-1", first_name: "Neha", last_name: "Rao" } as unknown as PatientWithUI;

describe("MedicalRecordTab", () => {
  it("switches the service type with a coss toggle group", async () => {
    const user = userEvent.setup();
    render(<MedicalRecordTab patient={patient} />);

    const service = screen.getByRole("group", { name: "Service" });
    expect(service).toHaveAttribute("data-slot", "toggle-group");
    expect(within(service).getByRole("button", { name: "Medical" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(service).getByRole("button", { name: "Cosmetic" }));
    expect(within(service).getByRole("button", { name: "Cosmetic" })).toHaveAttribute("aria-pressed", "true");

    // A service type is always selected.
    await user.click(within(service).getByRole("button", { name: "Cosmetic" }));
    expect(within(service).getByRole("button", { name: "Cosmetic" })).toHaveAttribute("aria-pressed", "true");
  });

  it("lists treatments as coss FramePanels", () => {
    render(<MedicalRecordTab patient={patient} />);

    const history = screen.getByRole("list", { name: "Treatment History" });
    expect(history).toHaveAttribute("data-slot", "frame");
    const rows = within(history).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute("data-slot", "frame-panel");
    expect(within(rows[0]).getByText("Advanced Decay")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Done")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Pending")).toBeInTheDocument();
  });
});
