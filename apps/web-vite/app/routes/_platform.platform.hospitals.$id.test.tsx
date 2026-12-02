import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { render, screen } from "@testing-library/react";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the error component can be rendered directly.
    createFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

vi.mock("../lib/server-fns/platform", () => ({
  platformHospitalDetailQueryOptions: (id: string) => ({ queryKey: ["platform", "hospital", id] }),
}));

import { Route } from "./_platform.platform.hospitals.$id";

const ErrorComponent = (
  Route as unknown as { options: { errorComponent: ComponentType<{ error: Error }> } }
).options.errorComponent;

describe("platform hospital detail load error", () => {
  it("reports the failure in a coss error Alert with a fixed message (SafeMessage)", () => {
    const raw = "Failed to load users: permission denied for table profiles";
    render(<ErrorComponent error={new Error(raw)} />);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert.className).toContain("border-destructive");
    expect(alert).toHaveTextContent("Failed to load hospital");
    expect(alert).toHaveTextContent("Refresh the page or try again later.");
    expect(alert).not.toHaveTextContent(raw);
  });

  it("shows the same fixed message when the error has none", () => {
    render(<ErrorComponent error={new Error("")} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Refresh the page or try again later.");
  });
});
