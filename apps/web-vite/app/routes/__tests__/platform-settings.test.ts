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
    expect(source).toContain('import { useTheme, type AccentColor } from "@/lib/theme"');
  });

  it("renders a Dark Mode switch wired to useTheme", () => {
    expect(source).toContain('id="dark-mode"');
    expect(source).toContain("isDark");
    expect(source).toContain("setIsDark");
    expect(source).toContain('data-testid="dark-mode-switch"');
  });

  it("renders accent color swatches for emerald, sky, and teal", () => {
    expect(source).toContain("Emerald");
    expect(source).toContain("Sky");
    expect(source).toContain("Teal");
    expect(source).toContain("bg-emerald-500");
    expect(source).toContain("bg-sky-500");
    expect(source).toContain("bg-teal-500");
    expect(source).toContain("ACCENT_OPTIONS");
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

  it("imports Sun and Moon Hugeicons icons", () => {
    expect(source).toContain("Sun");
    expect(source).toContain("Moon");
  });

  it("persists non-theme settings to localStorage", () => {
    expect(source).toContain("localStorage.setItem(STORAGE_KEY");
    expect(source).toContain("PersistedPlatformSettings");
  });

  it("uses semantic Tailwind tokens for swatch active state", () => {
    expect(source).toContain("border-primary");
    expect(source).toContain("bg-primary/5");
    expect(source).toContain("ring-primary");
  });
});
