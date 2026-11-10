import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";
import type { PatientRecordDetail } from "@khanect/data-layer";

vi.mock("recharts", () => createRechartsMock());

import { VitalsTab } from "./VitalsTab";
import { workspaceRecord, workspaceRuntime } from "../workspace/PatientWorkspace.fixtures";

describe("VitalsTab", () => {
  it("shows the vitals history in a coss card table inside a CardFrame", () => {
    render(<VitalsTab record={workspaceRecord} runtime={workspaceRuntime} onRecordVitals={vi.fn()} />);

    const table = screen.getByRole("table");
    expect(table.closest("[data-slot=table-container]")).toHaveAttribute("data-variant", "card");
    expect(table.closest("[data-slot=card-frame]")).not.toBeNull();
    expect(within(table).getByText("130/85")).toBeInTheDocument();
  });

  it("titles each trend chart in a coss Card", () => {
    render(<VitalsTab record={workspaceRecord} runtime={workspaceRuntime} onRecordVitals={vi.fn()} />);

    for (const title of ["Pulse (bpm)", "Blood pressure (mmHg)", "SpO₂ (%)"]) {
      const heading = screen.getByText(title);
      expect(heading).toHaveAttribute("data-slot", "card-title");
      expect(heading.className).not.toContain("uppercase");
    }
  });

  it("marks optimistic readings without a colour wash", () => {
    const record: PatientRecordDetail = {
      ...workspaceRecord,
      vitals: [{ ...workspaceRecord.vitals[0], id: "optimistic-1" }],
    };
    render(<VitalsTab record={record} runtime={workspaceRuntime} onRecordVitals={vi.fn()} />);

    const row = screen.getByText("130/85").closest("tr");
    expect(row).toHaveAttribute("data-optimistic", "true");
    expect(row?.className ?? "").not.toMatch(/bg-[\w-]+\/\d+/);
  });

  it("records vitals from the empty state", async () => {
    const user = userEvent.setup();
    const onRecordVitals = vi.fn();
    render(
      <VitalsTab record={{ ...workspaceRecord, vitals: [] }} runtime={workspaceRuntime} onRecordVitals={onRecordVitals} />,
    );

    expect(screen.getByText("No vitals recorded").closest("[data-slot=empty]")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Record vitals" }));
    expect(onRecordVitals).toHaveBeenCalledTimes(1);
  });
});
