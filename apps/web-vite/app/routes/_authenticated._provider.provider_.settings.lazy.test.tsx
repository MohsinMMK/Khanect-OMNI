import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options and a fixed loader payload so the page renders directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({
      options,
      useLoaderData: () => ({
        session: { profile: { fullName: "Dr. Asha Rao", email: "asha@hospital.in" } },
      }),
    })),
  };
});

import { Route } from "./_authenticated._provider.provider_.settings.lazy";

function renderProviderSettings() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

describe("provider settings on coss parts", () => {
  it("prefills the profile fields from the session", () => {
    renderProviderSettings();

    expect(screen.getByLabelText("Full Name")).toHaveValue("Dr. Asha Rao");
    expect(screen.getByLabelText("Email")).toHaveValue("asha@hospital.in");
    expect(screen.getByLabelText("Email")).toBeDisabled();
  });

  it.each([
    ["Email notifications for new appointments", true],
    ["SMS alerts for urgent patient updates", true],
    ["Daily schedule summary", false],
  ])("renders '%s' as a coss Checkbox named by its label", (name, checked) => {
    renderProviderSettings();

    const checkbox = screen.getByRole("checkbox", { name });
    expect(checkbox).toHaveAttribute("data-slot", "checkbox");
    if (checked) expect(checkbox).toBeChecked();
    else expect(checkbox).not.toBeChecked();
  });

  it("toggles a notification checkbox from its label", async () => {
    const user = userEvent.setup();
    renderProviderSettings();

    await user.click(screen.getByText("Daily schedule summary"));

    expect(screen.getByRole("checkbox", { name: "Daily schedule summary" })).toBeChecked();
  });

  it.each(["Profile Information", "Notifications", "Availability"])(
    "puts the %s section in a coss Frame",
    (title) => {
      renderProviderSettings();

      const heading = screen.getByRole("heading", { name: title });
      expect(heading.closest('[data-slot="frame"]')).not.toBeNull();
    },
  );
});
