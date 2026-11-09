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

  it("root document body is relative for Base UI popups", () => {
    // coss styling docs: `relative` on <body> (iOS Safari 26+).
    const rootRoute = readFileSync(resolve(appDir, "routes/__root.tsx"), "utf8");
    const bodies = rootRoute.match(/<body[^>]*>/g) ?? [];

    expect(bodies.length).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(body).toMatch(/className="[^"]*\brelative\b[^"]*"/);
    }
  });

  it("root wrapper is not isolated while sonner's in-tree Toaster is mounted", () => {
    // `isolate` (coss styling docs) traps sonner's Toaster, which renders inside the app tree,
    // beneath every portaled Dialog/Sheet backdrop. Add `isolate` in Stage 3 once toasts move
    // to coss toastManager (portaled).
    const rootRoute = readFileSync(resolve(appDir, "routes/__root.tsx"), "utf8");
    const appShell = readFileSync(resolve(appDir, "components/shell/AppShell.tsx"), "utf8");
    const mountsSonnerToaster = /import\s*\{[^}]*\bToaster\b[^}]*\}\s*from\s*"sonner"/.test(appShell);

    expect(mountsSonnerToaster && /className="[^"]*\bisolate\b/.test(rootRoute)).toBe(false);
  });

  it("app css has no hard-coded md breakpoint (use @variant md so it follows --breakpoint-md)", () => {
    expect(appCss).not.toMatch(/@media[^{]*(768px|48rem)/);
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
