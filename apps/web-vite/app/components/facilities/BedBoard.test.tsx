import { describe, it, expect, vi } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import { BedCard } from "./BedCard";

describe("BedCard", () => {
  it("renders available bed with emerald badge", () => {
    render(
      <BedCard
        bed={{
          id: "bed-1",
          bed_number: "101",
          status: "available",
          ward_id: "icu",
          patient_id: null,
        }}
        onClick={vi.fn()}
      />,
    );

    expect(screen.getByText("101")).toBeInTheDocument();
    expect(screen.getByText("Available")).toBeInTheDocument();
  });

  it("renders occupied bed with patient info", () => {
    render(
      <BedCard
        bed={{
          id: "bed-2",
          bed_number: "102",
          status: "occupied",
          ward_id: "icu",
          patient_id: "patient-1",
        }}
        onClick={vi.fn()}
        patientName="John Doe"
      />,
    );

    expect(screen.getByText("102")).toBeInTheDocument();
    expect(screen.getByText("Occupied")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("renders cleaning and maintenance statuses", () => {
    const { rerender } = render(
      <BedCard
        bed={{
          id: "bed-3",
          bed_number: "201",
          status: "cleaning",
          ward_id: "general",
          patient_id: null,
        }}
        onClick={vi.fn()}
      />,
    );

    expect(screen.getByText("Cleaning")).toBeInTheDocument();

    rerender(
      <BedCard
        bed={{
          id: "bed-4",
          bed_number: "202",
          status: "maintenance",
          ward_id: "general",
          patient_id: null,
        }}
        onClick={vi.fn()}
      />,
    );

    expect(screen.getByText("Maintenance")).toBeInTheDocument();
  });
});
