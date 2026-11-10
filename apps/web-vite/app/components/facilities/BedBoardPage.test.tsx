import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useSuspenseQuery: () => ({
      data: {
        data: [
          {
            id: "w1",
            name: "Ward A",
            occupied: 1,
            available: 1,
            beds: [
              { id: "b1", bed_number: "101", status: "available", ward_id: "w1", patient_id: null },
              { id: "b2", bed_number: "102", status: "occupied", ward_id: "w1", patient_id: "p1" },
              { id: "b3", bed_number: "103", status: "cleaning", ward_id: "w1", patient_id: null },
              { id: "b4", bed_number: "104", status: "maintenance", ward_id: "w1", patient_id: null },
            ],
          },
          { id: "w2", name: "Ward B", occupied: 0, available: 0, beds: [] },
        ],
        totalBeds: 4,
        occupiedBeds: 1,
        availableBeds: 1,
      },
    }),
  };
});
vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));
vi.mock("./AdmissionDialog", () => ({
  AdmissionDialog: ({ open, bed }: { open: boolean; bed: { bed_number: string } | null }) =>
    open ? <div data-testid="admission">{bed?.bed_number}</div> : null,
}));
vi.mock("./DischargeSheet", () => ({
  DischargeSheet: ({ open, bed }: { open: boolean; bed: { bed_number: string } | null }) =>
    open ? <div data-testid="discharge">{bed?.bed_number}</div> : null,
}));

import { BedBoardPage } from "./BedBoardPage";

describe("BedBoardPage", () => {
  it("renders ward cards with occupancy and every bed as a coss Button", () => {
    render(<BedBoardPage />);

    expect(screen.getByText("Ward A")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("1 available · 1 occupied")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
    for (const button of buttons) expect(button).toHaveAttribute("data-slot", "button");
  });

  it("opens admission for an available bed and discharge for an occupied bed by keyboard", async () => {
    const user = userEvent.setup();
    render(<BedBoardPage />);

    await user.click(screen.getByRole("button", { name: /101.*Available/ }));
    expect(screen.getByTestId("admission")).toHaveTextContent("101");

    screen.getByRole("button", { name: /102.*Occupied/ }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByTestId("discharge")).toHaveTextContent("102");
  });

  it("opens nothing for cleaning or maintenance beds", async () => {
    const user = userEvent.setup();
    render(<BedBoardPage />);

    await user.click(screen.getByRole("button", { name: /103.*Cleaning/ }));
    await user.click(screen.getByRole("button", { name: /104.*Maintenance/ }));
    expect(screen.queryByTestId("admission")).toBeNull();
    expect(screen.queryByTestId("discharge")).toBeNull();
  });
});
