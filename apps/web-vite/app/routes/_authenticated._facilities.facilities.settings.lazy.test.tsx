import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })) };
});

import { Route } from "./_authenticated._facilities.facilities.settings.lazy";

function renderPage() {
  const user = userEvent.setup();
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  render(<Page />);
  return user;
}

describe("facilities settings page", () => {
  it("uses coss Switches with their labels and keeps the initial preferences", () => {
    renderPage();

    const expected: Record<string, boolean> = {
      "Push notifications": true,
      "Email notifications": false,
      "SMS alerts": true,
      "Dark mode": false,
      "Compact view": false,
    };
    for (const [name, checked] of Object.entries(expected)) {
      const toggle = screen.getByRole("switch", { name });
      expect(toggle).toHaveAttribute("data-slot", "switch");
      expect(toggle).toHaveAttribute("aria-checked", String(checked));
    }
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("toggles a switch from its label", async () => {
    const user = renderPage();

    await user.click(screen.getByText("Email notifications"));
    expect(screen.getByRole("switch", { name: "Email notifications" })).toHaveAttribute("aria-checked", "true");
  });

  it("groups each settings section in a coss Frame", () => {
    renderPage();

    for (const title of ["Notifications", "Appearance", "Account"]) {
      const heading = screen.getByText(title);
      expect(heading.closest("[data-slot=frame]")).not.toBeNull();
    }
    expect(screen.getByRole("button", { name: "Change password" })).toHaveAttribute("data-slot", "button");
    expect(screen.getByRole("button", { name: "Save Changes" })).toHaveAttribute("data-slot", "button");
  });
});
