import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";
import { AdmissionTab } from "./AdmissionTab";

vi.mock("@khanect/data-layer", () => ({
  wardsListQueryOptions: () => ({
    queryKey: ["wards"],
    queryFn: () =>
      Promise.resolve({
        data: [{ id: "ward-1", name: "General Ward", beds: [{ id: "bed-1", bed_number: "12", status: "available" }] }],
      }),
  }),
  useAdmitPatientMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));

const renderTab = () =>
  renderWithProviders(<AdmissionTab patientId="patient-1" runtime={{} as DataLayerRuntime} />);

describe("AdmissionTab", () => {
  it("titles the card with a coss CardHeader", async () => {
    renderTab();
    const title = await screen.findByText("Admit Patient");
    expect(title.closest('[data-slot="card-title"]')).not.toBeNull();
    expect(screen.getByText("Assign the patient to a ward and bed").closest('[data-slot="card-header"]')).not.toBeNull();
  });

  it("puts each label and its control in a coss Field, so they stack with a gap", async () => {
    renderTab();
    for (const label of ["Ward", "Bed", "Admission Diagnosis", "Expected Stay (days)"]) {
      const labelElement = await screen.findByText(label);
      expect(labelElement.closest('[data-slot="field"]'), label).not.toBeNull();
    }
    expect(screen.getByLabelText("Admission Diagnosis")).toHaveAttribute("id", "admission-diagnosis");
    expect(screen.getByLabelText("Expected Stay (days)")).toHaveAttribute("id", "expected-stay");
  });

  it("stacks the form sections in a flex column (gap-y alone does nothing on a block)", async () => {
    renderTab();
    const form = (await screen.findByText("Ward")).closest("form")!;
    expect(form).toHaveClass("flex", "flex-col");
    expect(document.querySelector('[class*="gap-y-"]')).toBeNull();
  });
});
