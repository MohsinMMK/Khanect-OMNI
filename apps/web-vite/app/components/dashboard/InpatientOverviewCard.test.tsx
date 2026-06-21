import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

import { InpatientOverviewCard } from "./InpatientOverviewCard";

describe("InpatientOverviewCard", () => {
  it("renders a title-only widget header and chart labels", () => {
    render(
      <InpatientOverviewCard
        data={[
          { month: "Oct", value: 80 },
          { month: "Nov", value: 90 },
          { month: "Dec", value: 102 },
          { month: "Jan", value: 118 },
        ]}
      />,
    );

    expect(screen.getByText("Inpatient Trend")).toBeInTheDocument();
    expect(
      screen.queryByText("Peak occupancy is holding above the monthly baseline."),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Updated for all admissions only\./)).not.toBeInTheDocument();
    expect(screen.getByText("Oct")).toBeInTheDocument();
    expect(screen.getByText("Jan")).toBeInTheDocument();
    expect(screen.getByText("118")).toBeInTheDocument();
  });
});
