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

vi.mock("../lib/server-fns/settings", () => ({
  getProfileServerFn: vi.fn().mockResolvedValue(null),
}));

vi.mock("../lib/theme", () => ({
  useTheme: () => ({ themeMode: "light", setThemeMode: vi.fn() }),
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

async function renderGeneralSettings() {
  const user = userEvent.setup();
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <Page />
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole("tab", { name: "General" }));
  return user;
}

async function pickOption(user: ReturnType<typeof userEvent.setup>, trigger: HTMLElement, name: string) {
  await user.click(trigger);
  const listbox = await screen.findByRole("listbox");
  await user.click(within(listbox).getByRole("option", { name }));
}

describe("admin settings General section", () => {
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
