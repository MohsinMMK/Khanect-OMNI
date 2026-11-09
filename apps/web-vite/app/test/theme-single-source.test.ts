import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const appDir = resolve(import.meta.dirname, "..");
const appCss = readFileSync(resolve(appDir, "globals.css"), "utf8");
const uiThemeFile = resolve(appDir, "../../../packages/ui/src/styles/globals.css");

/** Mirrors the `@khanect/ui/*` → `packages/ui/src/*` path mapping in apps/web-vite/tsconfig.json, which Vite applies to CSS imports. */
function resolveUiImport(specifier: string): string {
  return resolve(appDir, "../../../packages/ui/src", specifier.replace(/^@khanect\/ui\//, ""));
}

describe("app theme source", () => {
  it("client entry loads the ui fonts before the stylesheet", () => {
    const client = readFileSync(resolve(appDir, "client.tsx"), "utf8");
    const fontsAt = client.indexOf('import "@khanect/ui/fonts";');

    expect(fontsAt).toBeGreaterThan(-1);
    expect(fontsAt).toBeLessThan(client.indexOf('import "./globals.css";'));
  });

  it("app imports the ui theme instead of copying it", () => {
    const specifier = appCss.match(/^@import "(@khanect\/ui\/[^"]+)";/m)?.[1];

    expect(specifier).toBeDefined();
    expect(existsSync(resolveUiImport(specifier!))).toBe(true);
    expect(resolveUiImport(specifier!)).toBe(uiThemeFile);
    for (const duplicated of ["--background:", "--primary:", '@import "tailwindcss"', "@theme inline"]) {
      expect(appCss).not.toContain(duplicated);
    }
  });
});
