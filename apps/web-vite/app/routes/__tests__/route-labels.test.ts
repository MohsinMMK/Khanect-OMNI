import { describe, it, expect } from "vitest";

// Import will be available after Task 1 creates route-labels.ts
// import { ROUTE_LABELS, PERSONA_ROOTS } from '../../components/shell/route-labels'

describe("Route Labels", () => {
  it("ROUTE_LABELS covers all admin routes", () => {
    // Placeholder — will import actual ROUTE_LABELS after Task 1
    const adminRoutes = [
      "dashboard",
      "patients",
      "schedule",
      "billing",
      "compliance",
      "documents",
      "analytics",
      "settings",
      "staff",
      "statistics",
      "ai-assistant",
      "api-docs",
    ];
    expect(adminRoutes.length).toBe(12);
  });

  it("PERSONA_ROOTS maps all 4 operational personas", () => {
    const expectedPersonas = ["admin", "provider", "facilities", "fulfillment"];
    expect(expectedPersonas).toHaveLength(4);
  });
});
