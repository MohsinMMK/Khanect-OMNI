import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { PatientInformationTab } from "./PatientInformationTab";
import type { PatientWithUI } from "../types";

const patient = {
  id: "p-1",
  first_name: "Neha",
  last_name: "Rao",
  phone: "+919876543210",
  email: "neha@example.test",
  condition_questions: { has_uneven_jawline: false, has_braces: true, has_dental_implants: false },
} as unknown as PatientWithUI;

describe("PatientInformationTab", () => {
  it("shows the yes/no answers as coss Cards", () => {
    render(<PatientInformationTab patient={patient} />);

    const answers = screen.getByRole("list", { name: "Condition questions" });
    const items = within(answers).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    for (const item of items) expect(item).toHaveAttribute("data-slot", "card");
    const braces = within(answers).getByText("Has braces");
    expect(braces).toHaveAttribute("data-slot", "card-description");
    expect(within(braces.closest("[data-slot=card]") as HTMLElement).getByText("Yes")).toBeInTheDocument();
  });

  it("titles sections in sentence case without micro-label styling", () => {
    render(<PatientInformationTab patient={patient} />);

    for (const title of ["Oral Hygiene Habits", "Attachment", "Contact Information", "Medical Information"]) {
      const heading = screen.getByText(title);
      expect(heading).toHaveAttribute("data-slot", "card-title");
      expect(heading.className).not.toMatch(/uppercase|tracking-/);
    }
  });

  it("lists contact details as a description list", () => {
    render(<PatientInformationTab patient={patient} />);

    const phone = screen.getByText("Phone");
    expect(phone.tagName).toBe("DT");
    expect(screen.getByText("+919876543210").tagName).toBe("DD");
  });
});
