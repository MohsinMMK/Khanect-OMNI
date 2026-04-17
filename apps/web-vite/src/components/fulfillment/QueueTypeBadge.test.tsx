import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QueueTypeBadge } from "./QueueTypeBadge";

describe("QueueTypeBadge", () => {
  it("renders prescription with primary tone", () => {
    render(<QueueTypeBadge type="prescription" />);
    expect(screen.getByText("Prescription")).toBeInTheDocument();
  });

  it("renders requisition with secondary tone", () => {
    render(<QueueTypeBadge type="requisition" />);
    expect(screen.getByText("Requisition")).toBeInTheDocument();
  });
});
