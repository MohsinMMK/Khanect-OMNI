import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { PatientAllergyBanner } from "./PatientAllergyBanner";

describe("PatientAllergyBanner", () => {
  it("is a coss error Alert naming the allergies", () => {
    render(<PatientAllergyBanner allergies="Penicillin, Sulfa" />);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    // coss Alert variant="error" (the critical allergy keeps its destructive colour)
    expect(alert.className).toContain("border-destructive/32");
    expect(alert).toHaveTextContent("Allergy alert: Penicillin, Sulfa");
  });
});
