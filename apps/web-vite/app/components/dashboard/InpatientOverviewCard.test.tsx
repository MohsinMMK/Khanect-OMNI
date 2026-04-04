import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");

  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => {
      if (isValidElement(children)) {
        return <div>{cloneElement(children as ReactElement<any>, { width: 640, height: 320 })}</div>;
      }

      return <div>{children}</div>;
    },
  };
});

import { InpatientOverviewCard } from "./InpatientOverviewCard";

describe("InpatientOverviewCard", () => {
  it("renders the inpatient summary and chart labels", () => {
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
    expect(screen.getByText("+73.6%")).toBeInTheDocument();
    expect(screen.getByText("better than last month")).toBeInTheDocument();
    expect(screen.getByText("Oct")).toBeInTheDocument();
    expect(screen.getByText("Jan")).toBeInTheDocument();
    expect(screen.getByText("118")).toBeInTheDocument();
  });
});
