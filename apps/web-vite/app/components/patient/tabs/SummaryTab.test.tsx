import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";
import type { DataLayerRuntime, PatientRecordDetail } from "@khanect/data-layer";

vi.mock("recharts", () => createRechartsMock());

import { SummaryTab } from "./SummaryTab";
import { workspaceRecord } from "../workspace/PatientWorkspace.fixtures";

const record: PatientRecordDetail = {
  ...workspaceRecord,
  documents: [
    {
      id: "44444444-4444-4444-8444-444444444444",
      name: "CBC report.pdf",
      type: "lab_report",
      patientId: workspaceRecord.patient.id,
      uploadedBy: "Lab",
      createdAt: "2026-04-11T11:00:00Z",
      sizeBytes: 2048,
    },
  ],
};

describe("SummaryTab", () => {
  it("opens the matching tab from a KPI card by keyboard and by clicking the card", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(<SummaryTab record={record} onTabChange={onTabChange} />);

    const open = screen.getByRole("button", { name: "Open Latest pulse" });
    expect(open).toHaveAttribute("data-slot", "button");
    open.focus();
    await user.keyboard("{Enter}");
    expect(onTabChange).toHaveBeenCalledTimes(1);
    expect(onTabChange).toHaveBeenLastCalledWith("vitals");

    await user.click(screen.getByText("Active diagnoses"));
    expect(onTabChange).toHaveBeenCalledTimes(2);
    expect(onTabChange).toHaveBeenLastCalledWith("clinical");
  });

  it("renders recent notes as coss buttons that open the notes tab", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(<SummaryTab record={record} onTabChange={onTabChange} />);

    const note = screen.getByRole("button", { name: /Follow-up note/ });
    expect(note).toHaveAttribute("data-slot", "button");
    await user.click(note);
    expect(onTabChange).toHaveBeenCalledWith("notes");
  });

  it("lists documents as FramePanels with a download action", async () => {
    const user = userEvent.setup();
    const getDocumentSignedUrl = vi.fn().mockResolvedValue({ signedUrl: "https://files.test/cbc" });
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const runtime = { patients: { getDocumentSignedUrl } } as unknown as DataLayerRuntime;
    render(<SummaryTab record={record} onTabChange={vi.fn()} runtime={runtime} />);

    const documents = screen.getByRole("list", { name: "Documents" });
    expect(documents).toHaveAttribute("data-slot", "frame");
    const [row] = within(documents).getAllByRole("listitem");
    expect(row).toHaveAttribute("data-slot", "frame-panel");

    await user.click(within(row).getByRole("button", { name: "Download" }));
    expect(getDocumentSignedUrl).toHaveBeenCalledWith("44444444-4444-4444-8444-444444444444");
    expect(open).toHaveBeenCalledWith("https://files.test/cbc", "_blank");
    open.mockRestore();
  });

  it("lists upcoming appointments as FramePanels", () => {
    render(<SummaryTab record={record} onTabChange={vi.fn()} />);

    const upcoming = screen.getByRole("list", { name: "Upcoming appointments" });
    expect(within(upcoming).getByRole("listitem")).toHaveAttribute("data-slot", "frame-panel");
    expect(within(upcoming).getByText("Follow up")).toBeInTheDocument();
  });
});
