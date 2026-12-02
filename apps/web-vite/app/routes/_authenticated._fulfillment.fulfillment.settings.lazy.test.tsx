import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { render, screen } from "@testing-library/react";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

import { Route } from "./_authenticated._fulfillment.fulfillment.settings.lazy";

function renderSettingsPage() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

describe("fulfillment settings groups", () => {
  it.each(["General", "Notifications", "Permissions", "Team"])(
    "renders the %s group as a coss Card with its settings in the card panel",
    (title) => {
      renderSettingsPage();

      const heading = screen.getByRole("heading", { level: 2, name: title });
      const card = heading.closest('[data-slot="card"]');
      expect(card).not.toBeNull();

      const panel = heading.closest('[data-slot="card-panel"]');
      expect(panel).not.toBeNull();
      expect(panel?.parentElement).toBe(card);
    },
  );

  it("keeps each setting's name and value", () => {
    renderSettingsPage();

    expect(screen.getByText("Working Hours")).toBeInTheDocument();
    expect(screen.getByText("08:00 - 20:00")).toBeInTheDocument();
    expect(screen.getByText("On-Call Staff")).toBeInTheDocument();
    expect(screen.getByText("3 members")).toBeInTheDocument();
  });
});
