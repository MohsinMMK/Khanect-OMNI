import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

const { setThemeMode } = vi.hoisted(() => ({ setThemeMode: vi.fn() }));

vi.mock("../lib/server-fns/settings", () => ({
  getProfileServerFn: vi.fn().mockResolvedValue(null),
}));

vi.mock("../lib/theme", () => ({
  useTheme: () => ({ themeMode: "light", setThemeMode }),
}));

vi.mock("../components/settings/ReminderSettings", () => ({ ReminderSettings: () => null }));
vi.mock("../components/settings/NotificationSettings", () => ({
  NotificationSettings: () => null,
}));
vi.mock("../components/settings/IntegrationSettings", () => ({
  IntegrationSettings: () => null,
}));
vi.mock("../components/settings/AccountSettings", () => ({ AccountSettings: () => null }));

import { Route } from "./_authenticated._admin.settings.lazy";

const LS_SETTINGS_KEY = "khanect:admin-settings";

function storedSettings(): Record<string, unknown> {
  return JSON.parse(localStorage.getItem(LS_SETTINGS_KEY) ?? "{}");
}

function renderSettingsPage() {
  const user = userEvent.setup();
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <Page />
    </QueryClientProvider>,
  );
  return user;
}

async function renderGeneralSettings() {
  const user = renderSettingsPage();
  await user.click(screen.getByRole("tab", { name: "General" }));
  return user;
}

function stubLocalStorage() {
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
}

async function pickOption(user: ReturnType<typeof userEvent.setup>, trigger: HTMLElement, name: string) {
  await user.click(trigger);
  const listbox = await screen.findByRole("listbox");
  await user.click(within(listbox).getByRole("option", { name }));
}

describe("admin settings General section", () => {
  beforeEach(() => {
    stubLocalStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders Language and Timezone as label-associated coss Selects showing labels", async () => {
    await renderGeneralSettings();

    const language = screen.getByLabelText("Language");
    const timezone = screen.getByLabelText("Timezone");
    expect(language).toHaveRole("combobox");
    expect(timezone).toHaveRole("combobox");
    expect(language).toHaveAttribute("data-slot", "select-trigger");
    expect(timezone).toHaveAttribute("data-slot", "select-trigger");
    expect(language).toHaveTextContent("English");
    expect(timezone).toHaveTextContent("India Standard Time (IST)");
    expect(document.querySelector("select")).toBeNull();
  });

  it("lists every language and stores the picked value while showing its label", async () => {
    const user = await renderGeneralSettings();
    const language = screen.getByLabelText("Language");

    await user.click(language);
    const listbox = await screen.findByRole("listbox");
    for (const label of ["English", "Hindi", "Telugu"]) {
      expect(within(listbox).getByRole("option", { name: label })).toBeInTheDocument();
    }
    await user.click(within(listbox).getByRole("option", { name: "Telugu" }));

    await waitFor(() => expect(language).toHaveTextContent("Telugu"));
    expect(language).not.toHaveTextContent("te");
    expect(storedSettings()["general.language"]).toBe("te");
  });

  it("stores the picked timezone value while showing its label", async () => {
    const user = await renderGeneralSettings();
    const timezone = screen.getByLabelText("Timezone");

    await pickOption(user, timezone, "Gulf Standard Time (GST)");

    await waitFor(() => expect(timezone).toHaveTextContent("Gulf Standard Time (GST)"));
    expect(timezone).not.toHaveTextContent("Asia/Dubai");
    expect(storedSettings()["general.timezone"]).toBe("Asia/Dubai");
  });

  it("restores persisted values as labels on the triggers", async () => {
    localStorage.setItem(
      LS_SETTINGS_KEY,
      JSON.stringify({ "general.language": "hi", "general.timezone": "UTC" }),
    );
    await renderGeneralSettings();

    expect(screen.getByLabelText("Language")).toHaveTextContent("Hindi");
    expect(screen.getByLabelText("Timezone")).toHaveTextContent("UTC");
  });
});

describe("admin settings navigation (coss vertical Tabs)", () => {
  beforeEach(() => {
    stubLocalStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the section nav as a vertical coss tab list with Appearance selected", () => {
    renderSettingsPage();

    const tablist = screen.getByRole("tablist", { name: "Settings sections" });
    expect(tablist).toHaveAttribute("data-slot", "tabs-list");
    expect(tablist).toHaveAttribute("aria-orientation", "vertical");

    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      "Account",
      "General",
      "Appearance",
      "Notifications",
      "Reminders",
      "Integrations",
      "Upgrade to Pro",
    ]);
    for (const tab of tabs) expect(tab).toHaveAttribute("data-slot", "tabs-tab");
    expect(screen.getByRole("tab", { name: "Appearance" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Appearance");
  });

  it("switches the visible panel when another section is clicked", async () => {
    const user = renderSettingsPage();

    await user.click(screen.getByRole("tab", { name: "Upgrade to Pro" }));

    expect(screen.getByRole("tab", { name: "Upgrade to Pro" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "Appearance" })).toHaveAttribute("aria-selected", "false");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("Current Plan");
    expect(panel).toHaveTextContent("Pro Plan");
    expect(within(panel).getByRole("button", { name: "Contact Sales" })).toBeDisabled();
  });

  it("moves between sections with the arrow keys", async () => {
    const user = renderSettingsPage();

    await user.click(screen.getByRole("tab", { name: "Appearance" }));
    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("tab", { name: "Notifications" })).toHaveFocus();
  });

  it("shows an empty state when the profile cannot be loaded", async () => {
    const user = renderSettingsPage();

    await user.click(screen.getByRole("tab", { name: "Account" }));

    const message = await screen.findByText("Unable to load profile");
    expect(message.closest("[data-slot=empty]")).not.toBeNull();
  });
});

describe("admin settings Appearance section (coss RadioGroup)", () => {
  beforeEach(() => {
    stubLocalStorage();
    setThemeMode.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the theme choice as a coss radio group with the current mode checked", () => {
    renderSettingsPage();

    const group = screen.getByRole("radiogroup", { name: "Theme" });
    expect(group).toHaveAttribute("data-slot", "radio-group");
    const radios = within(group).getAllByRole("radio");
    expect(radios).toHaveLength(3);
    for (const radio of radios) expect(radio).toHaveAttribute("data-slot", "radio");
    expect(within(group).getByRole("radio", { name: "Light" })).toBeChecked();
    expect(within(group).getByRole("radio", { name: "Dark" })).not.toBeChecked();
    expect(within(group).getByRole("radio", { name: "System" })).not.toBeChecked();
  });

  it("sets the theme mode when another theme is picked", async () => {
    const user = renderSettingsPage();
    const group = screen.getByRole("radiogroup", { name: "Theme" });

    await user.click(within(group).getByRole("radio", { name: "Dark" }));
    expect(setThemeMode).toHaveBeenLastCalledWith("dark");

    await user.click(within(group).getByText("System"));
    expect(setThemeMode).toHaveBeenLastCalledWith("system");
  });

  it("renders the font choice as a coss radio group and selects by click", async () => {
    const user = renderSettingsPage();
    const group = screen.getByRole("radiogroup", { name: "Font style" });
    expect(group).toHaveAttribute("data-slot", "radio-group");

    expect(within(group).getByRole("radio", { name: /Default/ })).toBeChecked();
    await user.click(within(group).getByRole("radio", { name: /Serif/ }));

    expect(within(group).getByRole("radio", { name: /Serif/ })).toBeChecked();
    expect(within(group).getByRole("radio", { name: /Default/ })).not.toBeChecked();
  });
});
