import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

function readComponentSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../components/settings", filename), "utf8");
}

function readServerFnSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server-fns", filename), "utf8");
}

function readServerDataSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server", filename), "utf8");
}

describe("settings page source contracts", () => {
  it('settings page renders "Account Settings" heading', () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");
    expect(source).toContain("Account");
  });

  it("imports AccountSettings from components/settings/AccountSettings", () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");
    expect(source).toContain('from "../components/settings/AccountSettings"');
  });

  it("empty fullName validation is provided by UpdateProfileInputSchema", () => {
    const schemaSource = readFileSync(
      path.resolve(__dirname, "../../../../../packages/data-layer/src/contracts/tenant.ts"),
      "utf8",
    );
    expect(schemaSource).toContain("Name is required");
  });

  it('submit button label is "Save Changes"', () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain('"Save Changes"');
  });

  it("AccountSettings uses useAppForm with AccountSettingsFormSchema", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain("useAppForm");
    expect(source).toContain("AccountSettingsFormSchema");
    expect(source).toContain("form.AppField");
    expect(source).toContain("updateProfileServerFn");
  });

  it("theme preview cards use official semantic tokens (no hex)", () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");

    expect(source).toContain('theme === "light" && "border-border bg-background"');
    expect(source).toContain('theme === "dark" && "border-border bg-foreground"');
    expect(source).not.toContain("bg-[#f8fafc]");
    expect(source).not.toContain("bg-[#0f172a]");
  });

  it("uses active flex layouts for settings page spacing and mobile stacking", () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");

    expect(source).toContain('className="flex flex-col gap-6 lg:flex-row"');
    expect(source).toContain('className="shrink-0 lg:w-64"');
    expect(source).toContain('className="flex flex-col gap-1"');
    expect(source).toContain('className="flex flex-col gap-6"');
  });

  it("keeps the System theme option selected when system mode is chosen", () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");

    expect(source).toContain("themeMode");
    expect(source).toContain('const selected: ThemeValue = themeMode;');
    expect(source).toContain('setThemeMode(theme)');
  });
});

describe("updateProfileServerFn source contracts", () => {
  it("exports updateProfileServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const updateProfileServerFn");
  });

  it("exports uploadAvatarServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const uploadAvatarServerFn");
  });

  it("uses validator with UpdateProfileInputSchema for defense-in-depth", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain(".validator(");
    expect(source).toContain("UpdateProfileInputSchema");
  });

  it("uses tenantFunctionMiddleware", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});

describe("updateReminderSettingsServerFn source contracts", () => {
  it("exports updateReminderSettingsServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const updateReminderSettingsServerFn");
  });

  it("uses validator with UpdateReminderSettingsInputSchema", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain(".validator(");
    expect(source).toContain("UpdateReminderSettingsInputSchema");
  });

  it("uses tenantFunctionMiddleware", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});

describe("settings-data source contracts", () => {
  it("exports updateUserProfile function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function updateUserProfile");
  });

  it("exports fetchUserProfile function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function fetchUserProfile");
  });

  it("exports updateUserReminderSettings function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function updateUserReminderSettings");
  });

  it("exports uploadAvatarToStorage function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function uploadAvatarToStorage");
  });

  it("updates full_name column in profiles table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("full_name");
    expect(source).toContain("profiles");
  });

  it("updates avatar_url column in profiles table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("avatar_url");
    expect(source).toContain("profiles");
  });

  it("fetches reminder columns from profiles table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("reminder_appointment_hours");
    expect(source).toContain("reminder_medication_hours");
    expect(source).toContain("reminder_task_hours");
  });
});

describe("AccountSettings component source contracts", () => {
  it("exports AccountSettings component", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain("export function AccountSettings");
  });

  it("uses Avatar, AvatarFallback, AvatarImage from @khanect/ui", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain("Avatar");
    expect(source).toContain("AvatarFallback");
    expect(source).toContain("AvatarImage");
    expect(source).toContain("@khanect/ui");
  });

  it("has a hidden file input for avatar upload", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain('type="file"');
    expect(source).toContain("image/jpeg");
    expect(source).toContain("image/png");
  });

  it("has read-only email field", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain("readOnly");
    expect(source).toContain("email");
  });

  it("uses uploadAvatarServerFn", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain("uploadAvatarServerFn");
  });

  it("notifies with the coss toastManager, not sonner", () => {
    const source = readComponentSource("AccountSettings.tsx");
    expect(source).toContain("toastManager.add(");
    expect(source).not.toContain("sonner");
  });
});

describe("ReminderSettings component source contracts", () => {
  it("exports ReminderSettings component", () => {
    const source = readComponentSource("ReminderSettings.tsx");
    expect(source).toContain("export function ReminderSettings");
  });

  it("uses Select component from @khanect/ui", () => {
    const source = readComponentSource("ReminderSettings.tsx");
    expect(source).toContain("Select");
    expect(source).toContain("@khanect/ui");
  });

  it("uses updateReminderSettingsServerFn", () => {
    const source = readComponentSource("ReminderSettings.tsx");
    expect(source).toContain("updateReminderSettingsServerFn");
  });

  it("notifies with the coss toastManager, not sonner", () => {
    const source = readComponentSource("ReminderSettings.tsx");
    expect(source).toContain("toastManager.add(");
    expect(source).not.toContain("sonner");
  });
});

describe("IntegrationSettings component source contracts", () => {
  it("exports IntegrationSettings component", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain("export function IntegrationSettings");
  });

  it("imports getIntegrationSettingsServerFn", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain("getIntegrationSettingsServerFn");
  });

  it("imports updateIntegrationSettingsServerFn", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain("updateIntegrationSettingsServerFn");
  });

  it("has webhook URL input with password masking disabled and HTTPS placeholder", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain('data-testid="webhook-url-input"');
    expect(source).toContain('placeholder="https://your-service.com/webhook"');
  });

  it("has API key input with password type", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain('data-testid="api-key-input"');
    expect(source).toContain('type="password"');
  });

  it("has webhook enabled switch", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain('data-testid="webhook-enabled-switch"');
  });

  it("has test webhook button", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain('data-testid="test-webhook-button"');
    expect(source).toContain("Test Webhook");
  });

  it("has save integration settings button", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain('data-testid="save-integration-settings"');
  });

  it("enforces HTTPS URL validation", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain("https://");
    expect(source).toContain("isValidHttpsUrl");
  });

  it("notifies with the coss toastManager, not sonner", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain("toastManager.add(");
    expect(source).not.toContain("sonner");
  });

  it("uses useQuery and useMutation from @tanstack/react-query", () => {
    const source = readComponentSource("IntegrationSettings.tsx");
    expect(source).toContain("useQuery");
    expect(source).toContain("useMutation");
    expect(source).toContain("@tanstack/react-query");
  });
});

describe("settings page integration settings wiring", () => {
  it("imports IntegrationSettings from components/settings/IntegrationSettings", () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");
    expect(source).toContain('from "../components/settings/IntegrationSettings"');
  });

  it("does not use localStorage for integration settings", () => {
    const source = readRouteSource("_authenticated._admin.settings.lazy.tsx");
    expect(source).not.toContain('useAdminSetting("integration.webhookUrl"');
    expect(source).not.toContain('useAdminSetting("integration.apiKey"');
    expect(source).not.toContain('useAdminSetting("integration.webhookEnabled"');
  });
});
