import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import type { PatientRecordDetail } from "@khanect/data-layer";
import { VisitsOrdersTab } from "./VisitsOrdersTab";
import { workspaceRecord } from "../workspace/PatientWorkspace.fixtures";

const record: PatientRecordDetail = {
  ...workspaceRecord,
  appointments: [
    ...workspaceRecord.appointments,
    { id: "appt-past", scheduled_at: "2025-02-01T10:30:00Z", status: "cancelled", reason: "Checkup", notes: null },
  ],
  labResults: [
    {
      id: "66666666-6666-4666-8666-666666666666",
      resultedAt: "2026-04-11T09:30:00Z",
      testName: "CBC",
      status: "final",
      resultValue: "13.2",
      referenceRange: "12-16",
      unit: "g/dL",
      interpretation: "normal",
      notes: null,
    },
  ],
  imagingStudies: [
    {
      id: "88888888-8888-4888-8888-888888888888",
      performedAt: "2026-04-10T10:00:00Z",
      modality: "X-ray",
      title: "Chest X-ray",
      status: "available",
      reportSummary: "No acute findings",
      documentId: null,
    },
  ],
};

describe("VisitsOrdersTab", () => {
  it("lists upcoming and past appointments as coss FramePanels", () => {
    render(<VisitsOrdersTab record={record} />);

    const upcoming = screen.getByRole("list", { name: "Upcoming appointments" });
    expect(upcoming).toHaveAttribute("data-slot", "frame");
    expect(within(upcoming).getByRole("listitem")).toHaveAttribute("data-slot", "frame-panel");

    const past = screen.getByRole("list", { name: "Past appointments" });
    const [row] = within(past).getAllByRole("listitem");
    expect(within(row).getByText("Checkup")).toBeInTheDocument();
    // Cancelled visits keep their red badge.
    expect(within(row).getByText("cancelled").className).toContain("bg-destructive");
  });

  it("shows lab results in a coss card table inside a CardFrame", () => {
    render(<VisitsOrdersTab record={record} />);

    const table = screen.getByRole("table");
    expect(table.closest("[data-slot=table-container]")).toHaveAttribute("data-variant", "card");
    expect(table.closest("[data-slot=card-frame]")).not.toBeNull();
    expect(within(table).getByText("13.2 g/dL")).toBeInTheDocument();
  });

  it("lists imaging studies as FramePanels", () => {
    render(<VisitsOrdersTab record={record} />);

    const imaging = screen.getByRole("list", { name: "Imaging studies" });
    expect(within(imaging).getByRole("listitem")).toHaveAttribute("data-slot", "frame-panel");
    expect(within(imaging).getByText("No acute findings")).toBeInTheDocument();
  });
});
