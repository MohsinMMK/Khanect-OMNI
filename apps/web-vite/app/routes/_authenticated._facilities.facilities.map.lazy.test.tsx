import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })) };
});

import { Route } from "./_authenticated._facilities.facilities.map.lazy";

function renderPage() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

describe("facilities map page", () => {
  it("draws the placeholder floor plan from coss Cards without tinted washes or dashed borders", () => {
    renderPage();

    const plan = screen.getByRole("list", { name: "Floor plan" });
    const cells = plan.querySelectorAll("[data-slot=card]");
    expect(cells).toHaveLength(16);
    expect(plan.innerHTML).not.toMatch(/bg-(destructive|primary|secondary)\/\d+|border-(destructive|primary|border)\/\d+|border-dashed/);
  });

  it("keeps the critical marker red and labels each marked area", () => {
    renderPage();

    expect(screen.getByRole("listitem", { name: "Critical Alert" }).querySelector("svg")?.getAttribute("class")).toContain(
      "text-destructive",
    );
    expect(screen.getByRole("listitem", { name: "In Progress" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "Staff Location" })).toBeInTheDocument();
  });

  it("shows the legend as coss Badges and the placeholder as a coss Empty", () => {
    renderPage();

    for (const label of ["Critical Alert", "In Progress", "Staff Location", "Available"]) {
      expect(screen.getByText(label, { selector: "[data-slot=badge]" })).toBeInTheDocument();
    }
    expect(screen.getByText("Interactive Map").closest("[data-slot=empty]")).not.toBeNull();
  });
});
