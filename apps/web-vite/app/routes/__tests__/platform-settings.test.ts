import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("platform settings source contract", () => {
  const source = readRouteSource("_platform.platform.settings.lazy.tsx");

  it("imports useTheme from the app theme provider", () => {
    expect(source).toContain('import { useTheme } from "@/lib/theme"');
  });

  it("renders a Dark Mode switch wired to useTheme", () => {
    expect(source).toContain('id="dark-mode"');
    expect(source).toContain("isDark");
    expect(source).toContain("setIsDark");
    expect(source).toContain('data-testid="dark-mode-switch"');
  });

  it("does not offer custom accent palettes", () => {
    expect(source).not.toContain("AccentColor");
    expect(source).not.toContain("ACCENT_OPTIONS");
    expect(source).not.toContain("setAccent");
    expect(source).not.toContain("bg-secondary");
    expect(source).not.toContain("bg-primary/10");
    expect(source).toContain("official taupe preset");
  });

  it("does not contain the old broken light/dark/system theme select", () => {
    expect(source).not.toContain('value="light"');
    expect(source).not.toContain('value="system"');
    expect(source).not.toContain("Default Theme");
  });

  it("has email validation logic", () => {
    expect(source).toContain("isValidEmail");
    expect(source).toContain("emailError");
    expect(source).toContain('data-testid="email-error"');
  });

  it("imports Sun and Moon lucide icons", () => {
    expect(source).toContain("SunIcon");
    expect(source).toContain("MoonIcon");
  });

  it("persists non-theme settings to localStorage", () => {
    expect(source).toContain("localStorage.setItem(STORAGE_KEY");
    expect(source).toContain("PersistedPlatformSettings");
  });
});
