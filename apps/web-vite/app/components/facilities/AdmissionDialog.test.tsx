import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import type { DataLayerRuntime, WardBed } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";
import { AdmissionDialog } from "./AdmissionDialog";

const runtime = {
  wards: { list: () => Promise.resolve({ data: [{ id: "ward-1", name: "Ward A" }] }) },
} as unknown as DataLayerRuntime;

const bed = { id: "bed-1", ward_id: "ward-1", bed_number: "A-01" } as WardBed;

describe("AdmissionDialog", () => {
  it("composes Header > Panel > Footer inside one form (coss DialogPopup has no padding)", async () => {
    renderWithProviders(
      <AdmissionDialog open onOpenChange={() => {}} bed={bed} runtime={runtime} />,
    );

    const diagnosis = await screen.findByLabelText("Admission Diagnosis");
    const admit = screen.getByRole("button", { name: "Admit" });

    expect(screen.getByDisplayValue("Ward A")).toBeInTheDocument();
    expect(diagnosis.closest('[data-slot="dialog-panel"]')).not.toBeNull();
    expect(admit.closest('[data-slot="dialog-footer"]')).not.toBeNull();
    expect(admit.closest("form")).not.toBeNull();
    expect(admit.closest("form")).toBe(diagnosis.closest("form"));
  });
});
