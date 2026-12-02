import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { describe, expect, it } from "vite-plus/test";
import { ThemeProvider } from "@/lib/theme";
import { renderWithProviders } from "@/test/utils";
import { Route } from "../_platform.platform.settings.lazy";

const PlatformSettingsPage = Route.options.component as ComponentType;

describe("platform settings reset confirmation", () => {
  it("opens an AlertDialog from a single (non-nested) trigger button", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <ThemeProvider>
        <PlatformSettingsPage />
      </ThemeProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Reset to defaults" });
    expect(trigger.parentElement?.closest("button")).toBeNull();
    expect(trigger.querySelector("button")).toBeNull();

    await user.click(trigger);

    const confirm = await screen.findByRole("alertdialog", { name: "Reset to defaults?" });
    const reset = within(confirm).getByRole("button", { name: "Reset" });
    expect(reset.closest('[data-slot="alert-dialog-footer"]')).not.toBeNull();
  });
});
