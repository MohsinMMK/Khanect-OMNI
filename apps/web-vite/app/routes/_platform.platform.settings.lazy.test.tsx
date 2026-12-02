import type { ComponentType } from "react";
import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ThemeProvider } from "@/lib/theme";
import { renderWithProviders } from "@/test/utils";
import { Route } from "./_platform.platform.settings.lazy";

const PlatformSettingsPage = Route.options.component as ComponentType;
const STORAGE_KEY = "khanect-platform-settings-v2";

function renderPlatformSettings() {
  return renderWithProviders(
    <ThemeProvider>
      <PlatformSettingsPage />
    </ThemeProvider>,
  );
}

describe("platform settings on coss parts", () => {
  beforeEach(() => {
    // Fresh in-memory Storage per test; the environment's localStorage is not reliable.
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, String(value)),
      removeItem: (key: string) => void store.delete(key),
      clear: () => store.clear(),
      key: (index: number) => [...store.keys()][index] ?? null,
      get length() {
        return store.size;
      },
    } satisfies Storage);
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(["General", "Notifications", "Security", "Appearance"])(
    "puts the %s section in a coss Frame with a heading",
    (title) => {
      renderPlatformSettings();

      const heading = screen.getByRole("heading", { name: title });
      expect(heading.closest('[data-slot="frame"]')).not.toBeNull();
    },
  );

  it.each([
    ["Email Notifications", "email-notifications-switch"],
    ["New Hospital Alerts", "new-hospital-alerts-switch"],
    ["Require MFA", "require-mfa-switch"],
    ["Auto Logout", "auto-logout-switch"],
    ["Dark Mode", "dark-mode-switch"],
  ])("keeps the %s switch named by its label", (name, testId) => {
    renderPlatformSettings();

    expect(screen.getByRole("switch", { name })).toBe(screen.getByTestId(testId));
  });

  it("shows unsaved changes in a coss Alert that can discard them", async () => {
    const { user } = renderPlatformSettings();

    expect(screen.queryByTestId("unsaved-changes-banner")).toBeNull();
    await user.click(screen.getByRole("switch", { name: "Require MFA" }));

    const banner = await screen.findByTestId("unsaved-changes-banner");
    expect(banner).toHaveAttribute("data-slot", "alert");
    expect(banner).toHaveTextContent("You have unsaved changes");

    await user.click(within(banner).getByRole("button", { name: "Discard" }));

    expect(screen.queryByTestId("unsaved-changes-banner")).toBeNull();
    expect(screen.getByRole("switch", { name: "Require MFA" })).not.toBeChecked();
  });

  it("saves from the unsaved changes banner", async () => {
    const { user } = renderPlatformSettings();

    await user.click(screen.getByRole("switch", { name: "Require MFA" }));
    const banner = await screen.findByTestId("unsaved-changes-banner");
    await user.click(within(banner).getByRole("button", { name: "Save" }));

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}")).toMatchObject({ requireMfa: true });
    expect(screen.queryByTestId("unsaved-changes-banner")).toBeNull();
  });

  it("blocks saving an invalid support email with an inline error", async () => {
    const { user } = renderPlatformSettings();

    const email = screen.getByLabelText("Support Email");
    await user.clear(email);
    await user.type(email, "not-an-email");
    await user.click(screen.getByTestId("save-platform-settings"));

    expect(screen.getByTestId("email-error")).toHaveTextContent("Please enter a valid email address");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("says the security switches are not enforced and only stored in this browser", () => {
    renderPlatformSettings();

    const notice = screen.getByTestId("security-not-enforced");
    expect(notice).toHaveAttribute("data-slot", "alert");
    expect(notice).toHaveTextContent("Not yet enforced (stored in this browser only).");
    const security = screen.getByRole("heading", { name: "Security" }).closest('[data-slot="frame"]');
    expect(security).toHaveTextContent(
      "Require two-factor authentication for all users. Not yet enforced (stored in this browser only).",
    );
    expect(security).toHaveTextContent(
      "Automatically log out inactive users. Not yet enforced (stored in this browser only).",
    );
  });

  it("reads stored settings after mount, not during the first (hydrated) render", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ requireMfa: true, autoLogout: false }));
    const getItem = vi.spyOn(localStorage, "getItem");
    const { renderToString } = await import("react-dom/server");

    // The server render (and so the HTML the client hydrates) uses the defaults.
    const html = renderToString(
      <ThemeProvider>
        <PlatformSettingsPage />
      </ThemeProvider>,
    );
    expect(getItem).not.toHaveBeenCalledWith(STORAGE_KEY);
    expect(html).toContain("Require MFA");

    // After mount the stored values apply, without flagging unsaved changes.
    renderPlatformSettings();
    expect(await screen.findByRole("switch", { name: "Require MFA" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Auto Logout" })).not.toBeChecked();
    expect(screen.queryByTestId("unsaved-changes-banner")).toBeNull();
  });

  it("discarding restores the stored values, not the defaults", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ requireMfa: true }));
    const { user } = renderPlatformSettings();
    const mfa = await screen.findByRole("switch", { name: "Require MFA" });
    await vi.waitFor(() => expect(mfa).toBeChecked());

    await user.click(mfa);
    const banner = await screen.findByTestId("unsaved-changes-banner");
    await user.click(within(banner).getByRole("button", { name: "Discard" }));

    expect(screen.getByRole("switch", { name: "Require MFA" })).toBeChecked();
    expect(screen.queryByTestId("unsaved-changes-banner")).toBeNull();
  });
});
