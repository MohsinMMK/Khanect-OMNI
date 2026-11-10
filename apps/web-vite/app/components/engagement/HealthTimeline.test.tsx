import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { DataLayerRuntime } from "@khanect/data-layer";

const mockUseHealthTimeline = vi.fn();

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    useHealthTimeline: (...args: unknown[]) => mockUseHealthTimeline(...args),
  };
});

import { HealthTimeline } from "./HealthTimeline";

const runtime = {} as DataLayerRuntime;
const PATIENT_ID = "550e8400-e29b-41d4-a716-446655440001";

const events = [
  {
    id: "e-1",
    patient_id: PATIENT_ID,
    type: "visit",
    date: "2026-10-01T09:00:00Z",
    title: "OPD consultation",
    description: "Follow-up for hypertension",
    created_at: "2026-10-01T09:00:00Z",
  },
  {
    id: "e-2",
    patient_id: PATIENT_ID,
    type: "lab_result",
    date: "2026-10-03T09:00:00Z",
    title: "Lipid panel",
    created_at: "2026-10-03T09:00:00Z",
  },
];

describe("HealthTimeline", () => {
  beforeEach(() => mockUseHealthTimeline.mockReset());

  it("lists events in order as coss Frame panels with outline type Badges", () => {
    mockUseHealthTimeline.mockReturnValue({ data: { events, patient_id: PATIENT_ID } });
    render(<HealthTimeline runtime={runtime} patientId={PATIENT_ID} />);

    expect(mockUseHealthTimeline).toHaveBeenCalledWith(runtime, PATIENT_ID);
    const list = screen.getByRole("list", { name: "Health events" });
    const items = within(list).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("OPD consultation"),
      expect.stringContaining("Lipid panel"),
    ]);
    for (const item of items) {
      expect(item).toHaveAttribute("data-slot", "frame-panel");
    }
    expect(within(items[1]!).getByText("Lab Result")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Follow-up for hypertension")).toBeInTheDocument();
  });

  it("shows no events in coss Empty", () => {
    mockUseHealthTimeline.mockReturnValue({ data: { events: [], patient_id: PATIENT_ID } });
    render(<HealthTimeline runtime={runtime} patientId={PATIENT_ID} />);

    expect(screen.getByText("Health Timeline")).toBeInTheDocument();
    expect(screen.getByText("No health events recorded yet.").closest('[data-slot="empty"]')).not.toBeNull();
  });
});
